import { useAuth } from "../features/auth/authStore";

const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<T> {
  const token = useAuth.getState().token;

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      ...(init.headers as Record<string, string> | undefined),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    // Token expired, or this account was disabled: back to the login screen.
    if (res.status === 401 && token) useAuth.getState().logout();
    const data = await res.json().catch(() => null);
    throw new ApiError(
      res.status,
      data?.error ?? `Server responded ${res.status}`,
    );
  }
  return res.json() as Promise<T>;
}

export function postJson<T>(
  path: string,
  body: unknown,
  timeoutMs = 10000,
): Promise<T> {
  return request<T>(
    path,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
    timeoutMs,
  );
}

export function getJson<T>(path: string, timeoutMs = 10000): Promise<T> {
  return request<T>(path, { method: "GET" }, timeoutMs);
}
