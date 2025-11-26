# CrownSync AI - Brand Asset Management System

A modern, responsive web application for managing brand assets, campaigns, and retailer analytics. Built with React, TypeScript, and Tailwind CSS.

## Features

### 📦 Brand Asset Management
- Grid and list view for collections
- Advanced search and filtering
- Status badges (Valid Indefinitely, Expired, Custom dates)
- Real-time collection updates

### 📊 Analytics Dashboard
- Visual statistics with interactive charts
- Download and view tracking
- Retailer performance metrics
- Time-series data visualization

### 📁 Collection Management
- Organize assets by collection
- Multiple asset types (Video, Images, Documents)
- Campaign association
- File upload and management

### 🎯 Campaign Tracking
- Email, SMS, and Social campaigns
- Campaign scheduling and status
- Integration with brand collections

### 👥 Retailer Management
- Download rate tracking
- Individual retailer analytics
- Performance metrics and insights

## Tech Stack

- **Framework**: React 18
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Code Quality**: ESLint, Prettier

## Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Charts/         # Chart components (LineChart)
│   │   ├── Collections/    # Collection-related components
│   │   ├── Header/         # Header and navigation
│   │   ├── Sidebar/        # Sidebar navigation
│   │   └── common/         # Shared components (StatusBadge, Breadcrumb)
│   ├── data/               # Mock data and constants
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Utility functions
│   ├── views/              # Page-level components
│   ├── App.tsx             # Main application component
│   ├── main.tsx            # Application entry point
│   └── index.css           # Global styles
├── public/                 # Static assets
├── index.html              # HTML template
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── tailwind.config.js      # Tailwind CSS configuration
└── vite.config.ts          # Vite configuration
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Modern web browser

### Installation

1. **Clone the repository**
   ```bash
   cd /Users/jesseqin/Documents/Temp/asset-catalogy/frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The optimized production build will be in the `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

## Development

### Code Quality

- **Linting**: `npm run lint`
- **Formatting**: `npm run format`

### Key Conventions

1. **Component Organization**: Components are organized by feature/domain
2. **TypeScript**: Strict mode enabled, all props typed
3. **Styling**: Tailwind utility classes, custom theme in `tailwind.config.js`
4. **State Management**: React hooks (useState) for local state

### Adding New Features

1. Create types in `src/types/index.ts`
2. Add components in appropriate `src/components/` subdirectory
3. Create views in `src/views/` for page-level components
4. Update routing/navigation in `App.tsx`

## Components

### Core Components

- **Sidebar**: Navigation menu with active state management
- **Header**: Breadcrumb navigation and quick actions
- **StatusBadge**: Color-coded status indicators
- **LineChart**: SVG-based analytics chart
- **CollectionCard**: Grid view collection display
- **CollectionListView**: Table view for collections

### Views

- **BrandAssetsView**: Main assets management interface
- **CollectionDetailView**: Individual collection details
- **AnalyticsView**: Analytics and statistics dashboard
- **PlaceholderView**: Coming soon placeholder

## Design System

### Colors

- **Primary**: Blue (#2563eb)
- **Success**: Green (#03543F)
- **Warning**: Orange/Yellow (#92400E)
- **Error**: Red (#9B1C1C)
- **Neutral**: Slate shades

### Typography

- **Font Family**: Inter (Google Fonts)
- **Heading Sizes**: 3xl, 2xl, xl, lg
- **Body Sizes**: sm, base

### Spacing

- Consistent use of Tailwind spacing scale
- Custom shadows: `soft`, `soft-md`, `soft-lg`

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- Code splitting with React.lazy (ready for implementation)
- Optimized images with proper sizing
- Minimal bundle size with Vite
- Responsive images with modern formats

## Future Enhancements

- [ ] Real-time data integration
- [ ] User authentication and authorization
- [ ] Advanced search with filters
- [ ] Bulk operations on collections
- [ ] Export functionality (PDF, CSV)
- [ ] Dark mode support
- [ ] Internationalization (i18n)
- [ ] Drag and drop file uploads
- [ ] Advanced analytics with more chart types

## Contributing

1. Follow the existing code style
2. Write meaningful commit messages
3. Add types for all new code
4. Test responsive design
5. Run linter before committing

## License

Proprietary - CrownSync AI

## Support

For issues and questions, please contact the development team.
