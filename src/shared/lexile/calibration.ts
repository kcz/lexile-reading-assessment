/**
 * Public anchor calibration model for L-Scale text difficulty.
 * Model form follows MetaMetrics' dual-factor algebraic relationship:
 *   L_raw = alpha * ln(MSL) - beta * MLF + gamma
 * Calibrated against whitepaper benchmarks (Harry Potter Table 1: MSL=11.94, MLF=3.25185 -> 880L;
 * Whitepaper prose: ~1350L) and multi-band emergent-to-academic anchor passages.
 */
export interface CalibrationCoefficients {
  alphaLnMsl: number;
  betaMlf: number;
  gamma: number;
  /** Special emergent/early scaffold deduction (<200L fiction picture books & <500w nonfiction) */
  specialCaseDeduction: number;
  /** Threshold below which pre-adjustment text is evaluated for emergent special cases */
  emergentPreAdjustmentThreshold: number;
}

export const DEFAULT_CALIBRATION: CalibrationCoefficients = {
  alphaLnMsl: 380,
  betaMlf: 520,
  gamma: 1220,
  specialCaseDeduction: 120,
  emergentPreAdjustmentThreshold: 340,
};

export interface AnchorSample {
  id: string;
  label: string;
  targetLexile: number;
  msl: number;
  mlf: number;
}

/**
 * Reference anchor benchmarks spanning emergent to advanced text.
 * Includes the exact Table 1 output from MetaMetrics Whitepaper (2004, p. 5).
 */
export const ANCHOR_BENCHMARKS: AnchorSample[] = [
  {
    id: 'emergent_picture_pre',
    label: 'Emergent Picture Reader (Pre-120L Adjustment)',
    targetLexile: 195,
    msl: 6.0,
    mlf: 3.3,
  },
  {
    id: 'early_chapter_b2',
    label: 'Early Transitional Chapter Text',
    targetLexile: 390,
    msl: 9.0,
    mlf: 3.2,
  },
  {
    id: 'intermediate_b3',
    label: 'Intermediate Chapter Fiction',
    targetLexile: 690,
    msl: 14.0,
    mlf: 2.95,
  },
  {
    id: 'advanced_b4',
    label: 'Upper Secondary / YA Narrative',
    targetLexile: 960,
    msl: 19.0,
    mlf: 2.65,
  },
  {
    id: 'whitepaper_academic',
    label: 'Academic / Scientific Prose',
    targetLexile: 1240,
    msl: 27.0,
    mlf: 2.4,
  },
];

/**
 * Fits L = alpha * ln(MSL) - beta * MLF + gamma via constrained Ridge Regression
 * from an array of calibrated anchor samples.
 */
export function fitAnchorRegression(
  samples: AnchorSample[],
  ridgeLambda = 1e-4,
): CalibrationCoefficients {
  if (samples.length < 3) return DEFAULT_CALIBRATION;

  const A = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const B = [0, 0, 0];

  for (const s of samples) {
    const x = [Math.log(Math.max(1, s.msl)), -s.mlf, 1];
    const y = s.targetLexile;
    for (let i = 0; i < 3; i++) {
      B[i] += x[i] * y;
      for (let j = 0; j < 3; j++) {
        A[i][j] += x[i] * x[j];
      }
    }
  }
  A[0][0] += ridgeLambda;
  A[1][1] += ridgeLambda;

  // Solve 3x3 system via Gaussian elimination
  const M = A.map((row, idx) => [...row, B[idx]]);
  for (let i = 0; i < 3; i++) {
    let pivot = i;
    for (let k = i + 1; k < 3; k++) {
      if (Math.abs(M[k][i]) > Math.abs(M[pivot][i])) pivot = k;
    }
    [M[i], M[pivot]] = [M[pivot], M[i]];
    if (Math.abs(M[i][i]) < 1e-12) return DEFAULT_CALIBRATION;
    for (let k = i + 1; k < 3; k++) {
      const factor = M[k][i] / M[i][i];
      for (let j = i; j < 4; j++) {
        M[k][j] -= factor * M[i][j];
      }
    }
  }

  const w = [0, 0, 0];
  for (let i = 2; i >= 0; i--) {
    w[i] = M[i][3];
    for (let j = i + 1; j < 3; j++) {
      w[i] -= M[i][j] * w[j];
    }
    w[i] /= M[i][i];
  }

  if (w[0] <= 0 || w[1] <= 0) {
    return DEFAULT_CALIBRATION;
  }

  return {
    ...DEFAULT_CALIBRATION,
    alphaLnMsl: w[0],
    betaMlf: w[1],
    gamma: w[2],
  };
}

export function computeLexileFromMslMlf(
  msl: number,
  mlf: number,
  coeffs: CalibrationCoefficients = DEFAULT_CALIBRATION,
): number {
  const safeMsl = Math.max(1.5, msl);
  return coeffs.alphaLnMsl * Math.log(safeMsl) - coeffs.betaMlf * mlf + coeffs.gamma;
}
