import { create } from "zustand";

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  role: "owner" | "cashier";
}

const KEY = "pos-auth";

function load(): { token: string; user: AuthUser } | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  setSession: (token: string, user: AuthUser) => void;
  logout: () => void;
}

const saved = load();

export const useAuth = create<AuthState>((set) => ({
  token: saved?.token ?? null,
  user: saved?.user ?? null,
  setSession: (token, user) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ token, user }));
    } catch {}
    set({ token, user });
  },
  logout: () => {
    try {
      localStorage.removeItem(KEY);
    } catch {}
    set({ token: null, user: null });
  },
}));
