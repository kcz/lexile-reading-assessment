import { BookOpen, Compass, Gauge, History, Play, Trash2 } from 'lucide-react';
import type { StartingTier } from '../../shared/types.js';
import type { CloudHistoryEntry } from '../lib/api.js';

interface LandingViewProps {
  selectedTier: StartingTier;
  onSelectTier: (tier: StartingTier) => void;
  onStartTest: () => void;
  history: CloudHistoryEntry[];
  onViewReport: (entry: CloudHistoryEntry) => void;
  onDeleteHistoryItem?: (id: string) => void;
  onClearLocalHistory?: () => void;
  onOpenAnalyzer: () => void;
  isAuthed: boolean;
}

const TIER_OPTIONS: Array<{
  id: StartingTier;
  title: string;
  rangeHint: string;
  desc: string;
}> = [
  {
    id: 'emergent',
    title: '启蒙起步',
    rangeHint: '绘本 / 低年级 (< 250L)',
    desc: '熟悉基础高频词和短句，正在建立英文阅读信心。',
  },
  {
    id: 'elementary',
    title: '小学巩固',
    rangeHint: '桥梁书 / 中高年级 (250L–600L)',
    desc: '能读懂短篇故事和基础科普，准备过渡到章节书。',
  },
  {
    id: 'middle',
    title: '初中流利',
    rangeHint: '章节小说 / 初中 (600L–950L)',
    desc: '可独立阅读原版青少年小说与百科读物。',
  },
  {
    id: 'high_adult',
    title: '高中及进阶',
    rangeHint: '长篇原著 / 高中及成人 (950L+)',
    desc: '能够理解复杂长句、抽象概念及深度论证文章。',
  },
];

export function LandingView({
  selectedTier,
  onSelectTier,
  onStartTest,
  history,
  onViewReport,
  onDeleteHistoryItem,
  onClearLocalHistory,
  onOpenAnalyzer,
  isAuthed,
}: LandingViewProps) {
  const latest = history[0];
  const combinedEstimate =
    history.length >= 2
      ? Math.round(
          history.slice(0, 3).reduce((sum, h) => sum + h.report.readerLexile, 0) /
            Math.min(3, history.length) /
            5,
        ) * 5
      : null;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Clean Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 p-6 text-white shadow-lg sm:p-9">
        <div className="max-w-3xl space-y-3.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3 py-1 text-xs font-medium text-indigo-200">
            科学匹配阅读难度 · 约 8 分钟完成
          </div>
          <h1 className="text-2xl font-bold leading-snug tracking-tight sm:text-4xl">
            测出你的英文阅读指数，
            <span className="text-amber-300">选对每一本原版书</span>
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            系统根据你的实时作答动态调整题目难度（15–30 题），精准定位当前阅读水平与{' '}
            <span className="font-semibold text-white">75% 最佳理解区间</span>，告别“太难读不懂”或“太简单没提升”。
          </p>

          <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-3 sm:gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-200">
                <Compass className="h-4 w-4 shrink-0 text-emerald-300" />
                自适应出题（15–30 题）
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                答对自动升难、答错温和回落，均衡覆盖故事与科普两大体裁。
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-200">
                <Gauge className="h-4 w-4 shrink-0 text-amber-300" />
                人书同尺（[L-100, L+50]）
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                直接给出最适合独立阅读与进阶提升的选书难度区间。
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-200">
                <BookOpen className="h-4 w-4 shrink-0 text-sky-300" />
                文章难易随时测
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                粘贴任意英文段落即可分析文本难度，并预测孩子的理解比例。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Starting Tier Selection */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-bold text-slate-900">选择你的起始参考阶段</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
              仅用于确定第 1 题的起点，前几题会根据作答情况自动快速校准。
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAnalyzer}
            className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
          >
            先测文章难度 →
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {TIER_OPTIONS.map((opt) => {
            const active = selectedTier === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectTier(opt.id)}
                className={`min-h-[84px] rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/75 ring-2 ring-indigo-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 sm:text-base">{opt.title}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {opt.rangeHint}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{opt.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-col items-stretch justify-between gap-3 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-slate-600">
            <strong className="text-slate-800">作答说明：</strong>
            阅读短文并选择最合适的词或短语补全结尾句子，请勿使用翻译工具。
          </p>
          <button
            type="button"
            onClick={onStartTest}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99]"
          >
            <Play className="h-4 w-4 fill-current" />
            {isAuthed ? '开始阅读测评' : '登录并开始测评'}
          </button>
        </div>
      </section>

      {/* History */}
      {history.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">
                {isAuthed ? '云端测评记录' : '本地测评记录'}
              </h2>
            </div>
            <div className="flex items-center gap-2.5">
              {combinedEstimate !== null && (
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  近 {Math.min(3, history.length)} 次均值：{combinedEstimate}L
                </span>
              )}
              {!isAuthed && onClearLocalHistory && (
                <button
                  type="button"
                  onClick={onClearLocalHistory}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  清空
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 divide-y divide-slate-100">
            {history.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-bold text-indigo-700">
                      {entry.report.readerLexile}L
                    </span>
                    <span className="text-xs text-slate-500">
                      选书区间 {entry.report.rangeMin}L – {entry.report.rangeMax}L
                    </span>
                    {latest?.id === entry.id && (
                      <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                        最新
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {new Date(entry.completedAt).toLocaleString('zh-CN')} · {entry.report.totalItems} 题（正确率 {entry.report.accuracy}%）
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewReport(entry)}
                    className="min-h-[40px] rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    查看报告
                  </button>
                  {isAuthed && onDeleteHistoryItem && (
                    <button
                      type="button"
                      onClick={() => onDeleteHistoryItem(entry.id)}
                      aria-label="删除此记录"
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
