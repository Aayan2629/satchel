// Runs `next dev` and restarts it when hot reload can't pick a change up.
//
// - Source files (src/, public/) are left to Next's own hot reload.
// - Config, env, dependency and tsconfig changes restart the server.
// - If .next is deleted or replaced under the running server (e.g. a
//   `next build` in the same folder), the server is restarted on a clean
//   .next, so pages don't load without their CSS and JS.
//
// Extra arguments are passed to `next dev`, e.g. `pnpm dev -p 3100`.

import { spawn } from "node:child_process";
import { existsSync, rmSync, statSync, watch } from "node:fs";
import { join, relative, sep } from "node:path";

const root = process.cwd();
const nextBin = join(root, "node_modules", ".bin", "next");
const distDir = join(root, ".next");
const args = ["dev", ...process.argv.slice(2)];

// paths (relative to the repo root) whose changes need a restart
const RESTART_ON = [
  /^next\.config\.[cm]?[jt]s$/,
  /^postcss\.config\.[cm]?[jt]s$/,
  /^tsconfig\.json$/,
  /^package\.json$/,
  /^pnpm-lock\.yaml$/,
  /^\.env(\..+)?$/,
];
const IGNORE = [/^node_modules(\/|$)/, /^\.git(\/|$)/, /^\.worktree(\/|$)/, /^\.next(\/|$)/];

let child = null;
let distIno = null; // inode of the .next this server is using
let restarting = false;
let stopping = false;
let timer = null;

const log = (msg) => console.log(`\x1b[35m[dev]\x1b[0m ${msg}`);

function start() {
  distIno = null;
  const proc = spawn(nextBin, args, { stdio: "inherit", detached: true });
  child = proc;
  proc.on("exit", (code, signal) => {
    if (child === proc) child = null;
    if (stopping) process.exit(code ?? 0);
    if (!restarting) {
      log(`next dev exited (${signal ?? code}); restarting in 1 s`);
      setTimeout(() => restart("crash"), 1000);
    }
  });
}

function stop() {
  return new Promise((resolve) => {
    const proc = child;
    if (!proc || proc.exitCode !== null || proc.signalCode !== null) return resolve();
    const kill = (sig) => {
      try {
        process.kill(-proc.pid, sig); // the whole process group
      } catch {}
    };
    const force = setTimeout(() => kill("SIGKILL"), 5000);
    proc.once("exit", () => {
      clearTimeout(force);
      resolve();
    });
    kill("SIGTERM");
  });
}

async function restart(reason, { clean = false } = {}) {
  if (restarting || stopping) return;
  restarting = true;
  log(`${reason}; restarting next dev${clean ? " with a clean .next" : ""}`);
  await stop();
  if (clean) rmSync(distDir, { recursive: true, force: true });
  restarting = false;
  start();
}

function schedule(reason, opts) {
  clearTimeout(timer);
  timer = setTimeout(() => restart(reason, opts), 300);
}

// config and dependency changes
watch(root, { recursive: true }, (_event, file) => {
  if (!file) return;
  const rel = relative(root, join(root, file)).split(sep).join("/");
  if (IGNORE.some((re) => re.test(rel))) return;
  if (RESTART_ON.some((re) => re.test(rel))) schedule(`${rel} changed`);
});

// .next deleted or replaced under the running server
setInterval(() => {
  if (!child || restarting) return;
  const ready = existsSync(join(distDir, "server"));
  if (distIno === null) {
    if (ready) distIno = statSync(distDir).ino;
    return;
  }
  if (!ready || statSync(distDir).ino !== distIno) {
    schedule(".next was removed or replaced", { clean: true });
  }
}, 2000);

for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(sig, async () => {
    stopping = true;
    await stop();
    process.exit(0);
  });
}

start();
