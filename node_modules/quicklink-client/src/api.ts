import type { ApiError, LinkRecord } from './types';
const API = import.meta.env.VITE_API_URL ?? 'http://localhost:4100/api';
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try { response = await fetch(`${API}${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } }); }
  catch { throw new Error('Cannot reach QuickLink. Make sure the API server is running.'); }
  if (!response.ok) {
    const body = await response.json().catch(() => ({})) as ApiError;
    const detail = body.error?.details?.join(' ');
    throw new Error(detail || body.error?.message || `Request failed (${response.status}).`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
export const api = {
  list: () => request<{ links: LinkRecord[] }>('/links'),
  create: (url: string, customCode: string) => request<{ link: LinkRecord }>('/links', { method: 'POST', body: JSON.stringify({ url, customCode }) }),
  remove: (id: string) => request<void>(`/links/${encodeURIComponent(id)}`, { method: 'DELETE' })
};
export const shortUrl = (code: string) => `${API.replace(/\/api$/, '')}/r/${code}`;
