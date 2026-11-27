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

// Logging out only forgets who you are. Local data (including unsynced
// sales) stays in IndexedDB and syncs after the next login.
export const useAuth = create<AuthState>((set) => ({
  token: saved?.token ?? null,
  user: saved?.user ?? null,
  setSession: (token, user) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ token, user }));
    } catch {
      /* private mode etc: session just won't survive a reload */
    }
    set({ token, user });
  },
  logout: () => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    set({ token: null, user: null });
  },
}));
