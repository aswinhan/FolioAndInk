import { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { AUTHORS, BOOKS, CURATED_LISTS, SEARCH_SERIES } from '../data/catalog';
import { SafeImage } from './SafeImage';

export function SearchOverlay() {
  const { isSearchOpen, closeSearch, searchInitialQuery, navigate, addToBag } = useStore();
  const [query, setQuery] = useState(searchInitialQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setQuery(searchInitialQuery);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isSearchOpen, searchInitialQuery]);

  if (!isSearchOpen) return null;

  const q = query.trim().toLowerCase();

  const matchingBooks = BOOKS.filter((b) => {
    if (!q) return true;
    return (
      b.title.toLowerCase().includes(q) ||
      b.authorName.toLowerCase().includes(q) ||
      b.isbn13.includes(q) ||
      b.moods.some((m) => m.toLowerCase().includes(q)) ||
      b.category.toLowerCase().includes(q) ||
      b.synopsis.some((s) => s.toLowerCase().includes(q))
    );
  }).slice(0, 6);

  const matchingAuthors = AUTHORS.filter(
    (a) => !q || a.name.toLowerCase().includes(q) || a.bio.toLowerCase().includes(q)
  ).slice(0, 3);

  const matchingLists = CURATED_LISTS.filter(
    (l) => !q || l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q)
  ).slice(0, 3);

  return (
    <div
      onClick={closeSearch}
      className="fixed inset-0 bg-ink/55 z-50 flex items-start justify-center pt-md md:pt-xl px-4 md:px-lg overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Instant visual search"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[960px] bg-surface border border-border rounded-lg shadow-2xl overflow-hidden mb-xl"
      >
        {/* Modal Search Input Bar */}
        <div className="flex items-center gap-md px-md md:px-lg py-md border-b border-border bg-surface">
          <span className="material-symbols-outlined text-primary text-[22px]" aria-hidden="true">
            search
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, author, ISBN-13, or mood..."
            aria-label="Search query"
            className="flex-1 border-0 bg-transparent text-title-sm text-ink focus:ring-0 focus:outline-none p-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-label-sm text-secondary hover:text-ink px-sm py-xs rounded-sm"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={closeSearch}
            className="font-mono text-label-mono text-secondary bg-surface-subtle border border-border px-sm py-xs rounded-sm hover:text-ink"
          >
            ESC
          </button>
        </div>

        {/* Two-Column Instant Results */}
        <div className="grid grid-cols-1 md:grid-cols-12 md:divide-x divide-border">
          {/* Left Column: Matching Books */}
          <div className="md:col-span-7 p-md md:p-lg flex flex-col gap-md">
            <div className="flex items-center justify-between">
              <h2 className="text-label-sm text-secondary uppercase tracking-wider">
                Matching Books — {matchingBooks.length} {matchingBooks.length === 1 ? 'result' : 'results'}
              </h2>
              <button
                type="button"
                onClick={() => navigate('catalog', { category: 'All Books', mood: null })}
                className="text-label-sm text-primary hover:underline"
              >
                See all results →
              </button>
            </div>

            {matchingBooks.length === 0 ? (
              <div className="py-xl text-center flex flex-col items-center gap-sm">
                <span className="material-symbols-outlined text-[32px] text-secondary" aria-hidden="true">
                  menu_book
                </span>
                <p className="font-headline text-title-sm text-ink">No matching titles for “{query}”</p>
                <p className="text-body-sm text-secondary">
                  Try searching “monsoon”, “ghats”, “Meera Subramanian”, or “Atmospheric”.
                </p>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-border">
                {matchingBooks.map((book) => (
                  <div key={book.id} className="py-sm flex items-center justify-between gap-md">
                    <button
                      type="button"
                      onClick={() => navigate('book', { bookId: book.id })}
                      className="flex items-center gap-md min-w-0 flex-1 text-left hover:opacity-85"
                    >
                      <div className="w-[44px] aspect-[2/3] shrink-0 rounded-sm overflow-hidden border border-border bg-surface-subtle">
                        <SafeImage
                          src={book.coverUrl}
                          alt={book.title}
                          fallbackTitle={book.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-headline text-body-md font-semibold text-ink truncate">
                          {book.title}
                        </p>
                        <p className="text-body-sm text-secondary truncate">{book.authorName}</p>
                        <span className="inline-block text-label-sm text-primary bg-surface-subtle px-sm py-0.5 rounded-pill mt-xs">
                          {book.defaultFormat}
                        </span>
                      </div>
                    </button>
                    <div className="flex items-center gap-md shrink-0">
                      <span className="text-body-md font-semibold text-ink tabular-nums">₹{book.price}</span>
                      <button
                        type="button"
                        onClick={() => addToBag(book.id, book.defaultFormat, true)}
                        className="h-[36px] px-md bg-tertiary text-on-tertiary rounded-md text-label-sm font-semibold hover:opacity-90"
                      >
                        + Bag
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Authors, Series, Curated Lists, Recent Searches */}
          <div className="md:col-span-5 p-md md:p-lg bg-neutral flex flex-col gap-lg border-t md:border-t-0 border-border">
            <div>
              <h3 className="text-label-sm text-secondary uppercase tracking-wider mb-sm">
                Matching Authors
              </h3>
              <div className="flex flex-col gap-sm">
                {(matchingAuthors.length > 0 ? matchingAuthors : AUTHORS.slice(0, 2)).map((author) => (
                  <button
                    key={author.id}
                    type="button"
                    onClick={() => navigate('author', { authorId: author.id })}
                    className="flex items-center gap-md p-xs rounded-md hover:bg-surface-subtle text-left"
                  >
                    <SafeImage
                      src={author.avatarUrl}
                      alt={author.name}
                      isAvatar
                      fallbackTitle={author.name}
                      className="w-[40px] h-[40px] rounded-full object-cover border border-border shrink-0"
                    />
                    <div>
                      <p className="text-label-lg text-ink">{author.name}</p>
                      <p className="text-label-sm text-secondary tabular-nums">
                        {author.bookCountInStore} titles in store
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-border pt-md">
              <h3 className="text-label-sm text-secondary uppercase tracking-wider mb-sm">
                Matching Series
              </h3>
              <div className="flex flex-col gap-xs">
                {SEARCH_SERIES.map((series) => (
                  <button
                    key={series.title}
                    type="button"
                    onClick={() => navigate('author', { authorId: series.id })}
                    className="flex items-center justify-between p-sm bg-surface border border-border rounded-md hover:bg-surface-subtle text-left"
                  >
                    <span className="text-body-sm font-medium text-ink">{series.title}</span>
                    <span className="font-mono text-label-mono text-secondary">{series.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-border pt-md">
              <h3 className="text-label-sm text-secondary uppercase tracking-wider mb-sm">
                Curated Lists
              </h3>
              <div className="flex flex-col gap-xs">
                {(matchingLists.length > 0 ? matchingLists : CURATED_LISTS.slice(0, 2)).slice(0, 2).map((list) => (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => navigate('curated')}
                    className="flex items-center gap-sm p-sm bg-surface border border-border rounded-md hover:bg-surface-subtle text-left"
                  >
                    <span className="material-symbols-outlined text-primary text-[18px]" aria-hidden="true">
                      collections_bookmark
                    </span>
                    <span className="text-body-sm font-medium text-ink truncate">{list.title}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-border pt-md">
              <h3 className="text-label-sm text-secondary uppercase tracking-wider mb-sm">
                Recent Searches
              </h3>
              <div className="flex flex-wrap gap-xs">
                {['monsoon', 'Meera Subramanian', 'Bombay', 'Atmospheric'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="px-sm py-xs bg-surface border border-border rounded-pill text-label-sm text-secondary hover:text-ink"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
