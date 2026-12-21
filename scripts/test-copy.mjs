// Run with: node --test scripts/test.mjs
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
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

const verdict = (...args) => execFileSync(process.execPath, [join(SCRIPTS, "ab-verdict.mjs"), ...args.map(String)], { encoding: "utf8" });

test("ab-verdict reports the gap without declaring a winner from unplanned data", () => {
  const close = verdict(1200, 18, 1180, 31);
  assert.match(close, /p = 0\.05286 \(z-test\)/);
  assert.match(close, /-0\.03 to 2\.34/);
  const large = verdict(1000, 30, 1000, 52);
  assert.match(large, /p = 0\.01738 \(Fisher exact\)/);
  assert.match(large, /0\.46 to 3\.99/);
  for (const result of [close, large]) {
    assert.match(result, /Descriptive only, no verdict/);
    assert.doesNotMatch(result, /wins|higher observed rate|exposures per variant/);
  }
});

test("ab-verdict distinguishes early looks, planned comparisons and inconclusive results", () => {
  assert.match(verdict("--plan", 1.5, 2), /about \d+ exposures per variant/);
  const early = verdict(1000, 30, 999, 52, "--planned", 1000);
  assert.match(early, /not a verdict/);
  assert.doesNotMatch(early, /wins|higher observed rate/);
  assert.match(verdict(1000, 30, 1000, 52, "--planned", 1000), /B has the higher observed rate.*guardrails/);
  assert.match(verdict(1000, 52, 1000, 30, "--planned", 1000), /-3\.99 to -0\.46[\s\S]*A has the higher observed rate/);
  assert.match(verdict(1200, 18, 1180, 31, "--planned", 1180), /Inconclusive.*stopping rule/);
});

test("ab-verdict retains uncertainty at both boundaries and never rounds a tiny p to zero", () => {
  assert.match(verdict(100, 0, 200, 0), /-3\.70 to 1\.88/);
  assert.match(verdict(100, 100, 200, 200), /-1\.88 to 3\.70/);
  assert.match(verdict(100, 0, 100, 100), /p < 0\.001/);
  assert.match(verdict(1000000, 0, 1000000, 0), /-3\.84e-4 to 3\.84e-4/);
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
  for (const args of [["1000", "", "1000", "20"], ["1000", " ", "1000", "20"], ["1000", "20", "1000"], ["1000", "2.5", "1000", "20"], ["100", "0", "100", "1", "--planned", "9007199254740993"]]) {
    const r = run(...args);
    assert.equal(r.code, 1, JSON.stringify(args));
    assert.doesNotMatch(r.out, /wins/);
  }
  assert.equal(run("1000", "0", "1000", "20").code, 0);
});

function measure(input, ...args) {
  return spawnSync(process.execPath, [join(SCRIPTS, "measure.mjs"), ...args], { input, encoding: "utf8" });
}

test("word budgets include both boundaries, round down and keep the raw count on failure", () => {
  for (const [target, min, max] of [[37, 35, 39], [159, 152, 166]]) {
    for (const words of [min - 1, min, max, max + 1]) {
      const result = measure("word ".repeat(words), "--budget", String(target), "--lang", "en", "--json");
      const ok = words === min || words === max;
      assert.equal(result.status, ok ? 0 : 2, result.stderr);
      const data = JSON.parse(result.stdout);
      assert.equal(data.words, words);
      assert.deepEqual(data.budget, { target, min, max, ok });
    }
  }
});

test("opposite section errors cannot be detected from the combined budget alone", () => {
  const part = (n) => "## Heading\n\n- L’atelier ouvre-t-il demain ?\n- " + "mot ".repeat(n) + "\n";
  const a = part(44), b = part(30);
  for (const section of [a, b]) {
    const result = measure(section, "--lang", "fr", "--budget", "40");
    assert.equal(result.status, 2);
    assert.match(result.stdout, /revise/);
  }
  const combined = measure(a + b, "--budget", "80", "--json");
  assert.equal(combined.status, 0);
  assert.equal(JSON.parse(combined.stdout).words, 80);
});

test("measure keeps its original output by default and rejects invalid budgets", () => {
  const input = "The gate opens.";
  assert.deepEqual(JSON.parse(measure(input, "--json").stdout), analyse(input));
  for (const args of [[], ["0"], ["-1"], ["2.5"], ["five"], ["8", "--budget", "9"]]) {
    const result = measure(input, "--budget", ...args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /--budget/);
  }
});

test("a cut shows what survives, counts an emoji as one character and says where it falls", () => {
  const ad = "Ready on Saturday 👋\n\nThe stand opens at nine. Bring the wheel.\n";
  const at = (n) => JSON.parse(measure(ad, "--cut", String(n), "--json").stdout).cut;
  assert.deepEqual(at(19), { limit: 19, characters: 62, fits: false, visible: "Ready on Saturday 👋", hiddenWords: 8, midWord: false, midSentence: true });
  const between = at(45);
  assert.equal(between.visible.endsWith("nine."), true);
  assert.equal(between.midSentence, false);
  const inside = at(27);
  assert.equal(inside.midWord, true);
  assert.equal(inside.midSentence, true);
  assert.equal(at(200).fits, true);
  assert.match(measure(ad, "--cut", "45").stdout, /Cut at 45 characters of 62: 3 words hidden, the cut falls between sentences/);
  for (const args of [[], ["0"], ["1.5"], ["ten"], ["10", "--cut", "20"]]) {
    const result = measure(ad, "--cut", ...args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /--cut/);
  }
});
