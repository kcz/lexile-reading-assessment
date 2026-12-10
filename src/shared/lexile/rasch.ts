import type { StartingTier } from '../types.js';

/**
 * 1 logit on the internal Rasch IRT scale equals 180 L-Scale units.
 * Anchored so that when readerLexile === itemLexile, expected comprehension is exactly 75%
 * (Whitepaper pp. 3, 9; Table 2 P-value = 0.76).
 */
export const LEXILE_LOGIT_SCALE = 180;
export const LN_3 = Math.log(3);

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

export function expectedComprehension(readerLexile: number, itemLexile: number): number {
  const logit = LN_3 + (readerLexile - itemLexile) / LEXILE_LOGIT_SCALE;
  const clamped = Math.max(-20, Math.min(20, logit));
  return 1 / (1 + Math.exp(-clamped));
}

export function lexileForTargetComprehension(
  itemLexile: number,
  targetProbability = 0.75,
): number {
  const p = Math.max(0.01, Math.min(0.99, targetProbability));
  const targetLogit = Math.log(p / (1 - p));
  return Math.round(itemLexile + LEXILE_LOGIT_SCALE * (targetLogit - LN_3));
}

export function itemFisherInformation(readerLexile: number, itemLexile: number): number {
  const p = expectedComprehension(readerLexile, itemLexile);
  return p * (1 - p);
}

export function buildInitialPrior(startingTier: StartingTier): number[] {
  const { mean, sd } = TIER_PRIORS[startingTier];
  const raw = LEXILE_GRID.map((l) => {
    const z = (l - mean) / sd;
    return Math.exp(-0.5 * z * z);
  });
  return normalizeWeights(raw);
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
): number[] {
  const updated = LEXILE_GRID.map((l, idx) => {
    const p = expectedComprehension(l, itemLexile);
    const likelihood = isCorrect ? p : 1 - p;
    return priorWeights[idx] * likelihood;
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
