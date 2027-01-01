// How wine flying is played, beyond what scores.json says. Every score
// there is a plain list of the poem's words, so that an export from
// scoring-wf.html can carry the scores over to a revised text; the
// player page (wine-flying.html) calls arrange() on them:
//   - a score of CHARACTERS brings up, with each word, the calligraphy
//     of its characters;
//   - the score PATH is played as segments in a new random order each
//     time it comes round, and the score after it in the same order, so
//     that the words fade in the order they appeared (the engine's
//     README, "Generated scores").
import { shuffle } from "scoringthespeltair";

// score numbers, as in scores.json
export const CHARACTERS = [3];
export const PATH = 5;
// how many words each segment of the path has (the last: the rest)
export const SEGMENTS = [6, 5, 3];

// the id of the spel that is a word's characters
export const zi = (id) => `zi-${id}`;

// scores   scores.json: not changed
// spels    the Map of the page's spels, the characters' included
// Returns { scores, generators }, for play()
export function arrange(scores, spels) {
  const withCharacters = (score) => score.flatMap((item) =>
    spels.has(zi(item.id)) ? [{ ...item, duration: 0 }, { ...item, id: zi(item.id) }] : [item]);
  let order = [];
  const inOrder = (score) => order.flatMap(([start, end]) => score.slice(start, end));
  const newOrder = () => {
    const starts = [0];
    for (const n of SEGMENTS) starts.push(starts.at(-1) + n);
    order = shuffle(starts.map((start, i) => [start, starts[i + 1]]));
  };
  const generators = {
    path: () => { newOrder(); return inOrder(scores[PATH]); },
    pathAgain: () => inOrder(scores[PATH + 1]),
  };
  const list = scores.map((score, n) =>
    CHARACTERS.includes(n) ? withCharacters(score) : n === PATH ? "path" : n === PATH + 1 ? "pathAgain" : score);
  return { scores: list, generators };
}
