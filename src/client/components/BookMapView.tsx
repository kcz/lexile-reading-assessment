import { useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { LSCALE_BOOK_MAP } from '../../shared/lexile/bookMap.js';
import { expectedComprehension } from '../../shared/lexile/rasch.js';
import type { Genre } from '../../shared/types.js';

interface BookMapViewProps {
  latestReaderLexile?: number;
}

export function BookMapView({ latestReaderLexile }: BookMapViewProps) {
  const [genreFilter, setGenreFilter] = useState<'all' | Genre>('all');
  const [query, setQuery] = useState('');

  const filtered = LSCALE_BOOK_MAP.filter((b) => {
    if (genreFilter !== 'all' && b.genre !== genreFilter) return false;
    if (
      query.trim() &&
      !b.title.toLowerCase().includes(query.toLowerCase()) &&
      !b.author.toLowerCase().includes(query.toLowerCase()) &&
      !b.descriptionZh.includes(query)
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">分级原版书单图谱</h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            覆盖 110L 启蒙绘本至 1350L 专业阅读
            {latestReaderLexile !== undefined &&
              ` · 已高亮你的舒适区 [${Math.max(0, latestReaderLexile - 100)}L, ${latestReaderLexile + 50}L]`}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-52">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索书名或作者..."
              className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex gap-1.5">
            {(['all', 'literature', 'expository'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenreFilter(g)}
                className={`min-h-[40px] flex-1 rounded-xl px-3 py-1.5 text-xs font-medium transition sm:flex-none ${
                  genreFilter === g
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {g === 'all' ? '全部' : g === 'literature' ? '文学' : '科普'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((book) => {
          const inSweetSpot =
            latestReaderLexile !== undefined &&
            book.lexile >= Math.max(0, latestReaderLexile - 100) &&
            book.lexile <= latestReaderLexile + 50;
          const pred =
            latestReaderLexile !== undefined
              ? Math.round(expectedComprehension(latestReaderLexile, book.lexile) * 100)
              : null;

          return (
            <article
              key={book.id}
              className={`flex flex-col justify-between rounded-3xl border bg-white p-5 shadow-sm transition ${
                inSweetSpot
                  ? 'border-emerald-400 ring-2 ring-emerald-500/15'
                  : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`rounded-lg px-2.5 py-0.5 text-[11px] font-semibold ${
                      book.genre === 'literature'
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {book.genre === 'literature' ? '文学故事' : '科普非虚构'}
                  </span>
                  <span className="rounded-lg bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white">
                    {book.lexile}L
                  </span>
                </div>
                <h3 className="mt-3 font-bold text-slate-900">{book.title}</h3>
                <p className="text-xs text-slate-500">{book.author}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {book.descriptionZh}
                </p>
                <blockquote className="mt-3 rounded-xl bg-slate-50 p-3 font-serif text-xs italic leading-relaxed text-slate-600">
                  “{book.sampleExcerpt}”
                </blockquote>
              </div>

              {pred !== null && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className={inSweetSpot ? 'font-semibold text-emerald-700' : 'text-slate-500'}>
                    {inSweetSpot ? '★ 黄金舒适区匹配' : '预期理解率'}
                  </span>
                  <span className="font-bold text-slate-900">{pred}%</span>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
