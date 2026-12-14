// The front matter of a SKILL.md, read with the `yaml` package (a development dependency: the skills and the installer need none).
// The shipped lookup in skills/zedkit-find has its own small reader for the `name` line; test-metadata.mjs checks that it agrees with this one.
import YAML from "yaml";

const ALLOWED = new Set(["name", "description", "license", "compatibility", "metadata", "allowed-tools"]); // agentskills.io/specification
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The front matter and the body: whole `---` lines, LF or CRLF. */
export function splitFrontMatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== "---") return { error: "the file must start with a line holding only ---" };
  const close = lines.indexOf("---", 1);
  if (close < 0) return { error: "the front matter has no closing line holding only ---" };
  return { head: lines.slice(1, close).join("\n"), body: lines.slice(close + 1).join("\n") };
}

/** { meta, errors, body }: `meta` is the parsed mapping, `errors` are sentences. */
export function parseFrontMatter(text) {
  const split = splitFrontMatter(text);
  if (split.error) return { meta: {}, errors: [split.error], body: "" };
  const doc = YAML.parseDocument(split.head, { uniqueKeys: true, strict: true, version: "1.2" });
  const errors = [...doc.errors, ...doc.warnings].map((e) => `YAML: ${e.message.split("\n")[0]}`);
  if (errors.length) return { meta: {}, errors, body: split.body };
  const meta = doc.toJS();
  if (meta === null || typeof meta !== "object" || Array.isArray(meta)) return { meta: {}, errors: ["the front matter must be a mapping with name and description"], body: split.body };
  for (const key of Object.keys(meta)) if (!ALLOWED.has(key)) errors.push(`unknown key "${key}"`);
  if (typeof meta.name !== "string" || !NAME.test(meta.name) || meta.name.length > 64) errors.push("name must be 1 to 64 lowercase letters, digits and single hyphens");
  if (typeof meta.description !== "string" || !meta.description.trim()) errors.push("description must be a non-empty string");
  return { meta, errors, body: split.body };
}
