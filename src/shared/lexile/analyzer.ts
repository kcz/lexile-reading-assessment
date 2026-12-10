import type { SliceAnalysis, TextAnalysisResult } from '../types.js';
import {
  DEFAULT_CALIBRATION,
  computeLexileFromMslMlf,
  type CalibrationCoefficients,
} from './calibration.js';
import { lookupWordLogFreq } from './frequencyTable.js';

export interface AnalyzeTextOptions {
  isPictureBook?: boolean;
  isNonfiction?: boolean;
  /** Optional whole-book word count when analyzing an excerpt from a <500w nonfiction book */
  fullBookWordCount?: number;
  minSliceWords?: number;
  coefficients?: CalibrationCoefficients;
}

interface ParsedSentence {
  text: string;
  words: string[];
}

const TITLE_ABBREVIATIONS = [
  'Mr.',
  'Mrs.',
  'Ms.',
  'Dr.',
  'Prof.',
  'Sr.',
  'Jr.',
  'St.',
];

const DOTTED_ABBREVIATIONS = ['U.S.', 'U.K.', 'a.m.', 'p.m.', 'e.g.', 'i.e.'];

function protectAbbreviations(text: string): string {
  let out = text;
  for (const abbr of TITLE_ABBREVIATIONS) {
    const escaped = abbr.replace(/\./g, '\\.');
    out = out.replace(new RegExp(`\\b${escaped}`, 'g'), abbr.replace(/\./g, '§DOT§'));
  }
  for (const abbr of DOTTED_ABBREVIATIONS) {
    const escaped = abbr.replace(/\./g, '\\.');
    // Protect internal dots while allowing the final dot to terminate a sentence if followed by Capital
    const parts = abbr.split('.');
    const internalProtected = `${parts[0]}§DOT§${parts[1]}.`;
    out = out.replace(new RegExp(`\\b${escaped}(?=\\s+[A-Z])`, 'g'), internalProtected);
    out = out.replace(new RegExp(`\\b${escaped}(?!\\s+[A-Z])`, 'g'), abbr.replace(/\./g, '§DOT§'));
  }
  // Protect decimal numbers like 3.14
  out = out.replace(/(\d)\.(\d)/g, '$1§DOT§$2');
  return out;
}

function extractWords(segment: string): string[] {
  const restored = segment.replace(/§DOT§/g, '');
  return restored.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) ?? [];
}

/**
 * Checks whether input text lacks conventional sentence-ending punctuation
 * (e.g. poetry, lists, recipes, song lyrics — excluded per Whitepaper p. 5).
 */
export function checkTextMeasurability(text: string): {
  measurable: boolean;
  reason?: string;
} {
  const trimmed = text.trim();
  if (!trimmed) {
    return { measurable: false, reason: '输入文本为空。' };
  }
  const allWords = trimmed.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) ?? [];
  if (allWords.length < 5) {
    return { measurable: false, reason: '有效英文词数过少（至少需要 5 个单词）。' };
  }

  const protectedText = protectAbbreviations(trimmed);
  const sentenceMarks = (protectedText.match(/[.?!;]/g) ?? []).length;

  if (sentenceMarks === 0 && allWords.length > 25) {
    return {
      measurable: false,
      reason: '文本缺少常规句末标点（. ? ! ;），可能为清单、菜谱、诗歌或歌词；依据白皮书规范不予测算，以免误判为超长单句。',
    };
  }

  // Detect line-by-line unpunctuated lists/poems/lyrics
  const nonEmptyLines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (nonEmptyLines.length >= 4) {
    const unpunctuatedLines = nonEmptyLines.filter((l) => !/[.?!;:,"”']$/.test(l)).length;
    if (unpunctuatedLines / nonEmptyLines.length >= 0.75 && sentenceMarks < nonEmptyLines.length * 0.3) {
      return {
        measurable: false,
        reason: '检测到大量无句末标点的换行短句（疑似诗歌、歌词或清单），不适用标准 MSL/MLF 定级。',
      };
    }
  }

  // Check if a single unpunctuated stretch exceeds 95 words
  const segments = protectedText.split(/[.?!;]+/);
  const maxSegmentWords = Math.max(
    0,
    ...segments.map((s) => (s.match(/[A-Za-z]+/g) ?? []).length),
  );
  if (maxSegmentWords > 95 && sentenceMarks <= 1) {
    return {
      measurable: false,
      reason: '连续超过 95 词未出现句末标点，疑似未标点文本，暂不测算。',
    };
  }

  return { measurable: true };
}

export function splitIntoSentences(text: string): ParsedSentence[] {
  const protectedText = protectAbbreviations(text.trim());
  const rawSegments = protectedText
    .split(/[.?!;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const sentences: ParsedSentence[] = [];
  for (const seg of rawSegments) {
    const words = extractWords(seg);
    if (words.length > 0) {
      sentences.push({
        text: seg.replace(/§DOT§/g, '.'),
        words,
      });
    }
  }
  return sentences;
}

/**
 * Slices sentences into chunks of at least `minSliceWords` (default 125 per Whitepaper p. 6).
 * If the 125th word falls mid-sentence, the slice extends to the end of that sentence.
 */
export function buildSlices(
  sentences: ParsedSentence[],
  minSliceWords = 125,
): ParsedSentence[][] {
  if (sentences.length === 0) return [];
  const totalWords = sentences.reduce((sum, s) => sum + s.words.length, 0);
  if (totalWords <= minSliceWords) {
    return [sentences];
  }

  const slices: ParsedSentence[][] = [];
  let current: ParsedSentence[] = [];
  let currentWords = 0;

  for (const sent of sentences) {
    current.push(sent);
    currentWords += sent.words.length;
    if (currentWords >= minSliceWords) {
      slices.push(current);
      current = [];
      currentWords = 0;
    }
  }

  // Merge small trailing remainder into the previous slice so short tail fragments do not skew average
  if (current.length > 0) {
    if (slices.length > 0 && currentWords < Math.floor(minSliceWords * 0.5)) {
      slices[slices.length - 1].push(...current);
    } else {
      slices.push(current);
    }
  }

  return slices;
}

export function roundToLexile(val: number): number {
  return Math.max(0, Math.round(val / 5) * 5);
}

/**
 * Analyzes an English text passage or book excerpt using MLF, MSL, 125-word slicing,
 * and <200L emergent scaffolding deductions (-120L).
 */
export function analyzeText(
  text: string,
  options: AnalyzeTextOptions = {},
): TextAnalysisResult {
  const {
    isPictureBook = false,
    isNonfiction = false,
    fullBookWordCount,
    minSliceWords = 125,
    coefficients = DEFAULT_CALIBRATION,
  } = options;

  const measurability = checkTextMeasurability(text);
  if (!measurability.measurable) {
    return {
      measurable: false,
      unmeasurableReason: measurability.reason,
      wordCount: 0,
      sentenceCount: 0,
      sliceCount: 0,
      msl: 0,
      mlf: 0,
      rawLexile: 0,
      adjustmentApplied: 0,
      exactLexile: 0,
      lexile: 0,
      slices: [],
      oovCount: 0,
      rarestWords: [],
    };
  }

  const sentences = splitIntoSentences(text);
  const slicesRaw = buildSlices(sentences, minSliceWords);

  let totalWords = 0;
  let totalSentences = 0;
  let totalLogFreq = 0;
  let oovCount = 0;
  const wordFreqSeen = new Map<string, number>();

  const sliceResults: SliceAnalysis[] = slicesRaw.map((sliceSents, idx) => {
    const sWords = sliceSents.flatMap((s) => s.words);
    const wCount = sWords.length;
    const sCount = sliceSents.length;
    let sliceLogFreqSum = 0;

    for (const w of sWords) {
      const lookup = lookupWordLogFreq(w);
      sliceLogFreqSum += lookup.logFreq;
      totalLogFreq += lookup.logFreq;
      if (lookup.isOov) oovCount += 1;
      const lower = w.toLowerCase();
      if (!wordFreqSeen.has(lower)) {
        wordFreqSeen.set(lower, lookup.logFreq);
      }
    }

    totalWords += wCount;
    totalSentences += sCount;
    const msl = wCount / Math.max(1, sCount);
    const mlf = sliceLogFreqSum / Math.max(1, wCount);
    const sliceLexile = computeLexileFromMslMlf(msl, mlf, coefficients);

    return {
      index: idx + 1,
      wordCount: wCount,
      sentenceCount: sCount,
      msl: Number(msl.toFixed(2)),
      mlf: Number(mlf.toFixed(4)),
      lexile: Math.round(sliceLexile),
    };
  });

  const overallMsl = totalWords / Math.max(1, totalSentences);
  const overallMlf = totalLogFreq / Math.max(1, totalWords);
  const rawLexile =
    sliceResults.reduce((sum, s) => sum + s.lexile, 0) / Math.max(1, sliceResults.length);

  // Special Text Measurement Cases (Whitepaper pp. 6-7):
  // Texts designed for emergent/early readers (generally resulting <200L) receive -120L for
  // fiction picture-book illustration scaffolding or nonfiction books with <500 words.
  let adjustmentApplied = 0;
  let adjustmentReason: string | undefined;
  const effectiveBookWords = fullBookWordCount ?? totalWords;

  if (rawLexile <= coefficients.emergentPreAdjustmentThreshold) {
    if (isPictureBook) {
      adjustmentApplied = -coefficients.specialCaseDeduction;
      adjustmentReason = '低阶虚构绘本插图脚手架修正（-120L）';
    } else if (isNonfiction && effectiveBookWords < 500) {
      adjustmentApplied = -coefficients.specialCaseDeduction;
      adjustmentReason = '少于 500 词低阶非虚构重复/定义句式修正（-120L）';
    }
  }

  const exactLexile = Math.max(0, rawLexile + adjustmentApplied);
  const rarestWords = Array.from(wordFreqSeen.entries())
    .sort((a, b) => a[1] - b[1])
    .slice(0, 6)
    .map(([word, logFreq]) => ({ word, logFreq: Number(logFreq.toFixed(3)) }));

  return {
    measurable: true,
    wordCount: totalWords,
    sentenceCount: totalSentences,
    sliceCount: sliceResults.length,
    msl: Number(overallMsl.toFixed(2)),
    mlf: Number(overallMlf.toFixed(4)),
    rawLexile: Math.round(rawLexile),
    adjustmentApplied,
    adjustmentReason,
    exactLexile: Number(exactLexile.toFixed(1)),
    lexile: roundToLexile(exactLexile),
    slices: sliceResults,
    oovCount,
    rarestWords,
  };
}
