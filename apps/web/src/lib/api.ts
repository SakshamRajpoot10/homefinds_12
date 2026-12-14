const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });

  if (!res.ok) {
    let payload: { message?: string } = {};
    try {
      payload = (await res.json()) as { message?: string };
    } catch {
      // ignore non-json error bodies
    }
    throw new ApiError(res.status, payload.message || `Request failed (${res.status})`, payload);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
