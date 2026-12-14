#!/usr/bin/env node
// Is the gap between two variants real, or chance? Real results only, never simulated readers.
//   node ab-verdict.mjs SHOWN_A ACTIONS_A SHOWN_B ACTIONS_B
// Example: node ab-verdict.mjs 1200 18 1180 31

// Check the raw text first: Number("") and Number(" ") are 0, which would invent results.
const raw = process.argv.slice(2);
if (raw.length !== 4 || raw.some((x) => !/^\d+$/.test(x))) {
  console.error("Usage: ab-verdict.mjs SHOWN_A ACTIONS_A SHOWN_B ACTIONS_B (four whole numbers, 0 allowed for actions)");
  process.exit(1);
}
const [shownA, a, shownB, b] = raw.map(Number);
const valid = (n, k) => Number.isInteger(n) && Number.isInteger(k) && n > 0 && k >= 0 && k <= n;
if (!valid(shownA, a) || !valid(shownB, b)) {
  console.error("Usage: ab-verdict.mjs SHOWN_A ACTIONS_A SHOWN_B ACTIONS_B (actions between 0 and shown)");
  process.exit(1);
}

// 95 % Wilson interval.
function wilson(k, n, z = 1.96) {
  const p = k / n;
  const den = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / den;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / den;
  return [Math.max(0, centre - half), Math.min(1, centre + half)];
}

// Two-sided Fisher exact test, on log factorials to avoid overflow.
function fisher(a, n1, c, n2) {
  const lf = new Float64Array(n1 + n2 + 1);
  for (let i = 1; i < lf.length; i++) lf[i] = lf[i - 1] + Math.log(i);
  const choose = (n, k) => lf[n] - lf[k] - lf[n - k];
  const k = a + c;
  const prob = (x) => Math.exp(choose(n1, x) + choose(n2, k - x) - choose(n1 + n2, k));
  const observed = prob(a);
  let sum = 0;
  for (let x = Math.max(0, k - n2); x <= Math.min(k, n1); x++) {
    const p = prob(x);
    if (p <= observed * (1 + 1e-7)) sum += p;
  }
  return Math.min(1, sum);
}

// Complementary error function (Numerical Recipes, relative error under 1.2e-7).
function erfc(x) {
  const t = 1 / (1 + 0.5 * Math.abs(x));
  const c = [-1.26551223, 1.00002368, 0.37409196, 0.09678418, -0.18628806, 0.27886807, -1.13520398, 1.48851587, -0.82215223, 0.17087277];
  const poly = c.reduceRight((acc, k) => acc * t + k, 0);
  const r = t * Math.exp(-x * x + poly);
  return x >= 0 ? r : 2 - r;
}

function zTest(a, n1, c, n2) {
  const p = (a + c) / (n1 + n2);
  const se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2));
  return se === 0 ? 1 : erfc(Math.abs(a / n1 - c / n2) / se / Math.SQRT2);
}

// Exposures per variant to detect p1 vs p2 (alpha 5 %, power 80 %).
function needed(p1, p2) {
  if (p1 === p2) return null;
  const bar = (p1 + p2) / 2;
  const num = (1.96 * Math.sqrt(2 * bar * (1 - bar)) + 0.84 * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2;
  return Math.ceil(num / (p1 - p2) ** 2);
}

const pct = (x) => `${(x * 100).toFixed(2)}%`;
const pa = a / shownA;
const pb = b / shownB;
const small = Math.min(a, b, shownA - a, shownB - b) < 10 || shownA + shownB <= 2000;
const p = small ? fisher(a, shownA, b, shownB) : zTest(a, shownA, b, shownB);

for (const [name, k, n] of [["A", a, shownA], ["B", b, shownB]]) {
  const [lo, hi] = wilson(k, n);
  console.log(`${name}: ${k}/${n} = ${pct(k / n)}  (95%: ${pct(lo)} – ${pct(hi)})`);
}
if (pa > 0) console.log(`Relative gap, B vs A: ${pb >= pa ? "+" : ""}${(((pb - pa) / pa) * 100).toFixed(0)}%`);
console.log(`p = ${p.toFixed(3)} (${small ? "Fisher exact" : "z-test"})`);
if (p < 0.05) console.log(`Verdict: the gap is probably real, ${pb > pa ? "B" : "A"} wins.`);
else {
  console.log("Verdict: no proof of a gap. Do not conclude; continue or stop according to budget.");
  const n = needed(pa, pb);
  if (n) console.log(`To confirm a gap this size: about ${n} exposures per variant.`);
}
