// The strict check of SKILL.md front matter: a real YAML parser on the sources and on the bytes of the built packages.
// Development only: it needs the `yaml` package (devDependency, version pinned and locked). The skills, the scripts
// inside them and the installer never import this file. Without the package it fails with what to do; it never skips.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { splitFrontMatter } from "./frontmatter.mjs";
import { packages, versionOf } from "./dist.mjs";
import { readZip, sha256 } from "./zip.mjs";

export class MissingParser extends Error {}

/** The YAML parser, or a MissingParser that says what to do. */
export async function loadYaml() {
  try {
    const mod = await import("yaml");
    return mod.default ?? mod;
  } catch (cause) {
    if (cause?.code !== "ERR_MODULE_NOT_FOUND" && cause?.code !== "MODULE_NOT_FOUND") throw cause;
    throw new MissingParser(
      "The strict YAML check needs the `yaml` package, a development dependency of this repository (never of the skills).\n" +
        "Run `npm ci` in the repository root, then run this command again. The check is not skipped: nothing was validated.",
    );
  }
}

const ALLOWED = new Set(["name", "description", "license", "compatibility", "metadata", "allowed-tools"]); // agentskills.io/specification
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

/** Parse the front matter of one SKILL.md, from its bytes. Returns { name, description } or { errors }. */
export function strictFront(YAML, bytes, folder) {
  const errors = [];
  let text;
  try {
    text = decoder.decode(bytes);
  } catch {
    return { errors: ["the file is not valid UTF-8"] };
  }
  if (text.charCodeAt(0) === 0xfeff) return { errors: ["the file starts with a byte order mark: the front matter must start the file"] };
  const split = splitFrontMatter(text);
  if (split.error) return { errors: [split.error] };
  const doc = YAML.parseDocument(split.head.join("\n"), { uniqueKeys: true, strict: true, version: "1.2", prettyErrors: true });
  for (const issue of [...doc.errors, ...doc.warnings]) {
    const at = issue.linePos?.[0]?.line ? ` (line ${issue.linePos[0].line + 1} of the file)` : "";
    errors.push(`YAML: ${issue.message.split("\n")[0]}${at}`);
  }
  if (errors.length) return { errors };
  const data = doc.toJS();
  if (data === null || typeof data !== "object" || Array.isArray(data)) return { errors: ["the front matter must be a mapping with name and description"] };
  for (const key of Object.keys(data)) if (!ALLOWED.has(key)) errors.push(`unknown key "${key}"`);
  const { name, description } = data;
  if (typeof name !== "string" || !name.trim()) errors.push("name must be a non-empty string");
  else {
    if (!NAME.test(name) || name.length > 64) errors.push(`name "${name}" must be 1 to 64 lowercase letters, digits and single hyphens`);
    if (name !== folder) errors.push(`name "${name}" is not the folder name "${folder}"`);
  }
  if (typeof description !== "string" || !description.trim()) errors.push("description must be a non-empty string");
  else if (description.length > 1024) errors.push(`description is ${description.length} characters, 1024 at most`);
  return errors.length ? { errors } : { name, description };
}

/** The skills of a tree: [{ name, bytes }] from skills/<name>/SKILL.md. */
function sourceSkills(root) {
  const dir = join(root, "skills");
  return readdirSync(dir)
    .filter((n) => statSync(join(dir, n)).isDirectory())
    .sort()
    .map((name) => ({ name, bytes: existsSync(join(dir, name, "SKILL.md")) ? readFileSync(join(dir, name, "SKILL.md")) : null }));
}

/** Where each package keeps the skills, by file name. */
const PREFIX = (fileName) => (/^ZedKit-Skills-/.test(fileName) ? "" : "skills/");

/**
 * Validate the sources and, when `dist` is given, the packages in it.
 * Returns { errors, notes } (sentences). `requireDist` makes a missing package an error.
 */
export function validateStrict(YAML, { root, dist = null, requireDist = false }) {
  const errors = [];
  const notes = [];
  const fail = (where, message) => errors.push(`${where}: ${message}`);

  const sources = new Map(); // name -> { bytes, name, description }
  for (const s of sourceSkills(root)) {
    if (!s.bytes) {
      fail(`skills/${s.name}`, "no SKILL.md");
      continue;
    }
    const r = strictFront(YAML, s.bytes, s.name);
    if (r.errors) r.errors.forEach((e) => fail(`skills/${s.name}/SKILL.md`, e));
    else sources.set(s.name, { bytes: s.bytes, ...r });
  }
  const folders = new Set(sourceSkills(root).map((s) => s.name));
  notes.push(`sources: ${sources.size} skills, front matter parsed`);
  if (new Set([...sources.values()].map((s) => s.name)).size !== sources.size) fail("skills", "two skills share a name");

  if (!dist) return { errors, notes };
  if (!existsSync(dist)) {
    if (requireDist) fail(dist, "no such folder: build the packages first (node scripts/build-plugins.mjs)");
    return { errors, notes };
  }

  const built = packages(root).map((p) => p.fileName);
  const files = readdirSync(dist).filter((n) => statSync(join(dist, n)).isFile());
  const expected = new Set([...built, ...built.map((n) => `${n}.sha256`), "SHA256SUMS"]);
  for (const name of expected) if (!files.includes(name)) fail(`${dist}/${name}`, "missing");
  for (const name of files)
    if (/\.zip$|\.sha256$|^SHA256SUMS$/.test(name) && !expected.has(name))
      fail(`${dist}/${name}`, "not an expected artifact, and the release would publish it unverified");

  const sums = new Map();
  for (const fileName of built) {
    const path = join(dist, fileName);
    if (!files.includes(fileName)) continue;
    const bytes = readFileSync(path);
    sums.set(fileName, sha256(bytes));
    let entries;
    try {
      entries = readZip(bytes);
    } catch (e) {
      fail(fileName, `not a readable ZIP (${e.message})`);
      continue;
    }
    const prefix = PREFIX(fileName);
    const found = new Map();
    for (const e of entries) {
      if (!/(^|\/)SKILL\.md$/.test(e.name)) continue;
      if (found.has(e.name)) fail(fileName, `${e.name} appears twice`);
      found.set(e.name, e);
    }
    for (const name of sources.keys()) {
      const path = `${prefix}${name}/SKILL.md`;
      const entry = found.get(path);
      if (!entry) {
        fail(fileName, `${path} is missing`);
        continue;
      }
      const r = strictFront(YAML, entry.data, name);
      if (r.errors) {
        r.errors.forEach((e) => fail(`${fileName}:${path}`, e));
        continue;
      }
      const source = sources.get(name);
      if (r.name !== source.name) fail(`${fileName}:${path}`, `name "${r.name}" differs from the source "${source.name}"`);
      if (r.description !== source.description) fail(`${fileName}:${path}`, "the decoded description differs from the source");
      if (!entry.data.equals(source.bytes)) fail(`${fileName}:${path}`, "the file differs from skills/ byte for byte");
    }
    for (const path of found.keys()) {
      const rest = path.slice(prefix.length);
      if (!path.startsWith(prefix) || !folders.has(rest.replace(/\/SKILL\.md$/, "")) || rest.split("/").length !== 2)
        fail(fileName, `${path} is not a skill of this repository, or sits under the wrong path`);
    }
    notes.push(`${fileName}: ${found.size} SKILL.md entries, front matter parsed from the package bytes`);
  }

  // What the release publishes is what was checked: the sums on disk are the sums of these bytes.
  if (files.includes("SHA256SUMS")) {
    const listed = readFileSync(join(dist, "SHA256SUMS"), "utf8").split("\n").filter(Boolean);
    const want = built.map((n) => `${sums.get(n)}  ${n}`);
    if (listed.length !== want.length || listed.some((line, i) => line !== want[i])) fail(`${dist}/SHA256SUMS`, "does not list the packages in the folder with their sums");
  }
  for (const fileName of built)
    if (sums.has(fileName) && files.includes(`${fileName}.sha256`) && readFileSync(join(dist, `${fileName}.sha256`), "utf8") !== `${sums.get(fileName)}  ${fileName}\n`)
      fail(`${dist}/${fileName}.sha256`, "does not match the package");
  notes.push(`dist: ${built.length} packages for ${versionOf(root)}, sums match the bytes`);
  return { errors, notes };
}
