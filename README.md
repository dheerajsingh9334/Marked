# Markd — Smart Bookmark Manager

A full-stack bookmark manager with Google OAuth, real-time cross-tab sync, and a warm wood-tone dark UI.

**Live:** [marked-mauve.vercel.app](https://marked-mauve.vercel.app)

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Auth & Database:** Supabase (Auth, PostgreSQL, Realtime)
- **Styling:** Tailwind CSS + custom glass/glow utilities
- **Animations:** Framer Motion
- **Deployment:** Vercel

## Features

- Google OAuth sign-in (only authenticated users can access bookmarks)
- Add / delete bookmarks with title and URL
- Private per user — Row Level Security enforced at the database level
- Real-time sync across browser tabs (BroadcastChannel + Supabase Realtime)
- Duplicate URL prevention with toast error
- Search bookmarks by title
- Toast notifications for all actions (add, delete, duplicate, sign in/out)
- Optimistic UI updates for instant feedback

## Getting Started

```sh
# Install dependencies
npm install

# Create .env with your Supabase credentials
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"

# Run dev server
npm run dev
```

## Problems Faced & Solutions

### 1. Real-time duplication bug
**Problem:** When adding a bookmark, the UI updates optimistically, but Supabase Realtime also fires an INSERT event for the same record — causing it to appear twice. Same issue with deletes removing both copies.

**Solution:** Built a mutation tracking system using `useRef<Set<string>>()`. When the current tab adds or deletes a bookmark, its ID is stored in the set. When the Realtime listener receives an event, it checks if the ID was already handled by this tab and skips it if so. This lets Realtime still work for cross-device sync while preventing same-tab duplicates.

### 2. Vite to Next.js App Router migration
**Problem:** The app was initially built with Vite + React Router, but the assignment required Next.js App Router.

**Solution:** Restructured the entire app — converted to file-based routing under `src/app/`, created separate Supabase clients for browser and server (`@supabase/ssr`), added middleware for session refresh, and created a server-side route handler at `/auth/callback` for the OAuth code exchange.

### 3. OAuth callback URL hash fragment
**Problem:** After Google OAuth redirect, Supabase appends `#access_token=...` to the URL which stayed visible in the address bar.

**Solution:** Added `window.history.replaceState` in the auth hook to clean the URL hash after the session is established.

### 4. Database connection string with special characters
**Problem:** The Supabase database password contained `@` characters, which broke the PostgreSQL connection string parsing.

**Solution:** URL-encoded `@` as `%40` in the `DATABASE_URL`. Ultimately moved away from direct DB connections entirely — the app uses the Supabase JavaScript SDK which communicates via REST API using only the project URL and anon key.

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with metadata & fonts
│   ├── page.tsx            # Server component → renders HomePage
│   ├── not-found.tsx       # 404 page
│   └── auth/callback/
│       └── route.ts        # OAuth code exchange (server-side)
├── components/
│   ├── HomePage.tsx        # Main client component
│   ├── AuthScreen.tsx      # Login screen with Google OAuth
│   ├── AppHeader.tsx       # Header with logo & sign out
│   ├── AddBookmarkForm.tsx # Add bookmark form
│   ├── BookmarkCard.tsx    # Individual bookmark card
│   ├── BookmarkList.tsx    # Bookmark list with animations
│   └── ui/                 # shadcn/ui components
├── hooks/
│   ├── useAuth.ts          # Auth state & Google sign-in
│   ├── useBookmarks.ts     # CRUD + realtime + cross-tab sync
│   └── use-toast.ts        # Toast notifications
├── lib/
│   ├── utils.ts            # cn() utility
│   └── supabase/
│       ├── client.ts       # Browser Supabase client
│       ├── server.ts       # Server Supabase client
│       └── middleware.ts   # Session refresh middleware
├── middleware.ts            # Next.js middleware entry
└── types/
    └── bookmark.ts         # TypeScript interfaces
```
