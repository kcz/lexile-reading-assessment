export type Genre = 'literature' | 'expository';

export type DifficultyBand =
  | 'B1_EMERGENT'
  | 'B2_EARLY'
  | 'B3_INTERMEDIATE'
  | 'B4_ADVANCED'
  | 'B5_ACADEMIC';

export type StartingTier = 'emergent' | 'elementary' | 'middle' | 'high_adult';

export type OptionKey = 'A' | 'B' | 'C' | 'D';

export interface SliceAnalysis {
  index: number;
  wordCount: number;
  sentenceCount: number;
  msl: number;
  mlf: number;
  lexile: number;
}

export interface TextAnalysisResult {
  measurable: boolean;
  unmeasurableReason?: string;
  wordCount: number;
  sentenceCount: number;
  sliceCount: number;
  msl: number;
  mlf: number;
  rawLexile: number;
  adjustmentApplied: number;
  adjustmentReason?: string;
  exactLexile: number;
  lexile: number;
  slices: SliceAnalysis[];
  oovCount: number;
  rarestWords: Array<{ word: string; logFreq: number }>;
}

export interface ClozeOption {
  id: OptionKey;
  text: string;
}

export interface ClozeItem {
  id: string;
  band: DifficultyBand;
  genre: Genre;
  title: string;
  passage: string;
  promptSentence: string;
  options: ClozeOption[];
  correctOption: OptionKey;
  isPictureScaffold?: boolean;
  pictureHintZh?: string;
  isNonfictionUnder500?: boolean;
  wordCount: number;
  msl: number;
  mlf: number;
  theoreticalLexile: number;
  observedLexile?: number;
  pointBiserial?: number;
  pValue?: number;
  nResponses?: number;
  distractorCounts?: Record<OptionKey, number>;
}

export interface CatConfig {
  minItems: number;
  maxItems: number;
  targetSemLexile: number;
  startingTier: StartingTier;
  recentAskedItemIds?: string[];
  priorLexileHint?: number;
}

export interface CatResponseRecord {
  itemId: string;
  genre: Genre;
  band: DifficultyBand;
  itemLexile: number;
  sequenceIndex: number;
  selectedOption: OptionKey;
  isCorrect: boolean;
  responseTimeMs: number;
  isRapidGuess?: boolean;
  weightApplied?: number;
  lexileAfter: number;
  semAfter: number;
}

export type CatStopReason = 'sem_converged' | 'max_items' | 'bank_exhausted';

export interface CatSessionState {
  sessionId: string;
  config: CatConfig;
  status: 'in_progress' | 'completed';
  posteriorWeights: number[];
  initialPriorMean: number;
  estimatedLexile: number;
  semLexile: number;
  responses: CatResponseRecord[];
  askedItemIds: string[];
  recentAskedItemIds?: string[];
  currentItemId: string | null;
  stopReason?: CatStopReason;
  startedAt: string;
  completedAt?: string;
}

export interface LexileReport {
  readerLexile: number;
  semLexile: number;
  confidenceLow: number;
  confidenceHigh: number;
  rangeMin: number;
  rangeMax: number;
  totalItems: number;
  correctCount: number;
  accuracy: number;
  literatureAccuracy: number;
  expositoryAccuracy: number;
  stopReason: CatStopReason;
  band: DifficultyBand;
  bandLabelZh: string;
  readingLevelSummaryZh: string;
  threeAxisAdvice: {
    readerZh: string;
    textZh: string;
    contextZh: string;
  };
}

export interface BookEntry {
  id: string;
  title: string;
  author: string;
  genre: Genre;
  lexile: number;
  band: DifficultyBand;
  descriptionZh: string;
  sampleExcerpt: string;
}
