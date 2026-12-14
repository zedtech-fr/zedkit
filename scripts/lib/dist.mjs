// What goes into a release: the plugin packages, built the same way every time, and the checks that keep
// their manifests in line with VERSION. No dependency.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { createZip, sha256 } from "./zip.mjs";
import { CHATGPT_LONG, KEYWORDS, LONG, PROMPTS, SHORT } from "./positioning.mjs";

export const REPO = "zedtech-fr/zedkit";
const JUNK = /(^|\/)(\.DS_Store|__pycache__|node_modules|\.git)(\/|$)|\.pyc$/;

export const versionOf = (root) => readFileSync(join(root, "VERSION"), "utf8").trim();
const json = (root, rel) => JSON.parse(readFileSync(join(root, rel), "utf8"));

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

/** Every file of the skills, as { name, data, mode }, names relative to `prefix`. */
export function skillFiles(root, prefix = "skills/") {
  const base = join(root, "skills");
  return walk(base)
    .map((path) => relative(base, path).split(sep).join("/"))
    .filter((rel) => !JUNK.test(rel))
    .map((rel) => {
      const data = readFileSync(join(base, rel));
      return { name: `${prefix}${rel}`, data, mode: data.subarray(0, 2).toString() === "#!" ? 0o755 : 0o644 };
    });
}

const file = (root, rel, name = rel) => ({ name, data: readFileSync(join(root, rel)), mode: 0o644 });

/** The three packages, as { fileName, entries }. */
export function packages(root) {
  const v = versionOf(root);
  return [
    {
      fileName: `ZedKit-ChatGPT-${v}.zip`,
      entries: [...skillFiles(root), file(root, "distribution/chatgpt/plugin.json", "plugin.json"), file(root, "assets/zedtech.svg"), file(root, "LICENSE")],
    },
    {
      fileName: `ZedKit-Claude-${v}.zip`,
      entries: [...skillFiles(root), file(root, ".claude-plugin/plugin.json"), file(root, "LICENSE")],
    },
    {
      // The skills folders alone: unzip into ~/.agents/skills (Codex) or into any agent's skills folder.
      fileName: `ZedKit-Skills-${v}.zip`,
      entries: [...skillFiles(root, ""), file(root, "LICENSE", "ZEDKIT-LICENSE")],
    },
  ];
}

/** Build every package. Returns [{ fileName, zip, sha256, size, entries }], without writing anything. */
export function buildAll(root) {
  return packages(root).map((p) => {
    const zip = createZip(p.entries);
    return { fileName: p.fileName, zip, sha256: sha256(zip), size: zip.length, entries: p.entries.map((e) => e.name).sort() };
  });
}

export const sumsFor = (built) => `${built.map((b) => `${b.sha256}  ${b.fileName}`).join("\n")}\n`;

/** The sum of one package alone, in the format `shasum -a 256 -c` reads. It is published next to the package as <name>.sha256. */
export const sumFileFor = (b) => `${b.sha256}  ${b.fileName}\n`;

/** Problems between VERSION, the manifests and the marketplace. */
export function consistency(root) {
  const errors = [];
  const say = (m) => errors.push(`distribution: ${m}`);
  if (!existsSync(join(root, "VERSION"))) return ["distribution: VERSION is missing"];
  const v = versionOf(root);
  if (!/^\d+\.\d+\.\d+$/.test(v)) say(`VERSION "${v}" is not x.y.z`);
  const read = (rel) => {
    try {
      return json(root, rel);
    } catch (e) {
      say(`${rel}: ${e.message}`);
      return null;
    }
  };
  const claude = read(".claude-plugin/plugin.json");
  const cursor = read(".cursor-plugin/plugin.json");
  const market = read(".claude-plugin/marketplace.json");
  const chat = read("distribution/chatgpt/plugin.json");
  for (const [rel, m] of [[".claude-plugin/plugin.json", claude], [".cursor-plugin/plugin.json", cursor], ["distribution/chatgpt/plugin.json", chat]]) {
    if (!m) continue;
    if (m.name !== "zedkit") say(`${rel}: name must be zedkit`);
    if (m.version !== v) say(`${rel}: version ${m.version} is not VERSION ${v}`);
    if (m.license !== "MIT") say(`${rel}: license must be MIT`);
    if (m.repository !== `https://github.com/${REPO}`) say(`${rel}: repository must be https://github.com/${REPO}`);
  }
  // The public wording is shared: one source (positioning.mjs), checked here, so a surface cannot drift alone.
  const same = (rel, field, got, want) => JSON.stringify(got) === JSON.stringify(want) || say(`${rel}: ${field} differs from scripts/lib/positioning.mjs`);
  for (const [rel, m] of [[".claude-plugin/plugin.json", claude], [".cursor-plugin/plugin.json", cursor], ["distribution/chatgpt/plugin.json", chat]]) {
    if (!m) continue;
    same(rel, "description", m.description, LONG.en);
    same(rel, "keywords", m.keywords, KEYWORDS);
  }
  if (chat) {
    const ui = chat.extensions?.["com.openai"]?.interface ?? {};
    same("chatgpt plugin.json", "shortDescription", ui.shortDescription, SHORT.en);
    same("chatgpt plugin.json", "longDescription", ui.longDescription, CHATGPT_LONG);
    same("chatgpt plugin.json", "defaultPrompt", ui.defaultPrompt, PROMPTS.en);
  }
  if (market) {
    same("marketplace.json", "metadata.description", market.metadata?.description, SHORT.en);
    for (const entry of market.plugins ?? []) same("marketplace.json", `plugin ${entry.name} description`, entry.description, SHORT.en);
  }
  if (chat) {
    if (chat.$schema !== "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json") say("chatgpt plugin.json: $schema");
    if (!/^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(chat.name ?? "") || chat.name.length > 64) say("chatgpt plugin.json: name does not match the schema");
    for (const key of ["logo", "composerIcon"]) {
      const p = chat.extensions?.["com.openai"]?.interface?.[key];
      if (!p || !existsSync(join(root, "assets", p.replace(/^\.\/assets\//, "")))) say(`chatgpt plugin.json: ${key} does not point at assets/`);
    }
  }
  // The Cursor plugin is the repository root itself: skills are found in skills/ by folder, so the manifest names no path.
  // Only fields the Cursor plugin reference documents; a path would have to be relative and stay inside the plugin.
  if (cursor) {
    const KNOWN = ["name", "version", "description", "author", "homepage", "repository", "license", "keywords", "logo", "skills"];
    for (const key of Object.keys(cursor)) if (!KNOWN.includes(key)) say(`.cursor-plugin/plugin.json: ${key} is not a field this repository uses`);
    for (const key of ["logo", "skills"]) for (const p of [cursor[key]].flat().filter(Boolean)) if (/^\/|\.\.|^[A-Za-z]:/.test(p) || !existsSync(join(root, p))) say(`.cursor-plugin/plugin.json: ${key} "${p}" must be a relative path to something that exists`);
    if (!/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(cursor.name ?? "")) say(".cursor-plugin/plugin.json: name must be lowercase kebab-case");
  }
  if (market) {
    if (!market.name || !market.owner?.name || !Array.isArray(market.plugins)) say("marketplace.json: needs name, owner.name and plugins");
    else {
      const entry = market.plugins.find((p) => p.name === claude?.name);
      if (!entry) say("marketplace.json: no plugin entry named like plugin.json");
      else if (entry.source !== "./") say('marketplace.json: the plugin lives at the repository root: source must be "./"');
      if (market.metadata?.version !== v) say(`marketplace.json: metadata.version is not VERSION ${v}`);
    }
  }
  return errors;
}
