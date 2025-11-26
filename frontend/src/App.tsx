import { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar/Sidebar';
import { Header } from './components/Header/Header';
import { BrandAssetsView } from './views/BrandAssetsView';
import { CollectionDetailView } from './views/CollectionDetailView';
import { AnalyticsView } from './views/AnalyticsView';
import { PlaceholderView } from './views/PlaceholderView';
import { ProductDetailView } from './views/ProductDetailView';
import { UploadModal } from './components/Upload/UploadModal';
import { Collection, NavigationItem, ViewMode, SearchResult } from './types';
import { COLLECTIONS } from './data/mockData';

function App() {
  const [currentView, setCurrentView] = useState<ViewMode>('grid');
  const [activeNav, setActiveNav] = useState<NavigationItem>('Brand Assets');
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const handleNavClick = (navItem: NavigationItem) => {
    setActiveNav(navItem);
    setSelectedResult(null); // Clear search result when navigating
    if (navItem === 'Brand Assets') {
      setCurrentView('grid');
    } else if (navItem === 'Analytics') {
      setCurrentView('analytics');
    } else {
      setCurrentView('placeholder');
    }
  };

  const openCollection = (collection: Collection) => {
    setSelectedCollection(collection);
    setSelectedResult(null);
    setCurrentView('detail');
  };

  const openSearchResult = useCallback((result: SearchResult) => {
    setSelectedResult(result);
    setCurrentView('product-detail');
  }, []);

  const handleBackToSearch = useCallback(() => {
    setSelectedResult(null);
    setCurrentView('grid');
  }, []);

  const handleUploadClick = useCallback(() => {
    setIsUploadModalOpen(true);
  }, []);

  const handleUploadSuccess = useCallback(() => {
    // Optionally refresh stats or trigger re-search here
    console.log('Upload successful!');
  }, []);

  const getBreadcrumbs = () => {
    const breadcrumbs: Array<{ label: string; onClick?: () => void; active?: boolean }> = [
      {
        label: 'Home',
        onClick: () => handleNavClick('Dashboard'),
      },
    ];

    if (currentView === 'grid' || currentView === 'list') {
      breadcrumbs.push({
        label: 'Brand Assets',
        active: true,
      });
    } else if (currentView === 'product-detail' && selectedResult) {
      breadcrumbs.push({
        label: 'Brand Assets',
        onClick: () => handleNavClick('Brand Assets'),
      });
      breadcrumbs.push({
        label: 'Search Results',
        onClick: handleBackToSearch,
      });
      breadcrumbs.push({
        label: selectedResult.title,
        active: true,
      });
    } else if (currentView === 'detail' || currentView === 'analytics') {
      breadcrumbs.push({
        label: 'Brand Assets',
        onClick: () => handleNavClick('Brand Assets'),
      });
      breadcrumbs.push({
        label: selectedCollection?.name || 'Collection Name',
        active: currentView === 'detail',
        onClick:
          currentView === 'analytics'
            ? () => selectedCollection && openCollection(selectedCollection)
            : undefined,
      });

      if (currentView === 'analytics') {
        breadcrumbs.push({
          label: 'Overview',
          active: true,
        });
      }
    }

    return breadcrumbs;
  };

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] text-slate-800 font-sans overflow-hidden antialiased">
      <Sidebar activeNav={activeNav} onNavClick={handleNavClick} />

      <main className="flex-1 flex flex-col overflow-hidden relative bg-[#F9FAFB]">
        <Header breadcrumbs={getBreadcrumbs()} />

        <div className="flex-1 overflow-y-auto p-8">
          {(currentView === 'grid' || currentView === 'list') && (
            <BrandAssetsView
              viewMode={currentView}
              onViewModeChange={setCurrentView}
              onCollectionClick={openCollection}
              onSearchResultClick={openSearchResult}
              onUploadClick={handleUploadClick}
              collections={COLLECTIONS}
            />
          )}

          {currentView === 'product-detail' && selectedResult && (
            <ProductDetailView result={selectedResult} onBack={handleBackToSearch} />
          )}

          {currentView === 'detail' && selectedCollection && (
            <CollectionDetailView
              collection={selectedCollection}
              onOpenAnalytics={() => setCurrentView('analytics')}
            />
          )}

          {currentView === 'analytics' && (
            <AnalyticsView
              collection={selectedCollection || COLLECTIONS[0]}
              onBack={() => openCollection(selectedCollection || COLLECTIONS[0])}
            />
          )}

          {currentView === 'placeholder' && <PlaceholderView activeNav={activeNav} />}
        </div>
      </main>

      {/* Upload Modal */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
}

export default App;
