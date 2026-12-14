// Read a skills folder and say what is wrong with it. Works on the repo's skills/ and on an installed copy,
// whole or partial. No dependency.
import { existsSync, lstatSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { headings, links, lines, prose, sections, skillRefs, slug } from "./md.mjs";

export const MAX_WORDS = 1400; // past this, split the file
export const PAIRS = 2; // two bad and good examples a card, in different contexts
export const MUST_HAVE = ["**Use it when**", "**Not when**"];
export const CARD_MARK = "<!-- cards -->"; // a file outside techniques/ and who/ declares itself a card family
export const FALLBACK_MARK = "**If it is not installed**"; // a skill that reads another skill's file says what it does without it
const ABSOLUTE = /(^|[\s("'`=])(\/Users\/|\/home\/|\/tmp\/|\/var\/|~\/|[A-Za-z]:\\)/;

const slashed = (p) => p.split(sep).join("/");

/** { name: { dir, files: Map(rel -> text | null), rels: Set of files and folders, dirs: Set of folders } } per skill folder. */
export function loadSkills(skillsDir) {
  const skills = new Map();
  const names = existsSync(skillsDir) ? readdirSync(skillsDir).filter((n) => statSync(join(skillsDir, n)).isDirectory()).sort() : [];
  for (const name of names) {
    const dir = join(skillsDir, name);
    const files = new Map();
    const rels = new Set();
    const dirs = new Set();
    const symlinks = [];
    const visit = (d) => {
      for (const entry of readdirSync(d)) {
        const path = join(d, entry);
        const rel = slashed(relative(dir, path));
        rels.add(rel);
        if (lstatSync(path).isSymbolicLink()) {
          symlinks.push(rel);
          files.set(rel, null);
        } else if (statSync(path).isDirectory()) {
          dirs.add(rel);
          visit(path);
        } else files.set(rel, rel.endsWith(".md") ? readFileSync(path, "utf8") : null);
      }
    };
    visit(dir);
    skills.set(name, { dir, files, rels, dirs, symlinks });
  }
  return skills;
}

const frontMatter = (text) => {
  const head = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
  return Object.fromEntries(head.split("\n").map((l) => [l.split(": ")[0], l.slice(l.indexOf(": ") + 2)]));
};

export const isKnowledge = (rel) => rel.startsWith("knowledges/") && rel.endsWith(".md");
export const isExample = (rel) => rel.startsWith("knowledges/examples/");
export const isCardFamily = (rel, text) =>
  /^knowledges\/(techniques|who)\/[^/]+\.md$/.test(rel) || prose(text).split("\n").some((l) => l.trim() === CARD_MARK);

/** The id of a section, stable when other sections are added: owner, path from the skill root, anchor. */
export const sectionId = (owner, rel, anchor) => `${owner}:${rel}${anchor ? `#${anchor}` : ""}`;

/**
 * Check every skill under skillsDir. `partial` accepts that sibling skills may be missing (an installed subset):
 * a skill that reads another skill's file must then say what it does without it.
 * Returns { errors, cards, skills, edges, catalog }.
 */
export function validateSkills(skillsDir, { partial = false } = {}) {
  const skills = loadSkills(skillsDir);
  const errors = [];
  const catalog = [];
  const edges = new Map();
  let cards = 0;
  const here = (name, rel) => `${name}/${rel}`;

  for (const [name, skill] of skills) {
    const err = (rel, message) => errors.push(`${here(name, rel)}: ${message}`);
    const index = skill.files.get("SKILL.md");
    if (index == null) {
      errors.push(`${name}: SKILL.md is missing`);
      continue;
    }
    const meta = frontMatter(index);
    if (!name.startsWith("zedkit-")) errors.push(`${name}: the name must start with zedkit-, so it overwrites nobody's skill`);
    if (meta.name !== name) err("SKILL.md", "name must match the folder");
    if (!meta.description || meta.description.length > 1024 || /[<>]/.test(meta.description))
      err("SKILL.md", "description is required, 1024 characters at most, no angle brackets");

    for (const link of skill.symlinks) err(link, "symbolic link: a skill folder holds real files only");
    const reached = new Set(["SKILL.md"]);
    const queue = ["SKILL.md"];
    const direct = new Set(); // files SKILL.md links to itself
    const outgoing = new Set();

    // 1. Links, anchors, absolute paths, and references to other skills.
    for (const [rel, text] of skill.files) {
      if (text == null) continue;
      if (ABSOLUTE.test(prose(text)) || lines(text).some((l) => l.code && ABSOLUTE.test(l.raw)))
        err(rel, "absolute path: use a path from the skill root");
      const own = new Map(headings(text).map((h) => [h.anchor, h]));
      for (const link of links(text)) {
        if (/^(https?:|mailto:)/.test(link.target)) continue;
        const target = link.path === "" ? rel : slashed(join(dirname(rel), decodeURI(link.path)));
        const where = `${rel}:${link.line}`;
        if (target.startsWith("..") || target.startsWith("/")) {
          err(where, `link ${link.target} leaves the skill folder; read another skill by owner and path instead`);
          continue;
        }
        if (!skill.rels.has(target)) {
          err(where, `broken link ${link.target}`);
          continue;
        }
        const targetText = skill.files.get(target);
        if (link.hash && targetText != null) {
          const anchors = link.path === "" ? own : new Map(headings(targetText).map((h) => [h.anchor, h]));
          if (!anchors.has(link.hash)) err(where, `no heading for anchor #${link.hash} in ${target}`);
        } else if (link.hash && target.endsWith(".md") === false) err(where, `anchor #${link.hash} on a non-Markdown target`);
        if (targetText != null && target.endsWith(".md") && !reached.has(target)) {
          reached.add(target);
          queue.push(target);
        }
        if (rel === "SKILL.md") direct.add(target);
      }
      for (const ref of skillRefs(text)) {
        const where = `${rel}:${ref.line}`;
        if (ref.owner === name) {
          err(where, `\`${ref.token}\` points at this skill by owner: use a relative link`);
          continue;
        }
        outgoing.add(ref.owner);
        const other = skills.get(ref.owner);
        if (!other) {
          if (!partial) err(where, `\`${ref.token}\`: no skill named ${ref.owner}`);
          continue;
        }
        if (!other.rels.has(ref.path)) {
          err(where, `\`${ref.token}\`: no such file in ${ref.owner}`);
          continue;
        }
        const targetText = other.files.get(ref.path);
        if (ref.hash && targetText != null && !headings(targetText).some((h) => h.anchor === ref.hash))
          err(where, `\`${ref.token}\`: no heading for #${ref.hash}`);
      }
      // A file path in a code span must exist.
      for (const l of lines(text)) {
        if (l.code) continue;
        for (const m of l.raw.matchAll(/`((?:knowledges|assets)\/[^`\s#]+)(?:#[^`\s]*)?`/g))
          if (!skill.rels.has(m[1])) err(`${rel}:${l.n}`, `\`${m[1]}\` does not exist`);
      }
    }

    // 2. Edges between skills: by name or by reference. Skills point down, never back.
    const text = [...skill.files.values()].filter((t) => t != null).join("\n");
    const named = [...skills.keys()].filter((other) => other !== name && text.includes(`\`${other}\``));
    edges.set(name, [...new Set([...named, ...outgoing])]);
    if (outgoing.size && !index.includes(FALLBACK_MARK))
      err("SKILL.md", `reads another skill's file but does not say what happens without it: add a line with ${FALLBACK_MARK}`);

    // 3. Knowledge files.
    const knowledge = [...skill.files].filter(([rel, body]) => isKnowledge(rel) && body != null);
    for (const folder of skill.dirs)
      if (folder.startsWith("knowledges") && ![...skill.files.keys()].some((f) => f.startsWith(`${folder}/`))) err(folder, "empty folder");
    if (skill.dirs.has("knowledges") && !knowledge.length) err("knowledges", "no knowledge file");

    const cardTitles = new Map(); // rel -> Set of card titles, for the "cards used" tables
    const titlesOf = new Map();
    for (const [rel, body] of knowledge) {
      const marks = headings(body);
      const h1 = marks.filter((h) => h.level === 1);
      if (h1.length !== 1 || marks[0]?.level !== 1) err(rel, "must open with exactly one # title");
      const secs = sections(body, 2);
      titlesOf.set(rel, secs.map((s) => s.title));
      const seen = new Set();
      for (const s of secs) {
        if (seen.has(slug(s.title))) err(`${rel}:${s.line}`, `"${s.title}" appears twice: an id must name one section`);
        seen.add(slug(s.title));
        catalog.push({ id: sectionId(name, rel, s.anchor), owner: name, path: rel, title: s.title, line: s.line, end: s.end });
      }
      if (!isExample(rel) && body.split(/\s+/).length > MAX_WORDS) err(rel, `over ${MAX_WORDS} words, split it`);
      if (!reached.has(rel)) err(rel, "unreachable: no link path leads to it from SKILL.md");
      else if (!isExample(rel) && !direct.has(rel)) err(rel, "not routed: add a row for it to the table in SKILL.md");
      if (isCardFamily(rel, body)) {
        cardTitles.set(rel, new Set(secs.map((s) => s.title)));
        for (const s of secs) {
          cards += 1;
          for (const mark of ["- ❌ ", "- ✅ "])
            if (s.body.split(mark).length - 1 < PAIRS) err(`${rel}:${s.line}`, `"${s.title}" needs ${PAIRS} lines "${mark}"`);
          for (const part of MUST_HAVE) if (!s.body.includes(part)) err(`${rel}:${s.line}`, `"${s.title}" misses ${part.trim()}`);
        }
      }
    }

    // 3b. Optional aliases sit on a line of their own under a section title: <!-- aliases: a; b -->.
    for (const [rel, body] of knowledge) {
      const marks = headings(body).filter((h) => h.level >= 2);
      const used = new Set();
      for (const l of lines(body)) {
        if (l.code) continue;
        const bare = l.raw.replace(/`[^`]*`/g, "");
        if (!/<!--\s*aliases:/i.test(bare)) continue;
        const where = `${rel}:${l.n}`;
        const m = l.raw.match(/^\s*<!--\s*aliases:\s*(.*?)\s*-->\s*$/i);
        if (!m) {
          err(where, "aliases go on a line of their own: <!-- aliases: one; two -->");
          continue;
        }
        const owner = marks.filter((h) => h.line < l.n).at(-1);
        if (!owner) err(where, "aliases belong under a section title");
        else if (used.has(owner.line)) err(where, `a second aliases line under "${owner.title}"`);
        else used.add(owner.line);
        const list = m[1].split(";").map((a) => a.trim());
        if (list.some((a) => a.length < 2 || a.length > 40)) err(where, "each alias is 2 to 40 characters");
        if (list.length > 8) err(where, "at most 8 aliases a section");
        if (new Set(list.map((a) => a.toLowerCase())).size !== list.length) err(where, "an alias is repeated");
      }
    }

    // 4. A "cards used" row names a card that exists in the file it links to.
    for (const [rel, body] of knowledge) {
      for (const l of lines(body)) {
        if (l.code) continue;
        const m = l.raw.match(/\| \[([^\]]+)\]\(([^)#\s]+\.md)(?:#[^)]*)?\) \|$/);
        if (!m) continue;
        const target = slashed(join(dirname(rel), m[2]));
        const family = cardTitles.get(target);
        if (family && !family.has(m[1])) err(`${rel}:${l.n}`, `no card named "${m[1]}" in ${target}`);
      }
    }

    // 5. SKILL.md routes; it does not list the cards.
    const own = new Set([...titlesOf].flatMap(([rel, titles]) => (cardTitles.has(rel) ? titles : [])));
    for (const l of lines(index)) {
      if (l.code) continue;
      const listed = l.raw.split(/\s·\s|\|/).map((s) => s.trim().replace(/^[^:]{0,30}:\s+/, "")).filter((s) => own.has(s));
      if (listed.length >= 3) err(`SKILL.md:${l.n}`, `lists ${listed.length} cards by name (${listed.slice(0, 3).join(", ")}...): route to the family instead, the titles are the catalog`);
    }

    // 6. JSON in assets must parse.
    for (const rel of skill.rels) {
      if (!rel.startsWith("assets/") || !rel.endsWith(".json")) continue;
      try {
        JSON.parse(readFileSync(join(skill.dir, rel), "utf8"));
      } catch (e) {
        err(rel, `invalid JSON: ${e.message}`);
      }
    }
  }

  const visit = (skill, path) => {
    if (path.includes(skill)) {
      errors.push(`skills point at each other: ${[...path.slice(path.indexOf(skill)), skill].join(" -> ")}`);
      return;
    }
    for (const next of edges.get(skill) ?? []) visit(next, [...path, skill]);
  };
  for (const skill of skills.keys()) visit(skill, []);

  return { errors: [...new Set(errors)], cards, skills: [...skills.keys()], edges, catalog };
}
