// WorktreeCreate / WorktreeRemove hook of the `projects` plugin: Claude Code's own worktrees (`claude --worktree`, EnterWorktree,
// Agent `isolation: "worktree"`) go where every worktree lives, `C:/CM/Projects/.worktrees/<project>/<name>` (`<project>` = the folder
// under C:/CM/Projects; the Projects repo itself is `projects`), never inside the checkout (Codex would load the main checkout's
// AGENTS.md too). A hook replaces Claude's git logic entirely (it runs in every session), so outside C:/CM/Projects it does what Claude
// does by default: `<repo>/.claude/worktrees/<name>`. Branch `worktree-<name>` from the HEAD of the session's checkout.
//   node worktree.mjs create   stdin {cwd, name}; prints the new worktree's path as the last stdout line (all else to stderr)
//   node worktree.mjs remove   stdin {worktree_path}; `git worktree remove` (never --force) then `git branch -d` (never -D)
import { readFileSync, existsSync, readdirSync, rmdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { PROJECTS, inProjects } from "./guard.mjs";

const git = (cwd, args) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const slash = (p) => String(p || "").replace(/\\/g, "/").replace(/\/+$/, "");
const rmEmpty = (dir) => {
  try {
    if (existsSync(dir) && readdirSync(dir).length === 0) rmdirSync(dir);
  } catch {
    // held by a process (the session's cwd): it stays empty, a later `git worktree prune` or a reboot frees it
  }
};
const fail = (msg) => {
  process.stderr.write(`worktree hook: ${msg}\n`);
  process.exit(1);
};

let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8") || "{}");
} catch {
  fail("no hook input on stdin");
}
const mode = process.argv[2];

try {
  if (mode === "create") {
    const cwd = input.cwd || process.cwd();
    const name = String(input.name || "").trim();
    if (!/^[A-Za-z0-9._-]+$/.test(name) || name.startsWith(".")) fail(`bad worktree name '${name}'`);
    // The main checkout (the common git dir's parent), also when the session already runs in a linked worktree.
    const common = slash(git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"]));
    const main = common.replace(/\/\.git$/, "");
    let dir;
    if (inProjects(main)) {
      const rest = main.slice(PROJECTS.length + 1);
      const project = rest === "" ? "projects" : rest.split("/")[0];
      if (project.toLowerCase() === ".worktrees") fail(`unexpected main checkout ${main}`);
      dir = `${PROJECTS}/.worktrees/${project}/${name}`;
    } else {
      dir = `${main}/.claude/worktrees/${name}`;
    }
    if (existsSync(dir)) {
      // An existing worktree of this repo is reused (as Claude does for `--worktree <existing name>`).
      const known = git(main, ["worktree", "list", "--porcelain"]).split("\n").filter((l) => l.startsWith("worktree "))
        .map((l) => slash(l.slice(9)).toLowerCase());
      if (!known.includes(dir.toLowerCase())) fail(`${dir} exists and is not a worktree of ${main}`);
    } else {
      const out = execFileSync("git", ["-C", main, "worktree", "add", "-b", `worktree-${name}`, dir, git(cwd, ["rev-parse", "HEAD"])],
        { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
      process.stderr.write(out);
    }
    process.stdout.write(`${dir}\n`);
  } else if (mode === "remove") {
    const dir = slash(input.worktree_path);
    if (!dir) fail("no worktree_path");
    if (!existsSync(dir)) process.exit(0);
    // Only a folder that is itself a linked worktree (its own top level, git dir != common dir) is touched: git would otherwise climb to a
    // parent repo (C:/CM/Projects is one) and act on it.
    let top = "", gitDir = "", common = "";
    try {
      top = slash(git(dir, ["rev-parse", "--show-toplevel"]));
      gitDir = slash(git(dir, ["rev-parse", "--path-format=absolute", "--git-dir"]));
      common = slash(git(dir, ["rev-parse", "--path-format=absolute", "--git-common-dir"]));
    } catch {
      top = "";
    }
    if (top.toLowerCase() !== dir.toLowerCase()) {
      // Not a checkout any more (an earlier removal left the empty folder held by a process): drop it if empty, else touch nothing.
      if (readdirSync(dir).length === 0) {
        rmEmpty(dir);
        process.exit(0);
      }
      fail(`${dir} is not a git worktree; nothing removed`);
    }
    if (gitDir.toLowerCase() === common.toLowerCase()) fail(`refusing to remove a main checkout ${dir}`);
    const main = common.replace(/\/\.git$/, "");
    // The branch the registration names (never one read from another repo).
    const entry = (repo) => {
      const blocks = git(repo, ["worktree", "list", "--porcelain"]).split(/\n\s*\n/);
      return blocks.find((b) => slash((b.match(/^worktree (.*)$/m) || [])[1]).toLowerCase() === dir.toLowerCase());
    };
    const block = entry(main);
    if (!block) fail(`${dir} is not registered in ${main}; nothing removed`);
    const branch = ((block.match(/^branch refs\/heads\/(.*)$/m) || [])[1] || "").trim();
    try {
      git(main, ["worktree", "remove", dir]); // refuses changes or untracked files: the worktree then stays
    } catch (e) {
      // On Windows the session's own cwd is this folder while the hook runs: git deletes the files and the registration but not the
      // folder itself. Only a still-registered worktree is a real refusal.
      if (entry(main)) throw e;
      process.stderr.write(`worktree hook: ${dir} unregistered; the empty folder stays while a process holds it\n`);
    }
    rmEmpty(dir);
    if (branch) {
      try {
        git(main, ["branch", "-d", branch]);
      } catch {
        process.stderr.write(`worktree hook: branch ${branch} kept (git branch -d refused: unmerged)\n`);
      }
    }
  } else {
    fail(`unknown mode '${mode}' (create | remove)`);
  }
} catch (e) {
  fail(String((e && (e.stderr || e.message)) || e).trim());
}
