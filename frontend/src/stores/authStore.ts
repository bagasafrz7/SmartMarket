import { create } from 'zustand';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Ambil state awal dari localStorage
  const storedToken = localStorage.getItem('smartmarket_token');
  const storedUser = localStorage.getItem('smartmarket_user');

  return {
    user: storedUser ? JSON.parse(storedUser) : null,
    token: storedToken,

    setAuth: (user: User, token: string) => {
      localStorage.setItem('smartmarket_token', token);
      localStorage.setItem('smartmarket_user', JSON.stringify(user));
      set({ user, token });
    },

    logout: () => {
      localStorage.removeItem('smartmarket_token');
      localStorage.removeItem('smartmarket_user');
      set({ user: null, token: null });
    },

    isAuthenticated: () => !!get().token && !!get().user,
  };
});
