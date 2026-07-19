import { create } from "zustand";

export interface AuthUser {
  id: string;
  username: string;
  role: "user" | "admin";
  inviteCode: string | null;
  boundAdminId: string | null;
  boundUserIds: string[];
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthed: boolean;
  setAuth: (token: string, user: AuthUser) => void;
  logout: () => void;
  updateUser: (user: Partial<AuthUser>) => void;
}

const TOKEN_KEY = "date_invite_token";
const USER_KEY = "date_invite_user";

/** 从 localStorage 恢复登录态 */
function loadFromStorage(): { token: string | null; user: AuthUser | null } {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const userStr = localStorage.getItem(USER_KEY);
    if (token && userStr) {
      return { token, user: JSON.parse(userStr) };
    }
  } catch {
    // ignore
  }
  return { token: null, user: null };
}

const initial = loadFromStorage();

export const useAuthStore = create<AuthState>((set, get) => ({
  token: initial.token,
  user: initial.user,
  isAuthed: !!initial.token && !!initial.user,
  setAuth: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    set({ token, user, isAuthed: true });
  },
  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    set({ token: null, user: null, isAuthed: false });
  },
  updateUser: (patch) => {
    const current = get().user;
    if (!current) return;
    const next = { ...current, ...patch };
    localStorage.setItem(USER_KEY, JSON.stringify(next));
    set({ user: next });
  },
}));

/** 获取带 token 的请求头 */
export function authHeaders(): Record<string, string> {
  const token = useAuthStore.getState().token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}
