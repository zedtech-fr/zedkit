// The counts behind measure.mjs, importable by checks and tests. No dependency.

export const MAX_SENTENCE = 25;
export const MAX_PARAGRAPH = 40;
export const MAX_GAP = 300;

// The word lists hold French entries: they are data for checking French texts.
const PRONOUNS = {
  en: {
    you: ["you", "your", "yours", "yourself", "yourselves"],
    us: ["i", "me", "my", "mine", "myself", "we", "us", "our", "ours", "ourselves"],
  },
  fr: {
    you: ["vous", "votre", "vos", "tu", "toi", "te", "ton", "ta", "tes"],
    us: ["je", "moi", "me", "mon", "ma", "mes", "nous", "notre", "nos"],
  },
};
// French elided forms count only before an apostrophe: "j'ai", not the "J" of "J-5".
const ELIDED = { j: "je", m: "me", t: "te" };
// Nouns that only look like a verb followed by a pronoun.
const NOT_PRONOUNS = new Set(["rendez-vous", "garde-à-vous"]);

const WORDS = {
  doubt: ["maybe", "perhaps", "possibly", "try to", "trying to", "we try", "peut-être", "il est possible", "essayer de", "nous essayons", "presque", "éventuellement"],
  hype: ["revolutionary", "game changer", "game-changer", "ultimate", "10x", "mind-blowing", "effortless", "guaranteed", "unlock",
    "unique", "exceptional", "amazing", "incredible", "magical", "best", "hurry", "the secret", "stay tuned", "spoiler",
    "révolutionnaire", "incroyable", "ultime", "sans effort", "garanti", "exceptionnel", "exceptionnelle", "magique",
    "fascinant", "miracle", "meilleur", "meilleure", "dépêchez-vous", "le secret", "en 3 jours", "en trois jours"],
  filler: ["it is important to note", "it should be noted", "needless to say", "in order to", "at this point in time",
    "in today's world", "il est important de noter", "je tiens à", "afin de pouvoir", "à l'heure actuelle",
    "de nos jours", "dans le cadre de", "en ce qui concerne", "dans un monde"],
};
const JARGON = ["tokenomics", "orchestration", "CI", "CD", "PR", "LLM", "token", "tokens", "prompt", "agent",
  "repo", "commit", "merge", "pipeline", "monorepo", "VM"];
const FR_HINTS = new Set("le la les des du au un une est et je tu il nous vous moi mon notre nos votre vos que qui ce pas pour dans sur avec".split(" "));
const EN_HINTS = new Set("the and is you your we our my that for with this it was on are of to".split(" "));

// Markdown to plain prose: front matter, quote marks, code and emphasis removed.
const strip = (text) =>
  text
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/^[ \t]*>[ \t]?/gm, "")
    .replace(/```[\s\S]*?```/g, "\n")
    .replace(/`[^`]*`/g, " code ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, "$1");

export const wordsOf = (sentence) =>
  sentence.replace(/(\d)\s(\d{3})/g, "$1$2").match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];

const sentencesOf = (paragraph) =>
  paragraph
    .replace(/(\d)\.(\d)/g, "$1<DOT>$2")
    .replace(/(?<![\p{L}])(M|Mme|Dr|etc|ex|e\.g|i\.e|vs|p|pp|n°)\./gu, "$1<DOT>")
    .split(/(?<=[.!?…])["»”)]*\s+/)
    .map((s) => s.replaceAll("<DOT>", ".").trim())
    .filter((s) => /[\p{L}\p{N}]/u.test(s));

// Blocks: paragraphs, list items, headings and tables.
function blocks(text) {
  const out = [];
  for (const raw of text.split(/\n\s*\n/)) {
    let current = [];
    const flush = () => {
      if (current.length) out.push(["p", current.join(" ")]);
      current = [];
    };
    for (const line of raw.split("\n").map((l) => l.trim()).filter(Boolean)) {
      if (/^(#|[-*+]\s|\d+[.)]\s|\|)/.test(line)) {
        flush();
        if (line.startsWith("#")) out.push(["h", line.replace(/^#+/, "").trim()]);
        else if (line.startsWith("|")) out.push(["table", line]);
        else out.push(["li", line.replace(/^([-*+]|\d+[.)])\s*/, "")]);
      } else if (!/^[-*_]{3,}$/.test(line)) current.push(line);
    }
    flush();
  }
  // A title counts the same however it was typed ("#", bold or plain): a lone short first line,
  // followed by more text, that does not end like a sentence. A question or an exclamation
  // can be a title; a line ending with a full stop is a real first sentence and stays in the body.
  const [kind, first] = out[0] ?? [];
  if (out.length > 1 && kind === "p" && !/[.…,:;]["»”)]*$/.test(first) && sentencesOf(first).length === 1 && wordsOf(first).length <= 12)
    out[0] = ["h", first];
  return out;
}

function syllables(word, lang) {
  let w = word.toLowerCase().replaceAll("’", "'");
  if (/^\d+$/.test(w)) return 2;
  if (lang === "fr") {
    w = w.replace(/^(?:[ljdmtnsc]|qu|jusqu|lorsqu|puisqu)'/, "").replaceAll("'", "");
    let n = (w.match(/[aeiouyàâäéèêëîïôöùûüÿœæ]+/g) ?? []).length;
    if (n > 1 && /[^aeiouyéèêë]es?$/.test(w)) n -= 1; // silent final e or es
    return Math.max(1, n);
  }
  w = w.replace(/'s$/, "");
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  return Math.max(1, (w.match(/[aeiouy]{1,2}/g) ?? []).length);
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const bounded = (term, flags) => new RegExp(`(?<![\\p{L}\\p{N}_-])${escape(term)}(?![\\p{L}\\p{N}_-])`, flags);
const found = (list, text) => list.filter((term) => bounded(term, "iu").test(text.replaceAll("’", "'")));

// The pieces of one word that may be pronouns: "voulez-vous", "dites-le-moi", "j'ai", "you're".
function pieces(word, lang) {
  const w = word.toLowerCase().replaceAll("’", "'");
  if (NOT_PRONOUNS.has(w)) return [];
  return w.split("-").map((part) => {
    const [head, rest] = part.split("'");
    return lang === "fr" && rest !== undefined && ELIDED[head] ? ELIDED[head] : head;
  });
}

// Reader words against writer words.
function egometer(text, lang) {
  const all = wordsOf(text).flatMap((w) => pieces(w, lang));
  const count = (list) => all.filter((w) => list.includes(w)).length;
  return { you: count(PRONOUNS[lang].you), us: count(PRONOUNS[lang].us) };
}

function detect(words, text) {
  const low = words.slice(0, 600).flatMap((w) => w.toLowerCase().split(/[-'’]/));
  const gap = low.filter((w) => FR_HINTS.has(w)).length - low.filter((w) => EN_HINTS.has(w)).length;
  return gap > 0 || (gap === 0 && /[àâçéèêëîïôùûœ]/i.test(text)) ? "fr" : "en";
}

export function analyse(text, lang) {
  const clean = strip(text);
  const all = blocks(clean);
  let prose = all.filter(([kind]) => kind === "p" || kind === "li");
  if (!prose.length) prose = all.filter(([kind]) => kind === "h"); // a title alone is a draft too
  const words = prose.flatMap(([, b]) => wordsOf(b));
  if (!words.length) throw new Error("no text to score");
  const everything = all.map(([, b]) => b).join(" ");
  lang ??= detect(wordsOf(everything), clean);

  const sentences = prose.flatMap(([, b]) => sentencesOf(b)).filter((s) => wordsOf(s).length);
  const total = sentences.reduce((n, s) => n + wordsOf(s).length, 0);
  const count = (list) => list.reduce((n, w) => n + syllables(w, lang), 0);
  const wps = total / sentences.length;
  const spw = count(sentences.flatMap(wordsOf)) / total;
  const score = lang === "fr" ? 207 - 1.015 * wps - 73.6 * spw : 206.835 - 1.015 * wps - 84.6 * spw;

  const gaps = [];
  let run = 0;
  for (const [kind, b] of all) {
    if (kind === "h") {
      if (run > MAX_GAP) gaps.push(run);
      run = 0;
    } else if (kind === "p" || kind === "li") run += wordsOf(b).length;
  }
  if (run > MAX_GAP) gaps.push(run);

  const body = prose.map(([, b]) => b).join(" ");
  const heading = all.find(([kind]) => kind === "h")?.[1];
  const title = heading ?? (wordsOf(all[0][1]).length <= 20 ? all[0][1] : null);
  const opening = [...new Set([...(heading ? [heading] : []), ...prose.slice(0, 3).map(([, b]) => b)])].join(" ");

  return {
    lang,
    egometer: { all: egometer(everything, lang), opening: egometer(opening, lang) },
    title: title ? { text: title, words: wordsOf(title).length } : null,
    words: total,
    sentences: sentences.length,
    readingMinutes: Number((total / 265).toFixed(1)),
    wordsPerSentence: Number(wps.toFixed(1)),
    syllablesPerWord: Number(spw.toFixed(2)),
    syllablesPer100Words: Math.round(spw * 100),
    score: Number(score.toFixed(1)),
    band: score > 70 ? "easy" : score >= 60 ? "fine" : score >= 50 ? "some effort" : "hard",
    perSentence: sentences.map((s) => ({ words: wordsOf(s).length, syllables: count(wordsOf(s)), text: s })),
    longSentences: sentences.filter((s) => wordsOf(s).length > MAX_SENTENCE),
    longParagraphs: prose.filter(([k, b]) => k === "p" && wordsOf(b).length > MAX_PARAGRAPH).map(([, b]) => b.slice(0, 120)),
    headingGaps: gaps,
    ellipses: (text.match(/…|\.\.\./g) ?? []).length,
    doubt: found(WORDS.doubt, body),
    hype: found(WORDS.hype, everything),
    filler: found(WORDS.filler, body),
    jargon: JARGON.filter((term) => bounded(term, term === term.toUpperCase() ? "u" : "iu").test(clean)),
  };
}
