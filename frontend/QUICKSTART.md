# Quick Start Guide

Get CrownSync AI up and running in 5 minutes!

## Prerequisites

- Node.js 18+ ([Download here](https://nodejs.org/))
- npm (comes with Node.js)

## Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies (this may take a few minutes)
npm install
```

## Run Development Server

```bash
npm run dev
```

✅ Open your browser to **http://localhost:3000**

## What You'll See

### 1. Brand Assets View (Default)
- Grid view of watch collections
- Search bar for filtering
- Toggle between grid and list view
- Status badges (Valid, Expired)

### 2. Collection Detail
Click any collection card to see:
- Collection overview
- Associated campaigns
- Asset files (videos, images)
- Upload areas for new files

### 3. Analytics Overview
Click "Overview" button to see:
- Total views and downloads
- 7-day statistics chart
- Retailer performance metrics
- File download details

## Navigation

### Sidebar Menu
- **Dashboard** - Coming soon
- **Brand Assets** - Main collections view ✅
- **Campaign** - Coming soon
- **Retailers Management** - Coming soon
- **Analytics** - Coming soon
- **Settings** - Coming soon

### Quick Actions

| Action | Result |
|--------|--------|
| Click collection card | Open collection details |
| Click "Overview" button | View analytics |
| Click breadcrumb | Navigate back |
| Toggle grid/list icon | Change view mode |
| Click "Create New" | Opens creation modal (to be implemented) |

## Build for Production

```bash
# Create optimized build
npm run build

# Preview production build
npm run preview
```

Build output will be in `dist/` folder.

## Common Commands

```bash
# Development
npm run dev          # Start dev server

# Production
npm run build        # Build for production
npm run preview      # Preview production build

# Code Quality
npm run lint         # Check for errors
npm run format       # Format code with Prettier
```

## Project Structure (Simplified)

```
frontend/
├── src/
│   ├── components/       # UI components
│   ├── views/            # Page views
│   ├── types/            # TypeScript types
│   ├── data/             # Mock data
│   └── App.tsx           # Main app
├── public/               # Static files
├── package.json          # Dependencies
└── README.md             # Full documentation
```

## Environment Setup (Optional)

Create `.env.local` file:

```bash
VITE_API_URL=http://localhost:3001
VITE_ENV=development
```

## Troubleshooting

### Port 3000 Already in Use
```bash
# Use different port
npm run dev -- --port 3001
```

### Dependencies Not Installing
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors
```bash
# Check for errors
npx tsc --noEmit
```

### Build Errors
```bash
# Clean build
rm -rf dist
npm run build
```

## Next Steps

1. ✅ Explore the interface
2. ✅ Check out different views
3. ✅ Review the code structure
4. 📖 Read [ARCHITECTURE.md](ARCHITECTURE.md) for technical details
5. 🛠 Read [DEVELOPMENT.md](DEVELOPMENT.md) for development guide
6. 📋 Check [IMPROVEMENTS.md](IMPROVEMENTS.md) for what's new

## Features Overview

### Current Features ✅
- Responsive brand asset management
- Grid and list view modes
- Collection detail pages
- Analytics dashboard
- Interactive charts
- Retailer statistics
- Campaign management UI
- File upload areas
- Search and filters (UI ready)

### Coming Soon 🚧
- Real API integration
- User authentication
- Advanced search functionality
- Bulk operations
- Export to PDF/CSV
- Dark mode
- Real-time updates
- File upload handling

## Support

Need help? Check:
- [README.md](README.md) - Full documentation
- [DEVELOPMENT.md](DEVELOPMENT.md) - Development guide
- [ARCHITECTURE.md](ARCHITECTURE.md) - Architecture details

## Happy Coding! 🚀

Start by exploring `src/App.tsx` and the `src/components/` directory to understand the code structure.
