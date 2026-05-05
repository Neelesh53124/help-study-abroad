import { create } from 'zustand';

/**
 * CACHING STRATEGY:
 * - Products list results cached by cacheKey = `page-${page}-search-${search}-cat-${category}`
 * - Category list cached separately (rarely changes)
 * - In-memory Zustand cache — cleared on filter changes
 */

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
  tags: string[];
  weight: number;
  dimensions: { width: number; height: number; depth: number };
  warrantyInformation: string;
  shippingInformation: string;
  availabilityStatus: string;
  returnPolicy: string;
}

interface ProductsStore {
  products: Product[];
  total: number;
  selectedProduct: Product | null;
  categories: string[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  selectedCategory: string;
  currentPage: number;
  cache: Record<string, { products: Product[]; total: number }>;

  fetchProducts: (page: number, search?: string, category?: string) => Promise<void>;
  fetchProductById: (id: number) => Promise<void>;
  fetchCategories: () => Promise<void>;
  setSearchQuery: (q: string) => void;
  setSelectedCategory: (c: string) => void;
  setCurrentPage: (p: number) => void;
}

const PAGE_SIZE = 12;

export const useProductsStore = create<ProductsStore>((set, get) => ({
  products: [],
  total: 0,
  selectedProduct: null,
  categories: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  selectedCategory: '',
  currentPage: 1,
  cache: {},

  fetchProducts: async (page: number, search = '', category = '') => {
    const cacheKey = `page-${page}-search-${search}-cat-${category}`;
    const { cache } = get();

    if (cache[cacheKey]) {
      set({ products: cache[cacheKey].products, total: cache[cacheKey].total, currentPage: page });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const skip = (page - 1) * PAGE_SIZE;
      let url = '';

      if (search) {
        url = `https://dummyjson.com/products/search?q=${search}&limit=${PAGE_SIZE}&skip=${skip}`;
      } else if (category) {
        url = `https://dummyjson.com/products/category/${category}?limit=${PAGE_SIZE}&skip=${skip}`;
      } else {
        url = `https://dummyjson.com/products?limit=${PAGE_SIZE}&skip=${skip}`;
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch products');
      const data = await res.json();

      set((state) => ({
        products: data.products,
        total: data.total,
        currentPage: page,
        isLoading: false,
        cache: {
          ...state.cache,
          [cacheKey]: { products: data.products, total: data.total },
        },
      }));
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : 'Error', isLoading: false });
    }
  },

  fetchProductById: async (id: number) => {
    set({ isLoading: true, error: null, selectedProduct: null });
    try {
      const res = await fetch(`https://dummyjson.com/products/${id}`);
      if (!res.ok) throw new Error('Product not found');
      const data = await res.json();
      set({ selectedProduct: data, isLoading: false });
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : 'Error', isLoading: false });
    }
  },

  fetchCategories: async () => {
    if (get().categories.length > 0) return; // already cached
    try {
      const res = await fetch('https://dummyjson.com/products/categories');
      const data = await res.json();
      // data is array of {slug, name, url}
      set({ categories: data.map((c: { slug: string }) => c.slug) });
    } catch {
      console.error('Failed to fetch categories');
    }
  },

  setSearchQuery: (q) => set({ searchQuery: q, cache: {}, currentPage: 1 }),
  setSelectedCategory: (c) => set({ selectedCategory: c, cache: {}, currentPage: 1 }),
  setCurrentPage: (p) => set({ currentPage: p }),
}));
