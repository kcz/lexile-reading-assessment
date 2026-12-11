import type { ClozeItem } from '../types.js';
import { analyzeText } from './analyzer.js';
import { HIGH_BAND_ITEM_SEEDS } from './itemsHigh.js';
import { HIGH_BAND_EXTRA_SEEDS } from './itemsHighExtra.js';
import { LOW_BAND_ITEM_SEEDS, type RawClozeItemSeed } from './itemsLow.js';
import { LOW_BAND_EXTRA_SEEDS } from './itemsLowExtra.js';

function calibrateSeed(seed: RawClozeItemSeed): ClozeItem {
  const analysis = analyzeText(seed.passage, {
    isPictureBook: seed.isPictureScaffold,
    isNonfiction: seed.isNonfictionUnder500,
    fullBookWordCount: seed.isNonfictionUnder500 ? 250 : undefined,
  });

  return {
    ...seed,
    wordCount: analysis.wordCount,
    msl: analysis.msl,
    mlf: analysis.mlf,
    theoreticalLexile: analysis.lexile,
    nResponses: 0,
    distractorCounts: { A: 0, B: 0, C: 0, D: 0 },
  };
}

export const CLOZE_ITEM_BANK: ClozeItem[] = [
  ...LOW_BAND_ITEM_SEEDS,
  ...LOW_BAND_EXTRA_SEEDS,
  ...HIGH_BAND_ITEM_SEEDS,
  ...HIGH_BAND_EXTRA_SEEDS,
].map(calibrateSeed);
