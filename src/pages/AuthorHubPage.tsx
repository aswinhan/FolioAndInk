import { useState } from 'react';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { MobileBottomNav } from '../components/InfoModal';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { AUTHORS, BOOKS } from '../data/catalog';
import { EditionFormat } from '../types';

export function AuthorHubPage() {
  const {
    selectedAuthorId,
    navigate,
    addToBag,
    addBoxSetToBag,
    followedAuthors,
    toggleFollowAuthor,
  } = useStore();

  const [formatFilter, setFormatFilter] = useState<'all' | EditionFormat>('all');

  const author = AUTHORS.find((a) => a.id === selectedAuthorId) || AUTHORS[0];
  const isFollowing = followedAuthors.includes(author.id);

  // Books by this author (or fallback to Malabar Chronicles trilogy for Meera)
  const authorBooks = BOOKS.filter((b) => b.authorId === author.id);
  const seriesBooks =
    author.id === 'meera-subramanian'
      ? [
          BOOKS.find((b) => b.id === 'architecture-of-monsoon')!,
          BOOKS.find((b) => b.id === 'the-tide-ledger')!,
          BOOKS.find((b) => b.id === 'the-verandah-letters')!,
        ]
      : authorBooks.slice(0, 3);

  const filteredAuthorBooks =
    formatFilter === 'all'
      ? authorBooks
      : authorBooks.filter((b) => b.editions.some((e) => e.format === formatFilter));

  const similarAuthors = AUTHORS.filter((a) => a.id !== author.id).slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-neutral text-ink">
      <Header variant="storefront" activeNav="Indian Writing" />

      <main className="flex-1">
        {/* Editorial Author Header Card on Soft Linen */}
        <section className="bg-surface-subtle border-b border-border">
          <div className="max-w-[1280px] mx-auto px-4 md:px-lg py-xl md:py-2xl flex flex-col md:flex-row items-start md:items-center gap-xl">
            <SafeImage
              src={author.avatarUrl}
              alt={`${author.name} portrait`}
              isAvatar
              fallbackTitle={author.name}
              className="w-[120px] h-[120px] md:w-[160px] md:h-[160px] rounded-full object-cover border-2 border-surface shadow-[0_6px_16px_rgba(28,25,23,0.12)] shrink-0"
            />

            <div className="flex-1 flex flex-col gap-sm">
              <div className="flex items-center justify-between gap-lg flex-wrap">
                <div>
                  <span className="font-mono text-label-mono text-primary uppercase tracking-widest">
                    {author.spotlightLabel}
                  </span>
                  <h1 className="font-display text-display-lg-mobile md:text-display-lg text-ink">
                    {author.name}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFollowAuthor(author.id)}
                  className={`h-[44px] px-lg inline-flex items-center gap-sm rounded-md text-label-lg transition-colors ${
                    isFollowing
                      ? 'bg-surface text-primary border border-primary'
                      : 'bg-primary text-on-primary hover:opacity-90'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {isFollowing ? 'check_circle' : 'notifications_active'}
                  </span>
                  <span>
                    {isFollowing ? 'Following Author' : 'Follow Author for New Releases'}
                  </span>
                </button>
              </div>

              <p className="text-body-md text-ink max-w-prose text-pretty">{author.bio}</p>

              <div className="flex flex-wrap items-center gap-sm pt-xs">
                {author.awards.map((award) => (
                  <span
                    key={award}
                    className="inline-flex items-center gap-xs px-md py-xs bg-surface border border-border rounded-pill text-label-sm text-ink"
                  >
                    <span
                      className="material-symbols-outlined material-symbols-filled text-[16px] text-accent-gold"
                      aria-hidden="true"
                    >
                      workspace_premium
                    </span>
                    {award}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Series — Read in Order */}
        <section className="max-w-[1280px] mx-auto px-4 md:px-lg py-xl md:py-2xl border-b border-border">
          <div className="flex items-baseline justify-between mb-lg">
            <div>
              <h2 className="font-headline text-headline-md text-ink">
                {author.seriesName ? `${author.seriesName} — Read in Order` : 'Featured Series — Read in Order'}
              </h2>
              <p className="text-body-sm text-secondary mt-xs">
                {author.seriesSubtitle || 'Interconnected literary editions curated in reading sequence.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg items-stretch">
            {seriesBooks.map((book, idx) => (
              <article
                key={book.id}
                onClick={() => navigate('book', { bookId: book.id })}
                className="bg-surface border border-border rounded-md p-md flex flex-col gap-sm h-full cursor-pointer hover:shadow-sm transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-label-mono text-primary bg-surface-subtle px-sm py-xs rounded-sm">
                    Book {idx + 1}
                  </span>
                  <span className="text-label-sm text-secondary tabular-nums">{book.pages} pp</span>
                </div>
                <div className="aspect-[2/3] w-full rounded-sm overflow-hidden border border-border bg-surface-subtle shadow-[0_6px_16px_rgba(28,25,23,0.12)]">
                  <SafeImage
                    src={book.coverUrl}
                    alt={book.title}
                    fallbackTitle={book.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-headline text-body-md font-semibold text-ink">{book.title}</h3>
                <p className="text-body-sm text-secondary">
                  Published {book.publishedYear} · {book.defaultFormat}
                </p>
                <div className="mt-auto pt-sm border-t border-border flex items-center justify-between">
                  <span className="text-title-sm text-ink tabular-nums font-semibold">₹{book.price}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToBag(book.id, book.defaultFormat, true);
                    }}
                    className="h-[36px] px-md bg-tertiary text-on-tertiary rounded-md text-label-sm font-semibold hover:opacity-90"
                  >
                    Add to Bag
                  </button>
                </div>
              </article>
            ))}

            {/* Complete 3-Book Box Set Card */}
            <article className="bg-primary text-on-primary border border-primary rounded-md p-lg flex flex-col justify-between h-full">
              <div className="flex flex-col gap-sm">
                <span className="font-mono text-label-mono text-admin-sidebar-ink uppercase">
                  Collector&apos;s Slipcase
                </span>
                <h3 className="font-headline text-title-sm text-on-primary">
                  Buy Complete 3-Book Box Set
                </h3>
                <p className="text-body-sm text-admin-sidebar-ink">
                  All three {author.seriesName || 'Malabar Chronicles'} paperbacks in a linen-bound slipcase with a signed bookplate.
                </p>
              </div>

              <div className="flex flex-col gap-md pt-lg border-t border-admin-sidebar-ink/20">
                <div className="flex items-baseline gap-sm flex-wrap">
                  <span className="font-headline text-headline-md text-on-primary tabular-nums">
                    ₹1,229
                  </span>
                  <span className="text-body-sm text-admin-sidebar-ink line-through tabular-nums">
                    ₹1,447
                  </span>
                  <span className="px-sm py-xs bg-surface text-primary rounded-sm text-label-sm font-semibold">
                    Save 15%
                  </span>
                </div>
                <button
                  type="button"
                  onClick={addBoxSetToBag}
                  className="w-full h-[44px] bg-tertiary text-on-tertiary rounded-md text-label-lg hover:opacity-90"
                >
                  Add Box Set to Bag
                </button>
              </div>
            </article>
          </div>
        </section>

        {/* Section 2: All Books by This Author (Filterable by Format) */}
        <section className="max-w-[1280px] mx-auto px-4 md:px-lg py-xl md:py-2xl border-b border-border">
          <div className="flex items-center justify-between mb-lg flex-wrap gap-md">
            <h2 className="font-headline text-headline-md text-ink">All Books by {author.name}</h2>
            <div className="flex items-center gap-xs flex-wrap">
              {(
                [
                  { id: 'all', label: `All Formats (${authorBooks.length})` },
                  { id: 'Paperback', label: 'Paperback' },
                  { id: 'Hardcover', label: 'Hardcover' },
                  { id: 'E-book', label: 'E-book' },
                ] as { id: 'all' | EditionFormat; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFormatFilter(tab.id)}
                  className={`px-md py-xs rounded-pill text-label-sm border transition-colors ${
                    formatFilter === tab.id
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface border-border text-ink hover:bg-surface-subtle'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-md md:gap-lg items-stretch">
            {filteredAuthorBooks.map((book) => (
              <article
                key={book.id}
                onClick={() => navigate('book', { bookId: book.id })}
                className="bg-surface border border-border rounded-md p-md flex flex-col gap-sm h-full cursor-pointer hover:shadow-sm transition-shadow"
              >
                <div className="aspect-[2/3] w-full rounded-sm overflow-hidden border border-border bg-surface-subtle shadow-[0_6px_16px_rgba(28,25,23,0.12)]">
                  <SafeImage
                    src={book.coverUrl}
                    alt={book.title}
                    fallbackTitle={book.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-headline text-body-md font-semibold text-ink">{book.title}</h3>
                <p className="text-body-sm text-secondary">
                  {book.editions.map((e) => e.format).join(' · ')}
                </p>
                <p className="text-title-sm text-ink tabular-nums font-semibold mt-auto pt-xs">
                  ₹{book.price}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Section 3: Similar Authors Our Readers Love */}
        <section className="max-w-[1280px] mx-auto px-4 md:px-lg py-xl md:py-2xl">
          <h2 className="font-headline text-headline-md text-ink mb-lg">
            Similar Authors Our Readers Love
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
            {similarAuthors.map((sim) => (
              <button
                key={sim.id}
                type="button"
                onClick={() => navigate('author', { authorId: sim.id })}
                className="bg-surface border border-border rounded-md p-lg flex items-center gap-md hover:bg-surface-subtle transition-colors text-left"
              >
                <SafeImage
                  src={sim.avatarUrl}
                  alt={sim.name}
                  isAvatar
                  fallbackTitle={sim.name}
                  className="w-16 h-16 rounded-full object-cover border border-border shrink-0"
                />
                <div>
                  <h3 className="font-headline text-title-sm text-ink">{sim.name}</h3>
                  <p className="text-body-sm text-secondary">{sim.knownFor}</p>
                  <span className="text-label-sm text-primary font-medium mt-xs inline-block">
                    {sim.bookCountInStore} books in store →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
