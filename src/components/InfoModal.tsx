import { useStore } from '../context/StoreContext';

export function InfoModal() {
  const { infoModal, closeInfoModal } = useStore();

  if (!infoModal) return null;

  return (
    <div
      onClick={closeInfoModal}
      className="fixed inset-0 bg-ink/55 z-50 flex items-center justify-center p-md"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={infoModal.title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] bg-surface border border-border rounded-lg shadow-2xl p-lg flex flex-col gap-md"
      >
        <div className="flex items-start justify-between gap-md border-b border-border pb-sm">
          <div>
            <h2 className="font-headline text-headline-md text-ink">{infoModal.title}</h2>
            {infoModal.subtitle && (
              <p className="font-mono text-label-mono text-secondary mt-xs">{infoModal.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={closeInfoModal}
            aria-label="Close modal"
            className="w-[36px] h-[36px] inline-flex items-center justify-center rounded-md border border-border text-ink hover:bg-surface-subtle shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-sm text-body-sm text-ink">
          {infoModal.body.map((p, idx) => (
            <p key={idx} className="text-pretty">
              {p}
            </p>
          ))}
        </div>

        <div className="pt-sm border-t border-border flex justify-end">
          <button
            type="button"
            onClick={closeInfoModal}
            className="h-[40px] px-lg bg-primary text-on-primary rounded-md text-label-sm font-semibold hover:opacity-90"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

export function MobileBottomNav() {
  const { route, navigate } = useStore();

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border grid grid-cols-4 py-xs"
    >
      <button
        type="button"
        onClick={() => navigate('home')}
        className={`flex flex-col items-center justify-center py-xs ${
          route === 'home' ? 'text-primary font-semibold' : 'text-secondary'
        }`}
      >
        <span
          className={`material-symbols-outlined text-[22px] ${
            route === 'home' ? 'material-symbols-filled' : ''
          }`}
          aria-hidden="true"
        >
          home
        </span>
        <span className="text-label-sm">Home</span>
      </button>

      <button
        type="button"
        onClick={() => navigate('catalog')}
        className={`flex flex-col items-center justify-center py-xs ${
          route === 'catalog' || route === 'curated' ? 'text-primary font-semibold' : 'text-secondary'
        }`}
      >
        <span
          className={`material-symbols-outlined text-[22px] ${
            route === 'catalog' || route === 'curated' ? 'material-symbols-filled' : ''
          }`}
          aria-hidden="true"
        >
          explore
        </span>
        <span className="text-label-sm">Discover</span>
      </button>

      <button
        type="button"
        onClick={() => navigate('shelf')}
        className={`flex flex-col items-center justify-center py-xs ${
          route === 'shelf' ? 'text-primary font-semibold' : 'text-secondary'
        }`}
      >
        <span
          className={`material-symbols-outlined text-[22px] ${
            route === 'shelf' ? 'material-symbols-filled' : ''
          }`}
          aria-hidden="true"
        >
          bookmark
        </span>
        <span className="text-label-sm">My Shelf</span>
      </button>

      <button
        type="button"
        onClick={() => navigate('curated')}
        className={`flex flex-col items-center justify-center py-xs ${
          route === 'author' ? 'text-primary font-semibold' : 'text-secondary'
        }`}
      >
        <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
          auto_awesome
        </span>
        <span className="text-label-sm">Book Quiz</span>
      </button>
    </nav>
  );
}
