// What the repository holds, counted from the files. The README inventory is generated from this and checked against it.
//   skills          folders under skills/ that hold a SKILL.md
//   knowledgeFiles  Markdown files under a skill's knowledges/ (techniques, who, psychology, references, examples, the oodal and www ones)
//   cards           "##" sections of the files that hold cards (techniques/, who/, and files marked <!-- cards -->)
//   examples        the "- ❌" and "- ✅" list lines inside those cards (outside code fences): each card must carry at least two of each, so this is
//                   exactly the lines present today and never less than four times the cards
//   scripts         the executable .mjs files shipped inside the skills
import { isCardFamily, isKnowledge, loadSkills } from "./skills.mjs";
import { lines, sections } from "./md.mjs";
import { join } from "node:path";

export function facts(root) {
  const skills = loadSkills(join(root, "skills"));
  const out = { skills: 0, knowledgeFiles: 0, cards: 0, examples: 0, scripts: 0 };
  for (const skill of skills.values()) {
    if (skill.files.has("SKILL.md")) out.skills += 1;
    for (const [rel, text] of skill.files) {
      if (rel.startsWith("scripts/") && rel.endsWith(".mjs")) out.scripts += 1;
      if (!isKnowledge(rel) || text == null) continue;
      out.knowledgeFiles += 1;
      if (!isCardFamily(rel, text)) continue;
      for (const s of sections(text, 2)) {
        out.cards += 1;
        // Only real list lines: a line inside a code fence is a quoted example, not one of the card's.
        out.examples += lines(s.body).filter((l) => !l.code && /^- [❌✅] /u.test(l.raw)).length;
      }
    }
  }
  return out;
}

const LINE = {
  en: (f) => `${f.skills} skills · ${f.knowledgeFiles} knowledge files · ${f.cards} practical cards · ${f.examples} examples and counterexamples · ${f.scripts} small scripts`,
  fr: (f) => `${f.skills} skills · ${f.knowledgeFiles} fichiers de connaissances · ${f.cards} fiches pratiques · ${f.examples} exemples et contre-exemples · ${f.scripts} petits scripts`,
};

export const START = "<!-- zedkit:inventory:start -->";
export const END = "<!-- zedkit:inventory:end -->";

/** The block that sits between the two markers of a README, markers included. */
export const inventoryBlock = (lang, f) => `${START}\n${LINE[lang](f)}\n${END}`;
