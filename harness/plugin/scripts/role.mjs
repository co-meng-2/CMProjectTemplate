// SessionStart hook of the `projects` plugin: tells a Claude session its herdr role (orchestrator or worker).
// Silent (prints nothing) outside C:\CM\Projects, outside herdr, inside subagents, or when hc cannot be asked.
// The role texts are this plugin's herdr/orchestrator.md and herdr/worker.md.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { projectsSession } from "./guard.mjs";

const { input } = projectsSession();

const id = process.env.HC_TERMINAL_ID;
if (!id) process.exit(0);
if (input.agent_type) process.exit(0); // a subagent, not a session of its own

let term;
try {
  term = JSON.parse(
    execFileSync("hc", ["get", id, "--json"], { encoding: "utf8", timeout: 5000, stdio: ["ignore", "pipe", "ignore"] }),
  );
} catch {
  process.exit(0);
}

// Own top-level terminal (parent null) = orchestrator; started by `hc run` (has a parent) or
// labelled role=worker = worker.
const worker = term.parent != null || term.labels?.role === "worker";
const herdr = join(dirname(fileURLToPath(import.meta.url)), "..", "herdr");
const head = worker
  ? `herdr terminal: ${id}. Parent (the orchestrator): ${term.parent ?? "unknown"}.\n`
  : `herdr terminal: ${id}.\n`;
process.stdout.write(head + readFileSync(join(herdr, worker ? "worker.md" : "orchestrator.md"), "utf8"));
