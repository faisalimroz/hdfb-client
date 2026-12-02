import { AdminUser } from '@/types/api';

const SESSION_KEY = 'hdfb_admin_session';
export const ADMIN_SESSION_TTL_MS = 3600 * 1000; // Strict 1 hour (3600s)

export interface StoredAdminSession {
  token: string;
  expiresAt: number;
  admin: AdminUser;
}

export function saveAdminSession(token: string, expiresInSeconds: number, admin: AdminUser): void {
  if (typeof window === 'undefined') return;
  const ttlMs = Math.min(expiresInSeconds || 3600, 3600) * 1000;
  const session: StoredAdminSession = {
    token,
    expiresAt: Date.now() + ttlMs,
    admin,
  };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function getAdminSession(): StoredAdminSession | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as StoredAdminSession;
    if (!parsed.token || !parsed.expiresAt || Date.now() >= parsed.expiresAt) {
      clearAdminSession();
      return null;
    }
    return parsed;
  } catch {
    clearAdminSession();
    return null;
  }
}

export function getRemainingSessionSeconds(): number {
  const session = getAdminSession();
  if (!session) return 0;
  return Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000));
}

export function clearAdminSession(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(SESSION_KEY);
}
