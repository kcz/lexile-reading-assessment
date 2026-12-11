import {
  buildLexileReport,
  createCatSession,
  submitCatAnswer,
} from '../shared/lexile/catEngine.js';
import { CLOZE_ITEM_BANK } from '../shared/lexile/itemBank.js';
import type { ClozeItem, OptionKey, StartingTier } from '../shared/types.js';
import { hashPassword, signJwt, verifyJwt, verifyPassword } from './auth.js';
import type { WorkerStorage } from './db.js';

export interface WorkerRouterInput {
  method: string;
  pathname: string;
  authHeader?: string;
  body?: unknown;
}

export interface WorkerRouterResult {
  status: number;
  body: unknown;
}

function isValidUsername(username: string): boolean {
  return (
    username.length >= 2 &&
    username.length <= 32 &&
    !username.includes('@') &&
    !/\s/.test(username)
  );
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function sanitizeItemForClient(item: ClozeItem | null) {
  if (!item) return null;
  const { correctOption: _omit, ...safe } = item;
  return safe;
}

export async function handleWorkerRequest(
  input: WorkerRouterInput,
  deps: { storage: WorkerStorage; jwtSecret: string },
): Promise<WorkerRouterResult> {
  const { method, pathname, authHeader, body } = input;
  const { storage, jwtSecret } = deps;

  try {
    if (pathname === '/api/health' && method === 'GET') {
      await storage.ping();
      return {
        status: 200,
        body: { ok: true, backend: 'cloudflare-d1' },
      };
    }

    if (pathname === '/api/auth/check-username' && method === 'POST') {
      const payload = (body ?? {}) as { username?: string };
      const username = (payload.username ?? '').trim();
      if (!isValidUsername(username)) {
        return {
          status: 400,
          body: {
            available: false,
            error: '用户名需为 2–32 位字符，且不能包含空格或 @ 符号',
          },
        };
      }
      const available = await storage.isUsernameAvailable(username);
      return { status: 200, body: { available } };
    }

    if (pathname === '/api/auth/register' && method === 'POST') {
      const payload = (body ?? {}) as {
        username?: string;
        email?: string;
        password?: string;
      };
      const username = (payload.username ?? '').trim();
      const email = (payload.email ?? '').trim().toLowerCase();
      const password = payload.password ?? '';

      if (!isValidUsername(username)) {
        return {
          status: 400,
          body: { error: '用户名需为 2–32 位字符，且不能包含空格或 @ 符号' },
        };
      }
      if (!isValidEmail(email)) {
        return { status: 400, body: { error: '请输入有效的邮箱地址' } };
      }
      if (password.length < 6 || password.length > 128) {
        return { status: 400, body: { error: '密码长度需在 6–128 位之间' } };
      }

      const usernameOk = await storage.isUsernameAvailable(username);
      if (!usernameOk) {
        return { status: 409, body: { error: '该用户名已被占用，请更换其他用户名' } };
      }
      const existingEmail = await storage.findUserByIdentifier(email);
      if (existingEmail) {
        return { status: 409, body: { error: '该邮箱已注册，请直接登录' } };
      }

      const { hash, salt } = await hashPassword(password);
      const userId = `usr_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
      const now = new Date().toISOString();

      await storage.createUser({
        id: userId,
        username,
        email,
        passwordHash: hash,
        passwordSalt: salt,
        createdAt: now,
      });

      const token = await signJwt({ sub: userId, email, username }, jwtSecret);
      return {
        status: 200,
        body: {
          token,
          user: { id: userId, email, username },
        },
      };
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      const payload = (body ?? {}) as { identifier?: string; password?: string };
      const identifier = (payload.identifier ?? '').trim();
      const password = payload.password ?? '';
      if (!identifier || !password) {
        return { status: 400, body: { error: '请输入用户名或邮箱以及登录密码' } };
      }

      const user = await storage.findUserByIdentifier(identifier);
      if (!user) {
        return { status: 401, body: { error: '用户名/邮箱或密码错误' } };
      }

      const ok = await verifyPassword(password, user.passwordHash, user.passwordSalt);
      if (!ok) {
        return { status: 401, body: { error: '用户名/邮箱或密码错误' } };
      }

      const token = await signJwt(
        { sub: user.id, email: user.email, username: user.username },
        jwtSecret,
      );
      return {
        status: 200,
        body: {
          token,
          user: { id: user.id, email: user.email, username: user.username },
        },
      };
    }

    // Protected routes require valid Bearer JWT
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { status: 401, body: { error: '请先登录后再访问云端测评数据' } };
    }
    const rawToken = authHeader.slice(7).trim();
    const claims = await verifyJwt(rawToken, jwtSecret);
    if (!claims) {
      return { status: 401, body: { error: '登录状态已失效，请重新登录' } };
    }

    if (pathname === '/api/auth/me' && method === 'GET') {
      const user = await storage.findUserById(claims.sub);
      if (!user) {
        return { status: 401, body: { error: '账号不存在或已注销' } };
      }
      return {
        status: 200,
        body: {
          user: { id: user.id, email: user.email, username: user.username },
        },
      };
    }

    if (pathname === '/api/lscale/sessions' && method === 'GET') {
      const rows = await storage.listCompletedSessions(claims.sub, 20);
      const history = rows.map((row) => ({
        id: row.id,
        completedAt: row.completedAt ?? row.startedAt,
        startingTier: row.startingTier,
        report: row.report,
        responses: row.state.responses ?? [],
      }));
      return { status: 200, body: { history } };
    }

    if (pathname === '/api/lscale/sessions' && method === 'POST') {
      const payload = (body ?? {}) as { startingTier?: StartingTier };
      const startingTier: StartingTier = payload.startingTier ?? 'elementary';
      const seed = crypto.getRandomValues(new Uint32Array(1))[0] % 100000;

      // Gather recently asked item IDs from up to 5 latest completed sessions
      const recentSessions = await storage.listCompletedSessions(claims.sub, 5);
      const recentAskedItemIds: string[] = [];
      const seenRecent = new Set<string>();
      for (const s of recentSessions) {
        for (const id of s.state.askedItemIds ?? []) {
          if (!seenRecent.has(id)) {
            seenRecent.add(id);
            recentAskedItemIds.push(id);
          }
        }
      }

      // Use latest completed session's readerLexile as an informative prior hint
      // (buildInitialPrior only adopts it when consistent with the chosen startingTier)
      const latestWithScore = recentSessions.find((s) => typeof s.readerLexile === 'number');
      const priorLexileHint = latestWithScore?.readerLexile ?? undefined;

      const state = createCatSession(
        CLOZE_ITEM_BANK,
        {
          startingTier,
          minItems: 15,
          maxItems: 30,
          targetSemLexile: 70,
          recentAskedItemIds,
          priorLexileHint,
        },
        seed,
      );

      await storage.insertSession({
        id: state.sessionId,
        userId: claims.sub,
        startingTier,
        status: state.status,
        state,
        report: null,
        readerLexile: null,
        semLexile: state.semLexile,
        totalItems: 0,
        startedAt: state.startedAt,
        completedAt: null,
      });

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

      const row = await storage.getSessionById(sessionId, claims.sub);
      if (!row) {
        return { status: 404, body: { error: '测评会话不存在' } };
      }

      const seed = crypto.getRandomValues(new Uint32Array(1))[0] % 100000;
      const nextState = submitCatAnswer(
        row.state,
        CLOZE_ITEM_BANK,
        payload.selectedOption,
        Number(payload.responseTimeMs ?? 0),
        seed,
      );

      const report = nextState.status === 'completed' ? buildLexileReport(nextState) : null;
      const latestRecord = nextState.responses[nextState.responses.length - 1];
      await storage.updateSession({
        ...row,
        status: nextState.status,
        state: nextState,
        report,
        readerLexile: report?.readerLexile ?? null,
        semLexile: report?.semLexile ?? nextState.semLexile,
        totalItems: nextState.responses.length,
        completedAt: nextState.completedAt ?? null,
      });

      if (latestRecord) {
        await storage.recordItemAttempt({
          itemId: latestRecord.itemId,
          selectedOption: latestRecord.selectedOption,
          isCorrect: latestRecord.isCorrect,
          isRapidGuess: Boolean(latestRecord.isRapidGuess),
          responseTimeMs: latestRecord.responseTimeMs,
          updatedAt: new Date().toISOString(),
        });
      }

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
      const row = await storage.getSessionById(sessionId, claims.sub);
      if (!row) {
        return { status: 404, body: { error: '测评会话不存在' } };
      }

      if (row.state.responses.length < row.state.config.minItems) {
        return {
          status: 400,
          body: { error: `至少完成 ${row.state.config.minItems} 题后才可提前生成报告` },
        };
      }

      const completedState = {
        ...row.state,
        status: 'completed' as const,
        currentItemId: null,
        stopReason: 'sem_converged' as const,
        completedAt: new Date().toISOString(),
      };
      const report = buildLexileReport(completedState);

      await storage.updateSession({
        ...row,
        status: 'completed',
        state: completedState,
        report,
        readerLexile: report.readerLexile,
        semLexile: report.semLexile,
        totalItems: completedState.responses.length,
        completedAt: completedState.completedAt,
      });

      return {
        status: 200,
        body: { session: completedState, report },
      };
    }

    const deleteMatch = pathname.match(/^\/api\/lscale\/sessions\/([^/]+)$/);
    if (deleteMatch && method === 'DELETE') {
      const sessionId = deleteMatch[1];
      await storage.deleteSession(sessionId, claims.sub);
      return { status: 200, body: { ok: true } };
    }

    if (pathname === '/api/lscale/item-stats' && method === 'GET') {
      const stats = await storage.listItemStats();
      return { status: 200, body: { itemStats: stats } };
    }

    return { status: 404, body: { error: `Not found: ${method} ${pathname}` } };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    console.error(JSON.stringify({ message: 'worker_request_error', pathname, method, error: message }));
    return { status: 500, body: { error: message } };
  }
}
