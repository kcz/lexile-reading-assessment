import { Award, BookMarked, Calculator, Compass, RotateCcw } from 'lucide-react';
import { LSCALE_BOOK_MAP } from '../../shared/lexile/bookMap.js';
import { expectedComprehension } from '../../shared/lexile/rasch.js';
import type { CatResponseRecord, LexileReport } from '../../shared/types.js';

interface ReportViewProps {
  report: LexileReport;
  responses: CatResponseRecord[];
  onRetake: () => void;
  onOpenCalculator: (readerLexile: number) => void;
}

export function ReportView({
  report,
  responses,
  onRetake,
  onOpenCalculator,
}: ReportViewProps) {
  const maxScale = 1500;
  const readerPct = Math.min(100, Math.max(0, (report.readerLexile / maxScale) * 100));
  const rangeMinPct = Math.min(100, Math.max(0, (report.rangeMin / maxScale) * 100));
  const rangeMaxPct = Math.min(100, Math.max(0, (report.rangeMax / maxScale) * 100));

  const matchedBooks = LSCALE_BOOK_MAP.filter(
    (b) => b.lexile >= report.rangeMin && b.lexile <= report.rangeMax,
  ).sort(
    (a, b) => Math.abs(a.lexile - report.readerLexile) - Math.abs(b.lexile - report.readerLexile),
  );

  const recommendedBooks =
    matchedBooks.length > 0
      ? matchedBooks
      : [...LSCALE_BOOK_MAP]
          .sort(
            (a, b) =>
              Math.abs(a.lexile - report.readerLexile) - Math.abs(b.lexile - report.readerLexile),
          )
          .slice(0, 4);

  const chartW = 560;
  const chartH = 160;
  const padX = 34;
  const padY = 18;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const points = responses.map((r, idx) => {
    const x =
      responses.length <= 1 ? padX + innerW / 2 : padX + (idx / (responses.length - 1)) * innerW;
    const y = padY + innerH - (Math.min(1500, Math.max(0, r.lexileAfter)) / 1500) * innerH;
    return { x, y, r };
  });

  const polylineStr = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="space-y-6">
      {/* Main Score Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-xl sm:p-9">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-200">
              <Award className="h-4 w-4 text-amber-300" />
              {report.bandLabelZh}
            </div>
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl">
                {report.readerLexile}L
              </span>
              <span className="text-xs font-medium text-indigo-200 sm:text-sm">
                波动范围 {report.confidenceLow}L – {report.confidenceHigh}L（±{report.semLexile}L）
              </span>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
              {report.readingLevelSummaryZh}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col">
            <button
              type="button"
              onClick={() => onOpenCalculator(report.readerLexile)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              <Calculator className="h-4 w-4" />
              测任意文章读懂比例
            </button>
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
            >
              <RotateCcw className="h-4 w-4" />
              重新测评
            </button>
          </div>
        </div>

        {/* Scale Bar */}
        <div className="mt-7 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-1 text-xs text-slate-300 sm:flex-row sm:items-center">
            <span>阅读水平标尺（0L – 1500L）</span>
            <span className="font-semibold text-emerald-300">
              推荐选书区间：{report.rangeMin}L – {report.rangeMax}L（约 75% 理解率）
            </span>
          </div>
          <div className="relative mt-4 h-3.5 w-full rounded-full bg-slate-800">
            <div
              className="absolute top-0 h-full rounded-full bg-emerald-400/85"
              style={{
                left: `${rangeMinPct}%`,
                width: `${Math.max(2, rangeMaxPct - rangeMinPct)}%`,
              }}
            />
            <div
              className="absolute -top-1.5 h-6.5 w-1.5 -translate-x-1/2 rounded-full bg-amber-300 shadow"
              style={{ left: `${readerPct}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-slate-400">
            <span>0L</span>
            <span>300L</span>
            <span>600L</span>
            <span>900L</span>
            <span>1200L</span>
            <span>1500L+</span>
          </div>
        </div>
      </section>

      {/* Matched Books (Prioritized on mobile & desktop!) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookMarked className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">
              适合你当前水平的推荐书单（{report.rangeMin}L – {report.rangeMax}L）
            </h3>
          </div>
          <span className="text-xs text-slate-500">理解率 70%–85% 为最佳成长区</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {recommendedBooks.map((book) => {
            const predPct = Math.round(
              expectedComprehension(report.readerLexile, book.lexile) * 100,
            );
            return (
              <div
                key={book.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 p-4 transition hover:border-indigo-200"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900">{book.title}</h4>
                      <p className="text-xs text-slate-500">
                        {book.author} · {book.genre === 'literature' ? '文学故事' : '科普读物'}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                      {book.lexile}L
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {book.descriptionZh}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                  <span className="text-slate-500">预期读懂比例</span>
                  <span
                    className={`font-bold ${
                      predPct >= 70 && predPct <= 85
                        ? 'text-emerald-600'
                        : predPct > 85
                          ? 'text-sky-600'
                          : 'text-amber-600'
                    }`}
                  >
                    {predPct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Three-Axis Reading Tips */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-indigo-600" />
          <h3 className="text-base font-bold text-slate-900">选书与阅读调节建议</h3>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="text-xs font-bold text-indigo-700">按兴趣与信心调节</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {report.threeAxisAdvice.readerZh}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="text-xs font-bold text-emerald-700">按故事与科普平衡调节</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {report.threeAxisAdvice.textZh}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="text-xs font-bold text-amber-700">按泛读与精读场景调节</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {report.threeAxisAdvice.contextZh}
            </p>
          </div>
        </div>
      </section>

      {/* Diagnostic Details + Convergence Trajectory */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
          <h3 className="text-base font-bold text-slate-900">测评精度与体裁表现</h3>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">作答题数</div>
              <div className="mt-1 text-xl font-bold text-slate-900">{report.totalItems} 题</div>
              <div className="mt-0.5 text-[11px] text-indigo-600">
                {report.stopReason === 'sem_converged' ? '误差达标收敛' : '完成全部题目'}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">总体答对率</div>
              <div className="mt-1 text-xl font-bold text-slate-900">{report.accuracy}%</div>
              <div className="mt-0.5 text-[11px] text-slate-500">
                {report.correctCount} / {report.totalItems} 题
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">故事阅读理解</div>
              <div className="mt-1 text-xl font-bold text-slate-900">
                {report.literatureAccuracy}%
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">科普阅读理解</div>
              <div className="mt-1 text-xl font-bold text-slate-900">
                {report.expositoryAccuracy}%
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">能力值逐题收敛曲线</h3>
            <span className="text-xs text-slate-500">绿点=答对 · 红点=答错</span>
          </div>
          {points.length > 0 ? (
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="mt-3 w-full overflow-visible rounded-xl bg-slate-50"
            >
              {[300, 600, 900, 1200].map((val) => {
                const y = padY + innerH - (val / 1500) * innerH;
                return (
                  <g key={val}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={chartW - padX}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray="4 4"
                    />
                    <text x={4} y={y + 4} fontSize="10" fill="#94a3b8">
                      {val}
                    </text>
                  </g>
                );
              })}
              <polyline fill="none" stroke="#4f46e5" strokeWidth="2.5" points={polylineStr} />
              {points.map((p) => (
                <circle
                  key={p.r.sequenceIndex}
                  cx={p.x}
                  cy={p.y}
                  r={4}
                  fill={p.r.isCorrect ? '#10b981' : '#f43f5e'}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
              ))}
            </svg>
          ) : (
            <div className="mt-4 rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-400">
              从历史摘要恢复的报告不单独展开逐题曲线
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
