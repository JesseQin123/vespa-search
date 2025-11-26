# Development Guide

## Development Environment Setup

### Required Tools

1. **Node.js 18+**
   ```bash
   node --version  # Should be 18.0.0 or higher
   ```

2. **Package Manager**
   - npm (comes with Node.js)
   - yarn (optional)
   - pnpm (optional, faster)

3. **IDE/Editor**
   - VS Code (recommended)
   - WebStorm
   - Any editor with TypeScript support

### Recommended VS Code Extensions

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next"
  ]
}
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### 3. Build for Production

```bash
npm run build
```

### 4. Preview Production Build

```bash
npm run preview
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint on all files |
| `npm run format` | Format code with Prettier |

## Project Structure

### Component Guidelines

#### Creating New Components

1. **Create component file**
   ```bash
   # For a new feature component
   src/components/FeatureName/ComponentName.tsx

   # For a shared component
   src/components/common/ComponentName.tsx
   ```

2. **Component template**
   ```typescript
   import React from 'react';
   import { cn } from '../../utils/cn';

   interface ComponentNameProps {
     // Define your props
     title: string;
     onClick?: () => void;
   }

   export const ComponentName: React.FC<ComponentNameProps> = ({
     title,
     onClick,
   }) => {
     return (
       <div className="...">
         {title}
       </div>
     );
   };
   ```

3. **Export from index (if needed)**
   ```typescript
   // src/components/FeatureName/index.ts
   export { ComponentName } from './ComponentName';
   ```

#### Component Best Practices

- ✅ Keep components small and focused
- ✅ Use TypeScript for all props
- ✅ Destructure props in function signature
- ✅ Use meaningful prop names
- ✅ Add default props when appropriate
- ❌ Avoid inline styles
- ❌ Don't use `any` type
- ❌ Avoid deep prop drilling (use composition)

### Adding New Views

1. **Create view file**
   ```bash
   src/views/NewFeatureView.tsx
   ```

2. **View template**
   ```typescript
   import React from 'react';

   export const NewFeatureView: React.FC = () => {
     return (
       <div className="max-w-[1400px] mx-auto space-y-6">
         <h1 className="text-3xl font-bold">Feature Title</h1>
         {/* View content */}
       </div>
     );
   };
   ```

3. **Add to App.tsx routing**
   ```typescript
   {currentView === 'newFeature' && <NewFeatureView />}
   ```

### TypeScript Guidelines

#### Adding New Types

```typescript
// src/types/index.ts

// 1. Data types
export interface NewDataType {
  id: number;
  name: string;
  createdAt: string;
}

// 2. Props types
export interface NewComponentProps {
  data: NewDataType;
  onAction: (id: number) => void;
}

// 3. Union types for state
export type NewViewMode = 'view1' | 'view2' | 'view3';
```

#### Type Safety Checklist

- ✅ Define interfaces for all data structures
- ✅ Type all component props
- ✅ Use union types for limited options
- ✅ Avoid `any` - use `unknown` if needed
- ✅ Enable strict mode in tsconfig
- ✅ Use generics for reusable types

### Styling Guidelines

#### Tailwind CSS Best Practices

1. **Use Tailwind utilities**
   ```typescript
   // ✅ Good
   <div className="flex items-center gap-4 p-6 rounded-lg bg-white">

   // ❌ Avoid inline styles
   <div style={{ display: 'flex', padding: '24px' }}>
   ```

2. **Conditional classes**
   ```typescript
   import { cn } from '@/utils/cn';

   <button className={cn(
     'px-4 py-2 rounded-lg',
     active && 'bg-blue-600 text-white',
     !active && 'bg-gray-100 text-gray-600'
   )}>
   ```

3. **Responsive design**
   ```typescript
   <div className="
     grid
     grid-cols-1
     sm:grid-cols-2
     lg:grid-cols-3
     xl:grid-cols-4
     gap-4
   ">
   ```

4. **Custom theme values**
   ```javascript
   // tailwind.config.js
   theme: {
     extend: {
       colors: {
         brand: {
           primary: '#2563eb',
           secondary: '#1e40af',
         }
       }
     }
   }
   ```

### State Management

#### Local State (useState)

```typescript
const [data, setData] = useState<DataType[]>([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);
```

#### Derived State

```typescript
// ✅ Good - computed on render
const filteredData = data.filter(item => item.active);

// ❌ Avoid - unnecessary state
const [filteredData, setFilteredData] = useState([]);
```

#### State Updates

```typescript
// Simple state
setCount(count + 1);

// Functional update
setCount(prev => prev + 1);

// Object state
setUser(prev => ({ ...prev, name: 'New Name' }));

// Array state
setItems(prev => [...prev, newItem]);
```

### API Integration (Future)

#### API Service Structure

```typescript
// src/services/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});

export default api;
```

#### Feature Service

```typescript
// src/services/collections.ts
import api from './api';
import { Collection } from '../types';

export const collectionService = {
  getAll: async (): Promise<Collection[]> => {
    const response = await api.get('/collections');
    return response.data;
  },

  getById: async (id: number): Promise<Collection> => {
    const response = await api.get(`/collections/${id}`);
    return response.data;
  },

  create: async (data: Partial<Collection>): Promise<Collection> => {
    const response = await api.post('/collections', data);
    return response.data;
  },
};
```

#### Using in Components

```typescript
import { useEffect, useState } from 'react';
import { collectionService } from '../services/collections';

const [collections, setCollections] = useState<Collection[]>([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchCollections = async () => {
    try {
      const data = await collectionService.getAll();
      setCollections(data);
    } catch (error) {
      console.error('Failed to fetch collections:', error);
    } finally {
      setLoading(false);
    }
  };

  fetchCollections();
}, []);
```

## Testing (Future Implementation)

### Unit Testing with Vitest

```typescript
// ComponentName.test.tsx
import { render, screen } from '@testing-library/react';
import { ComponentName } from './ComponentName';

describe('ComponentName', () => {
  it('renders correctly', () => {
    render(<ComponentName title="Test" />);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });

  it('handles click events', () => {
    const handleClick = vi.fn();
    render(<ComponentName onClick={handleClick} />);

    screen.getByRole('button').click();
    expect(handleClick).toHaveBeenCalled();
  });
});
```

## Code Quality

### ESLint Rules

Custom rules in `.eslintrc.cjs`:
```javascript
rules: {
  'react-refresh/only-export-components': 'warn',
  '@typescript-eslint/no-unused-vars': ['warn', {
    argsIgnorePattern: '^_'
  }],
  'no-console': ['warn', { allow: ['warn', 'error'] }],
}
```

### Prettier Configuration

`.prettierrc`:
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2
}
```

### Pre-commit Hooks (Optional)

```bash
npm install -D husky lint-staged
```

```json
// package.json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ]
  }
}
```

## Performance Optimization

### Code Splitting

```typescript
import { lazy, Suspense } from 'react';

const AnalyticsView = lazy(() => import('./views/AnalyticsView'));

<Suspense fallback={<LoadingSpinner />}>
  <AnalyticsView />
</Suspense>
```

### Memoization

```typescript
import { memo, useMemo, useCallback } from 'react';

// Memoize expensive computations
const expensiveValue = useMemo(() =>
  computeExpensiveValue(data),
  [data]
);

// Memoize callbacks
const handleClick = useCallback(() => {
  doSomething(id);
}, [id]);

// Memoize components
const MemoizedComponent = memo(Component);
```

### Image Optimization

```typescript
<img
  src={image}
  alt="Description"
  loading="lazy"
  width={400}
  height={300}
/>
```

## Debugging

### React DevTools

1. Install React DevTools browser extension
2. Inspect component hierarchy
3. Check props and state
4. Profile performance

### TypeScript Errors

```bash
# Check for TypeScript errors
npx tsc --noEmit
```

### Common Issues

**Issue**: Module not found
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Issue**: Types not recognized
```bash
# Restart TypeScript server in VS Code
Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server"
```

## Git Workflow

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `refactor/description` - Code refactoring
- `docs/description` - Documentation updates

### Commit Messages

```
feat: add collection search functionality
fix: resolve status badge color issue
refactor: extract chart component
docs: update API integration guide
style: format code with prettier
```

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] New feature
- [ ] Bug fix
- [ ] Refactoring
- [ ] Documentation

## Testing
- [ ] Tested locally
- [ ] No TypeScript errors
- [ ] Lint passing
- [ ] Responsive design checked

## Screenshots
(if applicable)
```

## Deployment

### Environment Variables

```bash
# .env.local
VITE_API_URL=https://api.crownsync.ai
VITE_ENV=development
```

### Build Process

1. **Run tests** (when implemented)
   ```bash
   npm run test
   ```

2. **Check types**
   ```bash
   npx tsc --noEmit
   ```

3. **Lint code**
   ```bash
   npm run lint
   ```

4. **Build**
   ```bash
   npm run build
   ```

5. **Preview build**
   ```bash
   npm run preview
   ```

### Continuous Integration (Example)

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run lint
      - run: npx tsc --noEmit
      - run: npm run build
```

## Resources

### Documentation
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Vite Guide](https://vitejs.dev/guide/)

### Tools
- [React DevTools](https://react.dev/learn/react-developer-tools)
- [TypeScript Playground](https://www.typescriptlang.org/play)
- [Tailwind Play](https://play.tailwindcss.com)

## Getting Help

- Check existing documentation
- Search issues in project repository
- Ask in team chat/Slack
- Review similar implementations in codebase
