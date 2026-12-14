// The public documents: every local link and anchor must resolve, and the generated inventory line can be refreshed.
// Nothing here reads prose: wording, headings, order and examples belong to whoever edits the documents.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { headings, links } from "./md.mjs";
import { inventoryBlock } from "./facts.mjs";

export const READMES = { en: "README.md", fr: "README.fr.md" };

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const INVENTORY = /<!-- zedkit:inventory:start -->[\s\S]*?<!-- zedkit:inventory:end -->/;

/** The README text with its inventory block regenerated, or null when it has no markers. */
export const withInventory = (text, lang, f) => (INVENTORY.test(text) ? text.replace(INVENTORY, () => inventoryBlock(lang, f)) : null);

/** Every local link and anchor of the READMEs, TRY.md, AGENTS.md, CONTRIBUTING.md and docs/ must resolve. */
export function linkErrors(root) {
  const errors = [];
  const docs = existsSync(join(root, "docs")) ? walk(join(root, "docs")).filter((p) => p.endsWith(".md")) : [];
  const top = ["README.md", "README.fr.md", "TRY.md", "AGENTS.md", "CONTRIBUTING.md"].map((n) => join(root, n));
  for (const path of [...top, ...docs]) {
    if (!existsSync(path)) continue;
    const name = relative(root, path).replaceAll("\\", "/");
    for (const link of links(readFileSync(path, "utf8"))) {
      if (/^(https?:|mailto:)/.test(link.target)) continue;
      const target = link.path ? resolve(dirname(path), decodeURI(link.path)) : path;
      if (!existsSync(target)) {
        errors.push(`${name}:${link.line}: broken link ${link.target}`);
        continue;
      }
      if (link.hash && target.endsWith(".md") && !headings(readFileSync(target, "utf8")).some((h) => h.anchor === link.hash))
        errors.push(`${name}:${link.line}: no heading for anchor #${link.hash} in ${relative(root, target).replaceAll("\\", "/")}`);
    }
  }
  return errors;
}
