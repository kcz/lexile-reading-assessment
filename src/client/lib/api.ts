import type {
  CatResponseRecord,
  CatSessionState,
  ClozeItem,
  LexileReport,
  OptionKey,
  StartingTier,
} from '../../shared/types.js';

export type ClientClozeItem = Omit<ClozeItem, 'correctOption'> & {
  correctOption?: OptionKey;
};

export interface AuthUser {
  id: string;
  email: string;
  username: string;
}

export interface CloudHistoryEntry {
  id: string;
  completedAt: string;
  startingTier: StartingTier;
  report: LexileReport;
  responses: CatResponseRecord[];
}

const TOKEN_STORAGE_KEY = 'lscale_auth_token_v1';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init?.headers as Record<string, string>) ?? {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    if (res.status === 401 && token && !url.startsWith('/api/auth/login')) {
      setStoredToken(null);
    }
    throw new Error(data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  checkUsername: (username: string) =>
    req<{ available: boolean; error?: string }>('/api/auth/check-username', {
      method: 'POST',
      body: JSON.stringify({ username }),
    }),
  register: (body: { username: string; email: string; password: string }) =>
    req<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  login: (identifier: string, password: string) =>
    req<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  getMe: () => req<{ user: AuthUser }>('/api/auth/me'),
  getHistory: () => req<{ history: CloudHistoryEntry[] }>('/api/lscale/sessions'),
  startSession: (startingTier: StartingTier) =>
    req<{ session: CatSessionState; currentItem: ClientClozeItem | null }>(
      '/api/lscale/sessions',
      {
        method: 'POST',
        body: JSON.stringify({ startingTier }),
      },
    ),
  submitAnswer: (sessionId: string, selectedOption: OptionKey, responseTimeMs: number) =>
    req<{
      session: CatSessionState;
      currentItem: ClientClozeItem | null;
      report: LexileReport | null;
    }>(`/api/lscale/sessions/${sessionId}/answer`, {
      method: 'POST',
      body: JSON.stringify({ selectedOption, responseTimeMs }),
    }),
  finishSession: (sessionId: string) =>
    req<{ session: CatSessionState; report: LexileReport }>(
      `/api/lscale/sessions/${sessionId}/finish`,
      { method: 'POST' },
    ),
  deleteSession: (sessionId: string) =>
    req<{ ok: boolean }>(`/api/lscale/sessions/${sessionId}`, { method: 'DELETE' }),
};
