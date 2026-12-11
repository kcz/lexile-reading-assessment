import type { StartingTier } from '../types.js';

/**
 * 1 logit on the internal Rasch IRT scale equals 180 L-Scale units.
 * Pure reading comprehension (expectedComprehension) is anchored at 75% when readerL === itemL.
 */
export const LEXILE_LOGIT_SCALE = 180;
export const LN_3 = Math.log(3);

/**
 * 4-option Cloze guessing asymptote (c = 0.20) for test-item likelihood updates.
 * Calibrated with LN_2_2 = ln((0.75 - 0.20) / 0.25) = ln(2.2) so that P_3PL(L, L) === 0.75.
 */
export const CLOZE_GUESSING_FLOOR = 0.2;
const BASE_75_OFFSET = Math.log((0.75 - CLOZE_GUESSING_FLOOR) / (1 - 0.75));

export const GRID_MIN_L = -100;
export const GRID_MAX_L = 1700;
export const GRID_STEP_L = 5;

export const LEXILE_GRID: number[] = Array.from(
  { length: Math.floor((GRID_MAX_L - GRID_MIN_L) / GRID_STEP_L) + 1 },
  (_, idx) => GRID_MIN_L + idx * GRID_STEP_L,
);

const TIER_PRIORS: Record<StartingTier, { mean: number; sd: number }> = {
  emergent: { mean: 160, sd: 240 },
  elementary: { mean: 430, sd: 250 },
  middle: { mean: 760, sd: 260 },
  high_adult: { mean: 1080, sd: 260 },
};

export function getTierPriorMean(startingTier: StartingTier): number {
  return TIER_PRIORS[startingTier].mean;
}

/**
 * Pure text comprehension probability (Whitepaper p. 3, p. 9-10 Calculator):
 * equals 0.75 whenever readerLexile === itemLexile.
 */
export function expectedComprehension(readerLexile: number, itemLexile: number): number {
  const logit = LN_3 + (readerLexile - itemLexile) / LEXILE_LOGIT_SCALE;
  const clamped = Math.max(-20, Math.min(20, logit));
  return 1 / (1 + Math.exp(-clamped));
}

/**
 * 3PL item-response probability for 4-option Cloze items with guessing floor c = 0.20.
 * Preserves P(L, L) === 0.75 while preventing lucky guesses on far-above-level items
 * from causing extreme ability spikes.
 */
export function itemResponseProbability(
  readerLexile: number,
  itemLexile: number,
  guessingFloor = CLOZE_GUESSING_FLOOR,
): number {
  const logit = BASE_75_OFFSET + (readerLexile - itemLexile) / LEXILE_LOGIT_SCALE;
  const clamped = Math.max(-20, Math.min(20, logit));
  const pBase = 1 / (1 + Math.exp(-clamped));
  return guessingFloor + (1 - guessingFloor) * pBase;
}

export function lexileForTargetComprehension(
  itemLexile: number,
  targetProbability = 0.75,
): number {
  const p = Math.max(0.01, Math.min(0.99, targetProbability));
  const targetLogit = Math.log(p / (1 - p));
  return Math.round(itemLexile + LEXILE_LOGIT_SCALE * (targetLogit - LN_3));
}

export function itemFisherInformation(
  readerLexile: number,
  itemLexile: number,
  guessingFloor = CLOZE_GUESSING_FLOOR,
): number {
  const logit = BASE_75_OFFSET + (readerLexile - itemLexile) / LEXILE_LOGIT_SCALE;
  const clamped = Math.max(-20, Math.min(20, logit));
  const pBase = 1 / (1 + Math.exp(-clamped));
  const p = guessingFloor + (1 - guessingFloor) * pBase;
  const numerator = (1 - guessingFloor) ** 2 * (pBase * (1 - pBase)) ** 2;
  const denom = Math.max(1e-6, p * (1 - p));
  return numerator / denom;
}

export function computeResponseWeight(
  responseTimeMs: number,
  wordCount: number,
): { weight: number; isRapidGuess: boolean } {
  if (!Number.isFinite(responseTimeMs) || responseTimeMs <= 0) {
    return { weight: 1, isRapidGuess: false };
  }
  const minPlausibleMs = Math.max(1200, Math.min(4500, wordCount * 45));
  if (responseTimeMs >= minPlausibleMs) {
    return { weight: 1, isRapidGuess: false };
  }
  return {
    weight: Math.max(0.25, Number((responseTimeMs / minPlausibleMs).toFixed(3))),
    isRapidGuess: true,
  };
}

export function buildInitialPrior(
  startingTier: StartingTier,
  priorLexileHint?: number,
): { weights: number[]; priorMean: number } {
  const base = TIER_PRIORS[startingTier];
  // Only adopt priorLexileHint if it aligns plausibly with the chosen starting tier (±320L)
  const useHint =
    typeof priorLexileHint === 'number' &&
    Number.isFinite(priorLexileHint) &&
    Math.abs(priorLexileHint - base.mean) <= 320;

  const mean = useHint ? Math.max(0, Math.min(1550, priorLexileHint)) : base.mean;
  const sd = useHint ? 165 : base.sd;

  const raw = LEXILE_GRID.map((l) => {
    const z = (l - mean) / sd;
    return Math.exp(-0.5 * z * z);
  });
  return {
    weights: normalizeWeights(raw),
    priorMean: mean,
  };
}

export function normalizeWeights(weights: number[]): number[] {
  const sum = weights.reduce((acc, w) => acc + w, 0);
  if (sum <= 0 || !Number.isFinite(sum)) {
    const uniform = 1 / weights.length;
    return weights.map(() => uniform);
  }
  return weights.map((w) => w / sum);
}

export function updatePosterior(
  priorWeights: number[],
  itemLexile: number,
  isCorrect: boolean,
  responseWeight = 1,
): number[] {
  const w = Math.max(0.1, Math.min(1, responseWeight));
  const updated = LEXILE_GRID.map((l, idx) => {
    const p = itemResponseProbability(l, itemLexile);
    const likelihood = isCorrect ? p : 1 - p;
    return priorWeights[idx] * Math.pow(Math.max(1e-6, likelihood), w);
  });
  return normalizeWeights(updated);
}

export function summarizePosterior(weights: number[]): {
  eapLexile: number;
  semLexile: number;
} {
  let mean = 0;
  for (let i = 0; i < LEXILE_GRID.length; i++) {
    mean += LEXILE_GRID[i] * weights[i];
  }
  let variance = 0;
  for (let i = 0; i < LEXILE_GRID.length; i++) {
    const diff = LEXILE_GRID[i] - mean;
    variance += diff * diff * weights[i];
  }
  const clampedEap = Math.max(0, Math.min(1650, Math.round(mean / 5) * 5));
  const sem = Math.round(Math.sqrt(Math.max(0, variance)));
  return {
    eapLexile: clampedEap,
    semLexile: sem,
  };
}
