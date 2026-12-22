"use client";

let cachedCsrf = "";

export function setCsrfToken(token: string) {
  if (token) cachedCsrf = token;
}

export function getCsrfToken(): string {
  return cachedCsrf;
}

export async function adminFetch<T = Record<string, unknown>>(
  url: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T & { error?: string; code?: string } }> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers);

  if (
    method !== "GET" &&
    method !== "HEAD" &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }
  if (method !== "GET" && method !== "HEAD" && cachedCsrf) {
    headers.set("x-csrf-token", cachedCsrf);
  }

  const res = await fetch(url, {
    ...init,
    headers,
    credentials: "include",
  });

  const data = (await res.json().catch(() => ({}))) as T & {
    error?: string;
    code?: string;
    csrfToken?: string;
  };
  if (typeof data.csrfToken === "string") {
    cachedCsrf = data.csrfToken;
  }

  return { ok: res.ok, status: res.status, data };
}

export interface UndoState<T> {
  past: T[];
  present: T;
  future: T[];
}

export function pushUndo<T>(state: UndoState<T>, next: T, max = 50): UndoState<T> {
  return {
    past: [...state.past.slice(-(max - 1)), state.present],
    present: next,
    future: [],
  };
}

export function undoStep<T>(state: UndoState<T>): UndoState<T> {
  if (state.past.length === 0) return state;
  const previous = state.past[state.past.length - 1];
  return {
    past: state.past.slice(0, -1),
    present: previous,
    future: [state.present, ...state.future],
  };
}

export function redoStep<T>(state: UndoState<T>): UndoState<T> {
  if (state.future.length === 0) return state;
  const next = state.future[0];
  return {
    past: [...state.past, state.present],
    present: next,
    future: state.future.slice(1),
  };
}
