// Compare a tree with the inventory recorded before the knowledges move, and list what went missing.
import { inventory } from "./inventory.mjs";
import { validateSkills } from "./skills.mjs";
import { join } from "node:path";
import { slug } from "./md.mjs";

/** Problems found, as sentences. An empty list means nothing was lost. */
export function compareWithBaseline(root, baseline) {
  const problems = [];
  const now = inventory(root);
  const moves = baseline.headingMoves ?? {};
  const has = (rel, level, title) => now[rel]?.headings?.some(([l, t]) => l === level && t === title);
  const { catalog, cards } = validateSkills(join(root, "skills"));
  const known = new Set(catalog.map((c) => c.id));
  if (cards < baseline.cardsBefore) problems.push(`the checker counts ${cards} cards, there were ${baseline.cardsBefore}`);

  for (const [old, before] of Object.entries(baseline.files)) {
    const target = now[before.to];
    if (!target) {
      problems.push(`${old}: gone, expected at ${before.to}`);
      continue;
    }
    for (const [level, title] of before.headings ?? []) {
      if (has(before.to, level, title)) continue;
      const moved = moves[`${old}|${title}`];
      if (moved) {
        const [file, newTitle = title] = moved.split("|");
        if (has(file, level, newTitle)) continue;
        problems.push(`${old}: "${title}" was moved to ${moved}, which does not hold it`);
      } else problems.push(`${old}: heading "${title}" lost (not in ${before.to}, no recorded move)`);
    }
    for (const url of before.external ?? [])
      if (!target.external?.includes(url)) problems.push(`${old}: external link ${url} lost`);
    const names = new Map();
    for (const t of target.internal ?? []) names.set(t.split("#")[0].split("/").pop(), true);
    for (const name of new Set(before.links ?? [])) if (!names.has(name)) problems.push(`${old}: no longer links to ${name}`);

    // Cards: the checker must see each one, under the family it belonged to.
    const family = old.match(/^skills\/([^/]+)\/((?:techniques|who)\/[^/]+|psychology\/emotions)\.md$/);
    if (family) {
      for (const [level, title] of before.headings ?? []) {
        if (level !== 2) continue;
        const id = `${family[1]}:knowledges/${family[2]}.md#${slug(title)}`;
        if (!known.has(id)) problems.push(`${old}: card "${title}" is not in the catalog as ${id}`);
      }
    }
  }
  return problems;
}
