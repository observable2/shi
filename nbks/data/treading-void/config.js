import { defaultConfig } from "scoringthespeltair";

// all times are in milliseconds
const config = {
  ...defaultConfig,
  startField: 0,
  fontWeight: 300, // the weight spels.json was measured at
  charFades: false, // whole spels fade in and out
  fadeWords: -1, // scores do their own fading
  creditsPauseMs: 0, // zero for no credits
  interCycleMs: 3000,
  // between the quatrains' paragraphs
  interScoreMs: 6000,
  durationScale: 1, // multiplier on all durations
};
export { config };
