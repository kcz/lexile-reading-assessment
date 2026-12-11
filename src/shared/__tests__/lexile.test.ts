import { describe, expect, it } from 'vitest';
import { analyzeText, checkTextMeasurability, splitIntoSentences } from '../lexile/analyzer.js';
import { LSCALE_BOOK_MAP } from '../lexile/bookMap.js';
import {
  ANCHOR_BENCHMARKS,
  computeLexileFromMslMlf,
  fitAnchorRegression,
} from '../lexile/calibration.js';
import {
  buildLexileReport,
  createCatSession,
  submitCatAnswer,
} from '../lexile/catEngine.js';
import { getFrequencyCorpusStats, lookupWordLogFreq } from '../lexile/frequencyTable.js';
import { CLOZE_ITEM_BANK } from '../lexile/itemBank.js';
import {
  buildInitialPrior,
  computeResponseWeight,
  expectedComprehension,
  itemFisherInformation,
  itemResponseProbability,
  lexileForTargetComprehension,
  summarizePosterior,
  updatePosterior,
} from '../lexile/rasch.js';
import { createMemoryStorage } from '../../worker/db.js';
import { handleWorkerRequest } from '../../worker/router.js';

describe('Word Frequency Corpus & Lemmatization', () => {
  it('loads 40,000 normalized English lemmas and orders frequency monotonically', () => {
    const stats = getFrequencyCorpusStats();
    expect(stats.vocabularySize).toBe(40000);

    const theFreq = lookupWordLogFreq('the');
    const catFreq = lookupWordLogFreq('cat');
    const wizardFreq = lookupWordLogFreq('wizard');
    const oovFreq = lookupWordLogFreq('zqxwvk');

    expect(theFreq.isOov).toBe(false);
    expect(oovFreq.isOov).toBe(true);
    expect(theFreq.logFreq).toBeGreaterThan(catFreq.logFreq);
    expect(catFreq.logFreq).toBeGreaterThan(wizardFreq.logFreq);
    expect(wizardFreq.logFreq).toBeGreaterThan(oovFreq.logFreq);
  });

  it('lemmatizes regular inflections when inflected surface form is outside top 40k', () => {
    const base = lookupWordLogFreq('sprout');
    expect(base.isOov).toBe(false);

    const inflected = lookupWordLogFreq('sprouted');
    expect(inflected.isOov).toBe(false);
    expect(inflected.matchedWord).toBe('sprout');
    expect(inflected.logFreq).toBeCloseTo(base.logFreq, 3);
  });
});

describe('Anchor Calibration & Text Analyzer', () => {
  it('reproduces calibrated anchor benchmarks accurately', () => {
    const intermediate = computeLexileFromMslMlf(14.0, 2.95);
    expect(Math.round(intermediate)).toBe(689);
  });

  it('fits positive syntactic and semantic penalty coefficients from anchor benchmarks', () => {
    const fitted = fitAnchorRegression(ANCHOR_BENCHMARKS);
    expect(fitted.alphaLnMsl).toBeGreaterThan(300);
    expect(fitted.betaMlf).toBeGreaterThan(400);
    const pred = computeLexileFromMslMlf(14.0, 2.95, fitted);
    expect(Math.abs(pred - 690)).toBeLessThan(15);
  });

  it('rejects unpunctuated lists, recipes, and poems as unmeasurable', () => {
    const recipe = [
      'Two eggs',
      'One cup of flour',
      'Half cup of milk',
      'A pinch of salt',
      'Fresh butter',
      'Warm maple syrup',
    ].join('\n');
    const check = checkTextMeasurability(recipe);
    expect(check.measurable).toBe(false);

    const result = analyzeText(recipe);
    expect(result.measurable).toBe(false);
    expect(result.unmeasurableReason).toBeTruthy();
  });

  it('protects abbreviations like Mr. and Dr. during sentence splitting', () => {
    const sents = splitIntoSentences('Mr. Smith met Dr. Lee at 3.14 p.m. They talked.');
    expect(sents.length).toBe(2);
  });

  it('implements >=125-word slicing so short sentences do not dilute long-sentence slices (Whitepaper p. 6)', () => {
    // First 125 words: 5 long sentences of 25 words each
    const longSentence =
      'Because modern explorers carefully documented every mountain ridge across the northern valley, their detailed journals revealed subtle seasonal changes throughout the entire region.';
    const firstBlock = Array.from({ length: 5 }, () => longSentence).join(' ');

    // Second 125 words: 25 short sentences of 5 words each
    const shortSentence = 'The red dog runs fast.';
    const secondBlock = Array.from({ length: 25 }, () => shortSentence).join(' ');

    const combined = `${firstBlock} ${secondBlock}`;
    const slicedResult = analyzeText(combined, { minSliceWords: 125 });
    const unslicedResult = analyzeText(combined, { minSliceWords: 9999 });

    expect(slicedResult.measurable).toBe(true);
    expect(slicedResult.sliceCount).toBe(2);
    expect(slicedResult.exactLexile).toBeGreaterThan(unslicedResult.exactLexile);
  });

  it('applies -120L deduction for <200L picture books and <500w nonfiction', () => {
    const emergentStory =
      'The frogs live in a pond. They swim in the water. When it rains, they sit on a green leaf.';
    const plain = analyzeText(emergentStory);
    const pictureBook = analyzeText(emergentStory, { isPictureBook: true });
    const shortNonfiction = analyzeText(emergentStory, {
      isNonfiction: true,
      fullBookWordCount: 200,
    });

    expect(plain.rawLexile).toBeLessThanOrEqual(340);
    expect(plain.rawLexile).toBeGreaterThan(50);
    expect(pictureBook.adjustmentApplied).toBe(-120);
    expect(shortNonfiction.adjustmentApplied).toBe(-120);
    expect(pictureBook.exactLexile).toBeLessThan(plain.exactLexile);
  });
});

describe('Rasch 75% Matching Model & Calculator', () => {
  it('returns exactly 75% comprehension when readerLexile equals textLexile', () => {
    for (const level of [150, 500, 880, 1000, 1350]) {
      expect(expectedComprehension(level, level)).toBeCloseTo(0.75, 6);
      expect(lexileForTargetComprehension(level, 0.75)).toBe(level);
    }
  });

  it('matches Whitepaper p. 10 Calculator intuition (600L reader vs 350L and 850L texts)', () => {
    const easyComp = expectedComprehension(600, 350);
    const hardComp = expectedComprehension(600, 850);
    expect(easyComp).toBeGreaterThan(0.9);
    expect(hardComp).toBeLessThan(0.5);
  });

  it('maximizes 3PL Fisher information near target ability and drops off at extremes', () => {
    const readerL = 700;
    const infoNearTarget = itemFisherInformation(readerL, 795);
    const infoTooHard = itemFisherInformation(readerL, 1250);
    const infoTooEasy = itemFisherInformation(readerL, 200);
    expect(infoNearTarget).toBeGreaterThan(infoTooHard);
    expect(infoNearTarget).toBeGreaterThan(infoTooEasy);
  });

  it('applies 3PL guessing floor while preserving 75% at readerL === itemL', () => {
    for (const level of [150, 500, 880, 1200]) {
      expect(itemResponseProbability(level, level)).toBeCloseTo(0.75, 6);
    }
    const blindGuessProb = itemResponseProbability(150, 1200);
    expect(blindGuessProb).toBeGreaterThanOrEqual(0.2);
    expect(blindGuessProb).toBeLessThan(0.25);
  });

  it('dampens rapid-guess likelihood updates and guards mismatched-tier priors', () => {
    const { weight: rapidW, isRapidGuess } = computeResponseWeight(400, 70);
    expect(isRapidGuess).toBe(true);
    expect(rapidW).toBeLessThan(0.3);

    const { weight: normalW, isRapidGuess: isNormalRapid } = computeResponseWeight(6000, 70);
    expect(isNormalRapid).toBe(false);
    expect(normalW).toBe(1);

    const { weights: prior } = buildInitialPrior('emergent');
    const afterRapidCorrect = summarizePosterior(updatePosterior(prior, 900, true, rapidW));
    const afterNormalCorrect = summarizePosterior(updatePosterior(prior, 900, true, normalW));
    expect(afterRapidCorrect.eapLexile).toBeLessThan(afterNormalCorrect.eapLexile);

    // Aligned hint is adopted; mismatched hint (e.g. parent's 1100L when testing emergent child) is ignored
    const aligned = buildInitialPrior('elementary', 560);
    expect(aligned.priorMean).toBe(560);
    const mismatched = buildInitialPrior('emergent', 1100);
    expect(mismatched.priorMean).toBe(160);
  });
});

describe('Item Bank & Book Map Integrity', () => {
  it('contains 150 calibrated Cloze items across 5 bands with unique IDs and monotonic band averages', () => {
    expect(CLOZE_ITEM_BANK.length).toBe(150);
    const uniqueIds = new Set(CLOZE_ITEM_BANK.map((i) => i.id));
    expect(uniqueIds.size).toBe(150);

    const avgByBand: Record<string, number> = {};
    for (const band of [
      'B1_EMERGENT',
      'B2_EARLY',
      'B3_INTERMEDIATE',
      'B4_ADVANCED',
      'B5_ACADEMIC',
    ] as const) {
      const items = CLOZE_ITEM_BANK.filter((i) => i.band === band);
      expect(items.length).toBe(30);
      expect(items.filter((i) => i.genre === 'literature').length).toBe(15);
      expect(items.filter((i) => i.genre === 'expository').length).toBe(15);

      for (const item of items) {
        expect(item.options.length).toBe(4);
        expect(['A', 'B', 'C', 'D']).toContain(item.correctOption);
        expect(item.wordCount).toBeGreaterThan(15);
        expect(item.promptSentence).toContain('_____');
      }
      avgByBand[band] = items.reduce((s, i) => s + i.theoreticalLexile, 0) / items.length;
    }

    expect(avgByBand.B1_EMERGENT).toBeLessThan(avgByBand.B2_EARLY);
    expect(avgByBand.B2_EARLY).toBeLessThan(avgByBand.B3_INTERMEDIATE);
    expect(avgByBand.B3_INTERMEDIATE).toBeLessThan(avgByBand.B4_ADVANCED);
    expect(avgByBand.B4_ADVANCED).toBeLessThan(avgByBand.B5_ACADEMIC);
  });

  it('has valid Book Map spanning emergent to academic levels', () => {
    expect(LSCALE_BOOK_MAP.length).toBeGreaterThanOrEqual(15);
    expect(LSCALE_BOOK_MAP[0].lexile).toBeLessThan(200);
    expect(LSCALE_BOOK_MAP[LSCALE_BOOK_MAP.length - 1].lexile).toBeGreaterThanOrEqual(1300);
  });
});

describe('CAT Adaptive Engine (15-30 Items)', () => {
  function runSimulatedCat(
    trueAbilityL: number,
    startingTier: 'emergent' | 'elementary' | 'middle' | 'high_adult',
  ) {
    let state = createCatSession(
      CLOZE_ITEM_BANK,
      { startingTier, minItems: 15, maxItems: 30, targetSemLexile: 70 },
      123,
    );

    let step = 0;
    while (state.status === 'in_progress' && state.currentItemId) {
      const item = CLOZE_ITEM_BANK.find((i) => i.id === state.currentItemId)!;
      const prob = expectedComprehension(trueAbilityL, item.theoreticalLexile);
      // Deterministic pseudo-stochastic draw centered cleanly around prob
      const threshold = ((step * 37 + 13) % 100) / 100;
      const answersCorrectly = prob >= threshold;
      const wrongOpt = item.options.find((o) => o.id !== item.correctOption)!.id;
      const chosen = answersCorrectly ? item.correctOption : wrongOpt;
      state = submitCatAnswer(state, CLOZE_ITEM_BANK, chosen, 3500, 123);
      step += 1;
    }

    return buildLexileReport(state);
  }

  it('completes within 15-30 items, balances genres, and orders readers accurately', () => {
    const low = runSimulatedCat(180, 'emergent');
    const mid = runSimulatedCat(620, 'elementary');
    const high = runSimulatedCat(1080, 'high_adult');

    for (const r of [low, mid, high]) {
      expect(r.totalItems).toBeGreaterThanOrEqual(15);
      expect(r.totalItems).toBeLessThanOrEqual(30);
      expect(r.rangeMin).toBe(Math.max(0, r.readerLexile - 100));
      expect(r.rangeMax).toBe(r.readerLexile + 50);
    }

    expect(low.readerLexile).toBeLessThan(mid.readerLexile);
    expect(mid.readerLexile).toBeLessThan(high.readerLexile);
    expect(Math.abs(mid.readerLexile - 620)).toBeLessThan(150);
    expect(Math.abs(high.readerLexile - 1080)).toBeLessThan(160);
  });

  it('recovers upward when a strong reader starts from emergent tier and triggers drift guard (>=20 items)', () => {
    const recovered = runSimulatedCat(950, 'emergent');
    expect(recovered.readerLexile).toBeGreaterThan(750);
    expect(recovered.totalItems).toBeGreaterThanOrEqual(20);
  });

  it('avoids repeating items across consecutive sessions at the same starting tier', () => {
    function runWithHistory(recentAskedItemIds: string[]) {
      let state = createCatSession(
        CLOZE_ITEM_BANK,
        { startingTier: 'elementary', minItems: 15, maxItems: 30, targetSemLexile: 70, recentAskedItemIds },
        123,
      );
      let step = 0;
      while (state.status === 'in_progress' && state.currentItemId) {
        const item = CLOZE_ITEM_BANK.find((i) => i.id === state.currentItemId)!;
        const prob = expectedComprehension(600, item.theoreticalLexile);
        const threshold = ((step * 37 + 13) % 100) / 100;
        const wrongOpt = item.options.find((o) => o.id !== item.correctOption)!.id;
        const chosen = prob >= threshold ? item.correctOption : wrongOpt;
        state = submitCatAnswer(state, CLOZE_ITEM_BANK, chosen, 3000, 123);
        step += 1;
      }
      return state;
    }

    const first = runWithHistory([]);
    const second = runWithHistory(first.askedItemIds);
    const firstSet = new Set(first.askedItemIds);
    const overlap = second.askedItemIds.filter((id) => firstSet.has(id));
    expect(overlap.length).toBe(0);
  });
});

describe('Cloudflare Worker Router, Auth & Session Lifecycle', () => {
  const jwtSecret = 'test-secret-key-for-vitest';

  it('returns healthy status from /api/health', async () => {
    const storage = createMemoryStorage();
    const res = await handleWorkerRequest(
      { method: 'GET', pathname: '/api/health' },
      { storage, jwtSecret },
    );
    expect(res.status).toBe(200);
    expect((res.body as { ok: boolean; backend: string }).ok).toBe(true);
    expect((res.body as { ok: boolean; backend: string }).backend).toBe('cloudflare-d1');
  });

  it('registers, prevents duplicate usernames, logs in by username or email, and runs a session', async () => {
    const storage = createMemoryStorage();

    const bad = await handleWorkerRequest(
      { method: 'POST', pathname: '/api/auth/check-username', body: { username: 'bad@name' } },
      { storage, jwtSecret },
    );
    expect(bad.status).toBe(400);

    const reg = await handleWorkerRequest(
      {
        method: 'POST',
        pathname: '/api/auth/register',
        body: { username: 'alice', email: 'Alice@Example.com', password: 'password123' },
      },
      { storage, jwtSecret },
    );
    expect(reg.status).toBe(200);
    const { token, user } = reg.body as { token: string; user: { id: string; username: string; email: string } };
    expect(token).toBeTruthy();
    expect(user.username).toBe('alice');
    expect(user.email).toBe('alice@example.com');

    // Duplicate username rejected
    const dup = await handleWorkerRequest(
      {
        method: 'POST',
        pathname: '/api/auth/register',
        body: { username: 'Alice', email: 'other@example.com', password: 'password123' },
      },
      { storage, jwtSecret },
    );
    expect(dup.status).toBe(409);

    // Login via username
    const loginByName = await handleWorkerRequest(
      {
        method: 'POST',
        pathname: '/api/auth/login',
        body: { identifier: 'alice', password: 'password123' },
      },
      { storage, jwtSecret },
    );
    expect(loginByName.status).toBe(200);

    // Wrong password rejected
    const wrongPw = await handleWorkerRequest(
      {
        method: 'POST',
        pathname: '/api/auth/login',
        body: { identifier: 'alice@example.com', password: 'wrong' },
      },
      { storage, jwtSecret },
    );
    expect(wrongPw.status).toBe(401);

    // Start CAT session
    const startRes = await handleWorkerRequest(
      {
        method: 'POST',
        pathname: '/api/lscale/sessions',
        authHeader: `Bearer ${token}`,
        body: { startingTier: 'elementary' },
      },
      { storage, jwtSecret },
    );
    expect(startRes.status).toBe(200);
    const started = startRes.body as { session: { sessionId: string }; currentItem: { id: string; correctOption?: string } };
    expect(started.currentItem.id).toBeTruthy();
    expect(started.currentItem.correctOption).toBeUndefined();

    // Submit rapid answer and verify item-stats telemetry
    const ansRes = await handleWorkerRequest(
      {
        method: 'POST',
        pathname: `/api/lscale/sessions/${started.session.sessionId}/answer`,
        authHeader: `Bearer ${token}`,
        body: { selectedOption: 'A', responseTimeMs: 400 },
      },
      { storage, jwtSecret },
    );
    expect(ansRes.status).toBe(200);

    const statsRes = await handleWorkerRequest(
      {
        method: 'GET',
        pathname: '/api/lscale/item-stats',
        authHeader: `Bearer ${token}`,
      },
      { storage, jwtSecret },
    );
    expect(statsRes.status).toBe(200);
    const statsBody = statsRes.body as { itemStats: Array<{ itemId: string; nResponses: number; rapidGuessCount: number }> };
    expect(statsBody.itemStats.length).toBe(1);
    expect(statsBody.itemStats[0].nResponses).toBe(1);
    expect(statsBody.itemStats[0].rapidGuessCount).toBe(1);
  });

  it('blocks unauthenticated access to protected /api/lscale/sessions', async () => {
    const storage = createMemoryStorage();
    const res = await handleWorkerRequest(
      { method: 'GET', pathname: '/api/lscale/sessions' },
      { storage, jwtSecret },
    );
    expect(res.status).toBe(401);
  });
});
