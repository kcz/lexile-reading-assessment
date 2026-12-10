import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, ImageIcon, LogOut } from 'lucide-react';
import type { CatSessionState, OptionKey } from '../../shared/types.js';
import type { ClientClozeItem } from '../lib/api.js';

interface CatRunnerViewProps {
  session: CatSessionState;
  currentItem: ClientClozeItem;
  busy?: boolean;
  onSubmitAnswer: (option: OptionKey, responseTimeMs: number) => void;
  onFinishEarly: () => void;
  onAbort: () => void;
}

export function CatRunnerView({
  session,
  currentItem,
  busy = false,
  onSubmitAnswer,
  onFinishEarly,
  onAbort,
}: CatRunnerViewProps) {
  const [selected, setSelected] = useState<OptionKey | null>(null);
  const [itemStartTime, setItemStartTime] = useState<number>(() => Date.now());

  useEffect(() => {
    setSelected(null);
    setItemStartTime(Date.now());
  }, [currentItem.id]);

  const itemNumber = session.responses.length + 1;
  const maxItems = session.config.maxItems;
  const minItems = session.config.minItems;
  const canFinishEarly = session.responses.length >= minItems;
  const isConvergingClose = session.semLexile <= 90;

  const promptParts = currentItem.promptSentence.split('_____');

  function handleConfirm() {
    if (!selected || busy) return;
    const elapsed = Math.max(200, Date.now() - itemStartTime);
    onSubmitAnswer(selected, elapsed);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 sm:space-y-5">
      {/* Compact Responsive Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="rounded-xl bg-indigo-600 px-3 py-1 text-xs font-bold text-white">
            第 {itemNumber} 题
          </span>
          <span className="text-xs font-medium text-slate-600">
            {currentItem.genre === 'literature' ? '故事阅读' : '科普阅读'}
          </span>
          <span className="hidden text-xs text-slate-400 sm:inline">
            · {isConvergingClose ? '精度已接近稳定' : '自适应难度校准中'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {canFinishEarly && (
            <button
              type="button"
              disabled={busy}
              onClick={onFinishEarly}
              className="min-h-[36px] rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
            >
              提前交卷看报告
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={onAbort}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            退出
          </button>
        </div>
      </div>

      {/* Subtle Progress Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${Math.min(100, Math.round((itemNumber / maxItems) * 100))}%` }}
        />
      </div>

      {/* Distraction-Free Reading Surface */}
      <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-9">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 sm:text-sm">
            {currentItem.title}
          </h2>
          <span className="text-[11px] text-slate-400">{currentItem.wordCount} 词</span>
        </div>

        {currentItem.isPictureScaffold && currentItem.pictureHintZh && (
          <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/75 p-3.5 text-xs leading-relaxed text-amber-900">
            <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{currentItem.pictureHintZh}</span>
          </div>
        )}

        <p className="font-serif text-[17px] leading-[1.8] text-slate-800 sm:text-[19px] sm:leading-[1.85]">
          {currentItem.passage}
        </p>

        <hr className="my-5 border-slate-100 sm:my-6" />

        {/* Cloze Completion Sentence */}
        <div className="rounded-2xl bg-indigo-50/75 p-4 sm:p-5">
          <div className="mb-1 text-[11px] font-semibold text-indigo-600">
            根据短文内容，选择最恰当的一项补全句子
          </div>
          <p className="text-base font-medium leading-relaxed text-slate-900 sm:text-lg">
            {promptParts.length === 2 ? (
              <>
                {promptParts[0]}
                <span className="mx-1 inline-block min-w-20 border-b-2 border-indigo-600 px-2 text-center font-bold text-indigo-700">
                  {selected
                    ? currentItem.options.find((o) => o.id === selected)?.text
                    : '______'}
                </span>
                {promptParts[1]}
              </>
            ) : (
              currentItem.promptSentence
            )}
          </p>
        </div>

        {/* Touch-friendly 4 Options */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:mt-5 sm:grid-cols-2 sm:gap-3">
          {currentItem.options.map((opt) => {
            const isSelected = selected === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={busy}
                onClick={() => setSelected(opt.id)}
                className={`flex min-h-[54px] items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {opt.id}
                  </span>
                  <span className="text-base font-medium leading-snug">{opt.text}</span>
                </div>
                {isSelected && <CheckCircle2 className="h-5 w-5 shrink-0 text-white" />}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end pb-safe sm:pb-0">
          <button
            type="button"
            disabled={!selected || busy}
            onClick={handleConfirm}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 sm:w-auto"
          >
            {busy ? '计算中...' : itemNumber >= maxItems ? '提交并查看报告' : '确认并继续'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </article>
    </div>
  );
}
