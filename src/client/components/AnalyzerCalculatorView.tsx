import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Calculator, FileText, Sparkles } from 'lucide-react';
import { analyzeText } from '../../shared/lexile/analyzer.js';
import { expectedComprehension, lexileForTargetComprehension } from '../../shared/lexile/rasch.js';

interface AnalyzerCalculatorViewProps {
  initialReaderLexile?: number;
}

const PRESET_SAMPLES = [
  {
    id: 'emergent',
    label: '启蒙绘本',
    isPictureBook: true,
    isNonfiction: false,
    text: 'The frogs live in a pond. They swim in the water. When it rains, they sit on a green leaf.',
  },
  {
    id: 'hp_style',
    label: '少年奇幻',
    isPictureBook: false,
    isNonfiction: false,
    text: 'Harry had never even heard of Hogwarts when the letters started dropping onto the doormat. Written in emerald-green ink on heavy parchment, each envelope bore his exact cupboard address. Uncle Vernon snatched the thick letter away before Harry could unfold the mysterious crest.',
  },
  {
    id: 'academic',
    label: '科普学术',
    isPictureBook: false,
    isNonfiction: true,
    text: 'Marine biologists investigating deep-sea hydrothermal vents discovered complex ecosystems thriving entirely without sunlight. Rather than relying on photosynthesis, specialized bacteria oxidize dissolved sulfur compounds to generate energy, forming the foundation of a resilient food web beneath crushing ocean pressure.',
  },
  {
    id: 'unmeasurable',
    label: '清单/诗歌',
    isPictureBook: false,
    isNonfiction: false,
    text: 'Two eggs\nOne cup of flour\nHalf cup of milk\nA pinch of salt\nFresh butter\nWarm maple syrup',
  },
];

export function AnalyzerCalculatorView({
  initialReaderLexile = 600,
}: AnalyzerCalculatorViewProps) {
  const [text, setText] = useState(PRESET_SAMPLES[1].text);
  const [isPictureBook, setIsPictureBook] = useState(false);
  const [isNonfiction, setIsNonfiction] = useState(false);
  const [readerLexile, setReaderLexile] = useState(initialReaderLexile);

  useEffect(() => {
    setReaderLexile(initialReaderLexile);
  }, [initialReaderLexile]);

  const analysis = useMemo(
    () =>
      analyzeText(text, {
        isPictureBook,
        isNonfiction,
      }),
    [text, isPictureBook, isNonfiction],
  );

  const predictedPct = analysis.measurable
    ? Math.round(expectedComprehension(readerLexile, analysis.lexile) * 100)
    : null;

  const target75Reader = analysis.measurable
    ? lexileForTargetComprehension(analysis.lexile, 0.75)
    : null;

  function getVerdict(pct: number) {
    if (pct >= 85) {
      return { label: '轻松流畅（适合自主泛读或巩固自信）', cls: 'bg-sky-50 text-sky-800 border-sky-200' };
    }
    if (pct >= 70) {
      return { label: '黄金匹配区（75% 左右最佳成长区间）', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
    }
    if (pct >= 55) {
      return { label: '略有挑战（建议亲子共读或先讲背景词）', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
    }
    return { label: '难度偏高（建议先选低一档的文本）', cls: 'bg-rose-50 text-rose-800 border-rose-200' };
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: Input */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-7">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">粘贴英文段落，快速测难度</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_SAMPLES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setText(p.text);
                  setIsPictureBook(p.isPictureBook);
                  setIsNonfiction(p.isNonfiction);
                }}
                className="min-h-[34px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={9}
          placeholder="粘贴任意英文文章或图书片段（包含正常句号/问号等标点）..."
          className="mt-4 w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 font-serif text-base leading-relaxed text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none sm:text-sm"
        />

        <div className="mt-4 flex flex-col gap-2.5 text-xs text-slate-700 sm:flex-row sm:gap-5">
          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={isPictureBook}
              onChange={(e) => setIsPictureBook(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            低阶绘本（插图辅助理解，自动 -120L）
          </label>
          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={isNonfiction}
              onChange={(e) => setIsNonfiction(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            低阶短篇科普（&lt; 500 词，自动 -120L）
          </label>
        </div>
      </section>

      {/* Right: Results */}
      <section className="space-y-5 lg:col-span-5">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-sm font-bold text-slate-900">文本难度分析</h3>

          {!analysis.measurable ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <div className="font-semibold">暂不测算此类文本</div>
                <p className="mt-1">{analysis.unmeasurableReason}</p>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="flex items-baseline justify-between rounded-2xl bg-indigo-50 p-4">
                <div>
                  <div className="text-xs font-medium text-indigo-600">文章阅读难度</div>
                  <div className="text-4xl font-extrabold text-indigo-950">{analysis.lexile}L</div>
                  {analysis.adjustmentApplied !== 0 && (
                    <div className="mt-1 text-[11px] font-medium text-amber-700">
                      原始 {analysis.rawLexile}L → {analysis.adjustmentReason}
                    </div>
                  )}
                </div>
                <div className="text-right text-xs text-slate-600">
                  <div>{analysis.wordCount} 词 · {analysis.sentenceCount} 句</div>
                  <div className="mt-0.5 text-slate-400">分片数：{analysis.sliceCount}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-slate-500">平均句长</div>
                  <div className="mt-0.5 text-lg font-bold text-slate-900">{analysis.msl} 词/句</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-slate-500">常见词指数</div>
                  <div className="mt-0.5 text-lg font-bold text-slate-900">{analysis.mlf}</div>
                </div>
              </div>

              {analysis.rarestWords.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-600">文中生僻/关键提升词</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {analysis.rarestWords.map((rw) => (
                      <span
                        key={rw.word}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                      >
                        {rw.word}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">读者理解率预测</h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            拖动滑块模拟不同阅读水平，估算读懂上面这段文字的比例。
          </p>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-600">读者能力值</span>
              <span className="text-base text-indigo-700">{readerLexile}L</span>
            </div>
            <input
              type="range"
              min={50}
              max={1500}
              step={10}
              value={readerLexile}
              onChange={(e) => setReaderLexile(Number(e.target.value))}
              className="mt-2 h-6 w-full cursor-pointer accent-indigo-600"
            />
          </div>

          {predictedPct !== null && target75Reader !== null && (
            <div className="mt-3 space-y-2.5">
              <div className={`rounded-2xl border p-3.5 ${getVerdict(predictedPct).cls}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">预期理解率</span>
                  <span className="text-2xl font-extrabold">{predictedPct}%</span>
                </div>
                <div className="mt-1 text-xs font-medium">{getVerdict(predictedPct).label}</div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                <span>达到 75% 最佳匹配度建议能力值：<strong>{target75Reader}L</strong></span>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
