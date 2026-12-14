// A throwaway copy of the repository for a test that breaks things freely: no .git, no dist, node_modules linked in.
import { cpSync, mkdtempSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");

export function repoCopy(label = "repo") {
  const dir = mkdtempSync(join(tmpdir(), `zedkit-${label}-`));
  cpSync(ROOT, dir, { recursive: true, filter: (p) => !/(^|\/)(\.git|node_modules|dist)(\/|$)/.test(p.slice(ROOT.length)) });
  symlinkSync(join(ROOT, "node_modules"), join(dir, "node_modules"));
  return dir;
}
