import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * WHY ZUSTAND?
 * - Simple API, no boilerplate (unlike Redux)
 * - Built-in async actions — no extra middleware needed
 * - Small bundle size (~1KB)
 * - Works perfectly with Next.js App Router
 * - persist middleware gives us free localStorage caching
 */

interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
  token: string;
}

interface AuthStore {
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,
      error: null,

      login: async (username: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const res = await fetch('https://dummyjson.com/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username,
              password,
              expiresInMins: 60,
            }),
          });

          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.message || 'Invalid credentials');
          }

          const data = await res.json();
          set({ user: data, isLoading: false, error: null });
          return true;
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : 'Login failed';
          set({ error: message, isLoading: false });
          return false;
        }
      },

      logout: () => set({ user: null, error: null }),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage', // localStorage key
      partialize: (state) => ({ user: state.user }), // only persist user, not loading state
    }
  )
);
