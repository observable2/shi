// How Luzhai is played: scores 0 and 1 (ofld1) in random order, then
// scores 2 and 3 (ofld2) in random order, then every later score as
// recorded, in order. Luzhai only: scores.json is exported by
// scoring-luzhai.html and stays as it is; the player page (luzhai.html)
// calls pairedScores() and hands the generators to play() (the
// engine's README, "Generated scores and timed scores").
//
// A paired score is a generated one: each time it comes round, play()
// asks for it and gets one of the pair's two recorded scores. The first
// of a pair chooses the order (a fair coin); the second gets the other.
// They stay two scores, so each still fades, and is followed by a gap,
// like any other score, and the scoreSettings of their numbers apply.

export const PAIRS = [[0, 1], [2, 3]];

// scores   the recorded scores (scores.json): not changed
// config   the config play() is given: scoreSettings gets the gaps
// pairs    the score numbers of each pair, in play order
//
// Returns { scores, generators, release }:
//   scores      the scores to give play(): the recorded ones
//   generators  { paired }, for play()'s options
//   release()   call it right after play(): from then on the paired
//               scores are generated
// Why release() exists: the engine works out which score a startField
// ("ofld2" ...) names from the spels of the scores it is given, once,
// as play() starts, and a generated score names none. So play() is
// given the recorded scores, and the paired ones are swapped for the
// generator's name as soon as it has read them (it reads nothing more
// of them until the first score plays).
export function pairedScores(scores, config, pairs = PAIRS) {
  const list = scores.slice();
  const chosen = new Map(); // first score number of a pair -> its numbers, in the order chosen
  const pairOf = (n) => pairs.find((p) => p.includes(n));
  const coin = (p) => (Math.random() < 0.5 ? p.slice() : p.slice().reverse());
  const generators = {
    paired: ({ scoreNum }) => {
      const p = pairOf(scoreNum);
      if (!p) throw new Error(`luzhai: score ${scoreNum} is not in a pair`);
      // the first of the pair chooses (a pair that is begun at its
      // second score, or not at all, chooses too)
      if (scoreNum === p[0] || !chosen.has(p[0])) chosen.set(p[0], coin(p));
      const order = chosen.get(p[0]);
      return scores[order[p.indexOf(scoreNum)]].slice();
    },
  };
  // A generated score names no ofld, so the engine does not know that
  // the last of a pair ends its ofld: give it the gap after an ofld
  // (interFieldMs) itself, whatever the config says it is.
  const settings = (config.scoreSettings ??= []);
  for (const p of pairs) {
    const last = p[p.length - 1];
    const own = settings[last] ?? {};
    settings[last] = { ...own, interScoreMs: own.interFieldMs ?? own.interScoreMs ?? config.interFieldMs ?? config.interScoreMs };
  }
  const release = () => { for (const n of pairs.flat()) list[n] = "paired"; };
  return { scores: list, generators, release };
}
