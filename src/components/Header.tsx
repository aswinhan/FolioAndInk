import { useStore } from '../context/StoreContext';

interface HeaderProps {
  variant?: 'storefront' | 'checkout' | 'confirmation' | 'shelf';
  activeNav?: string;
}

export function Header({ variant = 'storefront', activeNav }: HeaderProps) {
  const {
    route,
    navigate,
    openSearch,
    openBag,
    totalBagCount,
    readerName,
    hasAccount,
    catalogCategory,
  } = useStore();

  if (variant === 'checkout') {
    return (
      <header className="bg-surface border-b border-border sticky top-0 z-30">
        <div className="max-w-[1280px] mx-auto px-4 md:px-lg py-sm md:py-md flex items-center justify-between gap-md">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-sm text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
          >
            <span className="material-symbols-outlined text-primary text-[24px] md:text-[28px]" aria-hidden="true">
              menu_book
            </span>
            <span className="font-headline text-title-sm md:text-headline-md text-primary tracking-tight whitespace-nowrap shrink-0">
              Folio &amp; Ink
            </span>
          </button>
          <div className="flex items-center gap-xs text-label-sm text-primary font-medium">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              lock
            </span>
            <span className="hidden sm:inline">100% Authentic Editions · SSL Encrypted Checkout</span>
            <span className="sm:hidden">SSL Express Checkout</span>
          </div>
        </div>
      </header>
    );
  }

  if (variant === 'confirmation') {
    return (
      <header className="bg-surface border-b border-border">
        <div className="max-w-[1280px] mx-auto px-4 md:px-lg py-md flex items-center justify-between gap-md">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-sm"
          >
            <span className="material-symbols-outlined text-primary text-[28px]" aria-hidden="true">
              menu_book
            </span>
            <span className="font-headline text-headline-md text-primary tracking-tight whitespace-nowrap shrink-0">
              Folio &amp; Ink
            </span>
          </button>
          <div className="flex items-center gap-md">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="text-label-lg text-primary hover:underline whitespace-nowrap shrink-0"
            >
              Continue Browsing
            </button>
            <button
              type="button"
              onClick={() => navigate('shelf')}
              className="inline-flex items-center gap-xs h-[40px] px-md bg-surface border border-border rounded-md text-label-lg text-ink hover:bg-surface-subtle whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                bookmark
              </span>
              <span>My Shelf</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  const navItems: { label: string; category?: string; targetRoute: 'catalog' | 'curated'; isQuiz?: boolean }[] = [
    { label: 'Fiction', category: 'Literary Fiction', targetRoute: 'catalog' },
    { label: 'Non-Fiction', category: 'Non-Fiction', targetRoute: 'catalog' },
    { label: 'Indian Writing', category: 'Indian Writing', targetRoute: 'catalog' },
    { label: 'Classics', category: 'Classics', targetRoute: 'catalog' },
    { label: 'Curated Lists', targetRoute: 'curated' },
    { label: 'Book Quiz', targetRoute: 'curated', isQuiz: true },
  ];

  return (
    <header className="bg-surface border-b border-border sticky top-0 z-30">
      <div className="max-w-[1280px] mx-auto px-4 md:px-lg">
        {/* Desktop Header Top Row */}
        <div className="hidden md:flex items-center justify-between gap-lg py-md">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-sm shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
          >
            <span className="material-symbols-outlined text-primary text-[28px]" aria-hidden="true">
              menu_book
            </span>
            <span className="font-headline text-headline-md text-primary tracking-tight whitespace-nowrap shrink-0">
              Folio &amp; Ink
            </span>
          </button>

          <form
            role="search"
            className="flex-1 max-w-xl"
            onSubmit={(e) => {
              e.preventDefault();
              openSearch('monsoon');
            }}
          >
            <label htmlFor="global-search" className="sr-only">
              Search books
            </label>
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined text-secondary text-[20px] absolute left-md pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                id="global-search"
                type="search"
                readOnly
                onClick={() => openSearch('monsoon')}
                placeholder="Search by title, author, ISBN-13, or mood..."
                className="w-full h-[44px] pl-11 pr-14 bg-neutral text-ink placeholder:text-secondary text-body-sm border border-border rounded-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              />
              <span className="font-mono text-label-mono text-secondary bg-surface border border-border px-xs py-0.5 rounded-sm absolute right-sm pointer-events-none">
                ⌘K
              </span>
            </div>
          </form>

          <div className="flex items-center gap-sm shrink-0">
            <button
              type="button"
              onClick={() => navigate('shelf')}
              className={`inline-flex items-center gap-xs h-[44px] px-sm rounded-md transition-colors whitespace-nowrap shrink-0 ${
                route === 'shelf'
                  ? 'bg-surface-subtle text-primary font-semibold'
                  : 'text-ink hover:bg-surface-subtle'
              }`}
            >
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                bookmark
              </span>
              <span className="text-label-lg">My Shelf</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('shelf')}
              className="inline-flex items-center gap-xs h-[44px] px-sm text-ink hover:bg-surface-subtle rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
                person
              </span>
              <span className="text-label-lg">{hasAccount || route === 'shelf' ? readerName.split(' ')[0] : 'Account'}</span>
            </button>
            <button
              type="button"
              onClick={openBag}
              className="inline-flex items-center gap-sm h-[44px] px-md bg-surface text-ink border border-border rounded-md hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                shopping_bag
              </span>
              <span className="text-label-lg">Bag</span>
              <span
                role="status"
                className="inline-flex items-center justify-center min-w-6 h-6 px-xs bg-tertiary text-on-tertiary rounded-pill tabular-nums"
              >
                <span className="text-label-sm">{totalBagCount}</span>
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Header (matches Mobile_Storefront_Home.html) */}
        <div className="flex md:hidden flex-col gap-sm py-sm">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-xs"
            >
              <span className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">
                menu_book
              </span>
              <span className="font-headline text-title-sm text-primary font-semibold whitespace-nowrap shrink-0">
                Folio &amp; Ink
              </span>
            </button>
            <div className="flex items-center gap-xs">
              <button
                type="button"
                onClick={() => navigate('curated')}
                className="h-[36px] px-sm text-label-sm text-primary font-semibold inline-flex items-center gap-xs rounded-md hover:bg-surface-subtle"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  auto_awesome
                </span>
                <span>Quiz</span>
              </button>
              <button
                type="button"
                onClick={openBag}
                aria-label={`Shopping bag with ${totalBagCount} items`}
                className="relative inline-flex items-center justify-center w-[40px] h-[40px] rounded-md border border-border bg-surface text-ink"
              >
                <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                  shopping_bag
                </span>
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-xs bg-tertiary text-on-tertiary rounded-pill text-label-sm flex items-center justify-center tabular-nums font-semibold">
                  {totalBagCount}
                </span>
              </button>
            </div>
          </div>

          {route !== 'shelf' && (
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                openSearch('monsoon');
              }}
              className="relative flex items-center"
            >
              <span
                className="material-symbols-outlined text-secondary text-[18px] absolute left-sm pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                readOnly
                onClick={() => openSearch('monsoon')}
                aria-label="Search books, authors, ISBN"
                placeholder="Search books, authors, ISBN..."
                className="w-full h-[40px] pl-9 pr-md bg-neutral text-ink placeholder:text-secondary text-body-sm border border-border rounded-pill focus:border-primary focus:outline-none cursor-pointer"
              />
            </form>
          )}
        </div>

        {/* Bottom Row: Primary Navigation (Desktop) */}
        {variant === 'storefront' && (
          <nav
            aria-label="Primary bookstore categories"
            className="hidden md:flex items-center gap-lg border-t border-border py-sm"
          >
            {navItems.map((item) => {
              const isActive =
                (item.targetRoute === 'catalog' &&
                  route === 'catalog' &&
                  catalogCategory === item.category) ||
                (item.targetRoute === 'curated' &&
                  route === 'curated' &&
                  !item.isQuiz &&
                  activeNav !== 'quiz') ||
                (activeNav && activeNav === item.label);

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    if (item.targetRoute === 'catalog') {
                      navigate('catalog', { category: item.category, mood: null });
                    } else {
                      navigate('curated');
                    }
                  }}
                  className={`text-label-lg py-xs border-b-2 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-xs ${
                    item.isQuiz
                      ? 'text-primary font-semibold border-transparent hover:border-primary'
                      : isActive
                      ? 'text-primary font-semibold border-primary'
                      : 'text-ink hover:text-primary border-transparent'
                  }`}
                >
                  {item.isQuiz && (
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      auto_awesome
                    </span>
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
