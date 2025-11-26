# Project Structure

Complete file structure of the CrownSync AI frontend application.

```
frontend/
│
├── _archive/                           # Archived files
│   └── crownsync_app.tsx              # Original implementation (779 lines)
│
├── src/                                # Source code
│   ├── components/                    # Reusable UI components
│   │   ├── Charts/                   # Chart components
│   │   │   └── LineChart.tsx         # SVG-based line chart (92 lines)
│   │   │
│   │   ├── Collections/              # Collection-related components
│   │   │   ├── CollectionCard.tsx   # Individual collection card (63 lines)
│   │   │   ├── CollectionGridView.tsx # Grid layout view (19 lines)
│   │   │   └── CollectionListView.tsx # Table/list view (87 lines)
│   │   │
│   │   ├── Header/                   # Header components
│   │   │   └── Header.tsx            # Main application header (29 lines)
│   │   │
│   │   ├── Sidebar/                  # Sidebar navigation components
│   │   │   ├── Sidebar.tsx           # Main sidebar (73 lines)
│   │   │   └── SidebarItem.tsx       # Navigation item (21 lines)
│   │   │
│   │   └── common/                   # Shared/common components
│   │       ├── Breadcrumb.tsx        # Breadcrumb navigation (29 lines)
│   │       └── StatusBadge.tsx       # Status badge component (26 lines)
│   │
│   ├── data/                          # Mock data and constants
│   │   └── mockData.ts               # Sample data for development (68 lines)
│   │
│   ├── types/                         # TypeScript type definitions
│   │   └── index.ts                  # All type definitions (65 lines)
│   │
│   ├── utils/                         # Utility functions
│   │   └── cn.ts                     # Class name utility (7 lines)
│   │
│   ├── views/                         # Page-level components
│   │   ├── AnalyticsView.tsx         # Analytics dashboard page (158 lines)
│   │   ├── BrandAssetsView.tsx       # Brand assets main page (91 lines)
│   │   ├── CollectionDetailView.tsx  # Collection detail page (244 lines)
│   │   └── PlaceholderView.tsx       # Placeholder/coming soon page (17 lines)
│   │
│   ├── App.tsx                        # Main application component (87 lines)
│   ├── main.tsx                       # Application entry point (10 lines)
│   └── index.css                      # Global styles (28 lines)
│
├── public/                            # Static assets (to be added)
│   └── (images, fonts, etc.)
│
├── node_modules/                      # Dependencies (generated)
│
├── dist/                              # Production build (generated)
│
├── .eslintrc.cjs                      # ESLint configuration
├── .gitignore                         # Git ignore rules
├── .prettierrc                        # Prettier configuration
├── ARCHITECTURE.md                    # Architecture documentation
├── DEVELOPMENT.md                     # Development guide
├── IMPROVEMENTS.md                    # Improvements documentation
├── index.html                         # HTML template
├── package.json                       # Project dependencies
├── postcss.config.js                  # PostCSS configuration
├── PROJECT_STRUCTURE.md               # This file
├── QUICKSTART.md                      # Quick start guide
├── README.md                          # Main documentation
├── SUMMARY.md                         # Project summary
├── tailwind.config.js                 # Tailwind CSS configuration
├── tsconfig.json                      # TypeScript configuration
├── tsconfig.node.json                 # TypeScript config for Node
└── vite.config.ts                     # Vite build configuration

```

## File Count Summary

| Category | Count | Total Lines |
|----------|-------|-------------|
| **Components** | 10 files | ~419 lines |
| **Views** | 4 files | ~510 lines |
| **Types** | 1 file | ~65 lines |
| **Utils** | 1 file | ~7 lines |
| **Data** | 1 file | ~68 lines |
| **Config** | 8 files | ~200 lines |
| **Docs** | 6 files | ~40,000 words |
| **Total Source** | ~25 files | ~1,269 lines |

## Component Hierarchy

```
App
├── Sidebar
│   ├── Logo/Brand
│   ├── Navigation
│   │   └── SidebarItem × 6
│   └── User Profile
│
├── Header
│   ├── Breadcrumb
│   └── Actions (Search, Settings)
│
└── Main Content
    │
    ├── BrandAssetsView (Grid/List)
    │   ├── Page Header
    │   ├── Search Bar
    │   ├── Filter Toolbar
    │   └── Content
    │       ├── CollectionGridView
    │       │   └── CollectionCard × N
    │       └── CollectionListView (Table)
    │
    ├── CollectionDetailView
    │   ├── Collection Header
    │   │   ├── Collection Info
    │   │   ├── StatusBadge
    │   │   └── Action Buttons
    │   ├── Campaigns Section
    │   │   └── Campaign Cards × N
    │   └── Assets Section
    │       ├── Video Assets
    │       ├── Social Material
    │       └── Website Banners
    │
    ├── AnalyticsView
    │   ├── Stats Cards
    │   │   ├── Total Views
    │   │   └── Total Downloads
    │   ├── Chart Section
    │   │   └── LineChart
    │   ├── Retailer Stats Table
    │   └── Downloads Detail Table
    │
    └── PlaceholderView
        └── Coming Soon Message
```

## Data Flow

```
App.tsx (State)
    ├── currentView: ViewMode
    ├── activeNav: NavigationItem
    └── selectedCollection: Collection | null
        │
        ├─→ Props ─→ Sidebar
        ├─→ Props ─→ Header
        └─→ Props ─→ Views
             ├─→ BrandAssetsView
             ├─→ CollectionDetailView
             └─→ AnalyticsView

mockData.ts (Data)
    ├── COLLECTIONS
    ├── ASSET_FILES
    ├── CAMPAIGNS
    ├── ANALYTICS_DATA
    └── RETAILERS
        │
        └─→ Imported by Views
             └─→ Rendered by Components
```

## File Dependencies

### High-Level Dependencies
```
main.tsx
  └─→ App.tsx
       ├─→ Sidebar.tsx
       │    └─→ SidebarItem.tsx
       ├─→ Header.tsx
       │    └─→ Breadcrumb.tsx
       └─→ Views
            ├─→ BrandAssetsView.tsx
            │    ├─→ CollectionGridView.tsx
            │    │    └─→ CollectionCard.tsx
            │    │         └─→ StatusBadge.tsx
            │    └─→ CollectionListView.tsx
            │         └─→ StatusBadge.tsx
            ├─→ CollectionDetailView.tsx
            │    └─→ StatusBadge.tsx
            └─→ AnalyticsView.tsx
                 └─→ LineChart.tsx
```

### Type Dependencies
```
types/index.ts
  ├─→ Used by all components
  ├─→ Used by all views
  └─→ Used by data files
```

### Utility Dependencies
```
utils/cn.ts
  └─→ Used by components for className merging
```

## Key Files Explained

### Entry Points
- **main.tsx** - Application bootstrap
- **App.tsx** - Root component with routing logic
- **index.html** - HTML template

### Core Components
- **Sidebar/** - Left navigation
- **Header/** - Top navigation and breadcrumbs
- **Collections/** - Collection display components
- **Charts/** - Data visualization
- **common/** - Shared UI elements

### Views (Pages)
- **BrandAssetsView** - Main collections page
- **CollectionDetailView** - Individual collection
- **AnalyticsView** - Analytics dashboard
- **PlaceholderView** - Coming soon pages

### Configuration
- **package.json** - Dependencies & scripts
- **tsconfig.json** - TypeScript settings
- **vite.config.ts** - Build configuration
- **tailwind.config.js** - Design system
- **.eslintrc.cjs** - Linting rules
- **.prettierrc** - Formatting rules

### Documentation
- **README.md** - Main documentation
- **QUICKSTART.md** - Getting started
- **ARCHITECTURE.md** - Technical details
- **DEVELOPMENT.md** - Development guide
- **IMPROVEMENTS.md** - What's new
- **SUMMARY.md** - Project overview
- **PROJECT_STRUCTURE.md** - This file

## Import Patterns

### Absolute Imports (with path aliases)
```typescript
import { Component } from '@/components/Component';
import { useHook } from '@/hooks/useHook';
```

### Relative Imports (currently used)
```typescript
import { Sidebar } from './components/Sidebar/Sidebar';
import { Collection } from '../types';
```

## Code Organization Principles

### 1. Separation by Feature
```
components/
  └── FeatureName/
      ├── Component1.tsx
      ├── Component2.tsx
      └── index.ts
```

### 2. Separation by Type
```
components/  # UI components
views/       # Page components
types/       # Type definitions
utils/       # Helper functions
data/        # Constants & mock data
```

### 3. Component Co-location
- Related components in same directory
- Types defined near usage
- Shared components in `common/`

## Build Output Structure

```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js        # Main JavaScript bundle
│   ├── index-[hash].css       # Main CSS bundle
│   └── [name]-[hash].[ext]    # Other assets
└── vite.svg                   # Vite logo (if any)
```

## Future Structure Additions

### When Scaling
```
src/
├── context/          # React Context providers
├── hooks/            # Custom React hooks
├── services/         # API services
├── store/            # State management
├── constants/        # Application constants
├── helpers/          # Helper functions
└── __tests__/        # Test files
```

### Testing Structure
```
src/
├── components/
│   └── ComponentName/
│       ├── ComponentName.tsx
│       └── ComponentName.test.tsx
├── views/
│   └── ViewName/
│       ├── ViewName.tsx
│       └── ViewName.test.tsx
└── setupTests.ts
```

## Notes

1. **Modularity**: Each component is self-contained
2. **Scalability**: Easy to add new features
3. **Maintainability**: Clear organization
4. **Type Safety**: TypeScript everywhere
5. **Documentation**: Comprehensive guides

## Quick Navigation

- Components: `src/components/`
- Views: `src/views/`
- Types: `src/types/index.ts`
- Data: `src/data/mockData.ts`
- Main App: `src/App.tsx`
- Styles: `src/index.css`

---

**Last Updated**: 2025-11-19
**Total Files**: 38+
**Lines of Code**: ~1,300 (source only)
