// SessionStart hook (Claude: the `projects` plugin; Codex: ~/.codex/hooks.json): tells the session when a remote is ahead of the local branch.
// Checks (a) the git repo of the session cwd and (b) the Projects repo itself (C:/CM/Projects).
// Prints nothing (stdout = context for the session) when nothing is behind, outside C:\CM\Projects, in a subagent,
// when the cwd is inside a linked git worktree, for a repo whose branch has no upstream, or when a fetch fails.
// Node only, no npm dependencies; each git call has a timeout, the fetches run in parallel (10 s each).
import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { PROJECTS, projectsSession } from "./guard.mjs";

const { input, cwd } = projectsSession();
if (input.agent_type) process.exit(0);

const env = { ...process.env, GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never", LC_ALL: "C" };

/** Runs git in `dir`; resolves to trimmed stdout, or null on any failure or timeout. */
function git(dir, args, timeout = 5000) {
  return new Promise((done) => {
    execFile("git", ["-C", dir, ...args], { encoding: "utf8", timeout, env, windowsHide: true }, (err, stdout) =>
      done(err ? null : stdout.trim()),
    );
  });
}

const norm = (p) => resolve(p).replace(/\\/g, "/").toLowerCase();

/** The state of one repo, or null when it is to be skipped. */
async function check(dir) {
  const top = await git(dir, ["rev-parse", "--show-toplevel"]);
  if (!top) return null;
  const branch = await git(top, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  if (!branch) return null; // detached HEAD
  const upstream = await git(top, ["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"]);
  if (!upstream) return null;
  const remote = await git(top, ["config", `branch.${branch}.remote`]);
  if (!remote || remote === ".") return null; // tracks a local branch
  if ((await git(top, ["fetch", "--quiet", remote], 10000)) === null) return null;

  const behind = Number(await git(top, ["rev-list", "--count", "HEAD..@{u}"]));
  if (!behind) return null;
  const ahead = Number(await git(top, ["rev-list", "--count", "@{u}..HEAD"])) || 0;
  const dirty = !!(await git(top, ["status", "--porcelain", "--untracked-files=no"]));
  const subjects = ((await git(top, ["log", "--format=%s", "-n", "10", "HEAD..@{u}"])) || "").split("\n").filter(Boolean);
  const state = ahead
    ? `diverged (${ahead} local commit(s) not on ${upstream})${dirty ? ", uncommitted changes" : ""}`
    : dirty
      ? "uncommitted changes"
      : "clean";
  return { top, branch, upstream, behind, subjects, state };
}

// A linked worktree (git-dir != common dir): a worker's checkout; never ask there.
const gitDir = await git(cwd, ["rev-parse", "--path-format=absolute", "--git-dir"]);
const commonDir = await git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"]);
if (gitDir && commonDir && norm(gitDir) !== norm(commonDir)) process.exit(0);

const dirs = [cwd];
const cwdTop = await git(cwd, ["rev-parse", "--show-toplevel"]);
if (!cwdTop || norm(cwdTop) !== norm(PROJECTS)) dirs.push(PROJECTS);

const found = (await Promise.all(dirs.map(check))).filter(Boolean);
if (!found.length) process.exit(0);

const lines = ["Remote check (projects plugin): a remote branch is ahead of the local one."];
for (const r of found) {
  lines.push(
    "",
    `Repo: ${r.top}`,
    `Branch: ${r.branch} (upstream ${r.upstream}), ${r.behind} commit(s) behind. State: ${r.state}.`,
    `Remote commits${r.behind > r.subjects.length ? ` (newest ${r.subjects.length})` : ""}:`,
    ...r.subjects.map((s) => `- ${s}`),
  );
}
lines.push(
  "",
  "Before your first answer, ask the user whether to pull (Claude: AskUserQuestion). On yes and a clean, not diverged repo: " +
    "`git pull --ff-only`. With uncommitted changes or diverged: do not pull; tell the user and ask what to do. " +
    "On no: do not ask again this session.",
);
process.stdout.write(lines.join("\n") + "\n");
