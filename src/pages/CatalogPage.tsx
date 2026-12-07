import { useMemo, useState } from 'react';
import { BookCard } from '../components/BookCard';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { MobileBottomNav } from '../components/InfoModal';
import { useStore } from '../context/StoreContext';
import { BOOKS } from '../data/catalog';
import { EditionFormat, ReadingMood, ReadingPace } from '../types';

const ALL_MOODS: ReadingMood[] = [
  'Atmospheric',
  'Thought-Provoking',
  'Hopeful',
  'Dark & Twisty',
  'Cozy',
  'Literary',
  'Fast-Paced',
];

const ALL_FORMATS: EditionFormat[] = ['Paperback', 'Hardcover', 'E-book', 'Audiobook'];
const ALL_PACES: ReadingPace[] = ['Slow', 'Medium', 'Fast'];
const ALL_LANGUAGES = ['English', 'Hindi', 'Tamil', 'Bengali', 'Translations'];

type PageBucket = 'all' | 'under250' | '250to450' | 'over450';
type SortOption = 'recommended' | 'bestselling' | 'price-asc' | 'newest';

export function CatalogPage() {
  const { catalogCategory, catalogMoodFilter, navigate } = useStore();

  const [selectedFormats, setSelectedFormats] = useState<EditionFormat[]>([]);
  const [selectedMoods, setSelectedMoods] = useState<ReadingMood[]>(
    catalogMoodFilter ? [catalogMoodFilter] : []
  );
  const [selectedPace, setSelectedPace] = useState<ReadingPace | null>(null);
  const [pageBucket, setPageBucket] = useState<PageBucket>('all');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(950);
  const [inStockOnly, setInStockOnly] = useState<boolean>(true);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  const toggleFormat = (fmt: EditionFormat) => {
    setCurrentPage(1);
    setSelectedFormats((prev) =>
      prev.includes(fmt) ? prev.filter((f) => f !== fmt) : [...prev, fmt]
    );
  };

  const toggleMood = (mood: ReadingMood) => {
    setCurrentPage(1);
    setSelectedMoods((prev) =>
      prev.includes(mood) ? prev.filter((m) => m !== mood) : [...prev, mood]
    );
  };

  const toggleLanguage = (lang: string) => {
    setCurrentPage(1);
    setSelectedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const clearAll = () => {
    setSelectedFormats([]);
    setSelectedMoods([]);
    setSelectedPace(null);
    setPageBucket('all');
    setSelectedLanguages([]);
    setMaxPrice(1499);
    setInStockOnly(true);
    setCurrentPage(1);
  };

  const filteredBooks = useMemo(() => {
    let list = BOOKS.filter((b) => {
      if (catalogCategory === 'Non-Fiction' && b.category !== 'Non-Fiction') return false;
      if (catalogCategory === 'Indian Writing' && b.category !== 'Indian Writing') return false;
      if (catalogCategory === 'Classics' && b.category !== 'Classics' && !b.isTranslation)
        return false;

      if (
        selectedFormats.length > 0 &&
        !selectedFormats.some((fmt) => b.editions.some((e) => e.format === fmt))
      ) {
        return false;
      }

      if (selectedMoods.length > 0 && !selectedMoods.some((m) => b.moods.includes(m))) {
        return false;
      }

      if (selectedPace && b.pace !== selectedPace) return false;

      if (pageBucket === 'under250' && b.pages >= 250) return false;
      if (pageBucket === '250to450' && (b.pages < 250 || b.pages > 450)) return false;
      if (pageBucket === 'over450' && b.pages <= 450) return false;

      if (selectedLanguages.length > 0) {
        const matchesLang = selectedLanguages.some((l) =>
          l === 'Translations' ? Boolean(b.isTranslation) : b.language === l
        );
        if (!matchesLang) return false;
      }

      if (b.price > maxPrice) return false;
      if (inStockOnly && !b.inStock) return false;

      return true;
    });

    if (sortBy === 'bestselling') {
      list = [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    } else if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => b.publishedYear - a.publishedYear);
    }

    return list;
  }, [
    catalogCategory,
    selectedFormats,
    selectedMoods,
    selectedPace,
    pageBucket,
    selectedLanguages,
    maxPrice,
    inStockOnly,
    sortBy,
  ]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedBooks = filteredBooks.slice((safePage - 1) * pageSize, safePage * pageSize);

  const filterSidebarContent = (
    <div className="flex flex-col gap-lg">
      {/* Format */}
      <div>
        <h2 className="text-label-lg text-ink mb-sm">Format</h2>
        <div className="flex flex-col gap-xs">
          {ALL_FORMATS.map((fmt) => (
            <label key={fmt} className="flex items-center gap-sm text-body-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={selectedFormats.includes(fmt)}
                onChange={() => toggleFormat(fmt)}
                className="rounded-sm border-border text-primary focus:ring-primary"
              />
              <span>{fmt}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Reading Mood Pills */}
      <div className="border-t border-border pt-md">
        <h2 className="text-label-lg text-ink mb-sm">Reading Mood</h2>
        <div className="flex flex-wrap gap-xs">
          {ALL_MOODS.slice(0, 5).map((mood) => {
            const active = selectedMoods.includes(mood);
            return (
              <button
                key={mood}
                type="button"
                onClick={() => toggleMood(mood)}
                className={`px-sm py-xs rounded-pill text-label-sm border transition-colors ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-neutral text-ink border-border hover:bg-surface-subtle'
                }`}
              >
                {mood}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pacing */}
      <div className="border-t border-border pt-md">
        <h2 className="text-label-lg text-ink mb-sm">Pacing</h2>
        <div className="grid grid-cols-3 gap-xs">
          {ALL_PACES.map((pace) => {
            const active = selectedPace === pace;
            return (
              <button
                key={pace}
                type="button"
                onClick={() => {
                  setCurrentPage(1);
                  setSelectedPace(active ? null : pace);
                }}
                className={`py-xs rounded-md text-label-sm border transition-colors ${
                  active
                    ? 'bg-surface-subtle text-primary border-primary font-medium'
                    : 'bg-neutral text-ink border-border hover:bg-surface-subtle'
                }`}
              >
                {pace}
              </button>
            );
          })}
        </div>
      </div>

      {/* Page Length */}
      <div className="border-t border-border pt-md">
        <h2 className="text-label-lg text-ink mb-sm">Page Length</h2>
        <div className="flex flex-col gap-xs">
          {[
            { id: 'all', label: 'Any length' },
            { id: 'under250', label: '<250 pages' },
            { id: '250to450', label: '250–450 pages' },
            { id: 'over450', label: '450+ pages' },
          ].map((opt) => (
            <label
              key={opt.id}
              className="flex items-center gap-sm text-body-sm text-ink cursor-pointer tabular-nums"
            >
              <input
                type="radio"
                name="pages"
                checked={pageBucket === opt.id}
                onChange={() => {
                  setCurrentPage(1);
                  setPageBucket(opt.id as PageBucket);
                }}
                className="border-border text-primary focus:ring-primary"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Language */}
      <div className="border-t border-border pt-md">
        <h2 className="text-label-lg text-ink mb-sm">Language</h2>
        <div className="flex flex-col gap-xs">
          {ALL_LANGUAGES.map((lang) => (
            <label key={lang} className="flex items-center gap-sm text-body-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={selectedLanguages.includes(lang)}
                onChange={() => toggleLanguage(lang)}
                className="rounded-sm border-border text-primary focus:ring-primary"
              />
              <span>{lang}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-border pt-md">
        <div className="flex items-center justify-between mb-xs">
          <h2 className="text-label-lg text-ink">Price Range</h2>
          <span className="text-label-sm text-secondary tabular-nums">₹199 – ₹{maxPrice}</span>
        </div>
        <input
          type="range"
          min={199}
          max={1499}
          step={50}
          value={maxPrice}
          onChange={(e) => {
            setCurrentPage(1);
            setMaxPrice(Number(e.target.value));
          }}
          aria-label="Maximum price in rupees"
          className="w-full accent-primary"
        />
      </div>

      {/* In Stock Only Toggle */}
      <div className="border-t border-border pt-md flex items-center justify-between">
        <span className="text-label-lg text-ink">In Stock Only</span>
        <button
          type="button"
          role="switch"
          aria-checked={inStockOnly}
          aria-label="In Stock Only"
          onClick={() => setInStockOnly((v) => !v)}
          className={`w-10 h-6 rounded-pill p-xs flex items-center transition-colors ${
            inStockOnly ? 'bg-primary justify-end' : 'bg-border justify-start'
          }`}
        >
          <span className="w-4 h-4 bg-surface rounded-full block" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-neutral text-ink">
      <Header variant="storefront" activeNav={catalogCategory === 'Literary Fiction' ? 'Fiction' : catalogCategory} />

      <main className="flex-1">
        {/* Breadcrumb & Category Title Banner */}
        <section className="bg-surface-subtle border-b border-border">
          <div className="max-w-[1280px] mx-auto px-4 md:px-lg py-lg">
            <nav aria-label="Breadcrumb" className="flex items-center gap-xs text-label-sm text-secondary mb-sm">
              <button type="button" onClick={() => navigate('home')} className="hover:text-primary">
                Home
              </button>
              <span>/</span>
              <button
                type="button"
                onClick={() => navigate('catalog', { category: 'Literary Fiction', mood: null })}
                className="hover:text-primary"
              >
                Fiction
              </button>
              <span>/</span>
              <span className="text-ink font-medium">{catalogCategory}</span>
            </nav>

            <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-sm">
              <div className="flex items-baseline gap-md">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink">
                  {catalogCategory}
                </h1>
                <span className="text-body-md text-secondary tabular-nums">
                  {filteredBooks.length} books
                </span>
              </div>
              <p className="text-body-sm text-secondary">
                Character-driven novels, lyrical prose, and contemporary translations.
              </p>
            </div>
          </div>
        </section>

        {/* Main Catalog Split */}
        <div className="max-w-[1280px] mx-auto px-4 md:px-lg py-lg md:py-xl flex flex-col lg:flex-row items-start gap-xl">
          {/* Desktop Sticky Filter Sidebar */}
          <aside className="hidden lg:flex w-[260px] shrink-0 bg-surface border border-border rounded-md p-md sticky top-32 flex-col">
            {filterSidebarContent}
          </aside>

          {/* Mobile Filter Toggle Button */}
          <div className="flex lg:hidden items-center justify-between w-full gap-sm">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="h-[40px] px-md bg-surface border border-border rounded-md text-label-sm font-semibold inline-flex items-center gap-xs"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                tune
              </span>
              <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters & Moods'}</span>
            </button>

            <select
              aria-label="Sort books"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-[40px] pl-sm pr-lg bg-surface text-ink text-body-sm border border-border rounded-md"
            >
              <option value="recommended">Recommended</option>
              <option value="bestselling">Bestselling</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="newest">Newest Releases</option>
            </select>
          </div>

          {mobileFiltersOpen && (
            <div className="lg:hidden w-full bg-surface border border-border rounded-md p-md">
              {filterSidebarContent}
            </div>
          )}

          {/* Right Results Column */}
          <div className="flex-1 w-full flex flex-col gap-lg">
            {/* Top Sort & Active Filters Bar */}
            <div className="flex items-center justify-between bg-surface border border-border rounded-md px-md py-sm flex-wrap gap-sm">
              <div className="flex items-center gap-sm flex-wrap">
                <span className="text-label-sm text-secondary">Active filters:</span>
                {selectedMoods.map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => toggleMood(mood)}
                    className="inline-flex items-center gap-xs px-sm py-xs bg-surface-subtle text-primary text-label-sm rounded-pill border border-border hover:bg-neutral"
                  >
                    <span>{mood} ×</span>
                  </button>
                ))}
                {selectedFormats.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => toggleFormat(fmt)}
                    className="inline-flex items-center gap-xs px-sm py-xs bg-surface-subtle text-primary text-label-sm rounded-pill border border-border hover:bg-neutral"
                  >
                    <span>{fmt} ×</span>
                  </button>
                ))}
                {selectedPace && (
                  <button
                    type="button"
                    onClick={() => setSelectedPace(null)}
                    className="inline-flex items-center gap-xs px-sm py-xs bg-surface-subtle text-primary text-label-sm rounded-pill border border-border hover:bg-neutral"
                  >
                    <span>{selectedPace} Pace ×</span>
                  </button>
                )}
                {selectedMoods.length === 0 && selectedFormats.length === 0 && !selectedPace && (
                  <span className="text-label-sm text-secondary">None (showing all)</span>
                )}
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-label-sm text-secondary hover:text-primary underline ml-xs"
                >
                  Clear all
                </button>
              </div>

              <div className="hidden lg:flex items-center gap-sm shrink-0">
                <label htmlFor="sort-select" className="text-label-sm text-secondary">
                  Sort by:
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-[36px] pl-sm pr-lg bg-neutral text-ink text-body-sm border border-border rounded-md focus:border-primary focus:outline-none"
                >
                  <option value="recommended">Recommended</option>
                  <option value="bestselling">Bestselling</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="newest">Newest Releases</option>
                </select>
              </div>
            </div>

            {/* 4-Column Book Grid */}
            {paginatedBooks.length === 0 ? (
              <div className="bg-surface border border-border rounded-md p-2xl text-center flex flex-col items-center gap-md">
                <span className="material-symbols-outlined text-[40px] text-secondary" aria-hidden="true">
                  auto_stories
                </span>
                <div>
                  <h2 className="font-headline text-title-sm text-ink">
                    No books match this exact filter combination
                  </h2>
                  <p className="text-body-sm text-secondary mt-xs">
                    Try loosening the page length, language, or price filters to discover more editions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearAll}
                  className="h-[40px] px-lg bg-primary text-on-primary rounded-md text-label-sm font-semibold"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-md md:gap-lg items-stretch">
                {paginatedBooks.map((book) => (
                  <BookCard key={book.id} book={book} showQuickAdd showBookmark={false} />
                ))}
              </div>
            )}

            {/* Numbered Pagination Bar */}
            <nav
              aria-label="Catalog pagination"
              className="flex flex-col sm:flex-row items-center justify-between gap-md pt-lg border-t border-border"
            >
              <span className="text-body-sm text-secondary tabular-nums">
                Showing {filteredBooks.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filteredBooks.length)} of {filteredBooks.length} books
              </span>
              <div className="flex items-center gap-xs">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="h-[36px] px-sm rounded-md border border-border bg-surface text-ink text-label-sm disabled:bg-surface-subtle disabled:text-secondary disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    aria-current={pg === safePage ? 'page' : undefined}
                    onClick={() => setCurrentPage(pg)}
                    className={`w-[36px] h-[36px] rounded-md text-label-sm tabular-nums font-semibold ${
                      pg === safePage
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface border border-border text-ink hover:bg-surface-subtle'
                    }`}
                  >
                    {pg}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="h-[36px] px-sm rounded-md border border-border bg-surface text-ink hover:bg-surface-subtle text-label-sm disabled:bg-surface-subtle disabled:text-secondary disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </nav>
          </div>
        </div>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
