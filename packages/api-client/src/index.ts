export interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
  timeout?: number;
}

const API_BASE = (typeof window !== 'undefined' && (window as any).__API_BASE__) ||
  (typeof process !== 'undefined' && process.env.VITE_API_BASE) ||
  '/api';

async function fetchWithTimeout(url: string, options: FetchOptions = {}): Promise<Response> {
  const { timeout = 30000, headers, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const resp = await fetch(url, {
      ...rest,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      signal: controller.signal,
    });
    return resp;
  } finally {
    clearTimeout(timer);
  }
}

export async function request<T = any>(path: string, options: FetchOptions = {}): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const resp = await fetchWithTimeout(url, options);
  const text = await resp.text();
  let data: any;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!resp.ok) {
    const message = data?.message || `Request failed with status ${resp.status}`;
    throw new Error(message);
  }
  if (data && typeof data === 'object' && 'code' in data && 'data' in data) {
    if (data.code !== 0) {
      throw new Error(data.message || 'Request failed');
    }
    return data.data as T;
  }
  return data as T;
}

export const api = {
  get: <T = any>(path: string, options: FetchOptions = {}) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T = any>(path: string, body?: any, options: FetchOptions = {}) =>
    request<T>(path, {
      ...options,
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T = any>(path: string, body?: any, options: FetchOptions = {}) =>
    request<T>(path, {
      ...options,
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T = any>(path: string, options: FetchOptions = {}) =>
    request<T>(path, { ...options, method: 'DELETE' }),
};

export default api;
