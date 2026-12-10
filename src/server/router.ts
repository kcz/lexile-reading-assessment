import { createClient } from '@supabase/supabase-js';
import {
  buildLexileReport,
  createCatSession,
  submitCatAnswer,
} from '../shared/lexile/catEngine.js';
import { CLOZE_ITEM_BANK } from '../shared/lexile/itemBank.js';
import type {
  CatSessionState,
  ClozeItem,
  LexileReport,
  OptionKey,
  StartingTier,
} from '../shared/types.js';

export interface ApiResult {
  status: number;
  body: unknown;
}

function getSupabaseConfig() {
  const url =
    process.env.SUPABASE_URL ??
    process.env.VITE_SUPABASE_URL ??
    'https://nhcbjopohvfqcystaano.supabase.co';
  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY ??
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    'sb_publishable_0ZuPIIQu_dQzqYT57XfMGg_CimaAq7f';
  return { url, key };
}

function createPublicSupabase() {
  const { url, key } = getSupabaseConfig();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function createAuthedSupabase(authHeader: string) {
  const { url, key } = getSupabaseConfig();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authHeader } },
  });
}

function isValidUsername(username: string): boolean {
  return (
    username.length >= 2 &&
    username.length <= 32 &&
    !username.includes('@') &&
    !/\s/.test(username)
  );
}

async function resolveIdentifierToEmail(
  supabase: ReturnType<typeof createPublicSupabase>,
  identifier: string,
): Promise<string | null> {
  const clean = identifier.trim();
  if (!clean) return null;
  if (clean.includes('@')) {
    return clean.toLowerCase();
  }
  const secret = process.env.AUTH_LOOKUP_SECRET;
  if (!secret) {
    throw new Error('当前环境未配置用户名登录映射，请直接使用邮箱地址登录');
  }
  const { data, error } = await supabase.rpc('resolve_login_email', {
    p_username: clean,
    p_secret: secret,
  });
  if (error) {
    throw new Error(error.message);
  }
  return typeof data === 'string' && data ? data.toLowerCase() : null;
}

function sanitizeItemForClient(item: ClozeItem | null) {
  if (!item) return null;
  const { correctOption: _omit, ...safe } = item;
  return safe;
}

export async function handleApiRequest(params: {
  method: string;
  pathname: string;
  authHeader?: string;
  body?: unknown;
}): Promise<ApiResult> {
  const { method, pathname, authHeader, body } = params;

  try {
    if (pathname === '/api/health' && method === 'GET') {
      const { url } = getSupabaseConfig();
      return { status: 200, body: { ok: true, backend: 'supabase', supabaseUrl: url } };
    }

    if (pathname === '/api/auth/check-username' && method === 'POST') {
      const payload = (body ?? {}) as { username?: string };
      const username = (payload.username ?? '').trim();
      if (!isValidUsername(username)) {
        return {
          status: 400,
          body: { available: false, error: '用户名需为 2–32 位字符，且不能包含空格或 @ 符号' },
        };
      }
      const secret = process.env.AUTH_LOOKUP_SECRET;
      if (!secret) {
        return { status: 200, body: { available: true } };
      }
      const supabase = createPublicSupabase();
      const { data, error } = await supabase.rpc('is_username_available', {
        p_username: username,
        p_secret: secret,
      });
      if (error) throw new Error(error.message);
      return { status: 200, body: { available: Boolean(data) } };
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      const payload = (body ?? {}) as { identifier?: string; password?: string };
      const identifier = (payload.identifier ?? '').trim();
      const password = payload.password ?? '';
      if (!identifier || !password) {
        return { status: 400, body: { error: '请输入用户名或邮箱以及登录密码' } };
      }

      const supabase = createPublicSupabase();
      const email = await resolveIdentifierToEmail(supabase, identifier);
      if (!email) {
        return { status: 401, body: { error: '用户名/邮箱或密码错误' } };
      }

      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.session) {
        const msg = error?.message?.toLowerCase().includes('email not confirmed')
          ? '该账号邮箱尚未验证，请先查收邮件并点击验证链接'
          : '用户名/邮箱或密码错误';
        return { status: 401, body: { error: msg } };
      }

      return {
        status: 200,
        body: {
          session: {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
          },
          user: {
            id: data.user.id,
            email: data.user.email,
            username:
              typeof data.user.user_metadata?.username === 'string'
                ? data.user.user_metadata.username
                : null,
          },
        },
      };
    }

    if (pathname === '/api/auth/otp/send' && method === 'POST') {
      const payload = (body ?? {}) as { identifier?: string; redirectTo?: string };
      const identifier = (payload.identifier ?? '').trim();
      if (!identifier) {
        return { status: 400, body: { error: '请输入用户名或邮箱地址' } };
      }

      const supabase = createPublicSupabase();
      const email = await resolveIdentifierToEmail(supabase, identifier);
      if (!email) {
        return { status: 404, body: { error: '未找到对应的注册账号，请先完成注册' } };
      }

      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: payload.redirectTo ? { emailRedirectTo: payload.redirectTo } : undefined,
      });
      if (error) {
        return { status: 400, body: { error: error.message } };
      }

      return {
        status: 200,
        body: { ok: true, usedEmailInput: identifier.includes('@') },
      };
    }

    if (pathname === '/api/auth/otp/verify' && method === 'POST') {
      const payload = (body ?? {}) as { identifier?: string; token?: string };
      const identifier = (payload.identifier ?? '').trim();
      const token = (payload.token ?? '').trim();
      if (!identifier || !token) {
        return { status: 400, body: { error: '请输入用户名/邮箱和验证码' } };
      }

      const supabase = createPublicSupabase();
      const email = await resolveIdentifierToEmail(supabase, identifier);
      if (!email) {
        return { status: 401, body: { error: '账号或验证码无效' } };
      }

      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'email',
      });
      if (error || !data.session) {
        return { status: 401, body: { error: error?.message ?? '验证码无效或已过期' } };
      }

      return {
        status: 200,
        body: {
          session: {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
          },
        },
      };
    }

    if (pathname === '/api/auth/reset-password' && method === 'POST') {
      const payload = (body ?? {}) as { identifier?: string; redirectTo?: string };
      const identifier = (payload.identifier ?? '').trim();
      if (!identifier) {
        return { status: 400, body: { error: '请输入用户名或邮箱地址' } };
      }

      const supabase = createPublicSupabase();
      const email = await resolveIdentifierToEmail(supabase, identifier);
      if (!email) {
        return { status: 404, body: { error: '未找到对应的注册账号，请检查用户名或邮箱' } };
      }

      const { error } = await supabase.auth.resetPasswordForEmail(
        email,
        payload.redirectTo ? { redirectTo: payload.redirectTo } : undefined,
      );
      if (error) {
        return { status: 400, body: { error: error.message } };
      }

      return {
        status: 200,
        body: { ok: true, usedEmailInput: identifier.includes('@') },
      };
    }

    // Protected L-Scale session endpoints
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { status: 401, body: { error: '请先登录后再访问云端测评数据' } };
    }

    const supabase = createAuthedSupabase(authHeader);
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();
    if (authErr || !user) {
      return { status: 401, body: { error: '登录状态已失效，请重新登录' } };
    }

    if (pathname === '/api/lscale/sessions' && method === 'GET') {
      const { data, error } = await supabase
        .from('lscale_sessions')
        .select('id, starting_tier, status, state, report, reader_lexile, sem_lexile, total_items, started_at, completed_at')
        .eq('status', 'completed')
        .order('completed_at', { ascending: false })
        .limit(20);
      if (error) throw new Error(error.message);

      const history = (data ?? []).map((row) => ({
        id: row.id as string,
        completedAt: (row.completed_at ?? row.started_at) as string,
        startingTier: row.starting_tier as StartingTier,
        report: row.report as LexileReport,
        responses: ((row.state as CatSessionState | null)?.responses ?? []),
      }));
      return { status: 200, body: { history } };
    }

    if (pathname === '/api/lscale/sessions' && method === 'POST') {
      const payload = (body ?? {}) as { startingTier?: StartingTier };
      const startingTier: StartingTier = payload.startingTier ?? 'elementary';
      const seed = Date.now() % 100000;
      const state = createCatSession(
        CLOZE_ITEM_BANK,
        {
          startingTier,
          minItems: 15,
          maxItems: 30,
          targetSemLexile: 70,
        },
        seed,
      );

      const { error } = await supabase.from('lscale_sessions').insert({
        id: state.sessionId,
        user_id: user.id,
        starting_tier: startingTier,
        status: state.status,
        state,
        total_items: 0,
        started_at: state.startedAt,
      });
      if (error) throw new Error(error.message);

      const currentItem = state.currentItemId
        ? CLOZE_ITEM_BANK.find((i) => i.id === state.currentItemId) ?? null
        : null;

      return {
        status: 200,
        body: {
          session: state,
          currentItem: sanitizeItemForClient(currentItem),
        },
      };
    }

    const answerMatch = pathname.match(/^\/api\/lscale\/sessions\/([^/]+)\/answer$/);
    if (answerMatch && method === 'POST') {
      const sessionId = answerMatch[1];
      const payload = (body ?? {}) as { selectedOption?: OptionKey; responseTimeMs?: number };
      if (!payload.selectedOption) {
        return { status: 400, body: { error: '请选择答案选项' } };
      }

      const { data: row, error: fetchErr } = await supabase
        .from('lscale_sessions')
        .select('id, state, status')
        .eq('id', sessionId)
        .maybeSingle();
      if (fetchErr) throw new Error(fetchErr.message);
      if (!row) return { status: 404, body: { error: '测评会话不存在' } };

      const prevState = row.state as CatSessionState;
      const nextState = submitCatAnswer(
        prevState,
        CLOZE_ITEM_BANK,
        payload.selectedOption,
        Number(payload.responseTimeMs ?? 0),
        Date.now() % 100000,
      );

      const report = nextState.status === 'completed' ? buildLexileReport(nextState) : null;
      const { error: updateErr } = await supabase
        .from('lscale_sessions')
        .update({
          status: nextState.status,
          state: nextState,
          report,
          reader_lexile: report?.readerLexile ?? null,
          sem_lexile: report?.semLexile ?? nextState.semLexile,
          total_items: nextState.responses.length,
          completed_at: nextState.completedAt ?? null,
        })
        .eq('id', sessionId);
      if (updateErr) throw new Error(updateErr.message);

      const nextItem = nextState.currentItemId
        ? CLOZE_ITEM_BANK.find((i) => i.id === nextState.currentItemId) ?? null
        : null;

      return {
        status: 200,
        body: {
          session: nextState,
          currentItem: sanitizeItemForClient(nextItem),
          report,
        },
      };
    }

    const finishMatch = pathname.match(/^\/api\/lscale\/sessions\/([^/]+)\/finish$/);
    if (finishMatch && method === 'POST') {
      const sessionId = finishMatch[1];
      const { data: row, error: fetchErr } = await supabase
        .from('lscale_sessions')
        .select('id, state')
        .eq('id', sessionId)
        .maybeSingle();
      if (fetchErr) throw new Error(fetchErr.message);
      if (!row) return { status: 404, body: { error: '测评会话不存在' } };

      const prevState = row.state as CatSessionState;
      if (prevState.responses.length < prevState.config.minItems) {
        return {
          status: 400,
          body: { error: `至少完成 ${prevState.config.minItems} 题后才可提前生成报告` },
        };
      }

      const completedState: CatSessionState = {
        ...prevState,
        status: 'completed',
        currentItemId: null,
        stopReason: 'sem_converged',
        completedAt: new Date().toISOString(),
      };
      const report = buildLexileReport(completedState);

      const { error: updateErr } = await supabase
        .from('lscale_sessions')
        .update({
          status: 'completed',
          state: completedState,
          report,
          reader_lexile: report.readerLexile,
          sem_lexile: report.semLexile,
          total_items: completedState.responses.length,
          completed_at: completedState.completedAt,
        })
        .eq('id', sessionId);
      if (updateErr) throw new Error(updateErr.message);

      return {
        status: 200,
        body: { session: completedState, report },
      };
    }

    const deleteMatch = pathname.match(/^\/api\/lscale\/sessions\/([^/]+)$/);
    if (deleteMatch && method === 'DELETE') {
      const sessionId = deleteMatch[1];
      const { error } = await supabase.from('lscale_sessions').delete().eq('id', sessionId);
      if (error) throw new Error(error.message);
      return { status: 200, body: { ok: true } };
    }

    return { status: 404, body: { error: `Not found: ${method} ${pathname}` } };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return { status: 500, body: { error: message } };
  }
}
