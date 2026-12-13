// Run with: node --test scripts/test.mjs
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { analyse } from "../skills/zedkit-copy/scripts/analyse.mjs";

const SCRIPTS = join(dirname(fileURLToPath(import.meta.url)), "../skills/zedkit-copy/scripts");
const ego = (text, lang) => analyse(text, lang).egometer.all;

test("a title counts the same as heading, bold, plain or quoted", () => {
  const plain = (title) => `${title}\n\nYou know that squeal. Drop your bike at 8.`;
  const quoted = "> **Quiet brakes tonight**\n>\n> You know that squeal. Drop your bike at 8.";
  const forms = [plain("# Quiet brakes tonight"), plain("**Quiet brakes tonight**"), plain("Quiet brakes tonight"), quoted];
  const [first, ...others] = forms.map((text) => analyse(text));
  assert.equal(first.title.words, 3);
  for (const other of others) assert.deepEqual(other, first);
});

test("French pronouns are found after a hyphen", () => {
  assert.deepEqual(ego("Voulez-vous travailler avec moi ?"), { you: 1, us: 1 });
  assert.deepEqual(ego("Dites-le-moi.", "fr"), { you: 0, us: 1 });
  assert.deepEqual(ego("Qu'avez-vous prévu ? J'ai une idée pour vous.", "fr"), { you: 2, us: 1 });
});

test("words that only look like pronouns are ignored", () => {
  assert.deepEqual(ego("Un rendez-vous à J-5, sur un t-shirt de 2 m.", "fr"), { you: 0, us: 0 });
  assert.deepEqual(ego("We ordered a ton of flour.", "en"), { you: 0, us: 1 });
});

test("a title alone can be counted", () => {
  const result = analyse("# Discover our unique solution");
  assert.equal(result.lang, "en");
  assert.equal(result.egometer.opening.us, 1);
  assert.deepEqual(result.hype, ["unique"]);
});

test("ab-verdict keeps its answers", () => {
  const run = (...n) => execFileSync(process.execPath, [join(SCRIPTS, "ab-verdict.mjs"), ...n], { encoding: "utf8" });
  assert.match(run("1200", "18", "1180", "31"), /p = 0\.053 \(z-test\)[\s\S]*about 2494 exposures/);
  assert.match(run("1000", "30", "1000", "52"), /p = 0\.017 \(Fisher exact\)[\s\S]*B wins/);
});

test("a question as title is measured the same as heading, bold or plain", () => {
  const body = "\n\nRéservez en ligne. Nous confirmons votre créneau en deux minutes.\n";
  const pick = (r) => [r.lang, r.words, r.sentences, r.wordsPerSentence, r.syllablesPer100Words, r.title?.text];
  const [first, ...others] = ["# Vous perdez du temps ?", "**Vous perdez du temps ?**", "Vous perdez du temps ?"].map((t) => pick(analyse(t + body)));
  assert.deepEqual(first, ["fr", 10, 2, 5, first[4], "Vous perdez du temps ?"]);
  for (const other of others) assert.deepEqual(other, first);
});

test("a real first sentence stays in the body", () => {
  const r = analyse("Bonjour à vous.\n\nRéservez en ligne. Nous confirmons votre créneau en deux minutes.\n");
  assert.equal(r.sentences, 3);
  assert.equal(r.words, 13);
});

test("ab-verdict refuses missing or blank numbers, and keeps an explicit zero", () => {
  const run = (...n) => {
    try {
      return { code: 0, out: execFileSync(process.execPath, [join(SCRIPTS, "ab-verdict.mjs"), ...n], { encoding: "utf8", stdio: "pipe" }) };
    } catch (error) {
      return { code: error.status, out: String(error.stdout) };
    }
  };
  for (const args of [["1000", "", "1000", "20"], ["1000", " ", "1000", "20"], ["1000", "20", "1000"], ["1000", "2.5", "1000", "20"]]) {
    const r = run(...args);
    assert.equal(r.code, 1, JSON.stringify(args));
    assert.doesNotMatch(r.out, /wins/);
  }
  assert.equal(run("1000", "0", "1000", "20").code, 0);
});
