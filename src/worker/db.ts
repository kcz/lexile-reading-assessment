import type { CatSessionState, LexileReport, OptionKey, StartingTier } from '../shared/types.js';

export interface ItemStatsRow {
  itemId: string;
  nResponses: number;
  correctCount: number;
  pValue: number;
  distractorCounts: Record<OptionKey, number>;
  rapidGuessCount: number;
  avgTimeMs: number;
  updatedAt: string;
}

export interface ItemAttemptRecord {
  itemId: string;
  selectedOption: OptionKey;
  isCorrect: boolean;
  isRapidGuess: boolean;
  responseTimeMs: number;
  updatedAt: string;
}

export interface StoredUser {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
}

export interface StoredSessionRow {
  id: string;
  userId: string;
  startingTier: StartingTier;
  status: 'in_progress' | 'completed';
  state: CatSessionState;
  report: LexileReport | null;
  readerLexile: number | null;
  semLexile: number | null;
  totalItems: number;
  startedAt: string;
  completedAt: string | null;
}

export interface WorkerStorage {
  ping(): Promise<void>;
  isUsernameAvailable(username: string): Promise<boolean>;
  findUserByIdentifier(identifier: string): Promise<StoredUser | null>;
  findUserById(userId: string): Promise<StoredUser | null>;
  createUser(user: StoredUser): Promise<void>;
  listCompletedSessions(userId: string, limit?: number): Promise<StoredSessionRow[]>;
  insertSession(row: StoredSessionRow): Promise<void>;
  getSessionById(sessionId: string, userId: string): Promise<StoredSessionRow | null>;
  updateSession(row: StoredSessionRow): Promise<void>;
  deleteSession(sessionId: string, userId: string): Promise<void>;
  recordItemAttempt(attempt: ItemAttemptRecord): Promise<void>;
  listItemStats(): Promise<ItemStatsRow[]>;
}

export function createD1Storage(db: D1Database): WorkerStorage {
  return {
    async ping() {
      await db.prepare('SELECT 1 AS ok').first();
    },

    async isUsernameAvailable(username: string) {
      const clean = username.trim().toLowerCase();
      const row = await db
        .prepare('SELECT id FROM users WHERE username_lower = ? LIMIT 1')
        .bind(clean)
        .first<{ id: string }>();
      return !row;
    },

    async findUserByIdentifier(identifier: string) {
      const clean = identifier.trim().toLowerCase();
      const isEmail = clean.includes('@');
      const row = await db
        .prepare(
          isEmail
            ? 'SELECT id, username, email, password_hash, password_salt, created_at FROM users WHERE email_lower = ? LIMIT 1'
            : 'SELECT id, username, email, password_hash, password_salt, created_at FROM users WHERE username_lower = ? LIMIT 1',
        )
        .bind(clean)
        .first<{
          id: string;
          username: string;
          email: string;
          password_hash: string;
          password_salt: string;
          created_at: string;
        }>();

      if (!row) return null;
      return {
        id: row.id,
        username: row.username,
        email: row.email,
        passwordHash: row.password_hash,
        passwordSalt: row.password_salt,
        createdAt: row.created_at,
      };
    },

    async findUserById(userId: string) {
      const row = await db
        .prepare(
          'SELECT id, username, email, password_hash, password_salt, created_at FROM users WHERE id = ? LIMIT 1',
        )
        .bind(userId)
        .first<{
          id: string;
          username: string;
          email: string;
          password_hash: string;
          password_salt: string;
          created_at: string;
        }>();

      if (!row) return null;
      return {
        id: row.id,
        username: row.username,
        email: row.email,
        passwordHash: row.password_hash,
        passwordSalt: row.password_salt,
        createdAt: row.created_at,
      };
    },

    async createUser(user: StoredUser) {
      await db
        .prepare(
          `INSERT INTO users (id, username, username_lower, email, email_lower, password_hash, password_salt, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          user.id,
          user.username,
          user.username.trim().toLowerCase(),
          user.email,
          user.email.trim().toLowerCase(),
          user.passwordHash,
          user.passwordSalt,
          user.createdAt,
        )
        .run();
    },

    async listCompletedSessions(userId: string, limit = 20) {
      const { results } = await db
        .prepare(
          `SELECT id, user_id, starting_tier, status, state_json, report_json, reader_lexile, sem_lexile, total_items, started_at, completed_at
           FROM lscale_sessions
           WHERE user_id = ? AND status = 'completed'
           ORDER BY completed_at DESC, started_at DESC
           LIMIT ?`,
        )
        .bind(userId, limit)
        .all<{
          id: string;
          user_id: string;
          starting_tier: StartingTier;
          status: 'in_progress' | 'completed';
          state_json: string;
          report_json: string | null;
          reader_lexile: number | null;
          sem_lexile: number | null;
          total_items: number;
          started_at: string;
          completed_at: string | null;
        }>();

      return (results ?? []).map((r) => ({
        id: r.id,
        userId: r.user_id,
        startingTier: r.starting_tier,
        status: r.status,
        state: JSON.parse(r.state_json) as CatSessionState,
        report: r.report_json ? (JSON.parse(r.report_json) as LexileReport) : null,
        readerLexile: r.reader_lexile,
        semLexile: r.sem_lexile,
        totalItems: r.total_items,
        startedAt: r.started_at,
        completedAt: r.completed_at,
      }));
    },

    async insertSession(row: StoredSessionRow) {
      await db
        .prepare(
          `INSERT INTO lscale_sessions (id, user_id, starting_tier, status, state_json, report_json, reader_lexile, sem_lexile, total_items, started_at, completed_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          row.id,
          row.userId,
          row.startingTier,
          row.status,
          JSON.stringify(row.state),
          row.report ? JSON.stringify(row.report) : null,
          row.readerLexile,
          row.semLexile,
          row.totalItems,
          row.startedAt,
          row.completedAt,
        )
        .run();
    },

    async getSessionById(sessionId: string, userId: string) {
      const r = await db
        .prepare(
          `SELECT id, user_id, starting_tier, status, state_json, report_json, reader_lexile, sem_lexile, total_items, started_at, completed_at
           FROM lscale_sessions
           WHERE id = ? AND user_id = ?
           LIMIT 1`,
        )
        .bind(sessionId, userId)
        .first<{
          id: string;
          user_id: string;
          starting_tier: StartingTier;
          status: 'in_progress' | 'completed';
          state_json: string;
          report_json: string | null;
          reader_lexile: number | null;
          sem_lexile: number | null;
          total_items: number;
          started_at: string;
          completed_at: string | null;
        }>();

      if (!r) return null;
      return {
        id: r.id,
        userId: r.user_id,
        startingTier: r.starting_tier,
        status: r.status,
        state: JSON.parse(r.state_json) as CatSessionState,
        report: r.report_json ? (JSON.parse(r.report_json) as LexileReport) : null,
        readerLexile: r.reader_lexile,
        semLexile: r.sem_lexile,
        totalItems: r.total_items,
        startedAt: r.started_at,
        completedAt: r.completed_at,
      };
    },

    async updateSession(row: StoredSessionRow) {
      await db
        .prepare(
          `UPDATE lscale_sessions
           SET status = ?, state_json = ?, report_json = ?, reader_lexile = ?, sem_lexile = ?, total_items = ?, completed_at = ?
           WHERE id = ? AND user_id = ?`,
        )
        .bind(
          row.status,
          JSON.stringify(row.state),
          row.report ? JSON.stringify(row.report) : null,
          row.readerLexile,
          row.semLexile,
          row.totalItems,
          row.completedAt,
          row.id,
          row.userId,
        )
        .run();
    },

    async deleteSession(sessionId: string, userId: string) {
      await db
        .prepare('DELETE FROM lscale_sessions WHERE id = ? AND user_id = ?')
        .bind(sessionId, userId)
        .run();
    },

    async recordItemAttempt(attempt: ItemAttemptRecord) {
      const a = attempt.selectedOption === 'A' ? 1 : 0;
      const b = attempt.selectedOption === 'B' ? 1 : 0;
      const c = attempt.selectedOption === 'C' ? 1 : 0;
      const d = attempt.selectedOption === 'D' ? 1 : 0;
      const correct = attempt.isCorrect ? 1 : 0;
      const rapid = attempt.isRapidGuess ? 1 : 0;
      const timeMs = Math.max(0, Math.min(600_000, Math.round(attempt.responseTimeMs)));

      await db
        .prepare(
          `INSERT INTO item_stats (item_id, n_responses, correct_count, count_a, count_b, count_c, count_d, rapid_guess_count, sum_time_ms, updated_at)
           VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(item_id) DO UPDATE SET
             n_responses = n_responses + 1,
             correct_count = correct_count + excluded.correct_count,
             count_a = count_a + excluded.count_a,
             count_b = count_b + excluded.count_b,
             count_c = count_c + excluded.count_c,
             count_d = count_d + excluded.count_d,
             rapid_guess_count = rapid_guess_count + excluded.rapid_guess_count,
             sum_time_ms = sum_time_ms + excluded.sum_time_ms,
             updated_at = excluded.updated_at`,
        )
        .bind(attempt.itemId, correct, a, b, c, d, rapid, timeMs, attempt.updatedAt)
        .run();
    },

    async listItemStats() {
      const { results } = await db
        .prepare(
          `SELECT item_id, n_responses, correct_count, count_a, count_b, count_c, count_d, rapid_guess_count, sum_time_ms, updated_at
           FROM item_stats
           ORDER BY n_responses DESC`,
        )
        .all<{
          item_id: string;
          n_responses: number;
          correct_count: number;
          count_a: number;
          count_b: number;
          count_c: number;
          count_d: number;
          rapid_guess_count: number;
          sum_time_ms: number;
          updated_at: string;
        }>();

      return (results ?? []).map((r) => ({
        itemId: r.item_id,
        nResponses: r.n_responses,
        correctCount: r.correct_count,
        pValue: r.n_responses > 0 ? Number((r.correct_count / r.n_responses).toFixed(3)) : 0,
        distractorCounts: { A: r.count_a, B: r.count_b, C: r.count_c, D: r.count_d },
        rapidGuessCount: r.rapid_guess_count,
        avgTimeMs: r.n_responses > 0 ? Math.round(r.sum_time_ms / r.n_responses) : 0,
        updatedAt: r.updated_at,
      }));
    },
  };
}

/**
 * In-memory storage adapter used for unit tests and local Vite dev middleware fallback.
 */
export function createMemoryStorage(): WorkerStorage {
  const users = new Map<string, StoredUser>();
  const sessions = new Map<string, StoredSessionRow>();
  const itemStats = new Map<string, ItemStatsRow & { sumTimeMs: number }>();

  return {
    async ping() {},
    async isUsernameAvailable(username: string) {
      const clean = username.trim().toLowerCase();
      for (const u of users.values()) {
        if (u.username.trim().toLowerCase() === clean) return false;
      }
      return true;
    },
    async findUserByIdentifier(identifier: string) {
      const clean = identifier.trim().toLowerCase();
      for (const u of users.values()) {
        if (clean.includes('@')) {
          if (u.email.trim().toLowerCase() === clean) return u;
        } else {
          if (u.username.trim().toLowerCase() === clean) return u;
        }
      }
      return null;
    },
    async findUserById(userId: string) {
      return users.get(userId) ?? null;
    },
    async createUser(user: StoredUser) {
      const uLower = user.username.trim().toLowerCase();
      const eLower = user.email.trim().toLowerCase();
      for (const existing of users.values()) {
        if (existing.username.trim().toLowerCase() === uLower) {
          throw new Error('该用户名已被占用');
        }
        if (existing.email.trim().toLowerCase() === eLower) {
          throw new Error('该邮箱已注册');
        }
      }
      users.set(user.id, user);
    },
    async listCompletedSessions(userId: string, limit = 20) {
      return Array.from(sessions.values())
        .filter((s) => s.userId === userId && s.status === 'completed')
        .sort((a, b) => (b.completedAt ?? b.startedAt).localeCompare(a.completedAt ?? a.startedAt))
        .slice(0, limit);
    },
    async insertSession(row: StoredSessionRow) {
      sessions.set(row.id, row);
    },
    async getSessionById(sessionId: string, userId: string) {
      const row = sessions.get(sessionId);
      if (!row || row.userId !== userId) return null;
      return row;
    },
    async updateSession(row: StoredSessionRow) {
      const existing = sessions.get(row.id);
      if (existing && existing.userId === row.userId) {
        sessions.set(row.id, row);
      }
    },
    async deleteSession(sessionId: string, userId: string) {
      const existing = sessions.get(sessionId);
      if (existing && existing.userId === userId) {
        sessions.delete(sessionId);
      }
    },
    async recordItemAttempt(attempt: ItemAttemptRecord) {
      const cur = itemStats.get(attempt.itemId) ?? {
        itemId: attempt.itemId,
        nResponses: 0,
        correctCount: 0,
        pValue: 0,
        distractorCounts: { A: 0, B: 0, C: 0, D: 0 },
        rapidGuessCount: 0,
        avgTimeMs: 0,
        sumTimeMs: 0,
        updatedAt: attempt.updatedAt,
      };
      cur.nResponses += 1;
      if (attempt.isCorrect) cur.correctCount += 1;
      cur.distractorCounts[attempt.selectedOption] += 1;
      if (attempt.isRapidGuess) cur.rapidGuessCount += 1;
      cur.sumTimeMs += Math.max(0, Math.min(600_000, Math.round(attempt.responseTimeMs)));
      cur.pValue = Number((cur.correctCount / cur.nResponses).toFixed(3));
      cur.avgTimeMs = Math.round(cur.sumTimeMs / cur.nResponses);
      cur.updatedAt = attempt.updatedAt;
      itemStats.set(attempt.itemId, cur);
    },
    async listItemStats() {
      return Array.from(itemStats.values()).map(({ sumTimeMs: _omit, ...rest }) => rest);
    },
  };
}
