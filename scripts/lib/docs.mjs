// The public documents: the two READMEs, docs/, and what they must keep telling the same story as the manifests and
// the install page. It checks structure and stable facts, never whole paragraphs of editorial copy. No dependency.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { headings, links, prose } from "./md.mjs";
import { END, START, inventoryBlock } from "./facts.mjs";
import { SUMMARY, TAGLINE } from "./positioning.mjs";
import { render } from "./site.mjs";

export const READMES = { en: "README.md", fr: "README.fr.md" };

/** The level-2 sections, in order, by GitHub anchor. */
export const SECTIONS = {
  en: ["why-zedkit", "installation", "usage", "knowledge", "how-it-works", "what-zedkit-cannot-know", "contributing", "license"],
  fr: ["pourquoi-zedkit-", "installation", "utilisation", "connaissances", "fonctionnement", "ce-que-zedkit-ne-sait-pas", "contribuer", "licence"],
};

/** Commands a reader is told to run: each must still be in the text (test-dist.mjs and test-docs.mjs run them). */
export const README_COMMANDS = ["/plugin marketplace add zedtech-fr/zedkit", "/plugin install zedkit@zedkit", "--target codex", "--target cursor", "--dir", "--dry-run", "scripts/build-plugins.mjs"];
export const INSTALL_DOC_COMMANDS = ["scripts/build-site.mjs", "SHA256SUMS", ".sha256", "/plugin marketplace add ./zedkit"];

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

/** Every Markdown file of docs/. */
export const docFiles = (root) => (existsSync(join(root, "docs")) ? walk(join(root, "docs")).filter((p) => p.endsWith(".md")).sort() : []);

const INVENTORY = /<!-- zedkit:inventory:start -->[\s\S]*?<!-- zedkit:inventory:end -->/;

/** The README text with its inventory block regenerated, or null when the markers are missing. */
export const withInventory = (text, lang, f) => (INVENTORY.test(text) ? text.replace(INVENTORY, () => inventoryBlock(lang, f)) : null);

/** Every local link and anchor of the public documents must resolve. */
export function linkErrors(root) {
  const errors = [];
  const files = [...Object.values(READMES).map((n) => join(root, n)), join(root, "AGENTS.md"), join(root, "CONTRIBUTING.md"), ...docFiles(root)];
  for (const path of files) {
    if (!existsSync(path)) continue;
    const name = relative(root, path).replaceAll("\\", "/");
    const text = readFileSync(path, "utf8");
    for (const link of links(text)) {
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

/** What must hold in both READMEs, apart from the inventory counts (those are refreshed by `check.mjs --write`). */
export function docErrors(root, skills) {
  const errors = [];
  const texts = {};
  for (const [lang, name] of Object.entries(READMES)) {
    const path = join(root, name);
    if (!existsSync(path)) {
      errors.push(`${name}: missing`);
      continue;
    }
    texts[lang] = readFileSync(path, "utf8");
  }
  const targetsOf = (text) => new Set(links(text).filter((l) => !/^(https?:|mailto:)/.test(l.target) && l.path).map((l) => l.path));

  for (const [lang, text] of Object.entries(texts)) {
    const name = READMES[lang];
    const top = text.split("\n").slice(0, 8).join("\n");
    for (const n of Object.values(READMES)) if (!top.includes(`](${n})`)) errors.push(`${name}: the language navigation near the top must link ${n}`);

    const marks = headings(text);
    const h2 = marks.filter((h) => h.level === 2).map((h) => h.anchor);
    if (JSON.stringify(h2) !== JSON.stringify(SECTIONS[lang])) errors.push(`${name}: the sections must be, in order: ${SECTIONS[lang].join(", ")} (found ${h2.join(", ")})`);
    const seen = new Set();
    for (const h of marks) {
      const key = h.anchor.replace(/-\d+$/, "");
      if (h.anchor !== key && seen.has(key)) errors.push(`${name}:${h.line}: heading "${h.title}" appears twice`);
      seen.add(key);
    }
    if (marks.some((h) => /philosoph/i.test(h.title))) errors.push(`${name}: no standalone philosophy section`);
    if (!text.includes(TAGLINE[lang])) errors.push(`${name}: the tagline differs from scripts/lib/positioning.mjs`);
    if (!text.includes(SUMMARY[lang])) errors.push(`${name}: the product summary differs from scripts/lib/positioning.mjs`);
    if (!INVENTORY.test(text)) errors.push(`${name}: the inventory markers ${START} and ${END} are missing`);
    const words = prose(text);
    if (/(?<![-\w])we\b|\bour team\b|(?<![/\w])nous\b|\bnotre équipe\b/i.test(words)) errors.push(`${name}: the project is one person's: say "I" or "ZedKit", never "we" or "nous"`);
    if (/Piveteau|newsletter/i.test(words)) errors.push(`${name}: no signature, biography or newsletter`);
    for (const command of README_COMMANDS) if (!text.includes(command)) errors.push(`${name}: the install command "${command}" is missing`);
    for (const skill of skills) if (!text.includes(`(skills/${skill}/SKILL.md)`)) errors.push(`${name}: ${skill} is not listed`);
    for (const path of docFiles(root)) {
      const rel = relative(root, path).replaceAll("\\", "/");
      if (!text.includes(`](${rel}`)) errors.push(`${name}: ${rel} is not linked`);
    }
  }

  if (texts.en && texts.fr) {
    const [a, b] = [targetsOf(texts.en), targetsOf(texts.fr)];
    for (const t of a) if (!b.has(t)) errors.push(`README.fr.md: does not link ${t}, which README.md links`);
    for (const t of b) if (!a.has(t)) errors.push(`README.md: does not link ${t}, which README.fr.md links`);
  }

  const install = join(root, "docs/installation.md");
  const installText = existsSync(install) ? readFileSync(install, "utf8") : "";
  for (const command of INSTALL_DOC_COMMANDS) if (!installText.includes(command)) errors.push(`docs/installation.md: "${command}" is missing`);

  // The install page says the same product in both languages.
  for (const lang of ["en", "fr"]) {
    try {
      const html = render(root, lang);
      for (const [label, wanted] of [["tagline", TAGLINE[lang]], ["summary", SUMMARY[lang]]]) if (!html.includes(wanted)) errors.push(`install page (${lang}): the ${label} differs from scripts/lib/positioning.mjs`);
    } catch (e) {
      errors.push(`install page (${lang}): ${e.message}`);
    }
  }
  return errors;
}
