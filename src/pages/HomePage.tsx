import { useState } from 'react';
import { BookCard } from '../components/BookCard';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { MobileBottomNav } from '../components/InfoModal';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { BOOKS } from '../data/catalog';
import { EditionFormat, ReadingMood } from '../types';

const MOODS: ReadingMood[] = [
  'Atmospheric',
  'Fast-Paced',
  'Thought-Provoking',
  'Hopeful',
  'Dark & Twisty',
  'Cozy',
  'Literary',
];

export function HomePage() {
  const { navigate, addToBag, openReader } = useStore();
  const [selectedMood, setSelectedMood] = useState<ReadingMood>('Atmospheric');
  const [heroFormat, setHeroFormat] = useState<EditionFormat>('Hardcover');

  const featuredBook = BOOKS[0]; // The Architecture of Monsoon
  const heroEdition =
    featuredBook.editions.find((e) => e.format === heroFormat) || featuredBook.editions[0];

  // Match the exact Stitch Editorial_Homepage.html shelf prices & selections
  const heroPrice = heroFormat === 'Hardcover' ? 549 : heroEdition.price;
  const heroMrp = heroFormat === 'Hardcover' ? 699 : heroEdition.mrp;

  const bestsellers = BOOKS.filter((b) => b.shelvesSection.includes('bestsellers'));
  const staffPicks = BOOKS.filter((b) => b.shelvesSection.includes('staff-picks'));
  const translated = BOOKS.filter((b) => b.shelvesSection.includes('translated'));

  return (
    <div className="min-h-screen flex flex-col bg-neutral text-ink">
      <Header variant="storefront" />

      <main className="flex-1">
        {/* DESKTOP SPLIT EDITORIAL HERO */}
        <section className="hidden md:block bg-surface-subtle border-b border-border">
          <div className="max-w-[1280px] mx-auto px-lg py-2xl grid grid-cols-12 gap-xl items-center">
            <div className="col-span-7 flex flex-col items-start gap-md">
              <span className="font-mono text-label-mono text-primary bg-surface border border-border px-sm py-xs rounded-sm uppercase tracking-widest inline-flex items-center gap-xs">
                <span
                  className="material-symbols-outlined material-symbols-filled text-[14px] text-accent-gold"
                  aria-hidden="true"
                >
                  star
                </span>
                BOOK OF THE MONTH
              </span>

              <h1 className="font-display text-display-lg text-ink text-balance">
                <button
                  type="button"
                  onClick={() => navigate('book', { bookId: featuredBook.id })}
                  className="text-left hover:text-primary transition-colors"
                >
                  {featuredBook.title}
                </button>
              </h1>

              <p className="text-title-sm text-secondary">
                by{' '}
                <button
                  type="button"
                  onClick={() => navigate('author', { authorId: featuredBook.authorId })}
                  className="hover:text-primary underline"
                >
                  {featuredBook.authorName}
                </button>
              </p>

              <blockquote className="border-l-2 border-accent-gold pl-md py-xs max-w-prose">
                <p className="font-headline italic text-body-md text-ink text-pretty">
                  “A luminous meditation on ancestral courtyards, rain-washed memory, and the quiet resilience of coastal Madras. Keep a cup of filter coffee nearby.”
                </p>
                <footer className="text-label-sm text-secondary mt-xs">
                  — Kavya R., Lead Fiction Bookseller
                </footer>
              </blockquote>

              <div className="flex flex-wrap items-center gap-sm pt-xs">
                {(['Hardcover', 'Paperback', 'E-book'] as EditionFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setHeroFormat(fmt)}
                    className={`text-label-sm px-md py-xs rounded-pill border transition-colors ${
                      heroFormat === fmt
                        ? 'text-primary bg-surface border-primary font-semibold'
                        : 'text-secondary bg-surface border-border hover:border-primary'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>

              <div className="flex items-baseline gap-md pt-xs">
                <span className="text-headline-md text-ink tabular-nums font-semibold">
                  ₹{heroPrice}
                </span>
                <span className="text-body-md text-secondary line-through tabular-nums">
                  MRP ₹{heroMrp}
                </span>
                <span className="font-mono text-label-mono text-success">
                  {heroFormat === 'E-book' ? 'Instant Download' : 'In Stock · Ships Today'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-md pt-sm">
                <button
                  type="button"
                  onClick={() => addToBag(featuredBook.id, heroFormat, true)}
                  className="inline-flex items-center justify-center gap-sm h-[44px] px-lg bg-tertiary text-on-tertiary rounded-md border border-tertiary font-body transition-transform hover:opacity-90 active:scale-[0.99]"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    shopping_bag
                  </span>
                  <span className="text-label-lg">Add to Bag</span>
                </button>

                <button
                  type="button"
                  onClick={() => openReader(featuredBook.id)}
                  className="inline-flex items-center justify-center gap-sm h-[44px] px-lg bg-surface text-primary rounded-md border border-primary font-body transition-colors hover:bg-neutral"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    auto_stories
                  </span>
                  <span className="text-label-lg">Look Inside Chapter 1</span>
                </button>
              </div>
            </div>

            <div className="col-span-5 flex justify-center">
              <button
                type="button"
                onClick={() => navigate('book', { bookId: featuredBook.id })}
                className="w-[300px] aspect-[2/3] rounded-sm overflow-hidden border border-border shadow-[0_6px_16px_rgba(28,25,23,0.12)] bg-surface transition-transform hover:scale-[1.01]"
              >
                <SafeImage
                  src={featuredBook.coverUrl}
                  alt={`${featuredBook.title} by ${featuredBook.authorName} book cover`}
                  fallbackTitle={featuredBook.title}
                  className="w-full h-full object-cover"
                />
              </button>
            </div>
          </div>
        </section>

        {/* MOBILE MOOD PILLS + COMPACT HERO (Matches Mobile_Storefront_Home.html) */}
        <section className="md:hidden pt-md px-4">
          <div className="flex items-center gap-xs overflow-x-auto pb-xs no-scrollbar">
            {MOODS.slice(0, 5).map((mood) => (
              <button
                key={mood}
                type="button"
                onClick={() => {
                  setSelectedMood(mood);
                  navigate('catalog', { category: 'Literary Fiction', mood });
                }}
                className={`shrink-0 px-md py-xs rounded-pill text-label-sm font-medium border transition-colors ${
                  selectedMood === mood
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface border-border text-ink'
                }`}
              >
                {mood}
              </button>
            ))}
          </div>
        </section>

        <section className="md:hidden px-4 pt-md">
          <article
            onClick={() => navigate('book', { bookId: featuredBook.id })}
            className="bg-surface-subtle border border-border rounded-lg p-md flex gap-md items-center cursor-pointer"
          >
            <div className="w-[104px] aspect-[2/3] shrink-0 rounded-sm overflow-hidden border border-border shadow-[0_6px_16px_rgba(28,25,23,0.12)] bg-surface">
              <SafeImage
                src={featuredBook.coverUrl}
                alt={featuredBook.title}
                fallbackTitle={featuredBook.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-xs">
              <span className="font-mono text-label-mono text-primary uppercase">
                Book of the Month
              </span>
              <h1 className="font-headline text-title-sm text-ink leading-snug">
                {featuredBook.title}
              </h1>
              <p className="text-label-sm text-secondary">{featuredBook.authorName}</p>
              <div className="flex items-baseline gap-xs pt-xs">
                <span className="text-title-sm text-ink font-semibold tabular-nums">
                  ₹{featuredBook.price}
                </span>
                <span className="text-label-sm text-secondary line-through tabular-nums">
                  ₹{featuredBook.mrp}
                </span>
              </div>
              <div className="flex items-center gap-xs pt-xs">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openReader(featuredBook.id);
                  }}
                  className="flex-1 h-[36px] bg-surface text-primary border border-primary rounded-md text-label-sm font-semibold"
                >
                  Look Inside
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    addToBag(featuredBook.id, 'Paperback', true);
                  }}
                  className="h-[36px] px-md bg-tertiary text-on-tertiary rounded-md text-label-sm font-semibold"
                >
                  + Add
                </button>
              </div>
            </div>
          </article>
        </section>

        {/* DESKTOP BROWSE BY READING MOOD BAR */}
        <section className="hidden md:block border-b border-border bg-neutral">
          <div className="max-w-[1280px] mx-auto px-lg py-lg flex items-center justify-between gap-lg">
            <div className="flex items-center gap-md flex-wrap">
              <span className="text-label-lg text-ink shrink-0">Browse by Reading Mood:</span>
              <div className="flex flex-wrap items-center gap-sm">
                {MOODS.map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => {
                      setSelectedMood(mood);
                      navigate('catalog', { category: 'Literary Fiction', mood });
                    }}
                    className={`px-md py-xs rounded-pill text-label-sm border transition-colors ${
                      selectedMood === mood
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface text-ink border-border hover:bg-surface-subtle'
                    }`}
                  >
                    {mood}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('catalog', { category: 'Literary Fiction', mood: null })}
              className="text-label-lg text-primary hover:underline shrink-0 inline-flex items-center gap-xs"
            >
              <span>All moods</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </section>

        {/* SHELF 1: BESTSELLERS ACROSS INDIA */}
        <section className="max-w-[1280px] mx-auto px-4 md:px-lg py-lg md:py-2xl">
          <div className="flex items-baseline justify-between mb-md md:mb-lg">
            <h2 className="font-headline text-title-sm md:text-headline-md text-ink">
              Bestsellers Across India
            </h2>
            <button
              type="button"
              onClick={() => navigate('catalog', { category: 'Literary Fiction', mood: null })}
              className="text-label-sm md:text-label-lg text-primary hover:underline inline-flex items-center gap-xs"
            >
              <span>View all</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>

          {/* Mobile Horizontal Snap Carousel */}
          <div className="flex md:hidden gap-sm overflow-x-auto snap-x snap-mandatory pb-xs no-scrollbar">
            {bestsellers.map((book) => (
              <article
                key={book.id}
                onClick={() => navigate('book', { bookId: book.id })}
                className="snap-start shrink-0 w-[148px] bg-surface border border-border rounded-md p-sm flex flex-col gap-xs cursor-pointer"
              >
                <div className="aspect-[2/3] w-full rounded-sm overflow-hidden border border-border bg-surface-subtle">
                  <SafeImage
                    src={book.coverUrl}
                    alt={book.title}
                    fallbackTitle={book.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-headline text-body-sm font-semibold text-ink line-clamp-1">
                  {book.title}
                </h3>
                <p className="text-label-sm text-secondary truncate">{book.authorName}</p>
                <span className="text-body-sm font-semibold text-ink tabular-nums mt-auto">
                  ₹{book.price}
                </span>
              </article>
            ))}
          </div>

          {/* Desktop 4-Column Grid */}
          <div className="hidden md:grid grid-cols-4 gap-lg items-stretch">
            {bestsellers.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </section>

        {/* SHELF 2: BOOKSELLERS' STAFF PICKS */}
        <section className="bg-surface-subtle border-y border-border">
          <div className="max-w-[1280px] mx-auto px-4 md:px-lg py-lg md:py-2xl">
            <div className="flex items-baseline justify-between mb-md md:mb-lg">
              <h2 className="font-headline text-title-sm md:text-headline-md text-ink">
                Booksellers&apos; Staff Picks
              </h2>
              <button
                type="button"
                onClick={() => navigate('curated')}
                className="text-label-sm md:text-label-lg text-primary hover:underline inline-flex items-center gap-xs"
              >
                <span>Read all staff notes</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>

            <div className="flex md:hidden gap-sm overflow-x-auto snap-x snap-mandatory pb-xs no-scrollbar">
              {staffPicks.map((book) => (
                <article
                  key={book.id}
                  onClick={() => navigate('book', { bookId: book.id })}
                  className="snap-start shrink-0 w-[148px] bg-surface border border-border rounded-md p-sm flex flex-col gap-xs cursor-pointer"
                >
                  <div className="aspect-[2/3] w-full rounded-sm overflow-hidden border border-border bg-surface-subtle">
                    <SafeImage
                      src={book.coverUrl}
                      alt={book.title}
                      fallbackTitle={book.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="font-headline text-body-sm font-semibold text-ink line-clamp-1">
                    {book.title}
                  </h3>
                  <p className="text-label-sm text-secondary truncate">{book.authorName}</p>
                  <span className="text-body-sm font-semibold text-ink tabular-nums mt-auto">
                    ₹{book.price}
                  </span>
                </article>
              ))}
            </div>

            <div className="hidden md:grid grid-cols-4 gap-lg items-stretch">
              {staffPicks.map((book) => (
                <BookCard key={book.id} book={book} showStaffQuote />
              ))}
            </div>
          </div>
        </section>

        {/* SHELF 3: TRANSLATED & AWARD WINNERS */}
        <section className="max-w-[1280px] mx-auto px-4 md:px-lg py-lg md:py-2xl">
          <div className="flex items-baseline justify-between mb-md md:mb-lg">
            <h2 className="font-headline text-title-sm md:text-headline-md text-ink">
              Translated &amp; Award Winners
            </h2>
            <button
              type="button"
              onClick={() => navigate('catalog', { category: 'Classics', mood: null })}
              className="text-label-sm md:text-label-lg text-primary hover:underline inline-flex items-center gap-xs"
            >
              <span>Explore translations</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>

          <div className="flex md:hidden gap-sm overflow-x-auto snap-x snap-mandatory pb-xs no-scrollbar">
            {translated.slice(0, 4).map((book) => (
              <article
                key={book.id}
                onClick={() => navigate('book', { bookId: book.id })}
                className="snap-start shrink-0 w-[148px] bg-surface border border-border rounded-md p-sm flex flex-col gap-xs cursor-pointer"
              >
                <div className="aspect-[2/3] w-full rounded-sm overflow-hidden border border-border bg-surface-subtle">
                  <SafeImage
                    src={book.coverUrl}
                    alt={book.title}
                    fallbackTitle={book.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-headline text-body-sm font-semibold text-ink line-clamp-1">
                  {book.title}
                </h3>
                <p className="text-label-sm text-secondary truncate">{book.authorName}</p>
                <span className="text-body-sm font-semibold text-ink tabular-nums mt-auto">
                  ₹{book.price}
                </span>
              </article>
            ))}
          </div>

          <div className="hidden md:grid grid-cols-4 gap-lg items-stretch">
            {translated.slice(0, 4).map((book) => (
              <BookCard key={book.id} book={book} showTranslator />
            ))}
          </div>
        </section>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
