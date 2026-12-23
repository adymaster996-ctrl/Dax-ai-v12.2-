import fs from "node:fs/promises";

const letters = "abcdefghijklmnopqrstuvwxyz";
const allTitles = new Set();
const coreTitles = new Set();
const filler = new Set();
let rows = 0;
let missingText = 0;

for (const letter of letters) {
  const file = new URL(`../encyclopedia-${letter}.json`, import.meta.url);
  const data = JSON.parse(await fs.readFile(file, "utf8"));
  for (const item of data.topics ?? []) {
    rows++;
    const title = String(item.title ?? "").trim();
    const text = String(item.text ?? "").trim();
    if (!title || !text) missingText++;
    const key = title.toLocaleLowerCase();
    allTitles.add(key);
    // Generated sub-entry labels are not counted as separate core topics.
    const core = title
      .replace(/\s+[—–-]\s+.+$/, "")
      .replace(/:\s+(connections|everyday examples|examples|features|history and development|how it works|importance|key features|key ideas|overview and definition|parts and structure|processes and behaviour|questions for further learning|real-world connections|related concepts|types and examples|uses and applications).*$/i, "")
      .trim().toLocaleLowerCase();
    if (core) coreTitles.add(core);
    if (/this entry focuses on|this study entry explores|core offline reference:/i.test(text)) filler.add(key);
  }
}

console.log(JSON.stringify({
  rawRows: rows,
  uniqueFullTitles: allTitles.size,
  estimatedCoreTopicTitles: coreTitles.size,
  entriesWithTemplateLanguage: filler.size,
  entriesMissingTitleOrText: missingText,
  targetCoreTopics: 50000,
  targetReached: coreTitles.size >= 50000
}, null, 2));

if (missingText > 0) process.exitCode = 1;
