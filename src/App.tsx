import { BagDrawer } from './components/BagDrawer';
import { InfoModal } from './components/InfoModal';
import { SampleReaderModal } from './components/SampleReaderModal';
import { SearchOverlay } from './components/SearchOverlay';
import { StoreProvider, useStore } from './context/StoreContext';
import { AuthorHubPage } from './pages/AuthorHubPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CuratedQuizPage } from './pages/CuratedQuizPage';
import { HomePage } from './pages/HomePage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { ReaderHubPage } from './pages/ReaderHubPage';

function AppContent() {
  const { route, toastMessage } = useStore();

  return (
    <>
      {route === 'home' && <HomePage />}
      {route === 'catalog' && <CatalogPage />}
      {route === 'book' && <BookDetailPage />}
      {route === 'author' && <AuthorHubPage />}
      {route === 'curated' && <CuratedQuizPage />}
      {route === 'checkout' && <CheckoutPage />}
      {route === 'confirmation' && <OrderConfirmationPage />}
      {route === 'shelf' && <ReaderHubPage />}

      {/* Global Overlays & Drawers */}
      <SearchOverlay />
      <SampleReaderModal />
      <BagDrawer />
      <InfoModal />

      {/* Accessible Non-Blocking Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-lg py-sm bg-ink text-surface rounded-pill shadow-xl border border-border/20 flex items-center gap-sm text-label-sm font-medium max-w-[90vw]"
        >
          <span className="material-symbols-outlined text-[18px] text-accent-gold shrink-0" aria-hidden="true">
            check_circle
          </span>
          <span className="truncate">{toastMessage}</span>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
