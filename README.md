# Help Study Abroad — Admin Dashboard

A modern, responsive admin dashboard built with **Next.js 14**, **MUI (Material UI)**, **Zustand**, and **DummyJSON API**.

---

## 🚀 Tech Stack

| Technology | Purpose |
|---|---|
| **Next.js 14** (App Router) | Main framework |
| **TypeScript** | Type safety |
| **MUI v5** | UI components + responsive design |
| **Zustand v4** | Global state management |
| **DummyJSON API** | Fake backend data |

---

## 📦 Installation & Setup

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/help-study-abroad.git
cd help-study-abroad
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup environment variables
Create a `.env.local` file in the root:
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-key-here
```

### 4. Run development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔑 Login Credentials (DummyJSON)

```
Username: emilys
Password: emilyspass
```

Or any user from: https://dummyjson.com/users (password = `{firstName}pass` lowercase)

---

## 📁 Project Structure

```
help-study-abroad/
├── app/
│   ├── layout.tsx              # Root layout with MUI theme
│   ├── page.tsx                # Redirects to /login
│   ├── login/
│   │   └── page.tsx            # Login page
│   └── dashboard/
│       ├── layout.tsx          # Dashboard layout (sidebar + auth guard)
│       ├── page.tsx            # Dashboard home
│       ├── users/
│       │   ├── page.tsx        # Users list (table + search + pagination)
│       │   └── [id]/page.tsx   # Single user detail
│       └── products/
│           ├── page.tsx        # Products grid (search + filter + pagination)
│           └── [id]/page.tsx   # Single product detail (image carousel)
├── store/
│   ├── authStore.ts            # Zustand auth state
│   ├── usersStore.ts           # Zustand users state + cache
│   └── productsStore.ts        # Zustand products state + cache
└── lib/
    └── theme.tsx               # MUI custom theme
```

---

## 🧠 Why Zustand?

- **No boilerplate** — unlike Redux, no actions/reducers/dispatch setup needed
- **Built-in async actions** — async API calls directly inside store, no middleware
- **Small footprint** — ~1KB gzipped
- **persist middleware** — free localStorage integration for auth token
- **Perfect for small-medium apps** — simple, readable, scalable

---

## 💾 Caching Strategy

All list results are cached using **Zustand in-memory cache** (key = `page-N-search-X-cat-Y`):

- When same page + same filters are requested again → return cached data, skip API call
- Cache is cleared when search query or category filter changes
- Category list cached permanently (rarely changes)
- Auth user persisted to localStorage via Zustand `persist` middleware

**Why caching?**
- Reduces API calls → faster navigation
- Better UX when going back to previous page
- Avoids hitting DummyJSON rate limits

---

## ⚡ Performance Optimizations

- `React.memo` on ProductCard, DetailRow, SpecRow components
- `useCallback` for event handlers to prevent unnecessary re-renders
- `useMemo` for computed values (totalPages)
- Debounced search (400ms) to reduce API calls while typing
- API-side pagination (limit/skip) — never loads full dataset
- Next.js `Image` component with optimized sizes

---

## ✅ Features Completed

- [x] Login page with MUI + DummyJSON auth
- [x] Auth guard (redirects unauthenticated users)
- [x] Token stored in Zustand + localStorage
- [x] Users list with search + pagination
- [x] Single user detail page
- [x] Products grid with search + category filter + pagination
- [x] Single product detail with image carousel
- [x] Responsive design (mobile + desktop)
- [x] Zustand state management for all data
- [x] Client-side caching
- [x] Performance optimizations

---

## 🌐 API Endpoints Used

| Endpoint | Purpose |
|---|---|
| `POST /auth/login` | Login |
| `GET /users?limit=10&skip=0` | Users list |
| `GET /users/search?q=...` | Search users |
| `GET /users/{id}` | Single user |
| `GET /products?limit=12&skip=0` | Products list |
| `GET /products/search?q=...` | Search products |
| `GET /products/category/{cat}` | Filter by category |
| `GET /products/{id}` | Single product |
| `GET /products/categories` | Category list |
