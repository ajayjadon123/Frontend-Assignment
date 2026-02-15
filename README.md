# Star Wars Characters Directory

A comprehensive Next.js application for browsing and managing Star Wars characters using the SWAPI (Star Wars API).

## 🚀 Features

- **Character Directory**: Browse Star Wars characters with detailed information
- **Server-Side Rendering (SSR)**: Initial data fetched on the server for better performance and SEO
- **Search**: Debounced search functionality (500ms) to find characters by name
- **Sorting**: Sort characters by Name, Height, Mass, or Birth Year (ascending/descending)
- **Multiple Views**: Toggle between Card View and List View (fully functional)
- **Bulk Selection**: Select multiple characters using checkboxes
- **Expandable Cards**: View detailed information including films, vehicles, and starships
- **Pagination**: Navigate through pages of characters using API next/previous links
- **Caching**: Intelligent API response caching (5 minutes) to minimize redundant requests
- **Loading States**: Field-level skeleton loaders and spinners for better UX
- **Error Handling**: Graceful error handling using Promise.allSettled
- **Optimistic UI**: Shows counts immediately, homeworld and species load on initial render
- **Export Functionality**: Export selected characters to CSV format
- **Mobile Responsive**: Fully responsive design with mobile-friendly UI

## 🛠 Tech Stack

- **Framework**: Next.js 16.1.6 with TypeScript (latest stable)
- **React**: React 19.0.0 (latest)
- **State Management**: Redux Toolkit 2.3.0
- **API Client**: Axios 1.7.9
- **UI Components**: Material-UI (MUI) 6.1.0
- **Styling**: Tailwind CSS + Styled Components
- **Bundler**: Turbopack (default in Next.js 16)
- **API**: [SWAPI](https://swapi.py4e.com/api/)

## 📦 Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd Frontend-Assignment
```

2. Install dependencies:

```bash
npm install
```

3. Run the build server:

```bash
npm run build
```

and then run

```bash
 npm run start
```

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 🏗 Project Structure

```
Frontend-Assignment/
├── app/
│   ├── layout.tsx              # Root layout with Redux Provider
│   ├── page.tsx                 # Server component (SSR) - fetches initial data
│   ├── globals.css              # Global styles with mobile optimizations
│   ├── loading.tsx              # Loading component
│   ├── error.tsx                # Error boundary component
│   └── not-found.tsx           # 404 page
├── components/
│   ├── Header.tsx               # App header with toolbar (mobile responsive)
│   ├── CharacterDirectoryServer.tsx  # Client component with SSR data
│   ├── CharacterCard.tsx        # Character card with expand/collapse
│   └── CharacterList.tsx        # Character list/table view
├── lib/
│   └── api-server.ts           # Server-side API service with SSR support
├── store/
│   ├── store.ts                 # Redux store configuration
│   └── slices/
│       ├── charactersSlice.ts  # Characters state management
│       ├── uiSlice.ts           # UI state (view mode, expanded cards)
│       └── filtersSlice.ts     # Filters and sorting state
├── services/
│   └── api.ts                   # Client-side API service with caching
├── types/
│   └── index.ts                 # TypeScript type definitions
├── hooks/
│   └── useDebounce.ts           # Debounce hook for search
└── utils/
    ├── timeUtils.ts             # Time formatting utilities
    └── exportUtils.ts          # CSV export functionality
```

## 🎯 Key Features Implementation

### Server-Side Rendering (SSR)

- Initial page load fetches characters with homeworld and species data on the server
- Pre-renders content for better SEO and performance
- Revalidates every 5 minutes (`revalidate: 300`)
- Hydrates Redux store on client-side

### API Caching

The application implements intelligent caching for API responses:

- **Server-side cache**: In-memory cache for SSR (5 minutes)
- **Client-side cache**: Browser cache for client-side requests (5 minutes)
- Avoids redundant requests and improves performance

### Nested API Calls

- Homeworld and species are pre-fetched on initial load (SSR)
- When expanding a character card, the app fetches related data (films, vehicles, starships) using `Promise.allSettled`
- Handles partial failures gracefully - if one API call fails, others still work

### Optimistic UI

- Character cards display counts for films, vehicles, and starships immediately
- Homeworld and species names appear on first render (pre-fetched via SSR)
- Loading states only show when data is actually being fetched

### Field-level Loading States

- Skeleton loaders for homeworld when loading
- Spinners for expanded content sections
- Individual field loading indicators provide better user feedback

### View Toggle

- Fully functional Card View / List View toggle
- State persisted in Redux
- Works on both desktop and mobile
- Smooth transitions between views

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🔧 Configuration

The application uses:

- TypeScript for type safety
- ESLint for code quality
- Tailwind CSS for utility-first styling
- Material-UI for component library

## 📊 State Management

The application uses Redux Toolkit for state management with three main slices:

1. **charactersSlice**: Manages character data, selection, pagination
2. **uiSlice**: Manages UI state (view mode, sidebar, expanded cards)
3. **filtersSlice**: Manages search query, sorting, and filtering

## 🎨 UI Components

- **Header**: Contains search, filters, sort, export, and view toggle
- **CharacterCard**: Displays character information in card format
- **CharacterList**: Displays characters in table/list format
- **Pagination**: Navigate through character pages

## 🚦 API Usage

The application uses the SWAPI (Star Wars API) endpoint:

- Base URL: `https://swapi.py4e.com/api/people/`
- Supports pagination via `next` and `previous` links
- Fetches nested data from related URLs (homeworld, films, vehicles, starships, species)

## 📱 Responsive Design

The application is fully responsive and works on:

- Desktop (4 columns in card view)
- Tablet (2-3 columns)
- Mobile (1 column)

## 🔒 Error Handling

- Network errors are caught and displayed to users
- Partial data failures are handled gracefully using `Promise.allSettled`
- Loading states prevent UI blocking

## ✅ Implemented Features

- ✅ **Export functionality**: Export selected characters to CSV format
- ✅ **Server-Side Rendering**: Initial data fetched on server
- ✅ **Homeworld Loading**: Fixed - now loads immediately on card render
- ✅ **View Toggle**: Fully functional Card/List view toggle
- ✅ **Mobile Responsive**: Complete mobile-friendly design
- ✅ **Optimistic UI**: Counts and basic info show immediately

## 🎯 Future Enhancements

- Filter by species, homeworld, etc. (UI ready, logic can be extended)
- Save tags and notes to localStorage or backend
- Dark mode support
- Unit and integration tests
- JSON export option

## 👨‍💻 Development Notes

### Architecture

- **Server Components**: `app/page.tsx` is an async server component that fetches initial data
- **Client Components**: Interactive components use `'use client'` directive
- **Hybrid Approach**: Combines SSR for initial load with client-side interactivity

### Performance Optimizations

- **Next.js 16 Features**:
  - Turbopack bundler (stable, enabled by default - faster builds and HMR)
  - Optimized package imports for MUI (reduces bundle size)
  - Dynamic imports for code splitting
  - SWC minification (always enabled in Next.js 16)
  - Proper Turbopack root configuration to avoid lockfile warnings
- **React Optimizations**:
  - React.memo for component memoization
  - useMemo for expensive computations
  - useCallback for stable function references
  - Optimized Redux selectors
- **Caching**:
  - Server-side cache with LRU-like cleanup (5 minutes)
  - Client-side cache (5 minutes)
  - Prevents memory leaks with max cache size limits
- **Other Optimizations**:
  - Debounced search with 500ms delay
  - Server-side pre-fetching of homeworld and species
  - Optimistic UI for immediate feedback
  - Parallel API calls with Promise.allSettled
  - Request timeouts (10 seconds)

### State Management

- Redux Toolkit for global state management
- Properly typed with TypeScript
- Server data hydrates Redux store on client-side

### Code Quality

- TypeScript throughout for type safety
- Error handling with Promise.allSettled
- Clean component structure
- Follows Next.js 14+ App Router conventions
- Mobile-first responsive design

### Key Fixes & Updates

- ✅ **Homeworld Loading**: Fixed to load immediately via SSR pre-fetching
- ✅ **View Toggle**: Fixed to work correctly with proper state management
- ✅ **SSR Implementation**: Complete server-side rendering for better performance
- ✅ **Next.js 16 Upgrade**: Updated to latest stable version (16.1.6) with React 19
- ✅ **Performance Optimizations**: Added React.memo, useMemo, useCallback throughout
- ✅ **Code Splitting**: Dynamic imports for better bundle size
- ✅ **Cache Management**: Improved server-side cache with LRU cleanup
- ✅ **Error Handling**: Better error handling with Promise.allSettled and timeouts

## 🚀 Performance Improvements (Next.js 16 Upgrade)

### What Changed:

1. **Upgraded to Next.js 16.1.6** (from 14.2.5)
   - Latest stable release with improved performance
   - Turbopack as default bundler (faster builds)
   - Better tree-shaking and code splitting

2. **Upgraded to React 19** (from React 18)
   - Latest React features and optimizations
   - Improved concurrent rendering

3. **Component Optimizations**:
   - Added `React.memo` to prevent unnecessary re-renders
   - Used `useMemo` for expensive computations
   - Used `useCallback` for stable function references
   - Optimized Redux selectors

4. **Code Splitting**:
   - Dynamic imports for `CharacterDirectoryServer`
   - Better bundle size and loading performance

5. **Cache Improvements**:
   - LRU-like cache cleanup to prevent memory leaks
   - Max cache size limits
   - Better cache invalidation

6. **API Optimizations**:
   - Request timeouts (10 seconds)
   - Better error handling with Promise.allSettled
   - Parallel API calls where possible

### Performance Metrics:

- **Build Time**: Faster with Turbopack
- **Bundle Size**: Reduced with optimized imports
- **Runtime Performance**: Improved with memoization
- **Memory Usage**: Better with cache cleanup


