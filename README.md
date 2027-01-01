# shi

Animated translations of classical Chinese quatrains, by John Cayley:
*Maple Bridge*, *River Snow*, *Treading the Void* and *Luzhai*. An
Observable Notebook Kit project, converted from an Observable Framework
site (`framework/shi`). Each poem's playback uses the shared engine
[observable2/scoringthespeltair](https://github.com/observable2/scoringthespeltair):
the first three through the legacy `defaultConfig` (the poem-local
`play()` loops of the Framework site are gone), *Luzhai* through a
config exported by its scoring notebook (see Luzhai).

Co-implemented with Claude (Sonnet 5.5), 2026-10-31.

## Commands

- `npm run preview`: local preview at http://localhost:5173
- `npm run build`: build to `./dist`

## Layout

```
nbks/index.html         landing page: links to the poems
nbks/custom.tmpl        page template for all: black stage, type,
                        .spel/.char/.glow styles, byline
nbks/maple-bridge.html  a poem = one notebook: markup, the page's own
nbks/river-snow.html    CSS, loading, play()
nbks/treading-void.html
nbks/data/<poem>/       config.js, spels.json, paras.json,
                        scores.json, the calligraphy image
nbks/luzhai.html        Luzhai's player (no calligraphy)
nbks/scoring-luzhai.html  Luzhai's scoring notebook
nbks/data/luzhai/       what the notebook exports (see Luzhai)
nbks/wine-flying.html   wine flying's player
nbks/scoring-wf.html    wine flying's scoring notebook
nbks/data/wine-flying/  what the notebook exports, generators.js and
                        the calligraphy (see wine flying)
raw/maple-bridge/       (untracked) recordings and score sources,
                        not built
```

A poem notebook is short and the same for all three: it loads the
poem's `config.js`, `spels.json`, `paras.json` and `scores.json`, puts
the spels in `#field`, splits them into characters if `charFades`, and
calls `play()`. Only the `<style>` in each notebook differs (the
field's position, the image). To add a poem, copy a notebook and a
`data/<poem>/` folder, and add a link in `index.html`.

## Luzhai

Unlike the other three, *Luzhai* is scored in a notebook, made from the
engine's scoring template (`scoring-luzhai.html`, the same cells as
`noreaster`'s). Enter the translation (with its markup) in the `galley`
cell, set the `config` cell, optionally align a recording (the
performance cells), then save the files from the Export cell into
`nbks/data/luzhai/`: `spels.json`, `paras.json`, `scores.json`,
`scores-timeToRead.json`, `config.json`, `measured.json` (and
`onsets.json` if a recording was aligned). `spels-raw.json` is a copy of
`spels.json` as measured, kept for when `spels.json` is edited by hand
(`diff spels-raw.json spels.json`); the folder check does not select a
`spels.json` that differs from it. `luzhai.html` reads them with
`createConfig`, so the player cannot disagree with the notebook.

`nbks/data/luzhai/` starts with **placeholder** data (a four-line
dummy text, roughly placed) so that the page builds; the first export
replaces it. The page has no image; its only styles are the two fade
rules per unit and the field's position. The scoring notebook loads the
engine from jsDelivr (`@v0.15.0`, the one place to change when moving to a
new release), the page from npm like the others.

**Chinese and the cursive font.** In the notebook each Han character
is a spel of its own (with the punctuation after it), so a line of
characters is animated character by character. Spels can use the
Google font Liu Jian Mao Cao: wrap them in
`<!--@ font:cursive --> ... <!--@ /font -->` in the galley (the names
are in the `fonts` table in the `config` cell). An entry is a family,
or `{ family, sizeVw }` to give those spels their own font size in vw
(the rest keep `fontSizeVw`). The notebook measures them in that font
and size; the exported spels carry the font's name (`font`) and
`config.json` the `fonts` table, from which the player gives each
spel its family and size (the page's spans are made from the spel
records, so editing a spel's `leftvw` or `topvw` in `spels.json`
moves it). The
spaces inside a region are in its font too, so an indent is measured as
the galley shows it.
`custom.tmpl` links the font from Google Fonts for every page in this
project; the browser fetches only the slices of characters used.
Liu Jian Mao Cao has no 麚 (U+9E9A, in 麇麚迹). `tools/luzhai_glyph.py`
composes it from the font's own strokes, stacked as the font sets 麇
(the 鹿 of 麇 on top, the 叚 of 霞 where 麇 has its 禾; 叚 itself is
not in the font; whole contours
moved and scaled, none redrawn),
writes `nbks/data/luzhai/liujianmaocao-supplement.woff2` and prints the
`@font-face` rule that `custom.tmpl` carries inline (family "Liu Jian Mao
Cao", `unicode-range: U+9E9A`, so it joins the Google faces for that one
character). The glyph is a design of ours, not part of the font; the
supplement is under the font's licence (SIL OFL 1.1). Needs
`pip install fonttools brotli`.

**Timing Chinese.** The notebook's linear scores time each Han character
by the letters of its pinyin (about 450 ms a syllable, 1.8 to 2 s for a
five-character line), using the 10 KB tiny-pinyin library from jsDelivr
when the galley has Han characters. It is a first model, to be revisited:
tiny-pinyin has one reading per character, letters are a rough stand-in
for syllable length, and nothing is calibrated. The options (pinyin-pro,
a per-syllable constant, fitting to a recording) are in the engine's
README, "Reading Chinese". It needs engine 0.16.0 or later; an older
engine times a character as one letter.

**Chinese durations in `nbks/data/luzhai/scores.json`.** The durations of
the Han characters in the three scores were set by hand, by rules, not by
the notebook's linear estimate (`scores-timeToRead.json` still has that).
The English spels and their durations are untouched. The rules, for a
character played with no English between the characters:

- *Reading time*: 112 ms for each letter of its pinyin (the linear
  estimator's own figure, without the whitespace of the galley's rows).
- *Line of the poem*: the second character of a five-character line
  gets +500 ms, and the last gets +1000 ms.
- *The tone* adds a little, after the standing observation that in
  isolated syllables tone 3 is longest and tone 4 shortest, tones 1 and 2
  between them: tone 1 +30 ms, tone 2 +50 ms, tone 3 +80 ms, tone 4 +0.
  A compromise, not a measurement: the effect is real but small, the order
  of tones 1 and 2 varies between studies and speakers, and in connected
  speech position in the phrase matters more than the tone. The additions
  are meant to be subtly noticeable. The neutral tone (none here) would
  be shorter than all four.
- *Tone sandhi* is applied in the two ordinary cases: 不 before a fourth
  tone (不见) is read as tone 2, and a third tone before another (语响,
  返景) as tone 2. The shortened "half-third" tone of a third tone before
  a first, second or fourth tone is ignored (it counts as tone 3).
- In score 2 (ofld2) the last character, 迹, carries the pause before the
  English (2075 ms) instead of the +1000 of a line end.
- Scores 0 and 1 have the same duration for each character of ofld1
  (score 0 plays them in an unconventional order, score 1 in the
  poem's); the durations are those of the poem read in order, with no
  English between.

The tones, with the surface tone after sandhi (the 5-character lines):

| ofld | line | tones (1 = ¯, 2 = ˊ, 3 = ˇ, 4 = ˋ) |
|---|---|---|
| 1 | 空山不见人 | 1 1 2 4 2 |
| 1 | 但闻人语响 | 4 2 2 2 3 |
| 1 | 返景入深林 | 2 3 4 1 2 |
| 1 | 复照青苔上 | 4 4 1 2 4 |
| 2 | 日夕见寒山 | 4 1 4 2 1 |
| 2 | 便为独往客 | 4 2 2 3 4 |
| 2 | 不知深林事 | 4 1 1 2 4 |
| 2 | 但有麇麚迹 | 4 3 1 1 4 |

In ofld2, 为 is read wéi (tone 2), 麇 jūn (tone 1). These durations are
edits to `scores.json` by hand: an export that replaces an ofld
overwrites them (the notebook's export keeps an ofld it did not
replace, and backs up what it replaces in `_export-backup/`).

## wine flying

Refactored from an Observable notebook of 2021
(`raw/wine-flying/wine-flying-raw.html`), itself a recreation of a
HyperCard stack of 1989. Like *Luzhai* it has a scoring notebook,
`scoring-wf.html`, which exports to `nbks/data/wine-flying/`; the
animation settings are edited in `config.json` there. The font is the
config's `fontFamily`, from Google Fonts in both pages, so a change of
type in the notebook reaches the player with the next export.

`scores.json` has seven scores, timed from three recorded readings of
the poem (the word timings are `raw/wine-flying/wf_*.json`):

| score | what it does |
|---|---|
| 0, 1 | the poem is read in; all of it fades |
| 2 | the parallels, a group at a time |
| 3 | another path through the words, one by one, each with the calligraphy of its characters, 1.5 times slower |
| 4 | the same path, in four segments |
| 5, 6 | the path with its segments in a new random order each cycle; it fades in that order |

`tools/wine-flying-scores.mjs` made the file, and replaces it if run
again. `generators.js` adds what the file does not say, by score number:
the characters of score 3 and the shuffling of 5 and 6. So when the text
or type changes, choose "new text, keep the folder's scores" in the
Export, and if scores are added or reordered, update the numbers in
`generators.js` and `scoreSettings`.

Differences from the notebook of 2021: the single characters keep their
proportions (they were stretched 1.4 times as wide) and each fades on its
own (one image used to change its source, which could cut a fade short).

## What came from where

- `mapleBridge.md`, `riverSnow.md`, `treadingVoid.md` (Framework
  `src`): the three notebooks in `nbks/`.
- `globalstyle.css`: `nbks/custom.tmpl` (the poem section).
- `data/<poem>/config.js`: `nbks/data/<poem>/config.js`, which spreads
  the engine's `defaultConfig`.
- `data/<poem>/{spels,paras,scores}.json` and the image:
  `nbks/data/<poem>/`; `scores.json` converted to milliseconds.
- `components/play.js`, `utils.js` (and the `play()` pasted into each
  page): the engine.
- `data/mapleBridge/` audio, timestamps, `score*.json`:
  `raw/maple-bridge/`.

Not brought over: `you.md` (an unfinished experiment) and the unused
`getNotebook.js`.

## Differences from the Framework site

- **Milliseconds.** The engine's times are all milliseconds;
  `scores.json` was converted once with the engine's
  `scripts/migrate-scores-to-ms.js`, and the configs use the `...Ms`
  keys.
- **Font weight.** The pages set `font-weight` from
  `config.fontWeight` (300, the weight the spels were measured at);
  fonts are bundled (Source Serif 4), not loaded from Google.
- **Maple Bridge's ten scores** were hard-coded in its page (per-score
  speed, `glow` effect, shuffling, gaps). They are now data in its
  `config.js` (`scoreSettings`), described in the
  engine's README under "Per-score settings".
- **Timing.** The old pages also paused 3 s at the start of *every*
  pass through the poem (Maple Bridge, Treading the Void). Treading the
  Void keeps that with `interScoreMs: 6000`; Maple Bridge's cycle gap
  is 3 s instead of 6 s.
- No hover colour on the field (the `.fade:hover` rule) and no
  `#frame`-wide `.fade` class.
- Each poem is its own page at `/<poem>.html` rather than a Framework
  route.

## Working with the engine

`package.json` depends on `github:observable2/scoringthespeltair#vX.Y.Z`,
a tagged release; `package-lock.json` pins the commit, so nothing
updates until you bump the tag. To bump, push the engine tag, then run
`node node_modules/scoringthespeltair/scripts/bump.js vX.Y.Z` in this
folder (`--dry` previews). Do not use plain `npm install` or
`npm update` for this: inside the `scored-air` workspace they update
the shared root lockfile, not this project's own, which is the one the
deploy builds from. Commit `package.json` and `package-lock.json`.

## Checks

Played in headless Chrome (with a fake clock to run Maple Bridge's
whole 5-minute cycle): all three pages load their data and image,
animate with no console errors, and Maple Bridge reads in, pulses with
`glow`, erases, clears and restarts. Not checked: a side-by-side
comparison of timing and looks with the Framework originals, or other
browsers.

---

this evening, = 夕
we can see = 见
the cold hillside = 寒山
and the setting sun = 日
we see those = 便
wanders: = 往客
ourselves = 为
alone = 独
the darkness of the woods = 深林事
we cannot know = 不知
before us: = 但有
traces = 迹
— not of men = 麇麚