import { create } from 'zustand';

/**
 * CACHING STRATEGY:
 * - We cache user list results in Zustand state (in-memory cache)
 * - Cache key = `page-${page}-search-${searchQuery}`
 * - If same page + same search is requested again, we return cached data
 * - This avoids redundant API calls when user navigates back
 * - Cache is cleared on search change to ensure fresh results
 */

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  image: string;
  company: { name: string; department: string; title: string };
  address: { city: string; state: string; country: string };
  age: number;
  birthDate: string;
  username: string;
}

interface UsersStore {
  users: User[];
  total: number;
  selectedUser: User | null;
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  currentPage: number;
  // cache: Map of cacheKey -> { users, total }
  cache: Record<string, { users: User[]; total: number }>;

  fetchUsers: (page: number, search?: string) => Promise<void>;
  fetchUserById: (id: number) => Promise<void>;
  setSearchQuery: (q: string) => void;
  setCurrentPage: (p: number) => void;
}

const PAGE_SIZE = 10;

export const useUsersStore = create<UsersStore>((set, get) => ({
  users: [],
  total: 0,
  selectedUser: null,
  isLoading: false,
  error: null,
  searchQuery: '',
  currentPage: 1,
  cache: {},

  fetchUsers: async (page: number, search = '') => {
    const cacheKey = `page-${page}-search-${search}`;
    const { cache } = get();

    // Return cached result if available — avoids repeat API call
    if (cache[cacheKey]) {
      set({
        users: cache[cacheKey].users,
        total: cache[cacheKey].total,
        currentPage: page,
      });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const skip = (page - 1) * PAGE_SIZE;
      const url = search
        ? `https://dummyjson.com/users/search?q=${search}&limit=${PAGE_SIZE}&skip=${skip}`
        : `https://dummyjson.com/users?limit=${PAGE_SIZE}&skip=${skip}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch users');
      const data = await res.json();

      // Store in cache
      set((state) => ({
        users: data.users,
        total: data.total,
        currentPage: page,
        isLoading: false,
        cache: {
          ...state.cache,
          [cacheKey]: { users: data.users, total: data.total },
        },
      }));
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : 'Error', isLoading: false });
    }
  },

  fetchUserById: async (id: number) => {
    set({ isLoading: true, error: null, selectedUser: null });
    try {
      const res = await fetch(`https://dummyjson.com/users/${id}`);
      if (!res.ok) throw new Error('User not found');
      const data = await res.json();
      set({ selectedUser: data, isLoading: false });
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : 'Error', isLoading: false });
    }
  },

  setSearchQuery: (q) => set({ searchQuery: q, cache: {}, currentPage: 1 }),
  setCurrentPage: (p) => set({ currentPage: p }),
}));
