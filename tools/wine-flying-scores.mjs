// Makes nbks/data/wine-flying/scores.json from the three recorded
// readings of wine flying (raw/wine-flying/wf_*.json: each word with
// its start and end, in seconds). Run from the project folder:
//   node tools/wine-flying-scores.mjs
// It REPLACES scores.json, with any edits made to it by hand. The
// readings are the same nineteen words in three orders: linear (the
// poem's), parallel (by its parallels) and path (another way through).
import { readFileSync, writeFileSync } from "node:fs";
import { scoreFromTimings, toggleItems } from "scoringthespeltair";

const data = "nbks/data/wine-flying/";
const spels = JSON.parse(readFileSync(data + "spels.json", "utf8"));
const idOf = new Map(spels.map(([id, spel]) => [spel.string, id]));

// a reading as a score: each word lasts until the next begins
function reading(name) {
  const json = JSON.parse(readFileSync(`raw/wine-flying/wf_${name}.json`, "utf8"));
  const words = Object.values(json).flat().flatMap((speech) => speech.wdlist);
  return scoreFromTimings(words, { ids: words.map((w) => idOf.get(w.word.match(/\w*/)[0])) });
}
const withLast = (items, duration) => [...items.slice(0, -1), { ...items.at(-1), duration }];

// the items appear one by one, then fade together; the dark after them
// is as long as the last item's own duration. `hold`: how long the last
// one shows, if not that
const showThenFade = (items, hold = items.at(-1).duration) =>
  [...withLast(items, hold), ...withLast(toggleItems(items), items.at(-1).duration)];
const segments = (items, ...ends) => ends.map((end, i) => items.slice(ends[i - 1] ?? 0, end));
const fading = (segs) => segs.flatMap((seg, i) => showThenFade(seg, i === segs.length - 1 ? 1500 : undefined));

const linear = reading("linear");
const parallel = reading("parallel");
// the last word of the path ("faint") is held for 2.5 s
const path = withLast(reading("path"), 2500);

const scores = [
  linear, // 0: the poem, read in
  toggleItems(linear), // 1: all of it fades
  fading(segments(parallel, 4, 6, 10, 13, 15, 19)), // 2: the parallels
  fading(path.map((item) => [item])), // 3: word by word (generators.js adds the characters)
  fading(segments(path, 6, 11, 14, 19)), // 4: the path, in four segments
  path, // 5: the path (generators.js shuffles its segments) ...
  path, // 6: ... and the same again, fading
];

// one score per line, as the scoring notebook's export writes it
writeFileSync(data + "scores.json", `[\n${scores.map((s) => JSON.stringify(s)).join(",\n")}\n]\n`);
console.log(`${data}scores.json: ${scores.length} scores`);
