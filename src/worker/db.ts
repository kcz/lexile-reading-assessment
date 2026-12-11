import type { CatSessionState, LexileReport, StartingTier } from '../shared/types.js';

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
  };
}

/**
 * In-memory storage adapter used for unit tests and local Vite dev middleware fallback.
 */
export function createMemoryStorage(): WorkerStorage {
  const users = new Map<string, StoredUser>();
  const sessions = new Map<string, StoredSessionRow>();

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
  };
}
