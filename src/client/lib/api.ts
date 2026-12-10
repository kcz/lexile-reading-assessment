import type {
  CatResponseRecord,
  CatSessionState,
  ClozeItem,
  LexileReport,
  OptionKey,
  StartingTier,
} from '../../shared/types.js';
import { supabase } from './supabase.js';

export type ClientClozeItem = Omit<ClozeItem, 'correctOption'> & {
  correctOption?: OptionKey;
};

export interface CloudHistoryEntry {
  id: string;
  completedAt: string;
  startingTier: StartingTier;
  report: LexileReport;
  responses: CatResponseRecord[];
}

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init?.headers as Record<string, string>) ?? {}),
  };
  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`;
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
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
  loginWithIdentifier: (identifier: string, password: string) =>
    req<{
      session: { access_token: string; refresh_token: string };
      user: { id: string; email?: string; username?: string | null };
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  sendAuthOtp: (identifier: string, redirectTo: string) =>
    req<{ ok: boolean; usedEmailInput: boolean }>('/api/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ identifier, redirectTo }),
    }),
  verifyAuthOtp: (identifier: string, token: string) =>
    req<{ session: { access_token: string; refresh_token: string } }>('/api/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ identifier, token }),
    }),
  requestPasswordReset: (identifier: string, redirectTo: string) =>
    req<{ ok: boolean; usedEmailInput: boolean }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ identifier, redirectTo }),
    }),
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
