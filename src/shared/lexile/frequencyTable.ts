import freqJson from '../data/wordFreq.json' with { type: 'json' };

interface WordFreqPayload {
  totalTokens: number;
  limit: number;
  oovScaled: number;
  words: Record<string, number>;
}

const payload = freqJson as WordFreqPayload;
const WORD_MAP: Record<string, number> = payload.words;
const OOV_LOG_FREQ = payload.oovScaled / 1000;

export interface WordFreqLookup {
  logFreq: number;
  matchedWord: string;
  isOov: boolean;
}

const IRREGULAR_LEMMAS: Record<string, string> = {
  children: 'child',
  men: 'man',
  women: 'woman',
  feet: 'foot',
  teeth: 'tooth',
  mice: 'mouse',
  geese: 'goose',
  went: 'go',
  gone: 'go',
  saw: 'see',
  seen: 'see',
  ate: 'eat',
  eaten: 'eat',
  ran: 'run',
  came: 'come',
  took: 'take',
  taken: 'take',
  gave: 'give',
  given: 'give',
  made: 'make',
  said: 'say',
  told: 'tell',
  found: 'find',
  thought: 'think',
  brought: 'bring',
  bought: 'buy',
  caught: 'catch',
  taught: 'teach',
  flew: 'fly',
  flown: 'fly',
  grew: 'grow',
  grown: 'grow',
  knew: 'know',
  known: 'know',
  wrote: 'write',
  written: 'write',
  spoke: 'speak',
  spoken: 'speak',
  broke: 'break',
  broken: 'break',
  fell: 'fall',
  fallen: 'fall',
  held: 'hold',
  kept: 'keep',
  slept: 'sleep',
  felt: 'feel',
  left: 'leave',
  lost: 'lose',
  built: 'build',
  sent: 'send',
  spent: 'spend',
  stood: 'stand',
  sat: 'sit',
  heard: 'hear',
  led: 'lead',
  swam: 'swim',
  begun: 'begin',
  began: 'begin',
  sang: 'sing',
  sung: 'sing',
  wore: 'wear',
  worn: 'wear',
  threw: 'throw',
  thrown: 'throw',
  drew: 'draw',
  drawn: 'draw',
  better: 'good',
  best: 'good',
  worse: 'bad',
  worst: 'bad',
};

function tryStemCandidates(word: string): string[] {
  const candidates: string[] = [];
  if (word in IRREGULAR_LEMMAS) {
    candidates.push(IRREGULAR_LEMMAS[word]);
  }
  if (word.endsWith("'s") || word.endsWith("’s")) {
    candidates.push(word.slice(0, -2));
  }
  if (word.endsWith('ies') && word.length > 4) {
    candidates.push(`${word.slice(0, -3)}y`);
  }
  if (word.endsWith('ied') && word.length > 4) {
    candidates.push(`${word.slice(0, -3)}y`);
  }
  if (word.endsWith('es') && word.length > 3) {
    candidates.push(word.slice(0, -2));
    candidates.push(word.slice(0, -1));
  }
  if (word.endsWith('s') && word.length > 3) {
    candidates.push(word.slice(0, -1));
  }
  if (word.endsWith('ed') && word.length > 4) {
    const base = word.slice(0, -2);
    candidates.push(base);
    candidates.push(`${base}e`);
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) {
      candidates.push(base.slice(0, -1));
    }
  }
  if (word.endsWith('ing') && word.length > 5) {
    const base = word.slice(0, -3);
    candidates.push(base);
    candidates.push(`${base}e`);
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) {
      candidates.push(base.slice(0, -1));
    }
  }
  if (word.endsWith('ly') && word.length > 4) {
    candidates.push(word.slice(0, -2));
    if (word.endsWith('ily')) {
      candidates.push(`${word.slice(0, -3)}y`);
    }
  }
  if (word.endsWith('er') && word.length > 4) {
    const base = word.slice(0, -2);
    candidates.push(base);
    candidates.push(`${base}e`);
  }
  if (word.endsWith('est') && word.length > 5) {
    const base = word.slice(0, -3);
    candidates.push(base);
    candidates.push(`${base}e`);
  }
  return candidates;
}

/**
 * Looks up the base-10 log frequency per 5 million words in the normalized benchmark corpus.
 */
export function lookupWordLogFreq(rawWord: string): WordFreqLookup {
  const clean = rawWord.toLowerCase().replace(/[^a-z']/g, '');
  const alphaOnly = clean.replace(/'/g, '');
  if (!alphaOnly) {
    return { logFreq: OOV_LOG_FREQ, matchedWord: clean, isOov: true };
  }

  if (alphaOnly in WORD_MAP) {
    return {
      logFreq: WORD_MAP[alphaOnly] / 1000,
      matchedWord: alphaOnly,
      isOov: false,
    };
  }

  for (const cand of tryStemCandidates(alphaOnly)) {
    if (cand in WORD_MAP) {
      return {
        logFreq: WORD_MAP[cand] / 1000,
        matchedWord: cand,
        isOov: false,
      };
    }
  }

  // Handle common contractions by averaging or looking up root
  if (clean.includes("'")) {
    const root = clean.split("'")[0];
    if (root && root in WORD_MAP) {
      return {
        logFreq: WORD_MAP[root] / 1000,
        matchedWord: root,
        isOov: false,
      };
    }
  }

  return {
    logFreq: OOV_LOG_FREQ,
    matchedWord: alphaOnly,
    isOov: true,
  };
}

export function getFrequencyCorpusStats(): { vocabularySize: number; oovLogFreq: number } {
  return {
    vocabularySize: payload.limit,
    oovLogFreq: OOV_LOG_FREQ,
  };
}
