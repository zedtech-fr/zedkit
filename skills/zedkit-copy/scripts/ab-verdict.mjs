#!/usr/bin/env node
// Is the gap between two variants real, or chance? Real results only, never simulated readers.
//   node ab-verdict.mjs SHOWN_A ACTIONS_A SHOWN_B ACTIONS_B [--planned N]
//   node ab-verdict.mjs --plan RATE_A_PERCENT RATE_B_PERCENT
// Example: node ab-verdict.mjs 1200 18 1180 31 --planned 2500
// --plan sizes the test before it starts: exposures per variant to detect RATE_A against RATE_B (alpha 5 %, power 80 %).
// --planned N is the size per variant written down before launch; a look before it is reached is not a verdict.

const usage = () => {
  console.error("Usage: ab-verdict.mjs SHOWN_A ACTIONS_A SHOWN_B ACTIONS_B [--planned N]   (whole numbers, 0 allowed for actions)");
  console.error("       ab-verdict.mjs --plan RATE_A_PERCENT RATE_B_PERCENT                (two different rates, between 0 and 100)");
  process.exit(1);
};

// Check the raw text first: Number("") and Number(" ") are 0, which would invent results.
const argv = process.argv.slice(2);
const isWhole = (x) => /^\d+$/.test(x) && Number.isSafeInteger(Number(x));
let planned = null;
let raw = argv;
if (argv[0] === "--plan") {
  const rates = argv.slice(1);
  if (rates.length !== 2 || rates.some((x) => !/^\d+(\.\d+)?$/.test(x))) usage();
  const [r1, r2] = rates.map((x) => Number(x) / 100);
  if (r1 <= 0 || r2 <= 0 || r1 >= 1 || r2 >= 1 || r1 === r2) usage();
  const n = needed(r1, r2);
  if (!Number.isSafeInteger(n) || n < 1) usage();
  console.log(`To detect ${rates[0]}% against ${rates[1]}% (alpha 5%, power 80%): about ${n} exposures per variant.`);
  console.log("Write this number down with the hypothesis, the guardrails and the decision for each outcome, before the test starts.");
  process.exit(0);
}
const at = argv.indexOf("--planned");
if (at !== -1) {
  if (!isWhole(argv[at + 1] ?? "") || Number(argv[at + 1]) <= 0) usage();
  planned = Number(argv[at + 1]);
  raw = argv.filter((_, i) => i !== at && i !== at + 1);
}
if (raw.length !== 4 || raw.some((x) => !isWhole(x))) usage();
const [shownA, a, shownB, b] = raw.map(Number);
const valid = (n, k) => Number.isInteger(n) && Number.isInteger(k) && n > 0 && k >= 0 && k <= n;
if (!valid(shownA, a) || !valid(shownB, b) || !Number.isSafeInteger(shownA + shownB)) usage();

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
const p = pa === pb ? 1 : small ? fisher(a, shownA, b, shownB) : zTest(a, shownA, b, shownB);

for (const [name, k, n] of [["A", a, shownA], ["B", b, shownB]]) {
  const [lo, hi] = wilson(k, n);
  console.log(`${name}: ${k}/${n} = ${pct(k / n)}  (95%: ${pct(lo)} – ${pct(hi)})`);
}
if (pa > 0) console.log(`Relative gap, B vs A: ${pb >= pa ? "+" : ""}${(((pb - pa) / pa) * 100).toFixed(0)}%`);
// Newcombe's independent-proportions interval (method 10), using Wilson limits.
// Combine opposite Wilson limits to retain uncertainty even at zero or complete conversion.
const [loA, hiA] = wilson(a, shownA);
const [loB, hiB] = wilson(b, shownB);
const gap = pb - pa;
const low = gap - Math.hypot(pb - loB, hiA - pa);
const high = gap + Math.hypot(hiB - pb, pa - loA);
const points = (x) => x !== 0 && Math.abs(x) < 0.00005 ? (x * 100).toExponential(2) : (x * 100).toFixed(2);
console.log(`Gap B − A: ${points(gap)} points (95% Newcombe: ${points(low)} to ${points(high)})`);
console.log(`p ${p < 0.001 ? "< 0.001" : "= " + p.toPrecision(4)} (${small ? "Fisher exact" : "z-test"})`);

if (planned === null) {
  console.log("No planned size given. Descriptive only, no verdict. Supply the original plan if one exists.");
} else if (Math.min(shownA, shownB) < planned) {
  console.log(`Planned size not reached (${Math.min(shownA, shownB)} of ${planned} per variant). This look is not a verdict. Check guardrails for harm.`);
} else if (p < 0.05) {
  console.log(`${pb > pa ? "B" : "A"} has the higher observed rate (p < 0.05). Check the planned window, practical size and guardrails before acting. Replicate before generalising.`);
} else {
  console.log("Inconclusive at the planned look. This does not establish equivalence. Follow the original stopping rule.");
}
