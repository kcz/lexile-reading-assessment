import type {
  CatConfig,
  CatResponseRecord,
  CatSessionState,
  ClozeItem,
  DifficultyBand,
  LexileReport,
  OptionKey,
} from '../types.js';
import {
  buildInitialPrior,
  computeResponseWeight,
  itemFisherInformation,
  summarizePosterior,
  updatePosterior,
} from './rasch.js';

export const DEFAULT_CAT_CONFIG: Omit<CatConfig, 'startingTier'> = {
  minItems: 15,
  maxItems: 30,
  targetSemLexile: 70,
};

function getItemDifficulty(item: ClozeItem): number {
  return item.observedLexile ?? item.theoreticalLexile;
}

export function getBandForLexile(lexile: number): {
  band: DifficultyBand;
  labelZh: string;
  summaryZh: string;
} {
  if (lexile < 200) {
    return {
      band: 'B1_EMERGENT',
      labelZh: 'Band 1 · 启蒙起步级 (< 200L)',
      summaryZh: '能够借助高频词汇、短句与图文语境理解简单日常语句，建议从有插图支撑的绘本与重复句型分级读物入手。',
    };
  }
  if (lexile < 500) {
    return {
      band: 'B2_EARLY',
      labelZh: 'Band 2 · 基础巩固级 (200L–495L)',
      summaryZh: '可独立理解常见故事与基础科普短文，具备基本上下文猜词能力，适合桥梁书与初级章节读物。',
    };
  }
  if (lexile < 850) {
    return {
      band: 'B3_INTERMEDIATE',
      labelZh: 'Band 3 · 流利进阶级 (500L–845L)',
      summaryZh: '能够顺畅处理因果/转折复合句与跨句指代，适合阅读标准儿童章节小说及中级非虚构读物。',
    };
  }
  if (lexile < 1150) {
    return {
      band: 'B4_ADVANCED',
      labelZh: 'Band 4 · 熟练拓展级 (850L–1145L)',
      summaryZh: '具备较强的长难句解析与隐含推论能力，可胜任主流青少年文学（如《哈利·波特》量级）及学科科普文章。',
    };
  }
  return {
    band: 'B5_ACADEMIC',
    labelZh: 'Band 5 · 学术精研级 (1150L+)',
    summaryZh: '能够驾驭高密度学术词汇、嵌套长句及复杂论证逻辑，适合经典原著、新闻深度报道与专业文献阅读。',
  };
}

export function selectNextItem(
  state: CatSessionState,
  items: ClozeItem[],
  seed = 42,
): ClozeItem | null {
  const askedSet = new Set(state.askedItemIds);
  const available = items.filter((item) => !askedSet.has(item.id));
  if (available.length === 0) return null;

  // Cross-session deduplication: prefer items not seen in recent sessions
  // as long as at least one informative unseen candidate exists near the reader's level.
  const recentIds = state.recentAskedItemIds ?? [];
  const recentOrder = new Map<string, number>();
  recentIds.forEach((id, idx) => {
    if (!recentOrder.has(id)) recentOrder.set(id, idx);
  });

  const unseen = available.filter((item) => !recentOrder.has(item.id));
  const informativeUnseen = unseen.filter(
    (item) => itemFisherInformation(state.estimatedLexile, getItemDifficulty(item)) >= 0.08,
  );
  let basePool = available;
  if (informativeUnseen.length > 0) {
    basePool = informativeUnseen;
  } else if (unseen.length > 0) {
    basePool = unseen;
  }

  // Content balancing: maintain Literature / Expository balance
  const litCount = state.responses.filter((r) => r.genre === 'literature').length;
  const expCount = state.responses.filter((r) => r.genre === 'expository').length;

  let pool = basePool;
  if (litCount - expCount >= 2) {
    const expPool = basePool.filter((i) => i.genre === 'expository');
    if (expPool.length > 0) pool = expPool;
  } else if (expCount - litCount >= 2) {
    const litPool = basePool.filter((i) => i.genre === 'literature');
    if (litPool.length > 0) pool = litPool;
  }

  // Phase 1 routing: for the first 3 items, take a slightly broader exploratory step if uniform streak
  const count = state.responses.length;
  let targetL = state.estimatedLexile;
  if (count > 0 && count <= 3) {
    const allCorrect = state.responses.every((r) => r.isCorrect);
    const allWrong = state.responses.every((r) => !r.isCorrect);
    if (allCorrect) targetL = Math.min(1500, state.estimatedLexile + 160);
    else if (allWrong) targetL = Math.max(50, state.estimatedLexile - 160);
  }

  const scored = pool.map((item) => {
    const itemL = getItemDifficulty(item);
    const info =
      count > 0 && count <= 3 && targetL !== state.estimatedLexile
        ? 1 / (1 + Math.abs(itemL - targetL) / 120)
        : itemFisherInformation(state.estimatedLexile, itemL);
    // If all unseen items are exhausted and we fell back to seen items, prefer least recently seen
    const recencyPenalty = recentOrder.has(item.id)
      ? 1 / (recentOrder.get(item.id)! + 2)
      : 0;
    return { item, score: info - recencyPenalty * 0.05 };
  });

  scored.sort((a, b) => b.score - a.score);

  // Exposure control: rotate across top 3 near-optimal candidates
  const bestScore = scored[0].score;
  const nearOptimal = scored.filter((s) => s.score >= bestScore * 0.85).slice(0, 3);
  const topCandidates = nearOptimal.length > 0 ? nearOptimal : scored.slice(0, 1);
  const pickIdx = Math.abs(seed + state.responses.length * 13) % topCandidates.length;
  return topCandidates[pickIdx].item;
}

export function createCatSession(
  items: ClozeItem[],
  partialConfig: Partial<CatConfig> & Pick<CatConfig, 'startingTier'>,
  seed = 42,
): CatSessionState {
  const config: CatConfig = {
    ...DEFAULT_CAT_CONFIG,
    ...partialConfig,
  };
  const { weights: prior, priorMean } = buildInitialPrior(
    config.startingTier,
    config.priorLexileHint,
  );
  const { eapLexile, semLexile } = summarizePosterior(prior);

  const initialState: CatSessionState = {
    sessionId: `lscale-${Date.now()}-${Math.abs(seed) % 10000}`,
    config,
    status: 'in_progress',
    posteriorWeights: prior,
    initialPriorMean: priorMean,
    estimatedLexile: eapLexile,
    semLexile,
    responses: [],
    askedItemIds: [],
    recentAskedItemIds: partialConfig.recentAskedItemIds ?? [],
    currentItemId: null,
    startedAt: new Date().toISOString(),
  };

  const firstItem = selectNextItem(initialState, items, seed);
  return {
    ...initialState,
    currentItemId: firstItem?.id ?? null,
  };
}

function canStopForConvergence(
  state: CatSessionState,
  responses: CatResponseRecord[],
  estimatedLexile: number,
  semLexile: number,
): boolean {
  if (semLexile > state.config.targetSemLexile) {
    return false;
  }

  // Drift guard: if ability shifted >240L from initial prior (mismatched tier), require at least 20 items
  const priorMean = state.initialPriorMean ?? estimatedLexile;
  const driftedFar = Math.abs(estimatedLexile - priorMean) > 240;
  const effectiveMinItems = driftedFar
    ? Math.max(state.config.minItems, 20)
    : state.config.minItems;

  if (responses.length < effectiveMinItems) {
    return false;
  }

  // Tail stability guard: ensure the last 4 responses have settled within a 60L window
  const tail = responses.slice(-4).map((r) => r.lexileAfter);
  if (tail.length === 4) {
    const spread = Math.max(...tail) - Math.min(...tail);
    if (spread > 60) {
      return false;
    }
  }

  return true;
}

export function submitCatAnswer(
  state: CatSessionState,
  items: ClozeItem[],
  selectedOption: OptionKey,
  responseTimeMs = 0,
  seed = 42,
): CatSessionState {
  if (state.status === 'completed' || !state.currentItemId) {
    return state;
  }

  const currentItem = items.find((i) => i.id === state.currentItemId);
  if (!currentItem) {
    return {
      ...state,
      status: 'completed',
      stopReason: 'bank_exhausted',
      completedAt: new Date().toISOString(),
    };
  }

  const itemL = getItemDifficulty(currentItem);
  const isCorrect = selectedOption === currentItem.correctOption;
  const { weight, isRapidGuess } = computeResponseWeight(
    responseTimeMs,
    currentItem.wordCount,
  );
  const nextPosterior = updatePosterior(state.posteriorWeights, itemL, isCorrect, weight);
  const { eapLexile, semLexile } = summarizePosterior(nextPosterior);

  const record: CatResponseRecord = {
    itemId: currentItem.id,
    genre: currentItem.genre,
    band: currentItem.band,
    itemLexile: itemL,
    sequenceIndex: state.responses.length + 1,
    selectedOption,
    isCorrect,
    responseTimeMs,
    isRapidGuess,
    weightApplied: weight,
    lexileAfter: eapLexile,
    semAfter: semLexile,
  };

  const nextResponses = [...state.responses, record];
  const nextAsked = [...state.askedItemIds, currentItem.id];

  const baseUpdated: CatSessionState = {
    ...state,
    posteriorWeights: nextPosterior,
    estimatedLexile: eapLexile,
    semLexile,
    responses: nextResponses,
    askedItemIds: nextAsked,
  };

  // Evaluate stopping criteria
  if (nextResponses.length >= state.config.maxItems) {
    return {
      ...baseUpdated,
      status: 'completed',
      currentItemId: null,
      stopReason: 'max_items',
      completedAt: new Date().toISOString(),
    };
  }

  if (canStopForConvergence(baseUpdated, nextResponses, eapLexile, semLexile)) {
    return {
      ...baseUpdated,
      status: 'completed',
      currentItemId: null,
      stopReason: 'sem_converged',
      completedAt: new Date().toISOString(),
    };
  }

  const nextItem = selectNextItem(baseUpdated, items, seed);
  if (!nextItem) {
    return {
      ...baseUpdated,
      status: 'completed',
      currentItemId: null,
      stopReason: 'bank_exhausted',
      completedAt: new Date().toISOString(),
    };
  }

  return {
    ...baseUpdated,
    currentItemId: nextItem.id,
  };
}

export function buildLexileReport(state: CatSessionState): LexileReport {
  const readerLexile = state.estimatedLexile;
  const semLexile = state.semLexile;
  const totalItems = state.responses.length;
  const correctCount = state.responses.filter((r) => r.isCorrect).length;
  const accuracy = totalItems > 0 ? Math.round((correctCount / totalItems) * 100) : 0;

  const litItems = state.responses.filter((r) => r.genre === 'literature');
  const expItems = state.responses.filter((r) => r.genre === 'expository');
  const literatureAccuracy =
    litItems.length > 0
      ? Math.round((litItems.filter((r) => r.isCorrect).length / litItems.length) * 100)
      : 0;
  const expositoryAccuracy =
    expItems.length > 0
      ? Math.round((expItems.filter((r) => r.isCorrect).length / expItems.length) * 100)
      : 0;

  const bandMeta = getBandForLexile(readerLexile);
  const rangeMin = Math.max(0, readerLexile - 100);
  const rangeMax = readerLexile + 50;

  const litVsExpGap = literatureAccuracy - expositoryAccuracy;
  let textAdvice = `当前文学类正确率 ${literatureAccuracy}%、说明文正确率 ${expositoryAccuracy}%，两类体裁可在 [${rangeMin}L, ${rangeMax}L] 区间均衡选书。`;
  if (litVsExpGap >= 15) {
    textAdvice = `文学叙事理解（${literatureAccuracy}%）明显优于说明文（${expositoryAccuracy}%）；阅读科普/社科新体裁时，建议先选舒适区下沿 [${rangeMin}L, ${Math.max(rangeMin, readerLexile - 30)}L] 建立背景词汇。`;
  } else if (litVsExpGap <= -15) {
    textAdvice = `科普说明理解（${expositoryAccuracy}%）优于文学故事（${literatureAccuracy}%）；阅读长篇小说或陌生叙事风格时，建议从舒适区中下段温和切入。`;
  }

  return {
    readerLexile,
    semLexile,
    confidenceLow: Math.max(0, readerLexile - semLexile),
    confidenceHigh: readerLexile + semLexile,
    rangeMin,
    rangeMax,
    totalItems,
    correctCount,
    accuracy,
    literatureAccuracy,
    expositoryAccuracy,
    stopReason: state.stopReason ?? 'max_items',
    band: bandMeta.band,
    bandLabelZh: bandMeta.labelZh,
    readingLevelSummaryZh: bandMeta.summaryZh,
    threeAxisAdvice: {
      readerZh: `当孩子自主挑选感兴趣的话题时，可上探至 ${readerLexile}L–${rangeMax}L 激发成长；若对阅读有畏难情绪，优先选择 ${rangeMin}L–${Math.max(rangeMin, readerLexile - 40)}L 建立流畅感与自信。`,
      textZh: textAdvice,
      contextZh: `睡前自由泛读可适当放宽题材难度；若是课堂精读或备考训练，建议严格控制在理解率 ≥ 75%（≤ ${readerLexile}L）的文本区间内。`,
    },
  };
}
