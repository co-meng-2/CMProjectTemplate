// Shared start of every hook script of the `projects` plugin.
// The plugin loads in every Claude Code session (also outside C:\CM\Projects), so each hook first reads the hook
// input and exits 0 silently unless the session's cwd lies under C:\CM\Projects\ (case-insensitive, either slash).
import { readFileSync } from "node:fs";

export const PROJECTS = "C:/CM/Projects";

/** True when `dir` is C:\CM\Projects or lies below it. */
export function inProjects(dir) {
  const d = String(dir || "").replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
  const root = PROJECTS.toLowerCase();
  return d === root || d.startsWith(root + "/");
}

/** Reads the hook's stdin JSON; exits 0 silently when the session is outside the Projects folder. */
export function projectsSession() {
  let input = {};
  try {
    input = JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    // no stdin JSON: fall back to the process cwd
  }
  const cwd = input.cwd || process.cwd();
  if (!inProjects(cwd)) process.exit(0);
  return { input, cwd };
}
