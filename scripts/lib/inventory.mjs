// What a skills tree holds, file by file: headings, links, byte and word counts. Used to prove that a move
// lost nothing, and to compare a branch with its parent.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { headings, links } from "./md.mjs";

export const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    if (name === ".git" || name === "node_modules") return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

/** { "skills/<skill>/<path>": { skill, bytes, words, headings: [[level, title]], external: [url], internal: [target] } } */
export function inventory(root) {
  const files = {};
  const base = join(root, "skills");
  for (const path of walk(base).sort()) {
    const rel = `skills/${relative(base, path).replaceAll("\\", "/")}`;
    const skill = rel.split("/")[1];
    const text = readFileSync(path, "utf8");
    const entry = { skill, bytes: Buffer.byteLength(text), words: text.split(/\s+/).filter(Boolean).length };
    if (path.endsWith(".md")) {
      const found = links(text);
      Object.assign(entry, {
        headings: headings(text).map((h) => [h.level, h.title]),
        external: [...new Set(found.filter((l) => /^https?:/.test(l.target)).map((l) => l.target))].sort(),
        internal: found.filter((l) => !/^https?:/.test(l.target)).map((l) => l.target),
      });
    }
    files[rel] = entry;
  }
  return files;
}

/** The "##" cards of the files that hold cards: where the 132 counted before the move live. */
export const isCardFile = (rel) =>
  /^skills\/[^/]+\/(?:knowledges\/)?(?:(?:techniques|who)\/[^/]+\.md|psychology\/emotions\.md)$/.test(rel);
