// Run a script of this repository the way the tests need: stdout and stderr kept apart.
//
// Node itself may print a notice on stderr that has nothing to do with the script, for example
// "(node:123) [UNDICI-EHPA] Warning: EnvHttpProxyAgent is experimental" when NODE_USE_ENV_PROXY and a proxy variable are
// set. Tests that read the script's own diagnostics drop exactly those notices, and only those lines. Warnings are not
// turned off, the proxy settings are not removed, and any other stderr line is kept for the assertion to see.
import { spawnSync } from "node:child_process";

const NOTICE = /^\(node:\d+\) (?:\[[A-Z0-9_-]+\] )?[A-Za-z]*Warning: .*\n?|^\(Use `node --trace-warnings \.\.\.` to show where the warning was created\)\n?/gm;

/** stderr without the lines Node prints about itself. */
export const withoutRuntimeNotices = (text) => String(text ?? "").replace(NOTICE, "");

/** { code, stdout, stderr (as printed), diagnostics (the script's own stderr), out (stdout then diagnostics) } */
export function runNode(script, args = [], options = {}) {
  const r = spawnSync(process.execPath, [script, ...args], { encoding: "utf8", ...options });
  const diagnostics = withoutRuntimeNotices(r.stderr);
  return { code: r.status, stdout: r.stdout, stderr: r.stderr ?? "", diagnostics, out: r.stdout + diagnostics };
}
