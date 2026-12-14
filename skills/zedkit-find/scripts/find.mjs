#!/usr/bin/env node
// zedkit-find: find the ZedKit knowledge that fits a problem described in someone's own words.
// Read only, offline, no dependency, no model, no network. Node 18 or later.
//
//   node find.mjs search --query "empty results after filtering" [--also "..."] [--owner zedkit-ux] [--kind technique] [--limit 3] [--json]
//   node find.mjs show --id "<id from search>" [--offset N] [--max-chars N] [--json]
//   node find.mjs --help
//
// It reads only the recognised zedkit-* skill folders next to this one (knowledges/, review.md, references/).
// It never runs anything found in them, follows no symbolic link, and keeps no query.
import { lstatSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const SKILLS_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CAVEAT =
  "A match means the passage is related to your words. It does not prove the passage is true, that the technique works, or anything about your project.";
const MAX_FILE = 1_000_000;
const MAX_QUERY = 600;
const EXIT = { ok: 0, usage: 2, id: 3, owner: 4, target: 5, read: 6 };

// ---- Words ----------------------------------------------------------------------------------------------------

const EN = "a an the of to in on at by for from and or but if as is are was were be been being it its this that these those with without into over under about than then so such after before between during while until since i me my you your we our they their he she his her what which who whom when where why how do does did done not no nor never can could should would will shall may might must have has had there here also just very more most some any each all both few other another again still only own same too up down out off per via vs d t s ll re ve m";
const FR = "le la les un une des du de d l et ou mais donc or ni car ne pas plus jamais sans ni est sont etait ete etre avoir a ai as avons avez ont au aux en dans sur sous par pour avec chez vers ce cet cette ces se sa son ses leur leurs mon ma mes ton ta tes notre nos votre vos je tu il elle on nous vous ils elles que qui quoi dont ou y qu c s n m j t comment pourquoi quand quel quelle quels quelles apres avant pendant tres peu fait faire peut doit dois faut toujours encore deja aussi meme tout tous toute toutes autre autres si lui eux";
// Words that carry no topic in everyday requests: question words, time words, quantities, "thing". Not domain words.
const WEAK = "many much today really thing things lot lots anything something nothing combien aujourd hui maintenant demain hier plusieurs rien chose choses quelque quelques quelqu vraiment beaucoup";
const STOP = new Set(`${EN} ${FR} ${WEAK}`.split(/\s+/));

const fold = (s) =>
  s.normalize("NFKD").replace(/\p{M}+/gu, "").toLowerCase().replace(/[’‘´`']/g, " ");

/** Light suffix stripping for English and French plurals and verb endings. Not a full stemmer. */
export function stem(word) {
  if (word.length < 4 || /\d/.test(word)) return word;
  let s = word;
  if (s.endsWith("ies") && s.length > 4) s = `${s.slice(0, -3)}y`;
  else if (s.endsWith("sses")) s = s.slice(0, -2);
  else if (s.endsWith("s") && !/(ss|us|is)$/.test(s)) s = s.slice(0, -1);
  if (s.endsWith("ing") && s.length > 5) s = s.slice(0, -3);
  else if (s.endsWith("ed") && s.length > 4) s = s.slice(0, -2);
  if (s.length > 4 && s.endsWith("e")) s = s.slice(0, -1);
  return s;
}

const EN_SET = new Set(EN.split(/\s+/));
const FR_ONLY = new Set(FR.split(/\s+/).filter((w) => !EN_SET.has(w)));
const EN_ONLY = new Set(EN.split(/\s+/).filter((w) => !new Set(FR.split(/\s+/)).has(w)));

/** A request is read as French when it carries accents or more French function words than English ones. */
export function isFrench(text) {
  if (/[àâçéèêëîïôùûœ]/i.test(text)) return true;
  const ws = fold(text).match(/[a-z]+/g) ?? [];
  return ws.filter((w) => FR_ONLY.has(w)).length > ws.filter((w) => EN_ONLY.has(w)).length;
}

/** French verb endings the English stemmer does not know: "passent" and "passe" meet, so do "corriger" and "corrige". */
export function stemFr(word) {
  if (word.length < 6 || /\d/.test(word)) return word;
  const s = word.replace(/(ent|er)$/, "");
  return s.length >= 4 ? s : word;
}

/** Stems of the meaningful words. A hyphenated compound gives its parts and the joined word. */
export function tokenize(text, { keepStop = false } = {}) {
  const out = [];
  for (const m of fold(text).matchAll(/[\p{L}\p{N}]+(?:[-‐‑][\p{L}\p{N}]+)*/gu)) {
    const parts = m[0].split(/[-‐‑]/);
    const words = parts.length > 1 ? [...parts, parts.join("")] : parts;
    for (const w of words) {
      if (w.length < 2 && !/\d/.test(w)) continue;
      if (!keepStop && STOP.has(w)) continue;
      out.push(stem(w));
    }
  }
  return out;
}

// ---- Reading the corpus ---------------------------------------------------------------------------------------

const slug = (title) =>
  title.toLowerCase().replace(/`/g, "").replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");

/**
 * The `name` a SKILL.md declares, or why it cannot be read. This is a small, deliberate subset of YAML: the front matter
 * between two lines holding only `---` (LF or CRLF), exactly one `name:` line, whose value is plain, "double-quoted" or
 * 'single-quoted' on that one line, optionally followed by a `# comment` after a closing quote. It is the same subset as
 * scripts/lib/frontmatter.mjs in the repository (its tests prove the two agree, and that a real YAML parser agrees with
 * both), so what the repository's checks accept is found here, and what they refuse is skipped here. Nothing is repaired.
 */
export function declaredName(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== "---") return { error: "the front matter does not start with a line holding only ---" };
  const end = lines.indexOf("---", 1);
  if (end < 0) return { error: "the front matter has no closing line holding only ---" };
  const declared = lines.slice(1, end).filter((l) => /^name:(\s|$)/.test(l));
  if (declared.length === 0) return { error: "it declares no name" };
  if (declared.length > 1) return { error: "it declares its name more than once" };
  const raw = declared[0].slice("name:".length).trim();
  const quote = raw[0];
  if (quote === '"' || quote === "'") {
    let value = "";
    let i = 1;
    for (; i < raw.length; i += 1) {
      const c = raw[i];
      if (quote === '"' && c === "\\") {
        const next = raw[i + 1];
        if (!['"', "\\", "/", "n", "t"].includes(next ?? "")) return { error: "its name uses an escape this reader does not decode" };
        value += next === "n" ? "\n" : next === "t" ? "\t" : next;
        i += 1;
      } else if (c === quote) {
        if (quote === "'" && raw[i + 1] === "'") {
          value += "'";
          i += 1;
        } else break;
      } else value += c;
    }
    if (i >= raw.length) return { error: "its name has a quote that is never closed" };
    const rest = raw.slice(i + 1);
    if (rest.trim() && !/^\s+#/.test(rest)) return { error: "its name has text after the closing quote, or a # not preceded by a space" };
    return value.trim() ? { name: value } : { error: "its name is empty" };
  }
  if (!raw) return { error: "its name is empty" };
  // A plain value: YAML reads `: ` and ` #` as syntax, an indicator at the start as syntax, and true, 007 or ~ as not text.
  if (/^[-?:,[\]{}#&*!|>'"%@`]/.test(raw) || raw.includes(": ") || raw.endsWith(":") || /\s#/.test(raw)) return { error: "its name is not a plain value YAML reads as text" };
  if (/^(true|false|null|yes|no|on|off|y|n|~|[-+]?(\d[\d_]*\.?\d*|\.\d+)([eE][-+]?\d+)?|0x[0-9a-fA-F]+|0o[0-7]+)$/i.test(raw)) return { error: "its name is not a plain value YAML reads as text" };
  return { name: raw };
}

/** Every recognised skill folder: zedkit-<letters>, a real folder, with a SKILL.md that declares this very name. */
export function discover(root = SKILLS_ROOT) {
  const owners = new Map();
  const warnings = [];
  let names = [];
  try {
    names = readdirSync(root).filter((n) => /^zedkit-[a-z]+$/.test(n)).sort();
  } catch {
    return { owners, warnings: [`cannot read ${root}`] };
  }
  for (const name of names) {
    const dir = join(root, name);
    try {
      const st = lstatSync(dir);
      if (st.isSymbolicLink() || !st.isDirectory()) {
        warnings.push(`${name}: not a plain folder, skipped`);
        continue;
      }
      const entry = lstatSync(join(dir, "SKILL.md"));
      if (!entry.isFile()) continue;
      const declared = declaredName(readFileSync(join(dir, "SKILL.md"), "utf8"));
      if (declared.name !== name) {
        warnings.push(`${name}: SKILL.md does not name this folder (${declared.error ?? `it declares "${declared.name}"`}), skipped`);
        continue;
      }
      owners.set(name, dir);
    } catch {
      /* no SKILL.md: not a skill */
    }
  }
  return { owners, warnings };
}

const indexable = (rel) => (rel.startsWith("knowledges/") && rel.endsWith(".md")) || rel === "review.md" || (/^references\/[^/]+\.md$/.test(rel));

/** The Markdown files that belong in the index, found without following any symbolic link. */
function filesOf(dir, warnings) {
  const out = [];
  const visit = (d, prefix) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${e.name}` : e.name;
      if (e.isSymbolicLink()) {
        warnings.push(`${rel}: symbolic link, skipped`);
      } else if (e.isDirectory()) {
        if (rel === "knowledges" || rel.startsWith("knowledges/") || rel === "references") visit(join(d, e.name), rel);
      } else if (e.isFile() && indexable(rel)) out.push(rel);
    }
  };
  visit(dir, "");
  return out.sort();
}

function parseHeadings(lines) {
  const heads = [];
  const seen = new Map();
  let fence = null;
  lines.forEach((raw, i) => {
    const open = raw.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (fence) {
      const close = raw.match(/^\s{0,3}(`{3,}|~{3,})\s*$/);
      if (close && close[1][0] === fence[0] && close[1].length >= fence.length) fence = null;
      return;
    }
    if (open) {
      fence = open[1];
      return;
    }
    const m = raw.match(/^(#{1,3})\s+(.+?)\s*#*\s*$/);
    if (!m) return;
    const base = slug(m[2]);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    heads.push({ level: m[1].length, title: m[2], line: i + 1, anchor: n ? `${base}-${n}` : base });
  });
  return heads;
}

const BAD = /^\s*[-*]\s*❌/;
const ALIAS_LINE = /^\s*<!--\s*aliases:\s*(.*?)\s*-->\s*$/i; // a whole line of its own, never in running text
const words = (s) => s.split(/\s+/).filter(Boolean).length;

function kindOf(path, title, body) {
  if (/(^|\/)examples\//.test(path)) return "example";
  if (/(^|\/)limits\.md$/.test(path) || /^(never|legal floor|rules|before you ship)$/i.test(title)) return "rule";
  if (body.includes("**Use it when**") || body.includes("**Not when**")) return "technique";
  return "explanation";
}

function plain(line) {
  return line
    .replace(/<!--.*?-->/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/^\s*[-*>]\s+/, "")
    .trim();
}

function previewOf(lines) {
  let inFence = false;
  for (const raw of lines) {
    if (/^\s*```/.test(raw)) inFence = !inFence;
    if (inFence || /^\s*```/.test(raw)) continue;
    const t = raw.trim();
    if (!t || /^#{1,6}\s/.test(t) || BAD.test(raw) || /^<!--/.test(t) || /^\*Evidence/.test(t) || /^\|?[-:| ]+\|?$/.test(t)) continue;
    if (/^[-*]\s*✅/.test(t)) continue;
    if (t.startsWith("|")) {
      const cells = t.split("|").map((c) => plain(c)).filter(Boolean);
      return `Table: ${cells.join(" / ")}`.slice(0, 200);
    }
    const p = plain(t);
    if (!p) continue;
    return p.length > 200 ? `${p.slice(0, 197).trimEnd()}…` : p;
  }
  return "";
}

/** Sections of one file: its intro, each "##", and each "###" when a "##" has several. */
export function chunksOf(owner, path, text) {
  const lines = text.split("\n");
  const heads = parseHeadings(lines);
  const h1 = heads.find((h) => h.level === 1)?.title ?? path;
  const out = [];
  const take = (start, end, title, anchor, level, parents) => {
    const slice = lines.slice(start - 1, end);
    const body = slice.slice(start === 1 || level === 1 ? 0 : 1).join("\n");
    const alias = slice.flatMap((l) => (l.match(ALIAS_LINE)?.[1] ?? "").split(";").map((a) => a.trim()).filter(Boolean));
    const shown = slice.filter((l) => !ALIAS_LINE.test(l));
    const bad = [];
    const good = [];
    for (const l of shown.slice(level === 1 ? 0 : 1)) (BAD.test(l) ? bad : good).push(l);
    const goodText = good.join("\n");
    out.push({
      id: `${owner}:${path}${anchor ? `#${anchor}` : ""}`,
      owner,
      path,
      anchor,
      title,
      level,
      parents,
      start,
      end,
      kind: kindOf(path, title, body),
      family: path.startsWith("knowledges/") ? path.split("/")[1].replace(/\.md$/, "") : "guide",
      aliases: alias,
      text: goodText,
      bad: bad.join("\n"),
      preview: previewOf(good.slice(level === 1 ? 1 : 0)),
      raw: shown.join("\n").trimEnd(),
    });
  };

  const firstH2 = heads.find((h) => h.level === 2);
  const introEnd = (firstH2?.line ?? lines.length + 1) - 1;
  const introLines = lines.slice(1, introEnd).join("\n");
  if (words(introLines) >= 12) take(1, introEnd, h1, "", 1, []);

  const bounds = (from, upTo) => {
    const next = heads.find((h) => h.line > from.line && h.level <= upTo);
    return (next?.line ?? lines.length + 1) - 1;
  };
  for (const h2 of heads.filter((h) => h.level === 2)) {
    const end = bounds(h2, 2);
    const kids = heads.filter((h) => h.level === 3 && h.line > h2.line && h.line <= end);
    if (kids.length >= 2) {
      const ownEnd = kids[0].line - 1;
      if (words(lines.slice(h2.line, ownEnd).join(" ")) >= 12) take(h2.line, ownEnd, h2.title, h2.anchor, 2, [h1]);
      for (const k of kids) take(k.line, bounds(k, 3), k.title, k.anchor, 3, [h1, h2.title]);
    } else take(h2.line, end, h2.title, h2.anchor, 2, [h1]);
  }
  return out;
}

const FIELDS = { id: 2, title: 4, alias: 4, parents: 1.5, text: 1, bad: 0.3 };
/** The knobs of the ranking, exported so an evaluation can switch one off and see what it was worth. */
export const TUNING = {
  prior: true,
  perFile: 2,
  soloTerms: 4, // from this many words, one matching word in a title or alias is enough only if it is rare (below)
  soloDf: 12, // rare: found in at most this many sections
  ambRatio: 0.9, // a rival from another owner must score at least this share of the best
  ambCover: 0.5, // and the best must not already cover this share of the distinctive words
  ambDf: 5, // the words that tell the two owners apart must be rare: a common word separates nothing
  ambNamed: false,
};

/** Read the recognised skills and build the in-memory index. Nothing is written or kept. */
export function buildIndex(root = SKILLS_ROOT, { aliases = true } = {}) {
  const { owners, warnings } = discover(root);
  const docs = [];
  const real = (() => {
    try {
      return realpathSync(root);
    } catch {
      return root;
    }
  })();
  for (const [owner, dir] of owners) {
    for (const rel of filesOf(dir, warnings)) {
      const path = join(dir, rel);
      try {
        const st = lstatSync(path);
        if (!st.isFile() || st.size > MAX_FILE) {
          warnings.push(`${owner}/${rel}: not a regular file or too large, skipped`);
          continue;
        }
        const target = realpathSync(path);
        if (target !== real && !target.startsWith(real + sep)) {
          warnings.push(`${owner}/${rel}: resolves outside the skills folder, skipped`);
          continue;
        }
        docs.push(...chunksOf(owner, rel, readFileSync(path, "utf8")));
      } catch (e) {
        warnings.push(`${owner}/${rel}: unreadable (${e.code ?? "error"})`);
      }
    }
  }
  const seenIds = new Map();
  for (const d of docs) {
    if (seenIds.has(d.id)) warnings.push(`id collision: ${d.id}`);
    seenIds.set(d.id, d);
    const idWords = `${d.owner.replace(/^zedkit-/, "")} ${d.path.replace(/\.md$/, "").replace(/[/_.-]/g, " ")} ${d.anchor.replace(/-/g, " ")}`;
    d.f = {
      id: tokenize(idWords),
      title: tokenize(d.title),
      alias: aliases ? tokenize(d.aliases.join(" ")).flatMap((t) => (stemFr(t) === t ? [t] : [t, stemFr(t)])) : [],
      parents: tokenize(d.parents.join(" ")),
      text: tokenize(plain(d.text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1"))),
      bad: tokenize(d.bad),
    };
    d.tf = new Map();
    d.len = 0;
    for (const [field, toks] of Object.entries(d.f)) {
      d.len += FIELDS[field] * toks.length;
      for (const t of toks) d.tf.set(t, (d.tf.get(t) ?? 0) + FIELDS[field]);
    }
  }
  const df = new Map();
  for (const d of docs) {
    for (const t of new Set(Object.values(d.f).flat())) df.set(t, (df.get(t) ?? 0) + 1);
  }
  return {
    docs,
    df,
    warnings,
    owners: [...owners.keys()],
    avg: docs.reduce((n, d) => n + d.len, 0) / Math.max(1, docs.length),
    byId: seenIds,
  };
}

// ---- Searching ------------------------------------------------------------------------------------------------

const K1 = 1.2;
const B = 0.75;
const DISCRIMINATIVE = 0.2; // a term found in more than a fifth of the sections does not tell sections apart
const AMBIGUOUS_RATIO = 0.75;
const PRIOR = { technique: 1, rule: 1, explanation: 0.95, example: 0.85 }; // a worked example rarely answers first

const idf = (index, term) => {
  const n = index.df.get(term) ?? 0;
  return Math.log(1 + (index.docs.length - n + 0.5) / (n + 0.5));
};

/** A field name in words, for the reasons. */
const WHERE = { id: "the identifier", title: "the title", alias: "an alias", parents: "its headings", text: "the text", bad: "a counter-example only" };

export function search(index, { query, also = "", owner = null, kind = null, limit = 3 }) {
  const scope = { owners: index.owners, sections: index.docs.length };
  const surface = new Map(); // stem -> a word the person used
  for (const source of [query, also]) {
    const french = isFrench(source ?? "");
    for (const m of fold(source ?? "").matchAll(/[\p{L}\p{N}]+(?:[-‐‑][\p{L}\p{N}]+)*/gu))
      for (const t of tokenize(m[0])) {
        if (!surface.has(t)) surface.set(t, m[0]);
        const f = french ? stemFr(t) : t;
        if (f !== t && !surface.has(f) && !(index.df.get(t) ?? 0)) surface.set(f, m[0]);
      }
  }
  const terms = [...surface.keys()];
  const base = { query_terms: terms.map((t) => surface.get(t)), scope, caveat: CAVEAT };
  const none = (reason) => ({ status: "no_match", results: [], reason, ...base });

  const direct = index.byId.get(String(query).trim());
  if (direct && (!owner || direct.owner === owner) && (!kind || direct.kind === kind))
    return { status: "ok", results: [present(direct, 1, [], "its identifier is exactly the query")], ...base };

  const discriminative = terms.filter((t) => {
    const n = index.df.get(t) ?? 0;
    return n > 0 && n / index.docs.length <= DISCRIMINATIVE;
  });
  if (!discriminative.length) return none("no word of the request tells sections apart (too common, or not in the knowledge)");

  const asked = new Set(terms);
  const exact = tokenize(String(query)).join(" ");
  const scored = [];
  for (const d of index.docs) {
    if ((owner && d.owner !== owner) || (kind && d.kind !== kind)) continue;
    const norm = 1 - B + (B * d.len) / index.avg;
    let score = 0;
    const hits = [];
    for (const t of asked) {
      const tf = d.tf.get(t);
      if (!tf) continue;
      score += idf(index, t) * ((tf * (K1 + 1)) / (tf + K1 * norm));
      const fields = Object.keys(FIELDS).filter((f) => d.f[f].includes(t));
      hits.push({ term: t, fields });
    }
    if (!hits.length) continue;
    if (exact && d.f.title.join(" ") === exact) score += 10;
    if (TUNING.prior) score *= PRIOR[d.kind];
    const strong = (h) => h.fields.some((f) => f !== "text" && f !== "bad");
    const solid = hits.filter((h) => discriminative.includes(h.term) && h.fields.some((f) => f !== "bad"));
    // Only the body matched: with three or more words in the request, one stray word is not enough.
    const need = terms.length >= 3 ? 2 : 1;
    const lone = (h) => strong(h) && (terms.length < TUNING.soloTerms || (index.df.get(h.term) ?? 0) <= TUNING.soloDf);
    const ok = solid.length >= 1 && (solid.length >= need || solid.some(lone));
    if (ok) scored.push({ d, score, hits, solid: new Set(solid.map((h) => h.term)), named: new Set(solid.filter(strong).map((h) => h.term)) });
  }
  if (!scored.length) return none("no section matches the distinctive words of the request");

  const order = (a, b) => b.score - a.score || a.d.owner.localeCompare(b.d.owner) || a.d.path.localeCompare(b.d.path) || a.d.start - b.d.start;
  scored.sort(order);
  const top = scored[0];
  let status = "ok";
  let ambiguity = null;
  if (top.solid.size < discriminative.length && top.solid.size / discriminative.length < TUNING.ambCover) {
    const rival = scored.find((s) => s.d.owner !== top.d.owner && s.score >= TUNING.ambRatio * top.score && [...(TUNING.ambNamed ? s.named : s.solid)].some((t) => !top.solid.has(t) && (index.df.get(t) ?? 0) <= TUNING.ambDf) && [...(TUNING.ambNamed ? top.named : top.solid)].some((t) => !s.solid.has(t) && (index.df.get(t) ?? 0) <= TUNING.ambDf));
    if (rival) {
      status = "ambiguous";
      ambiguity = {
        owners: [top.d.owner, rival.d.owner],
        distinguish_by: {
          [top.d.owner]: [...top.solid].filter((t) => !rival.solid.has(t)).map((t) => surface.get(t)),
          [rival.d.owner]: [...rival.solid].filter((t) => !top.solid.has(t)).map((t) => surface.get(t)),
        },
        ask: "Which of these two is meant? The owners above own different parts of the need.",
      };
    }
  }
  // Two sections of one file at most, so the answer is not one file repeated.
  const perFile = new Map();
  const spread = scored.filter((s) => {
    const key = `${s.d.owner}/${s.d.path}`;
    perFile.set(key, (perFile.get(key) ?? 0) + 1);
    return perFile.get(key) <= TUNING.perFile;
  });
  // --limit is a promise: never more results than asked. The two owners stay named in `ambiguity` whatever the limit,
  // and with room for two or more the rival's best section takes the last place.
  let picked = spread.slice(0, limit);
  if (status === "ambiguous" && limit >= 2 && !picked.some((s) => s.d.owner === ambiguity.owners[1])) {
    const rival = spread.find((s) => s.d.owner === ambiguity.owners[1]) ?? scored.find((s) => s.d.owner === ambiguity.owners[1]);
    if (rival) picked = [...picked.slice(0, limit - 1), rival];
  }
  const results = picked.map((s, i) => present(s.d, i + 1, s.hits, null, surface));
  return { status, results, ...(ambiguity ? { ambiguity } : {}), ...base };
}

function present(d, rank, hits, why, surface = new Map()) {
  const reason =
    why ??
    (() => {
      const groups = new Map();
      for (const h of hits) {
        const field = ["title", "alias", "parents", "id"].find((f) => h.fields.includes(f)) ?? (h.fields.includes("text") ? "text" : "bad");
        groups.set(WHERE[field], [...(groups.get(WHERE[field]) ?? []), `"${surface.get(h.term) ?? h.term}"`]);
      }
      return [...groups].map(([w, ts]) => `${ts.join(", ")} in ${w}`).join("; ");
    })();
  return {
    rank,
    id: d.id,
    owner: d.owner,
    title: d.title,
    ref: `${d.owner}/${d.path}${d.anchor ? `#${d.anchor}` : ""}`,
    lines: `L${d.start}-L${d.end}`,
    kind: d.kind,
    preview: d.preview,
    why: reason,
    matched: hits.map((h) => ({ term: surface.get(h.term) ?? h.term, in: h.fields })),
  };
}

// ---- Showing --------------------------------------------------------------------------------------------------

const ID = /^(zedkit-[a-z]+):((?:knowledges\/[A-Za-z0-9._\/-]+|review|references\/[A-Za-z0-9._-]+)\.md)(?:#([^\s#]+))?$/;

/** Parse an id. Returns null when it is not shaped like one, and never touches the disk. */
export function parseId(id) {
  const m = String(id).match(ID);
  if (!m || m[2].split("/").some((p) => p === ".." || p === "." || p === "")) return null;
  return { owner: m[1], path: m[2], anchor: m[3] ?? "" };
}

export function show(index, id, { offset = 0, maxChars = 4000 } = {}) {
  const parsed = parseId(id);
  if (!parsed) return { error: "invalid_id", exit: EXIT.id, message: `"${id}" is not an id. Expected zedkit-<skill>:<path>#<section>, as returned by search.` };
  if (!index.owners.includes(parsed.owner))
    return { error: "owner_unavailable", exit: EXIT.owner, message: `${parsed.owner} is not installed here (installed: ${index.owners.join(", ") || "none"}).` };
  const here = index.docs.filter((d) => d.owner === parsed.owner && d.path === parsed.path);
  if (!here.length) return { error: "resource_not_found", exit: EXIT.target, message: `${parsed.owner} has no ${parsed.path} any more: the file was moved, renamed or removed. Search again.` };
  const d = here.find((c) => c.anchor === parsed.anchor);
  if (!d)
    return {
      error: "section_not_found",
      exit: EXIT.target,
      message: `${parsed.path} exists, but no section "#${parsed.anchor}": it was renamed, merged or removed. Sections now: ${here.map((c) => c.anchor || "(intro)").slice(0, 12).join(", ")}.`,
      sections: here.map((c) => c.id),
    };
  const intro = here.find((c) => c.anchor === "" && c !== d);
  const lines = d.raw.split("\n");
  const keep = [];
  const contraindications = [];
  const evidence = [];
  for (const l of lines) {
    if (/\*\*Not when\*\*/.test(l)) contraindications.push(plain(l));
    if (/^\*?Evidence/.test(l.trim())) evidence.push(plain(l));
    keep.push(l);
  }
  const full = keep.join("\n");
  const start = Math.min(Math.max(0, offset), full.length);
  let end = Math.min(full.length, start + maxChars);
  if (end < full.length) {
    const cut = full.lastIndexOf("\n", end);
    if (cut > start) end = cut;
  }
  const text = full.slice(start, end);
  const truncated = end < full.length;
  const links = [...full.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => ({ text: m[1], target: m[2] }));
  return {
    status: "ok",
    id: d.id,
    owner: d.owner,
    title: d.title,
    kind: d.kind,
    ref: `${d.owner}/${d.path}${d.anchor ? `#${d.anchor}` : ""}`,
    lines: `L${d.start}-L${d.end}`,
    context: { file: d.parents[0] ?? d.title, parents: d.parents, intro: intro ? plain(intro.raw.split("\n").slice(1).join(" ")).slice(0, 400) : "" },
    text,
    truncated,
    ...(truncated ? { next: { offset: end, command: `show --id "${d.id}" --offset ${end}`, remaining_chars: full.length - end } } : {}),
    contraindications,
    evidence,
    links,
    caveat: CAVEAT,
  };
}

// ---- Command line ---------------------------------------------------------------------------------------------

const HELP = `zedkit-find: find the ZedKit knowledge that fits a problem. Read only, offline.

  search --query "<the problem in your words>" [--also "<one short reformulation, e.g. in English>"]
         [--owner zedkit-ux] [--kind technique|explanation|rule|example] [--limit 3] [--json]
  show   --id "<id returned by search>" [--offset N] [--max-chars 4000] [--json]

search prints status ok, ambiguous or no_match and at most --limit results (default 3, at most 10).
no_match is a valid answer: it exits 0. A relevant passage is not proof that it is true or that it fits your project.
Exit codes: 0 done, 2 usage, 3 invalid id, 4 skill not installed, 5 id no longer resolves, 6 read error.
`;

class Usage extends Error {}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const spec = {
    search: { value: ["query", "also", "owner", "kind", "limit"], flag: ["json"] },
    show: { value: ["id", "offset", "max-chars"], flag: ["json"] },
  }[command];
  if (!spec) throw new Usage(command ? `unknown command "${command}"` : "no command");
  const opts = {};
  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];
    const m = arg.match(/^--([a-z-]+)(?:=([\s\S]*))?$/);
    if (!m) throw new Usage(`unexpected argument "${arg.slice(0, 40)}"`);
    const [, name, inline] = m;
    if (name === "help") {
      opts.help = true;
    } else if (spec.flag.includes(name)) {
      if (inline !== undefined) throw new Usage(`--${name} takes no value`);
      opts[name] = true;
    } else if (spec.value.includes(name)) {
      if (name in opts) throw new Usage(`--${name} given twice`);
      const value = inline ?? rest[(i += 1)];
      if (value === undefined || (inline === undefined && value.startsWith("--") && value.length > 2 && /^--[a-z-]+$/.test(value))) throw new Usage(`--${name} needs a value`);
      opts[name] = value;
    } else throw new Usage(`unknown option --${name}`);
  }
  return { command, opts };
}

const int = (name, value, min, max) => {
  if (!/^\d+$/.test(String(value)) || Number(value) < min || Number(value) > max) throw new Usage(`--${name} must be a whole number from ${min} to ${max}`);
  return Number(value);
};

function textSearch(r) {
  const out = [`status: ${r.status}   (${r.results.length} of ${r.scope.sections} sections, ${r.scope.owners.length} skills: ${r.scope.owners.join(", ")})`];
  if (r.reason) out.push(`reason: ${r.reason}`);
  if (r.ambiguity) out.push(`ambiguous between ${r.ambiguity.owners.join(" and ")}: ${r.ambiguity.ask}`);
  for (const x of r.results) {
    out.push("", `${x.rank}. ${x.title}   [${x.kind}, ${x.owner}]`, `   ref: ${x.ref} (${x.lines})`, `   id:  ${x.id}`, `   why: ${x.why}`);
    if (x.preview) out.push(`   ${x.preview}`);
  }
  out.push("", r.caveat);
  return out.join("\n");
}

function textShow(r) {
  const out = [`${r.title}   [${r.kind}, ${r.owner}]`, `ref: ${r.ref} (${r.lines})`, `context: ${[...r.context.parents, r.title].join(" > ")}`];
  if (r.context.intro) out.push(`file intro: ${r.context.intro}`);
  out.push("", r.text);
  if (r.truncated) out.push("", `[cut: ${r.next.remaining_chars} more characters. Continue with: ${r.next.command}]`);
  if (r.contraindications.length) out.push("", "When not:", ...r.contraindications.map((c) => `  ${c}`));
  if (r.evidence.length) out.push("", "Evidence:", ...r.evidence.map((c) => `  ${c}`));
  out.push("", r.caveat);
  return out.join("\n");
}

export function main(argv, { out = (s) => process.stdout.write(`${s}\n`), err = (s) => process.stderr.write(`${s}\n`), root = SKILLS_ROOT } = {}) {
  const json = argv.includes("--json");
  const fail = (error, message, exit, extra = {}) => {
    err(`zedkit-find: ${message}`);
    if (json) out(JSON.stringify({ status: "error", error, message, exit, ...extra }, null, 2));
    return exit;
  };
  if (!argv.length || argv[0] === "--help" || argv[0] === "-h" || argv.includes("--help")) {
    out(HELP.trimEnd());
    return argv.length ? EXIT.ok : EXIT.usage;
  }
  let parsed;
  try {
    parsed = parseArgs(argv);
  } catch (e) {
    if (!(e instanceof Usage)) throw e;
    return fail("usage", `${e.message}. Run with --help.`, EXIT.usage);
  }
  const { command, opts } = parsed;
  try {
    if (command === "search") {
      const query = opts.query ?? "";
      if (!query.trim()) throw new Usage("--query is required and cannot be blank");
      if (query.length > MAX_QUERY || (opts.also ?? "").length > MAX_QUERY) throw new Usage(`a query is at most ${MAX_QUERY} characters`);
      const limit = opts.limit === undefined ? 3 : int("limit", opts.limit, 1, 10);
      if (opts.owner !== undefined && !/^zedkit-[a-z]+$/.test(opts.owner)) throw new Usage('--owner is a skill name such as "zedkit-ux"');
      if (opts.kind !== undefined && !["technique", "explanation", "rule", "example"].includes(opts.kind)) throw new Usage("--kind is technique, explanation, rule or example");
      const index = buildIndex(root);
      if (opts.owner && !index.owners.includes(opts.owner))
        return fail("owner_unavailable", `${opts.owner} is not installed here (installed: ${index.owners.join(", ") || "none"}). Nothing was searched.`, EXIT.owner);
      for (const w of index.warnings) err(`zedkit-find: ${w}`);
      const result = search(index, { query, also: opts.also ?? "", owner: opts.owner ?? null, kind: opts.kind ?? null, limit });
      out(json ? JSON.stringify(result, null, 2) : textSearch(result));
      return EXIT.ok;
    }
    const id = opts.id ?? "";
    if (!id) throw new Usage("--id is required");
    const offset = opts.offset === undefined ? 0 : int("offset", opts.offset, 0, 10_000_000);
    const maxChars = opts["max-chars"] === undefined ? 4000 : int("max-chars", opts["max-chars"], 200, 100_000);
    const index = buildIndex(root);
    const result = show(index, id, { offset, maxChars });
    if (result.error) return fail(result.error, result.message, result.exit, result.sections ? { sections: result.sections } : {});
    out(json ? JSON.stringify(result, null, 2) : textShow(result));
    return EXIT.ok;
  } catch (e) {
    if (e instanceof Usage) return fail("usage", `${e.message}. Run with --help.`, EXIT.usage);
    return fail("read_error", `could not read the knowledge (${e.code ?? e.message})`, EXIT.read);
  }
}

const isMain = (() => {
  try {
    return process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
})();
if (isMain) process.exitCode = main(process.argv.slice(2));
