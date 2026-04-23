import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { fetchCurrentUser, login as apiLogin, logout as apiLogout } from '@/api/wp';
import type { User } from '@/types';

type AuthState = {
  user: User | null;
  loading: boolean;
  error: string | null;
  restore: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: false,
  error: null,

  restore: async () => {
    const token = await SecureStore.getItemAsync('wp_jwt_token');
    if (!token) return;
    set({ loading: true });
    try {
      const user = await fetchCurrentUser();
      set({ user, loading: false });
    } catch {
      await apiLogout();
      set({ user: null, loading: false });
    }
  },

  login: async (username, password) => {
    set({ loading: true, error: null });
    try {
      const user = await apiLogin(username, password);
      set({ user, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      throw e;
    }
  },

  logout: async () => {
    await apiLogout();
    set({ user: null });
  },
}));
