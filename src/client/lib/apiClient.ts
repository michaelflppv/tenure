import { getAccessToken, getRefreshToken, setAccessToken, clearTokens } from './token';
import { API_BASE_URL } from '../config';

export const BASE_URL = API_BASE_URL;

/**
 * Error thrown for non-OK responses that carry the backend's
 * `{ data: null, error: { code, message } }` envelope. Preserves
 * `error.code`so call sites can branch on it.
 */
export class ApiError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

let refreshPromise: Promise<string> | null = null;

async function performRefresh(): Promise<string> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error('No refresh token');

  const response = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) throw new Error('Failed to refresh token');

  const { data } = await response.json();
  setAccessToken(data.accessToken);

  return data.accessToken;
}

async function refreshAccessToken(): Promise<string> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = performRefresh();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

async function request<T>(endpoint: string, config?: RequestInit): Promise<T> {
  const token = getAccessToken();
  const isFormData = config?.body instanceof FormData;
  const initialHeaders: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(config?.headers as Record<string, string>),
  };
  const headers = new Headers(initialHeaders);

  let response = await fetch(`${BASE_URL}${endpoint}`, { ...config, headers });

  if (response.status === 401) {
    const noRefresh = ['/auth/refresh', '/auth/login', '/auth/register'];
    if (noRefresh.includes(endpoint)) {
      throw new Error('Unauthorized');
    }
    try {
      const newToken = await refreshAccessToken();
      headers.set('Authorization', `Bearer ${newToken}`);
      response = await fetch(`${BASE_URL}${endpoint}`, { ...config, headers });
      if (response.status === 401) {
        clearTokens();
        throw new Error('Unauthorized');
      }
    } catch {
      clearTokens();
      throw new Error('Unauthorized');
    }
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message = body?.error?.message || `HTTP error! Status: ${response.status}`;
    if (body?.error?.code) {
      throw new ApiError(message, body.error.code);
    }
    throw new Error(message);
  }

  // 204 No Content carries no body
  if (response.status === 204) return null as T;
  return response.json();
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),

  post: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),

  postForm: <T>(endpoint: string, formData: FormData) =>
    request<T>(endpoint, { method: 'POST', body: formData }),

  put: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'PUT', body: JSON.stringify(body) }),

  patch: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),

  delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
};
