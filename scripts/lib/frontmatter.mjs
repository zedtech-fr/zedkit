// The front matter of a SKILL.md, read without a dependency.
//
// This is deliberately STRICTER than YAML: one `key: value` per line, a value that is a plain, "double-quoted" or
// 'single-quoted' one-line string, and nothing else. Every file this reader accepts is valid YAML for any standard
// parser, and the value means the same thing in both. It does not prove that, though: `scripts/validate-skills-yaml.mjs`
// parses the sources and the built packages with a real YAML parser (a development dependency) and is the check
// that decides. This one runs everywhere, offline, in the installer's tests and in `check.mjs`.
//
// Why a plain value is limited: in YAML, `: ` or ` #` inside an unquoted value ends the value or starts a comment or a
// mapping, so the file stops being valid. Quote the value, or write the sentence another way.

const KEY = /^([A-Za-z][A-Za-z0-9_-]*):(?:[ \t]+(.*))?$/;
const PLAIN_START = /^[-?:,[\]{}#&*!|>'"%@`]/; // an indicator at the start of a plain value changes what it means
const NOT_A_STRING = /^(true|false|null|yes|no|on|off|y|n|~|[-+]?(\d[\d_]*\.?\d*|\.\d+)([eE][-+]?\d+)?|0x[0-9a-fA-F]+|0o[0-7]+)$/i;

/** Split a file into its front matter lines and its body. Delimiters are whole lines, LF or CRLF. */
export function splitFrontMatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== "---") return { error: "the file must start with a line holding only ---" };
  const close = lines.indexOf("---", 1);
  if (close < 0) return { error: "the front matter has no closing line holding only ---" };
  return { head: lines.slice(1, close), body: lines.slice(close + 1).join("\n"), headStart: 2 };
}

/** One value: { value } or { error }. */
function readValue(raw) {
  const v = raw.trimEnd();
  if (v === "") return { error: "is empty" };
  const quote = v[0];
  if (quote === '"' || quote === "'") {
    let out = "";
    let i = 1;
    for (; i < v.length; i += 1) {
      const c = v[i];
      if (quote === '"' && c === "\\") {
        const n = v[i + 1];
        if (n === undefined) return { error: "ends inside an escape" };
        if (!['"', "\\", "/", "n", "t"].includes(n)) return { error: `uses the escape \\${n}, which this reader does not decode: write the character itself` };
        out += n === "n" ? "\n" : n === "t" ? "\t" : n;
        i += 1;
      } else if (c === quote) {
        if (quote === "'" && v[i + 1] === "'") {
          out += "'";
          i += 1;
        } else break;
      } else out += c;
    }
    if (i >= v.length) return { error: `has an opening ${quote} that is never closed` };
    const rest = v.slice(i + 1);
    if (rest.trim() && !/^\s+#/.test(rest)) return { error: `has text after the closing ${quote}, or a # not preceded by a space` };
    if (out.trim() === "") return { error: "is empty" };
    return { value: out };
  }
  if (PLAIN_START.test(v)) return { error: `starts with "${v[0]}", which YAML reads as syntax: put the value in quotes` };
  if (v.includes(": ") || v.endsWith(":")) return { error: 'contains ": " (or ends with ":"), which YAML reads as a new mapping: put the value in quotes or rephrase' };
  if (/\s#/.test(v)) return { error: 'contains " #", which YAML reads as a comment: put the value in quotes or rephrase' };
  if (NOT_A_STRING.test(v)) return { error: `reads as a YAML boolean, number or null, not as text: put it in quotes` };
  return { value: v };
}

/** { meta, errors, body }. `meta` holds the string values read; `errors` are sentences, with the line when it is known. */
export function parseFrontMatter(text) {
  const split = splitFrontMatter(text);
  if (split.error) return { meta: {}, errors: [split.error], body: "" };
  const meta = {};
  const errors = [];
  split.head.forEach((line, i) => {
    const where = `line ${split.headStart + i} of the file`;
    if (line.trim() === "") return;
    if (/^\s/.test(line)) return errors.push(`${where}: a value must sit on one line, after its key (no continuation line, no indentation)`);
    if (line.startsWith("#")) return;
    const m = line.match(KEY);
    if (!m) return errors.push(`${where}: expected "key: value"`);
    const [, key, raw = ""] = m;
    if (Object.hasOwn(meta, key)) return errors.push(`${where}: the key "${key}" appears twice`);
    const read = readValue(raw);
    if (read.error) return errors.push(`${where}: the value of "${key}" ${read.error}`);
    meta[key] = read.value;
  });
  return { meta, errors, body: split.body };
}
