import { useEffect, useRef, useState } from 'react';
import { BookOpen, Calculator, Compass, LogIn, LogOut, UserCheck } from 'lucide-react';
import {
  buildLexileReport,
  createCatSession,
  submitCatAnswer,
} from '../shared/lexile/catEngine.js';
import { CLOZE_ITEM_BANK } from '../shared/lexile/itemBank.js';
import type {
  CatSessionState,
  LexileReport,
  OptionKey,
  StartingTier,
} from '../shared/types.js';
import { AnalyzerCalculatorView } from './components/AnalyzerCalculatorView.tsx';
import { AuthGate } from './components/AuthGate.tsx';
import { BookMapView } from './components/BookMapView.tsx';
import { BrandLogo } from './components/BrandLogo.tsx';
import { CatRunnerView } from './components/CatRunnerView.tsx';
import { LandingView } from './components/LandingView.tsx';
import { ReportView } from './components/ReportView.tsx';
import { api, type ClientClozeItem, type CloudHistoryEntry } from './lib/api.js';
import { supabase } from './lib/supabase.js';

type ActiveTab = 'assessment' | 'analyzer' | 'bookmap';

const STORAGE_KEY = 'lscale_assessment_history_v1';

function loadLocalHistory(): CloudHistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('assessment');
  const [selectedTier, setSelectedTier] = useState<StartingTier>('elementary');

  // Auth state
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userUsername, setUserUsername] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authHint, setAuthHint] = useState<string | null>(null);
  const [recoveryPassword, setRecoveryPassword] = useState('');
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [recoveryNotice, setRecoveryNotice] = useState<string | null>(null);
  const pendingStartTierRef = useRef<StartingTier | null>(null);

  // Cloud vs local fallback mode
  const [cloudAvailable, setCloudAvailable] = useState(true);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);
  const [history, setHistory] = useState<CloudHistoryEntry[]>(loadLocalHistory);

  // Active assessment & report
  const [session, setSession] = useState<CatSessionState | null>(null);
  const [serverCurrentItem, setServerCurrentItem] = useState<ClientClozeItem | null>(null);
  const [isServerSession, setIsServerSession] = useState(false);
  const [busy, setBusy] = useState(false);
  const [activeReport, setActiveReport] = useState<{
    report: LexileReport;
    responses: CatSessionState['responses'];
  } | null>(null);
  const [calculatorReaderL, setCalculatorReaderL] = useState<number>(600);

  async function refreshCloudHistory() {
    try {
      const { history: cloudRows } = await api.getHistory();
      setCloudAvailable(true);
      setCloudNotice(null);
      setHistory(cloudRows);
      if (cloudRows[0]?.report?.readerLexile) {
        setCalculatorReaderL(cloudRows[0].report.readerLexile);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      // If Supabase table isn't migrated yet, fall back gracefully to local storage
      if (msg.includes('lscale_sessions') || msg.includes('schema cache')) {
        setCloudAvailable(false);
        setCloudNotice('云端数据表尚未初始化，已自动切换为本地保存模式。');
        setHistory(loadLocalHistory());
      }
    }
  }

  async function startAssessmentForTier(tier: StartingTier, preferCloud: boolean) {
    setBusy(true);
    try {
      if (preferCloud && cloudAvailable) {
        try {
          const res = await api.startSession(tier);
          setActiveReport(null);
          setSession(res.session);
          setServerCurrentItem(res.currentItem);
          setIsServerSession(true);
          setActiveTab('assessment');
          return;
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          if (msg.includes('lscale_sessions') || msg.includes('schema cache')) {
            setCloudAvailable(false);
            setCloudNotice('云端数据表尚未初始化，本次测评将保存在本地浏览器。');
          } else {
            throw err;
          }
        }
      }

      // Local CAT engine fallback / guest mode
      const seed = Date.now() % 100000;
      const newSession = createCatSession(
        CLOZE_ITEM_BANK,
        {
          startingTier: tier,
          minItems: 15,
          maxItems: 30,
          targetSemLexile: 70,
        },
        seed,
      );
      setActiveReport(null);
      setSession(newSession);
      setServerCurrentItem(null);
      setIsServerSession(false);
      setActiveTab('assessment');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    let mounted = true;
    const syncSession = (
      authSession: {
        user: { id: string; email?: string; user_metadata?: Record<string, unknown> };
      } | null,
    ) => {
      if (!mounted) return;
      if (authSession) {
        const metaUsername =
          typeof authSession.user.user_metadata?.username === 'string'
            ? authSession.user.user_metadata.username
            : null;
        setUserEmail(authSession.user.email ?? null);
        setUserUsername(metaUsername);
        setShowAuthModal(false);
        setAuthHint(null);
        refreshCloudHistory().then(() => {
          if (pendingStartTierRef.current) {
            const tier = pendingStartTierRef.current;
            pendingStartTierRef.current = null;
            startAssessmentForTier(tier, true);
          }
        });
      } else {
        setUserEmail(null);
        setUserUsername(null);
        setCloudNotice(null);
        setHistory(loadLocalHistory());
      }
    };

    supabase.auth.getSession().then(({ data: { session: s } }) => syncSession(s));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, s) => {
      syncSession(s);
      if (event === 'PASSWORD_RECOVERY') {
        setShowRecoveryModal(true);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!userEmail || !cloudAvailable) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [history, userEmail, cloudAvailable]);

  function handleRequestStartTest() {
    if (!userEmail) {
      pendingStartTierRef.current = selectedTier;
      setAuthHint('登录后可云端同步你的测评报告，或点击下方直接本地试测');
      setShowAuthModal(true);
      return;
    }
    startAssessmentForTier(selectedTier, true);
  }

  function finalizeLocalSession(completedState: CatSessionState) {
    const report = buildLexileReport(completedState);
    const entry: CloudHistoryEntry = {
      id: completedState.sessionId,
      completedAt: completedState.completedAt ?? new Date().toISOString(),
      startingTier: completedState.config.startingTier,
      report,
      responses: completedState.responses,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 15));
    setCalculatorReaderL(report.readerLexile);
    setActiveReport({ report, responses: completedState.responses });
    setSession(null);
    setServerCurrentItem(null);
  }

  async function handleSubmitAnswer(option: OptionKey, responseTimeMs: number) {
    if (!session || busy) return;

    if (isServerSession) {
      setBusy(true);
      try {
        const res = await api.submitAnswer(session.sessionId, option, responseTimeMs);
        if (res.session.status === 'completed' && res.report) {
          setCalculatorReaderL(res.report.readerLexile);
          setActiveReport({ report: res.report, responses: res.session.responses });
          setSession(null);
          setServerCurrentItem(null);
          await refreshCloudHistory();
        } else {
          setSession(res.session);
          setServerCurrentItem(res.currentItem);
        }
      } finally {
        setBusy(false);
      }
      return;
    }

    const next = submitCatAnswer(
      session,
      CLOZE_ITEM_BANK,
      option,
      responseTimeMs,
      Date.now() % 100000,
    );
    if (next.status === 'completed') {
      finalizeLocalSession(next);
    } else {
      setSession(next);
    }
  }

  async function handleFinishEarly() {
    if (!session || session.responses.length < session.config.minItems || busy) return;

    if (isServerSession) {
      setBusy(true);
      try {
        const res = await api.finishSession(session.sessionId);
        setCalculatorReaderL(res.report.readerLexile);
        setActiveReport({ report: res.report, responses: res.session.responses });
        setSession(null);
        setServerCurrentItem(null);
        await refreshCloudHistory();
      } finally {
        setBusy(false);
      }
      return;
    }

    finalizeLocalSession({
      ...session,
      status: 'completed',
      stopReason: 'sem_converged',
      completedAt: new Date().toISOString(),
    });
  }

  async function handleDeleteCloudSession(id: string) {
    try {
      await api.deleteSession(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
    } catch {
      // Ignore transient errors
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setSession(null);
    setServerCurrentItem(null);
    setActiveReport(null);
  }

  async function handleUpdateRecoveredPassword(e: React.FormEvent) {
    e.preventDefault();
    setRecoveryNotice(null);
    const { error } = await supabase.auth.updateUser({ password: recoveryPassword });
    if (error) {
      setRecoveryNotice(error.message);
      return;
    }
    setRecoveryPassword('');
    setShowRecoveryModal(false);
  }

  const currentItem: ClientClozeItem | null = isServerSession
    ? serverCurrentItem
    : session && session.currentItemId
      ? CLOZE_ITEM_BANK.find((i) => i.id === session.currentItemId) ?? null
      : null;

  const latestReaderL = activeReport?.report.readerLexile ?? history[0]?.report.readerLexile;
  const isInActiveQuiz = Boolean(activeTab === 'assessment' && session && currentItem);

  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof Compass }> = [
    { id: 'assessment', label: '阅读测评', icon: Compass },
    { id: 'analyzer', label: '文本测难', icon: Calculator },
    { id: 'bookmap', label: '分级书单', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar (Desktop + iPad + compact iPhone header) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur pt-safe">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
          <button
            type="button"
            onClick={() => {
              setActiveTab('assessment');
              setSession(null);
              setServerCurrentItem(null);
              setActiveReport(null);
            }}
            className="flex min-w-0 items-center gap-2.5 text-left"
          >
            <BrandLogo className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
            <div className="min-w-0">
              <div className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                L-Scale
              </div>
              <div className="hidden truncate text-[11px] text-slate-500 sm:block">
                自适应英语阅读测评 · 选书导航
              </div>
            </div>
          </button>

          {/* Desktop / iPad Navigation Pills */}
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Auth Button / User Badge */}
          <div className="flex shrink-0 items-center gap-2">
            {userEmail ? (
              <div className="flex items-center gap-1.5">
                <div className="flex min-h-[38px] max-w-[140px] items-center gap-1.5 rounded-xl border border-indigo-100 bg-indigo-50/70 px-2.5 py-1 text-xs font-medium text-indigo-900 sm:max-w-[200px]">
                  <UserCheck className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                  <span className="truncate">{userUsername || userEmail.split('@')[0]}</span>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="退出登录"
                  className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  pendingStartTierRef.current = null;
                  setAuthHint(null);
                  setShowAuthModal(true);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <LogIn className="h-3.5 w-3.5" />
                登录 / 注册
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Optional Non-blocking Cloud Notice */}
      {cloudNotice && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-800">
          {cloudNotice}
        </div>
      )}

      {/* Main Content (leave bottom room for iPhone tab bar when visible) */}
      <main
        className={`mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7 ${
          isInActiveQuiz ? 'pb-8' : 'pb-24 md:pb-10'
        }`}
      >
        {activeTab === 'assessment' && (
          <>
            {session && currentItem ? (
              <CatRunnerView
                session={session}
                currentItem={currentItem}
                busy={busy}
                onSubmitAnswer={handleSubmitAnswer}
                onFinishEarly={handleFinishEarly}
                onAbort={() => {
                  setSession(null);
                  setServerCurrentItem(null);
                }}
              />
            ) : activeReport ? (
              <ReportView
                report={activeReport.report}
                responses={activeReport.responses}
                onRetake={() => {
                  setActiveReport(null);
                  handleRequestStartTest();
                }}
                onOpenCalculator={(readerL) => {
                  setCalculatorReaderL(readerL);
                  setActiveTab('analyzer');
                }}
              />
            ) : (
              <LandingView
                selectedTier={selectedTier}
                onSelectTier={setSelectedTier}
                onStartTest={handleRequestStartTest}
                history={history}
                onViewReport={(entry) =>
                  setActiveReport({ report: entry.report, responses: entry.responses ?? [] })
                }
                onDeleteHistoryItem={userEmail && cloudAvailable ? handleDeleteCloudSession : undefined}
                onClearLocalHistory={() => setHistory([])}
                onOpenAnalyzer={() => setActiveTab('analyzer')}
                isAuthed={Boolean(userEmail)}
              />
            )}
          </>
        )}

        {activeTab === 'analyzer' && (
          <AnalyzerCalculatorView initialReaderLexile={calculatorReaderL} />
        )}

        {activeTab === 'bookmap' && <BookMapView latestReaderLexile={latestReaderL} />}
      </main>

      {/* Footer */}
      <footer className="hidden border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 md:block">
        <div className="mx-auto max-w-4xl px-4">
          L-Scale 为基于公开阅读测量方法论自研的类蓝思内部阅读指数，非 MetaMetrics® 官方认证 Lexile® 商标服务。
        </div>
      </footer>

      {/* iPhone / Small Tablet Fixed Bottom Navigation Bar */}
      {!isInActiveQuiz && (
        <nav
          aria-label="主导航"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-slate-200 bg-white/95 backdrop-blur pb-safe md:hidden"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-1 pt-1.5 text-[11px] font-semibold transition ${
                  active ? 'text-indigo-600' : 'text-slate-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthGate
          promptHint={authHint}
          onClose={() => {
            pendingStartTierRef.current = null;
            setShowAuthModal(false);
          }}
          onContinueAsGuest={() => {
            const tier = pendingStartTierRef.current ?? selectedTier;
            pendingStartTierRef.current = null;
            setShowAuthModal(false);
            startAssessmentForTier(tier, false);
          }}
        />
      )}

      {/* Password Recovery Modal */}
      {showRecoveryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleUpdateRecoveredPassword}
            className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-slate-900">设置新密码</h3>
            <p className="text-xs text-slate-500">请为你的 L-Scale 账号输入新的登录密码（至少 6 位）。</p>
            <input
              type="password"
              required
              minLength={6}
              value={recoveryPassword}
              onChange={(e) => setRecoveryPassword(e.target.value)}
              placeholder="输入新密码"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
            {recoveryNotice && (
              <p className="text-xs text-rose-600">{recoveryNotice}</p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRecoveryModal(false)}
                className="min-h-[42px] rounded-xl border border-slate-200 px-4 text-xs font-medium text-slate-600"
              >
                取消
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-xl bg-indigo-600 px-5 text-xs font-semibold text-white"
              >
                保存新密码
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
