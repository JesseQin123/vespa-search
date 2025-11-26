# Architecture Documentation

## Overview

CrownSync AI frontend is built using a component-based architecture with React and TypeScript. The application follows modern best practices for scalability, maintainability, and performance.

## Architecture Principles

### 1. Component-Driven Development
- Small, focused components with single responsibilities
- Reusable UI components in `components/` directory
- Page-level components in `views/` directory
- Composition over inheritance

### 2. Type Safety
- TypeScript for all code
- Strict mode enabled
- Comprehensive type definitions in `types/`
- No `any` types in production code

### 3. Separation of Concerns
- **Components**: UI rendering logic
- **Views**: Page composition and layout
- **Types**: Data structure definitions
- **Utils**: Pure functions and helpers
- **Data**: Mock data and constants

### 4. Styling Strategy
- Tailwind CSS for utility-first styling
- No CSS modules or styled-components
- Theme customization in `tailwind.config.js`
- Consistent design tokens

## Directory Structure

```
src/
├── components/               # Reusable UI components
│   ├── Charts/
│   │   └── LineChart.tsx    # SVG-based chart component
│   ├── Collections/
│   │   ├── CollectionCard.tsx
│   │   ├── CollectionGridView.tsx
│   │   └── CollectionListView.tsx
│   ├── Header/
│   │   └── Header.tsx       # Application header
│   ├── Sidebar/
│   │   ├── Sidebar.tsx      # Main sidebar
│   │   └── SidebarItem.tsx  # Individual nav item
│   └── common/              # Shared components
│       ├── Breadcrumb.tsx
│       └── StatusBadge.tsx
├── data/
│   └── mockData.ts          # Mock data for development
├── types/
│   └── index.ts             # TypeScript type definitions
├── utils/
│   └── cn.ts                # Class name utility
├── views/                   # Page-level components
│   ├── AnalyticsView.tsx
│   ├── BrandAssetsView.tsx
│   ├── CollectionDetailView.tsx
│   └── PlaceholderView.tsx
├── App.tsx                  # Root component
├── main.tsx                 # Entry point
└── index.css                # Global styles
```

## Data Flow

### State Management

```
App.tsx (Root State)
    ├── currentView: ViewMode
    ├── activeNav: NavigationItem
    └── selectedCollection: Collection | null
         │
         ├──→ BrandAssetsView (Props)
         ├──→ CollectionDetailView (Props)
         └──→ AnalyticsView (Props)
```

### Component Hierarchy

```
App
├── Sidebar
│   └── SidebarItem × 6
├── Header
│   └── Breadcrumb
└── Main Content Area
    ├── BrandAssetsView
    │   ├── CollectionGridView
    │   │   └── CollectionCard × N
    │   └── CollectionListView
    ├── CollectionDetailView
    │   └── Campaign Cards
    │       └── Asset Sections
    └── AnalyticsView
        ├── Stat Cards
        ├── LineChart
        └── Data Tables
```

## Key Design Patterns

### 1. Container/Presentational Pattern
- **Views**: Container components managing state and logic
- **Components**: Presentational components focused on UI

### 2. Composition Pattern
```typescript
<BrandAssetsView>
  <SearchBar />
  <FilterToolbar />
  <CollectionGridView>
    <CollectionCard />
  </CollectionGridView>
</BrandAssetsView>
```

### 3. Props Interface Pattern
```typescript
interface ComponentProps {
  data: DataType;
  onAction: () => void;
}

export const Component: React.FC<ComponentProps> = ({ data, onAction }) => {
  // Component logic
};
```

### 4. Custom Hooks (Future)
```typescript
// Potential future hooks
useCollections()
useAnalytics()
useAuth()
```

## State Management Strategy

### Current: Local State (useState)
- Simple, sufficient for current complexity
- State lifted to App.tsx as needed
- Props drilling managed through composition

### Future Considerations
When the app grows, consider:
- **Context API**: For theme, auth, user preferences
- **Zustand**: Lightweight state management
- **TanStack Query**: Server state management
- **Redux Toolkit**: If complex global state needed

## Routing Strategy

### Current: View-based Switching
```typescript
{currentView === 'grid' && <BrandAssetsView />}
{currentView === 'detail' && <CollectionDetailView />}
{currentView === 'analytics' && <AnalyticsView />}
```

### Future: React Router
```typescript
<Routes>
  <Route path="/" element={<Dashboard />} />
  <Route path="/assets" element={<BrandAssetsView />} />
  <Route path="/assets/:id" element={<CollectionDetailView />} />
  <Route path="/assets/:id/analytics" element={<AnalyticsView />} />
</Routes>
```

## Data Integration

### Current: Mock Data
Located in `src/data/mockData.ts`

### Future: API Integration
```typescript
// Example API service structure
src/services/
  ├── api.ts              # API client configuration
  ├── collections.ts      # Collection endpoints
  ├── analytics.ts        # Analytics endpoints
  └── campaigns.ts        # Campaign endpoints
```

## Performance Optimization

### Current Optimizations
- Vite for fast builds and HMR
- Minimal dependencies
- Optimized images
- Efficient re-renders

### Future Optimizations
```typescript
// Code splitting
const AnalyticsView = React.lazy(() => import('./views/AnalyticsView'));

// Memoization
const MemoizedChart = React.memo(LineChart);

// Virtual scrolling for large lists
import { useVirtualizer } from '@tanstack/react-virtual';
```

## Type System

### Core Types
```typescript
// Domain entities
Collection, Campaign, AssetFile, RetailerStats

// UI state types
ViewMode, NavigationItem

// Component props types
ComponentNameProps
```

### Type Organization
- Domain types grouped by feature
- UI state types separate from data types
- Props types defined near components

## Testing Strategy (Future)

### Unit Tests
```typescript
// Component testing
describe('CollectionCard', () => {
  it('renders collection data correctly', () => {});
  it('handles click events', () => {});
});
```

### Integration Tests
```typescript
// View testing
describe('BrandAssetsView', () => {
  it('switches between grid and list view', () => {});
  it('filters collections correctly', () => {});
});
```

### E2E Tests
```typescript
// User flow testing
test('user can create and view collection', async () => {});
```

## Build Process

### Development
```bash
vite → Fast HMR → Browser
```

### Production
```bash
TypeScript Check → Vite Build → Optimize → dist/
```

### Build Optimization
- Tree shaking
- Code splitting (when implemented)
- Asset optimization
- Minification

## Security Considerations

### Current
- No sensitive data in frontend
- HTTPS in production
- Input sanitization for user data

### Future
- JWT token management
- XSS prevention
- CSRF protection
- Content Security Policy

## Scalability Plan

### Component Library
Extract common components to a shared library:
```
@crownsync/ui-components
  ├── Button
  ├── Card
  ├── Table
  └── Chart
```

### Micro-frontends (If needed)
```
Shell App
  ├── Brand Assets Module
  ├── Analytics Module
  ├── Campaign Module
  └── Settings Module
```

## Deployment

### Build Output
```
dist/
  ├── index.html
  ├── assets/
  │   ├── index.[hash].js
  │   ├── index.[hash].css
  │   └── [images]
  └── ...
```

### Hosting Options
- Vercel (recommended for Vite)
- Netlify
- AWS S3 + CloudFront
- Azure Static Web Apps

## Monitoring & Analytics

### Future Implementation
- Error tracking (Sentry)
- Performance monitoring (Web Vitals)
- User analytics (Google Analytics, Mixpanel)
- Session recording (LogRocket, FullStory)

## Accessibility

### Current Practices
- Semantic HTML
- Keyboard navigation support
- Color contrast compliance

### Future Enhancements
- ARIA labels
- Screen reader testing
- Focus management
- Accessibility audit tools

## Internationalization (i18n)

### Future Structure
```typescript
src/locales/
  ├── en.json
  ├── es.json
  └── zh.json

// Usage
import { useTranslation } from 'react-i18n';
const { t } = useTranslation();
<h1>{t('brand.assets.title')}</h1>
```

## Code Style Guide

### Naming Conventions
- **Components**: PascalCase (CollectionCard.tsx)
- **Files**: PascalCase for components, camelCase for utils
- **Props**: Descriptive names (onCollectionClick)
- **Types**: PascalCase with descriptive suffixes (CollectionProps)

### File Organization
```typescript
// 1. Imports
import { useState } from 'react';
import { ComponentName } from './components';

// 2. Types
interface Props {}

// 3. Constants
const CONSTANT_VALUE = '';

// 4. Component
export const Component: React.FC<Props> = () => {};
```

## Conclusion

This architecture is designed to be:
- **Maintainable**: Clear structure and separation of concerns
- **Scalable**: Easy to add new features and components
- **Type-safe**: Full TypeScript coverage
- **Performant**: Optimized for modern browsers
- **Developer-friendly**: Good DX with Vite and TypeScript
