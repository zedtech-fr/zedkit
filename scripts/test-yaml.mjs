// Run with: node --test scripts/test-yaml.mjs
// Every SKILL.md must load in a client that parses its front matter as YAML, in the sources and in the three packages.
// Two readers: the light one (scripts/lib/frontmatter.mjs, no dependency, stricter than YAML, runs everywhere) and the
// strict one (a real YAML parser, development dependency `yaml`). A missing parser fails these tests with what to do.
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildAll, packages } from "./lib/dist.mjs";
import { parseFrontMatter } from "./lib/frontmatter.mjs";
import { runNode } from "./lib/proc.mjs";
import { MissingParser, loadYaml, strictFront, validateStrict } from "./lib/strict-skills.mjs";
import { createZip, readZip, sha256 } from "./lib/zip.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const V = readFileSync(join(ROOT, "VERSION"), "utf8").trim(); // the packages are named after it

const SCRIPT = join(ROOT, "scripts/validate-skills-yaml.mjs");
const YAML = await loadYaml().catch((e) => {
  if (e instanceof MissingParser) throw new Error(e.message);
  throw e;
});

const head = (description, name = "zedkit-demo") => `---\nname: ${name}\ndescription: ${description}\n---\n\n# Body\n`;
const bytes = (text) => Buffer.from(text, "utf8");

// ---- The light reader ----------------------------------------------------------------------------------------------

const VALID = [
  ["a plain sentence", head("Write and review any text.")],
  ["punctuation that is not a YAML marker", head('Use it for "just the title"; not for code, nor for (a) or (b). See https://zedkit.example/a?b=1#top')],
  ["French with accents", head("Écrire et relire un texte, qu'il soit lu par une personne ou un moteur.")],
  ["a double-quoted value with a colon and a quote", head('"Use it when: the reader is a person, or says \\"stop\\"."')],
  ["a single-quoted value with a colon and an apostrophe", head("'Use it when: the reader''s need is unclear.'")],
  ["CRLF line endings", head("Write and review any text.").replace(/\n/g, "\r\n")],
  ["a hyphen inside the text", head("Write - rewrite - and review.")],
];

const INVALID = [
  ["a colon and a space in a plain value", head("Not for code: use another skill."), /contains ": "/],
  ["a value that ends with a colon", head("Use it for these:"), /contains ": "/],
  [" #" + " in a plain value", head("Use it for issue #12 and # tags"), /comment/],
  ["a value that starts with a quote it never closes", head('"Write and review'), /never closed/],
  ["text after a closing quote", head('"Write" and review'), /after the closing/],
  ["a comment glued to the closing quote", head('"Write and review"# note'), /after the closing/],
  ["a value that starts with an indicator", head("[draft] Write and review"), /starts with/],
  ["a number as description", head("123"), /not as text/],
  ["a boolean as description", head("true"), /not as text/],
  ["an empty description", head(""), /empty/],
  ["a duplicate key", "---\nname: zedkit-demo\ndescription: One.\ndescription: Two.\n---\n", /appears twice/],
  ["a continuation line", "---\nname: zedkit-demo\ndescription: One\n  two\n---\n", /one line/],
  ["no opening delimiter", "name: zedkit-demo\ndescription: One.\n---\n", /must start with/],
  ["no closing delimiter", "---\nname: zedkit-demo\ndescription: One.\n\n# Body\n", /no closing/],
  ["a delimiter that is not a whole line", "--- \nname: zedkit-demo\ndescription: One.\n---\n", /must start with/],
];

test("the light reader accepts what YAML accepts, with the same text", () => {
  for (const [label, text] of VALID) {
    const light = parseFrontMatter(text);
    assert.deepEqual(light.errors, [], label);
    const strict = strictFront(YAML, bytes(text), "zedkit-demo");
    assert.equal(strict.errors, undefined, `${label}: ${strict.errors}`);
    assert.equal(strict.description, light.meta.description, `${label}: the two readers decode different text`);
    assert.equal(strict.name, light.meta.name);
  }
});

test("the light reader refuses what would break a YAML client, with a sentence that says why", () => {
  for (const [label, text, why] of INVALID) {
    const light = parseFrontMatter(text);
    assert.ok(light.errors.length, `${label}: accepted`);
    assert.match(light.errors.join("\n"), why, label);
  }
});

test("whatever the light reader accepts, the strict parser accepts with the same values", () => {
  // Soundness of the light reader on the repository itself, and on odd but allowed values.
  const sources = readdirSync(join(ROOT, "skills")).map((n) => [n, readFileSync(join(ROOT, "skills", n, "SKILL.md"), "utf8")]);
  for (const [name, text] of sources) {
    const light = parseFrontMatter(text);
    assert.deepEqual(light.errors, [], name);
    const strict = strictFront(YAML, bytes(text), name);
    assert.equal(strict.errors, undefined, `${name}: ${strict.errors}`);
    assert.deepEqual({ name: strict.name, description: strict.description }, { name: light.meta.name, description: light.meta.description }, name);
  }
});

test("the strict parser refuses the cases the light one also refuses, and a few it cannot see", () => {
  for (const [label, text, why] of INVALID) {
    if (/comment|one line/.test(why.source)) continue; // see below: YAML accepts these, the light reader is stricter on purpose
    assert.ok(strictFront(YAML, bytes(text), "zedkit-demo").errors, `${label}: accepted by YAML`);
  }
  // " #" is the opposite risk: YAML accepts the line and drops everything from the "#" on. Only the light reader sees it.
  assert.equal(strictFront(YAML, bytes(head("Use it for issue #12 and # tags")), "zedkit-demo").description, "Use it for issue");
  // A folded continuation line is valid YAML (the lines are joined), but the light reader wants one line a key, so a
  // reader that does not fold cannot read half a sentence.
  assert.equal(strictFront(YAML, bytes("---\nname: zedkit-demo\ndescription: One\n  two\n---\n"), "zedkit-demo").description, "One two");
  const only = [
    ["a name that is not the folder", head("Fine.", "zedkit-other")],
    ["a name with capitals", head("Fine.", "Zedkit-Demo")],
    ["an unknown key", "---\nname: zedkit-demo\ndescription: Fine.\nowner: me\n---\n"],
    ["a list as the whole front matter", "---\n- a\n- b\n---\n"],
    ["a description over 1024 characters", head("x".repeat(1025))],
  ];
  for (const [label, text] of only) assert.ok(strictFront(YAML, bytes(text), "zedkit-demo").errors, `${label}: accepted`);
  assert.ok(strictFront(YAML, Buffer.from([0xef, 0xbb, 0xbf, ...bytes(head("Fine."))]), "zedkit-demo").errors, "a byte order mark");
  assert.ok(strictFront(YAML, Buffer.from([0x2d, 0x2d, 0x2d, 0x0a, 0xff, 0xfe, 0x0a, 0x2d, 0x2d, 0x2d, 0x0a]), "zedkit-demo").errors, "invalid UTF-8");
});

// ---- The repository, then the bytes that would be published ---------------------------------------------------------

const temp = (prefix) => mkdtempSync(join(tmpdir(), `zedkit-${prefix}-`));

/** A copy of the repository's sources with the dependency of the strict check linked in, so scripts can run from it. */
function copyRepo() {
  const dir = temp("yaml");
  cpSync(ROOT, dir, { recursive: true, filter: (p) => !/(^|\/)(\.git|node_modules|dist)(\/|$)/.test(p.slice(ROOT.length)) });
  symlinkSync(join(ROOT, "node_modules"), join(dir, "node_modules"));
  return dir;
}
const build = (root) => {
  const out = join(root, "dist");
  const r = runNode(join(root, "scripts/build-plugins.mjs"), ["--out", out]);
  assert.equal(r.code, 0, r.out);
  return out;
};
const validate = (root, ...args) => runNode(join(root, "scripts/validate-skills-yaml.mjs"), args);

test("the sources and the three packages built from them pass the strict check", () => {
  const root = copyRepo();
  try {
    const dist = build(root);
    const r = validate(root, "--dist", dist, "--require-dist");
    assert.equal(r.code, 0, r.out);
    assert.match(r.stdout, /5 SKILL\.md entries/);
    assert.equal(r.stdout.match(/5 SKILL\.md entries/g).length, 3);
    const { errors } = validateStrict(YAML, { root: ROOT });
    assert.deepEqual(errors, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a source with an invalid description is refused, and so is the package built from it", () => {
  const root = copyRepo();
  try {
    const path = join(root, "skills/zedkit-ux/SKILL.md");
    writeFileSync(path, readFileSync(path, "utf8").replace(/^description: /m, "description: Not for code: "));
    const r = validate(root);
    assert.equal(r.code, 1, r.out);
    assert.match(r.stdout, /ERROR skills\/zedkit-ux\/SKILL\.md: YAML: .*line 3 of the file/);
    assert.match(validateStrictText(root), /zedkit-ux/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
const validateStrictText = (root) => validateStrict(YAML, { root }).errors.join("\n");

/** Replace one entry of a ZIP file with new bytes, keeping every other byte, and write the sums so only the YAML check can object. */
function rewriteZip(dist, fileName, change) {
  const path = join(dist, fileName);
  const entries = readZip(readFileSync(path));
  const next = change(entries) ?? entries;
  writeFileSync(path, createZip(next));
}

const SKILL = (name, prefix) => `${prefix}${name}/SKILL.md`;
const sumsFor = (dist, names) => {
  const lines = names.map((n) => `${sha256(readFileSync(join(dist, n)))}  ${n}`);
  writeFileSync(join(dist, "SHA256SUMS"), `${lines.join("\n")}\n`);
  for (const n of names) writeFileSync(join(dist, `${n}.sha256`), `${sha256(readFileSync(join(dist, n)))}  ${n}\n`);
};

const MUTATIONS = [
  [
    "an invalid description inside the ZIP while the sources are valid",
    (e, p) => e.map((x) => (x.name === SKILL("zedkit-www", p) ? { ...x, data: Buffer.from(x.data.toString().replace(/^description: /m, "description: Not for code: ")) } : x)),
    /ERROR .*zedkit-www\/SKILL\.md: YAML/,
  ],
  [
    "a duplicated key inside the ZIP",
    (e, p) => e.map((x) => (x.name === SKILL("zedkit-find", p) ? { ...x, data: Buffer.from(x.data.toString().replace(/^name: .*$/m, (m) => `${m}\n${m}`)) } : x)),
    /ERROR .*zedkit-find\/SKILL\.md: YAML: .*(duplicate|Map keys must be unique)/i,
  ],
  [
    "a description that is not text",
    (e, p) => e.map((x) => (x.name === SKILL("zedkit-copy", p) ? { ...x, data: Buffer.from(x.data.toString().replace(/^description: .*$/m, "description: 123")) } : x)),
    /ERROR .*zedkit-copy\/SKILL\.md: description must be a non-empty string/,
  ],
  [
    "a missing closing delimiter",
    (e, p) => e.map((x) => (x.name === SKILL("zedkit-ux", p) ? { ...x, data: Buffer.from(x.data.toString().replace(/\n---\n/, "\n")) } : x)),
    /ERROR .*zedkit-ux\/SKILL\.md: the front matter has no closing line/,
  ],
  [
    "a skill missing from the package",
    (e, p) => e.filter((x) => x.name !== SKILL("zedkit-oodal", p)),
    /zedkit-oodal\/SKILL\.md is missing/,
  ],
  [
    "a skill under the wrong path",
    (e, p) => e.map((x) => (x.name === SKILL("zedkit-www", p) ? { ...x, name: `${p}extras/zedkit-www/SKILL.md` } : x)),
    /zedkit-www\/SKILL\.md is missing|not a skill of this repository/,
  ],
  [
    "a package whose decoded description differs from the source while staying valid YAML",
    (e, p) => e.map((x) => (x.name === SKILL("zedkit-copy", p) ? { ...x, data: Buffer.from(x.data.toString().replace(/^description: /m, "description: Changed. ")) } : x)),
    /decoded description differs from the source/,
  ],
];

for (const fileName of [`ZedKit-ChatGPT-${V}.zip`, `ZedKit-Claude-${V}.zip`, `ZedKit-Skills-${V}.zip`]) {
  test(`the strict check reads the bytes of ${fileName}: each mutation is refused, with the sums kept consistent`, () => {
    const root = copyRepo();
    try {
      const dist = build(root);
      const prefix = /Skills/.test(fileName) ? "" : "skills/";
      let count = 0;
      for (const [label, change, expected] of MUTATIONS) {
        const again = join(root, `dist-mutated-${(count += 1)}`);
        cpSync(dist, again, { recursive: true });
        rewriteZip(again, fileName, (entries) => change(entries, prefix));
        sumsFor(again, packages(root).map((p) => p.fileName));
        const r = validate(root, "--dist", again, "--require-dist");
        assert.equal(r.code, 1, `${fileName} / ${label}: the check passed.\n${r.out}`);
        assert.match(r.stdout, expected, `${fileName} / ${label}`);
        rmSync(again, { recursive: true, force: true });
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
}

test("a duplicated entry, a stale sum, an extra artifact and a missing package are refused", () => {
  const root = copyRepo();
  try {
    const dist = build(root);
    const work = (name) => {
      const dir = join(root, name);
      cpSync(dist, dir, { recursive: true });
      return dir;
    };
    // Two entries with one name: rename the copy skill to the find skill in the central directory and in the local headers.
    const dup = work("dup");
    const path = join(dup, `ZedKit-Claude-${V}.zip`);
    const zip = readFileSync(path);
    const from = Buffer.from("skills/zedkit-copy/");
    const to = Buffer.from("skills/zedkit-find/");
    for (let at = zip.indexOf(from); at >= 0; at = zip.indexOf(from, at + 1)) to.copy(zip, at);
    writeFileSync(path, zip);
    const a = validate(root, "--dist", dup, "--require-dist");
    assert.equal(a.code, 1);
    assert.match(a.stdout, /skills\/zedkit-find\/SKILL\.md appears twice/);
    assert.match(a.stdout, /skills\/zedkit-copy\/SKILL\.md is missing/);
    // A package that no longer matches its sum.
    const stale = work("stale");
    const claude = join(stale, `ZedKit-Claude-${V}.zip`);
    const buf = readFileSync(claude);
    buf[40] ^= 0xff;
    writeFileSync(claude, buf);
    const b = validate(root, "--dist", stale, "--require-dist");
    assert.equal(b.code, 1);
    assert.match(b.stdout, /SHA256SUMS: does not list|\.sha256: does not match|not a readable ZIP|corrupt/);
    // An artifact the release glob would publish without checking it.
    const extra = work("extra");
    writeFileSync(join(extra, "ZedKit-Old-0.1.0.zip"), "x");
    const c = validate(root, "--dist", extra, "--require-dist");
    assert.equal(c.code, 1);
    assert.match(c.stdout, /ZedKit-Old-0\.1\.0\.zip: not an expected artifact/);
    // A package that was not built.
    const gone = work("gone");
    rmSync(join(gone, `ZedKit-Skills-${V}.zip`));
    const d = validate(root, "--dist", gone, "--require-dist");
    assert.equal(d.code, 1);
    assert.match(d.stdout, new RegExp(`ZedKit-Skills-${V.replaceAll(".", "\\.")}\\.zip: missing`));
    // No dist folder at all, when one is required, is not a pass.
    const e = validate(root, "--dist", join(root, "no-such-dist"), "--require-dist");
    assert.equal(e.code, 1);
    assert.match(e.stdout, /no such folder/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("without the parser the check fails and says what to do: it is never skipped", () => {
  const dir = temp("noparser");
  try {
    cpSync(join(ROOT, "scripts"), join(dir, "scripts"), { recursive: true });
    mkdirSync(join(dir, "skills"));
    const r = runNode(join(dir, "scripts/validate-skills-yaml.mjs"), []);
    assert.equal(r.code, 3, r.out);
    assert.match(r.diagnostics, /npm ci/);
    assert.match(r.diagnostics, /nothing was validated/);
    assert.ok(!/valid in the sources/.test(r.stdout));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a usage error exits 2", () => {
  assert.equal(runNode(SCRIPT, ["--dist"]).code, 2);
  assert.equal(runNode(SCRIPT, ["--require-dist"]).code, 2);
  assert.equal(runNode(SCRIPT, ["--nope"]).code, 2);
});

// ---- The development dependency stays out of what ships ----------------------------------------------------------------

test("the parser is a pinned, locked development dependency, and nothing that ships imports it", () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  assert.deepEqual(Object.keys(pkg.dependencies ?? {}), [], "no runtime dependency");
  assert.deepEqual(Object.keys(pkg.devDependencies ?? {}), ["yaml"]);
  assert.match(pkg.devDependencies.yaml, /^\d+\.\d+\.\d+$/, "an exact version");
  const lock = JSON.parse(readFileSync(join(ROOT, "package-lock.json"), "utf8"));
  assert.equal(lock.packages["node_modules/yaml"].version, pkg.devDependencies.yaml);
  assert.ok(lock.packages["node_modules/yaml"].integrity, "the lock holds an integrity hash");
  assert.ok(readFileSync(join(ROOT, ".gitignore"), "utf8").split("\n").includes("node_modules/"));
  const shipped = [];
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((d) => (d.isDirectory() ? walk(join(dir, d.name)) : shipped.push(join(dir, d.name))));
  walk(join(ROOT, "skills"));
  for (const file of [...shipped, join(ROOT, "scripts/install.mjs"), join(ROOT, "scripts/lib/skills.mjs"), join(ROOT, "scripts/lib/frontmatter.mjs")])
    if (/\.(mjs|js)$/.test(file)) assert.ok(!/from "yaml"|import\("yaml"\)|require\("yaml"\)/.test(readFileSync(file, "utf8")), `${file} imports the parser`);
  for (const b of buildAll(ROOT)) assert.ok(!b.entries.some((n) => /package(-lock)?\.json$|node_modules|validate-skills-yaml|strict-skills|qa-grade|grade-reply/.test(n.replace(/^plugin\.json$/, "")) ), `${b.fileName} ships a development file`);
});

// ---- The workflows ----------------------------------------------------------------------------------------------------

test("CI and the release run the strict check on the packages they build, before anything is published", () => {
  const ci = readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8");
  const release = readFileSync(join(ROOT, ".github/workflows/release.yml"), "utf8");
  const check = "node scripts/validate-skills-yaml.mjs --dist dist --require-dist";
  for (const [name, text] of [["ci", ci], ["release", release]]) {
    assert.ok(text.includes("npm ci"), `${name}: the parser is installed from the lock file`);
    assert.ok(!/npm install|npm i /.test(text), `${name}: only npm ci`);
    assert.ok(text.includes(check), `${name}: runs the strict check on dist/`);
    const at = (s) => text.indexOf(s);
    assert.ok(at("npm ci") < at("scripts/check.mjs"), `${name}: install first`);
    assert.ok(text.lastIndexOf("node scripts/build-plugins.mjs\n") < at(check), `${name}: the packages are built before they are read`);
  }
  const order = ["node scripts/build-plugins.mjs\n", check, "node scripts/build-site.mjs", "gh release create"].map((s) => release.indexOf(s));
  assert.ok(order.every((n) => n > 0) && [...order].sort((a, b) => a - b).join() === order.join(), `release steps out of order: ${order}`);
  // Nothing rebuilds the packages after the check, and the release publishes only the files the check names.
  assert.equal(release.slice(release.indexOf(check)).match(/build-plugins/g), null);
  assert.match(release, /gh release create "\$GITHUB_REF_NAME" dist\/\*\.zip dist\/\*\.sha256 dist\/SHA256SUMS /);
  assert.ok(existsSync(join(ROOT, "package-lock.json")));
});

test("find still recognises a skill whose SKILL.md has CRLF line endings", () => {
  const dir = temp("crlf");
  try {
    for (const name of ["zedkit-find", "zedkit-ux"]) cpSync(join(ROOT, "skills", name), join(dir, name), { recursive: true });
    const path = join(dir, "zedkit-ux/SKILL.md");
    writeFileSync(path, readFileSync(path, "utf8").replace(/\n/g, "\r\n"));
    const r = runNode(join(dir, "zedkit-find/scripts/find.mjs"), ["search", "--query", "empty state", "--json"]);
    assert.equal(r.code, 0, r.out);
    const out = JSON.parse(r.stdout);
    assert.ok(out.scope.owners.includes("zedkit-ux"), JSON.stringify(out.scope));
    assert.ok(!/does not name this folder/.test(r.stdout + r.stderr));
    assert.deepEqual(strictFront(YAML, readFileSync(path), "zedkit-ux").errors, undefined);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
