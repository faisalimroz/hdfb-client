import axios from 'axios';
import { clearAdminSession, getAdminSession } from './adminSession';

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
)
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/i, '');

export function resolveMediaUrl(url: string | undefined | null): string {
  if (!url) return '';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:')
  ) {
    return url;
  }
  if (url.startsWith('/images/')) {
    return url;
  }
  if (url.startsWith('/uploads/')) {
    return `${API_BASE_URL}${url}`;
  }
  if (url.startsWith('uploads/')) {
    return `${API_BASE_URL}/${url}`;
  }
  if (url.startsWith('/')) {
    return `${API_BASE_URL}${url}`;
  }
  return `${API_BASE_URL}/${url}`;
}

export async function fetchPublicApi<T>(path: string, fallback: T): Promise<T> {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  try {
    const res = await fetch(`${API_BASE_URL}/api${cleanPath}`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      return fallback;
    }
    const json = (await res.json()) as { success: boolean; data: T };
    return json.data ?? fallback;
  } catch {
    return fallback;
  }
}

export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined' && config.url?.startsWith('/admin')) {
    const session = getAdminSession();
    if (session?.token) {
      config.headers.Authorization = `Bearer ${session.token}`;
    } else if (!config.url.includes('/admin/auth/login')) {
      clearAdminSession();
      window.location.href = '/admin/login?expired=1';
      return Promise.reject(new axios.Cancel('Admin session expired'));
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      typeof window !== 'undefined' &&
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.url?.startsWith('/admin') &&
      !error.config?.url?.includes('/admin/auth/login')
    ) {
      clearAdminSession();
      window.location.href = '/admin/login?expired=1';
    }
    return Promise.reject(error);
  }
);

export function extractApiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string; errors?: Array<{ field: string; message: string }> }
      | undefined;
    if (data?.errors && data.errors.length > 0) {
      return data.errors.map((e) => `${e.field}: ${e.message}`).join(' | ');
    }
    if (data?.message) return data.message;
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return 'Request failed';
}
