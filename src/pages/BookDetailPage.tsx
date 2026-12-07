import { useEffect, useState } from 'react';
import { BookCard } from '../components/BookCard';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { BOOKS, PINCODE_DIRECTORY } from '../data/catalog';
import { EditionFormat, ShelfStatus } from '../types';

export function BookDetailPage() {
  const {
    selectedBookId,
    navigate,
    openReader,
    openBag,
    totalBagCount,
    addToBag,
    giftWrapEnabled,
    setGiftWrapEnabled,
    getShelfStatus,
    setShelfStatus,
    customReviews,
    addBookReview,
    showToast,
  } = useStore();

  const book = BOOKS.find((b) => b.id === selectedBookId) || BOOKS[0];

  const [selectedFormat, setSelectedFormat] = useState<EditionFormat>(book.defaultFormat);
  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState(0);
  const [pincode, setPincode] = useState('560001');
  const [deliveryInfo, setDeliveryInfo] = useState({
    city: 'Bengaluru',
    eta: 'Thu, Dec 10',
  });
  const [shelfDropdownOpen, setShelfDropdownOpen] = useState(false);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  useEffect(() => {
    setSelectedFormat(book.defaultFormat);
    setSelectedGalleryIdx(0);
    setShelfDropdownOpen(false);
    setReviewFormOpen(false);
  }, [book.id, book.defaultFormat]);

  const gallery =
    book.gallery && book.gallery.length > 0
      ? book.gallery
      : [{ label: 'Front', url: book.coverUrl, alt: `${book.title} front cover` }];

  const activeEdition =
    book.editions.find((e) => e.format === selectedFormat) || book.editions[0];

  const discountPct = Math.round(((activeEdition.mrp - activeEdition.price) / activeEdition.mrp) * 100);
  const shelfStatus = getShelfStatus(book.id);
  const allReviews = [...(customReviews[book.id] || []), ...book.reviews];
  const relatedBooks = BOOKS.filter((b) => b.id !== book.id).slice(0, 4);

  const handleCheckPincode = () => {
    const clean = pincode.trim();
    if (!/^\d{6}$/.test(clean)) {
      showToast('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    const found = PINCODE_DIRECTORY[clean];
    if (found) {
      setDeliveryInfo(found);
      showToast(`Delivery available to ${found.city} (${clean}) by ${found.eta}`);
    } else {
      setDeliveryInfo({ city: `PIN ${clean}`, eta: 'Fri, Dec 11' });
      showToast(`Standard courier delivery available to ${clean} by Fri, Dec 11`);
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewText.trim()) return;
    addBookReview(book.id, {
      author: reviewName.trim(),
      verified: true,
      rating: reviewRating,
      comment: `“${reviewText.trim()}”`,
    });
    setReviewName('');
    setReviewText('');
    setReviewFormOpen(false);
  };

  const shelfStatusLabel: Record<ShelfStatus, string> = {
    tbr: 'Saved: Want to Read (TBR)',
    reading: 'Saved: Currently Reading',
    read: 'Saved: Read',
    dnf: 'Saved: DNF',
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral text-ink">
      {/* Desktop Header */}
      <div className="hidden md:block">
        <Header variant="storefront" activeNav={book.category} />
      </div>

      {/* Mobile Top Bar (Matches Mobile_Book_PDP.html) */}
      <header className="md:hidden bg-surface border-b border-border sticky top-0 z-30 px-md py-sm flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('home')}
          aria-label="Go back"
          className="w-[40px] h-[40px] inline-flex items-center justify-center rounded-md text-ink hover:bg-surface-subtle"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <span className="font-headline text-title-sm text-primary font-semibold">Folio &amp; Ink</span>
        <div className="flex items-center gap-xs">
          <button
            type="button"
            onClick={() => showToast(`Link copied for "${book.title}"`)}
            aria-label="Share book"
            className="w-[40px] h-[40px] inline-flex items-center justify-center rounded-md text-ink hover:bg-surface-subtle"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              share
            </span>
          </button>
          <button
            type="button"
            onClick={openBag}
            aria-label={`Shopping bag with ${totalBagCount} items`}
            className="relative w-[40px] h-[40px] inline-flex items-center justify-center rounded-md text-ink hover:bg-surface-subtle"
          >
            <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
              shopping_bag
            </span>
            <span className="absolute top-0 right-0 min-w-5 h-5 px-xs bg-tertiary text-on-tertiary rounded-pill text-label-sm flex items-center justify-center tabular-nums font-semibold">
              {totalBagCount}
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 pb-24 md:pb-0">
        {/* MOBILE ABOVE-THE-FOLD COVER & FORMAT CHIPS */}
        <div className="md:hidden flex flex-col gap-md">
          <section className="bg-surface-subtle border-b border-border py-lg px-md flex flex-col items-center gap-sm">
            <div className="relative w-[220px] aspect-[2/3] rounded-sm overflow-hidden border border-border shadow-[0_6px_16px_rgba(28,25,23,0.12)] bg-surface">
              <SafeImage
                src={gallery[selectedGalleryIdx]?.url || book.coverUrl}
                alt={book.title}
                fallbackTitle={book.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => openReader(book.id)}
                className="absolute bottom-sm right-sm inline-flex items-center gap-xs px-sm py-xs bg-surface text-primary border border-primary rounded-pill text-label-sm font-semibold shadow-sm"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  auto_stories
                </span>
                <span>Look Inside</span>
              </button>
            </div>
            <div className="flex items-center gap-xs" aria-label="Cover gallery pagination">
              {gallery.map((g, idx) => (
                <button
                  key={g.label}
                  type="button"
                  aria-label={`View ${g.label}`}
                  onClick={() => setSelectedGalleryIdx(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    idx === selectedGalleryIdx ? 'bg-primary' : 'bg-border'
                  }`}
                />
              ))}
            </div>
          </section>

          <section className="px-md flex flex-col gap-xs">
            {book.seriesName && (
              <button
                type="button"
                onClick={() => navigate('author', { authorId: book.authorId })}
                className="font-mono text-label-mono text-primary text-left w-fit"
              >
                {book.seriesName} · Book {book.seriesNumber}
              </button>
            )}
            <h1 className="font-headline text-headline-lg-mobile text-ink">{book.title}</h1>
            <p className="text-body-sm text-secondary">
              By{' '}
              <button
                type="button"
                onClick={() => navigate('author', { authorId: book.authorId })}
                className="text-primary font-semibold underline"
              >
                {book.authorName}
              </button>
            </p>
            <div className="flex items-center gap-sm pt-xs flex-wrap">
              <span className="inline-flex items-center gap-xs text-body-sm font-semibold text-ink tabular-nums">
                <span
                  className="material-symbols-outlined material-symbols-filled text-[16px] text-accent-gold"
                  aria-hidden="true"
                >
                  star_half
                </span>
                {book.rating.toFixed(1)} ★ ({book.reviewCount})
              </span>
              <span className="text-border">|</span>
              <div className="flex items-center gap-xs flex-wrap">
                <span className="px-sm py-xs bg-surface-subtle border border-border rounded-pill text-label-sm text-primary">
                  {book.moods[0]}
                </span>
                <span className="px-sm py-xs bg-surface-subtle border border-border rounded-pill text-label-sm text-ink">
                  {book.pace}
                </span>
                <span className="px-sm py-xs bg-surface-subtle border border-border rounded-pill text-label-sm text-secondary tabular-nums">
                  {book.pages}p
                </span>
              </div>
            </div>
          </section>

          <section className="px-md flex flex-col gap-xs">
            <h2 className="text-label-sm text-secondary uppercase tracking-wider">Edition Format</h2>
            <div className="flex gap-sm overflow-x-auto pb-xs no-scrollbar">
              {book.editions.map((ed) => {
                const active = ed.format === activeEdition.format;
                return (
                  <button
                    key={ed.format}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedFormat(ed.format)}
                    className={`shrink-0 px-md py-sm bg-surface rounded-md flex flex-col items-start ${
                      active ? 'border-2 border-primary' : 'border border-border'
                    }`}
                  >
                    <span className="text-label-sm font-semibold text-ink">{ed.label}</span>
                    <span
                      className={`text-body-sm tabular-nums ${
                        active ? 'font-bold text-primary' : 'font-semibold text-ink'
                      }`}
                    >
                      ₹{ed.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="px-md">
            <div className="bg-surface border border-border rounded-md p-sm flex items-center justify-between gap-sm">
              <div className="flex items-center gap-xs text-body-sm text-ink">
                <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
                  check_circle
                </span>
                <span>
                  Deliver to <strong className="font-mono">{pincode}</strong> · Free by {deliveryInfo.eta}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPincode((p) => (p === '560001' ? '400001' : '560001'));
                  handleCheckPincode();
                }}
                className="text-label-sm text-primary font-semibold shrink-0"
              >
                Change
              </button>
            </div>
          </section>

          <section className="px-md flex flex-col gap-sm">
            <details open className="bg-surface border border-border rounded-md p-md">
              <summary className="flex items-center justify-between cursor-pointer list-none text-label-lg text-ink">
                <span>Synopsis &amp; Bookseller Note</span>
                <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
                  expand_more
                </span>
              </summary>
              <p className="text-body-sm text-secondary pt-sm mt-sm border-t border-border text-pretty">
                {book.synopsis[0]}
              </p>
            </details>

            <details className="bg-surface border border-border rounded-md p-md">
              <summary className="flex items-center justify-between cursor-pointer list-none text-label-lg text-ink">
                <span>Verified Reader Reviews ({book.reviewCount + (customReviews[book.id]?.length || 0)})</span>
                <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
                  expand_more
                </span>
              </summary>
              <div className="pt-sm mt-sm border-t border-border flex flex-col gap-xs">
                {allReviews.length > 0 ? (
                  <p className="text-body-sm text-secondary">
                    {allReviews[0].comment} — {allReviews[0].author} ({allReviews[0].rating.toFixed(1)} ★)
                  </p>
                ) : (
                  <p className="text-body-sm text-secondary">
                    4.8 ★ average rating across verified reader purchases.
                  </p>
                )}
              </div>
            </details>
          </section>
        </div>

        {/* DESKTOP ABOVE THE FOLD: TWO-COLUMN PDP LAYOUT */}
        <section className="hidden md:block max-w-[1280px] mx-auto px-lg py-xl">
          <div className="grid grid-cols-12 gap-2xl items-start">
            {/* Left Column (5/12 ~ 40%): Sticky Cover + Thumbnails + Look Inside CTA */}
            <div className="col-span-5 flex flex-col gap-md sticky top-32">
              <div className="bg-surface border border-border rounded-md p-lg flex justify-center">
                <div className="w-[320px] aspect-[2/3] rounded-sm overflow-hidden border border-border shadow-[0_6px_16px_rgba(28,25,23,0.12)] bg-surface-subtle">
                  <SafeImage
                    src={gallery[selectedGalleryIdx]?.url || book.coverUrl}
                    alt={gallery[selectedGalleryIdx]?.alt || book.title}
                    fallbackTitle={book.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-4 gap-sm">
                  {gallery.map((item, idx) => {
                    const active = idx === selectedGalleryIdx;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setSelectedGalleryIdx(idx)}
                        className={`bg-surface rounded-md p-xs flex flex-col items-center gap-xs transition-colors ${
                          active ? 'border-2 border-primary' : 'border border-border hover:border-primary'
                        }`}
                      >
                        <div className="w-full aspect-[2/3] rounded-sm overflow-hidden bg-surface-subtle">
                          <SafeImage
                            src={item.url}
                            alt={item.alt}
                            fallbackTitle={item.label}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span
                          className={`text-label-sm ${
                            active ? 'text-primary font-medium' : 'text-secondary'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => openReader(book.id)}
                className="w-full h-[44px] inline-flex items-center justify-center gap-sm bg-surface text-primary border border-primary rounded-md text-label-lg hover:bg-surface-subtle transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  auto_stories
                </span>
                <span>Look Inside — Read Chapter 1</span>
              </button>
            </div>

            {/* Right Column (7/12 ~ 60%): Title, Edition Cards, Buy Box */}
            <div className="col-span-7 flex flex-col gap-lg">
              <div className="flex items-center justify-between flex-wrap gap-sm">
                <nav aria-label="Breadcrumb" className="flex items-center gap-xs text-label-sm text-secondary">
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
                  <button
                    type="button"
                    onClick={() => navigate('catalog', { category: book.category, mood: null })}
                    className="hover:text-primary"
                  >
                    {book.category}
                  </button>
                </nav>
                {book.seriesName && (
                  <button
                    type="button"
                    onClick={() => navigate('author', { authorId: book.authorId })}
                    className="inline-flex items-center gap-xs px-md py-xs bg-surface-subtle border border-border rounded-pill font-mono text-label-mono text-primary hover:bg-surface"
                  >
                    <span>
                      {book.seriesName} · Book {book.seriesNumber}
                    </span>
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-xs">
                <h1 className="font-display text-display-lg text-ink text-balance">{book.title}</h1>
                <p className="text-body-md text-secondary">
                  By{' '}
                  <button
                    type="button"
                    onClick={() => navigate('author', { authorId: book.authorId })}
                    className="text-primary font-semibold hover:underline"
                  >
                    {book.authorName}
                  </button>
                  {book.translator && (
                    <>
                      <span className="mx-xs">·</span>
                      <span>
                        Translated by{' '}
                        <button
                          type="button"
                          onClick={() => navigate('author', { authorId: book.authorId })}
                          className="text-ink underline hover:text-primary"
                        >
                          {book.translator}
                        </button>
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-md pb-md border-b border-border">
                <a href="#reviews" className="inline-flex items-center gap-xs">
                  <div className="flex items-center text-accent-gold" aria-hidden="true">
                    {[1, 2, 3, 4].map((n) => (
                      <span
                        key={n}
                        className="material-symbols-outlined material-symbols-filled text-[18px]"
                      >
                        star
                      </span>
                    ))}
                    <span className="material-symbols-outlined material-symbols-filled text-[18px]">
                      {book.rating >= 4.8 ? 'star' : 'star_half'}
                    </span>
                  </div>
                  <span className="text-body-sm font-semibold text-ink tabular-nums">
                    {book.rating.toFixed(1)} ★
                  </span>
                  <span className="text-body-sm text-secondary tabular-nums">
                    · {book.reviewCount + (customReviews[book.id]?.length || 0)} verified reader reviews
                  </span>
                </a>

                <div className="flex items-center gap-xs">
                  <span className="px-sm py-xs rounded-pill bg-surface-subtle border border-border text-label-sm text-primary">
                    {book.moods[0]}
                  </span>
                  <span className="px-sm py-xs rounded-pill bg-surface-subtle border border-border text-label-sm text-ink">
                    {book.pace} Pace
                  </span>
                  <span className="px-sm py-xs rounded-pill bg-surface-subtle border border-border text-label-sm text-secondary tabular-nums">
                    {book.pages} pages
                  </span>
                </div>
              </div>

              {/* Visible Horizontal Edition Format Selector CARDS */}
              <div className="flex flex-col gap-sm">
                <h2 className="text-label-lg text-ink">Select Edition Format</h2>
                <div className="grid grid-cols-3 gap-md">
                  {book.editions.map((ed) => {
                    const active = ed.format === activeEdition.format;
                    return (
                      <button
                        key={ed.format}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedFormat(ed.format)}
                        className={`text-left bg-surface rounded-md p-md flex flex-col gap-xs transition-colors ${
                          active ? 'border-2 border-primary' : 'border border-border hover:border-primary'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-label-lg text-ink">{ed.label}</span>
                          {active && (
                            <span
                              className="material-symbols-outlined text-[18px] text-primary"
                              aria-hidden="true"
                            >
                              check_circle
                            </span>
                          )}
                        </div>
                        <span className="text-title-sm text-ink tabular-nums font-bold">
                          ₹{ed.price}
                        </span>
                        <span
                          className={`font-mono text-label-mono ${
                            ed.stockTone === 'success'
                              ? 'text-success'
                              : ed.stockTone === 'warning'
                              ? 'text-warning'
                              : 'text-primary'
                          }`}
                        >
                          {ed.stockStatus}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sticky Buy Box Panel */}
              <div className="bg-surface border border-border rounded-lg p-lg flex flex-col gap-md">
                <div className="flex items-baseline justify-between flex-wrap gap-sm">
                  <div className="flex items-baseline gap-sm">
                    <span className="font-headline text-headline-lg text-ink tabular-nums">
                      ₹{activeEdition.price}
                    </span>
                    <span className="text-body-md text-secondary line-through tabular-nums">
                      MRP ₹{activeEdition.mrp}
                    </span>
                    <span className="px-sm py-xs rounded-sm bg-surface-subtle text-success text-label-sm font-semibold tabular-nums">
                      Save {discountPct}%
                    </span>
                  </div>
                  <span className="font-mono text-label-mono text-secondary">
                    {activeEdition.format === 'E-book'
                      ? '5% GST — Digital EPUB'
                      : '0% GST — Printed Book'}
                  </span>
                </div>

                {/* Pin Code Delivery Checker */}
                <div className="bg-neutral border border-border rounded-md p-md flex flex-col gap-xs">
                  <label htmlFor="pincode-input" className="text-label-sm text-ink font-medium">
                    Check Delivery by Pin Code
                  </label>
                  <div className="flex items-center gap-sm flex-wrap">
                    <input
                      id="pincode-input"
                      type="text"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      maxLength={6}
                      className="w-32 h-[36px] px-sm bg-surface border border-border rounded-md font-mono text-body-sm text-ink focus:border-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCheckPincode}
                      className="h-[36px] px-md bg-surface border border-border rounded-md text-label-sm text-primary font-semibold hover:bg-surface-subtle"
                    >
                      Check
                    </button>
                    <div className="flex items-center gap-xs text-success text-body-sm font-medium ml-xs">
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        check_circle
                      </span>
                      <span>
                        Free delivery by {deliveryInfo.eta} to {deliveryInfo.city}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Primary & Secondary Action Buttons */}
                <div className="flex flex-col gap-sm">
                  <button
                    type="button"
                    onClick={() => addToBag(book.id, activeEdition.format, true)}
                    className="w-full h-[44px] inline-flex items-center justify-center gap-sm bg-tertiary text-on-tertiary rounded-md border border-tertiary text-label-lg hover:opacity-90"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      shopping_bag
                    </span>
                    <span>Add to Bag</span>
                  </button>

                  <div className="grid grid-cols-2 gap-sm relative">
                    <button
                      type="button"
                      onClick={() => {
                        addToBag(book.id, activeEdition.format, false);
                        navigate('checkout');
                      }}
                      className="h-[44px] inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-md text-label-lg hover:opacity-90"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        bolt
                      </span>
                      <span>Buy Now with UPI</span>
                    </button>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShelfDropdownOpen((o) => !o)}
                        className="w-full h-[44px] inline-flex items-center justify-center gap-xs bg-surface text-ink border border-border rounded-md text-label-lg hover:bg-surface-subtle px-sm"
                      >
                        <span
                          className={`material-symbols-outlined text-[18px] text-primary ${
                            shelfStatus ? 'material-symbols-filled' : ''
                          }`}
                          aria-hidden="true"
                        >
                          {shelfStatus ? 'bookmark' : 'bookmark_border'}
                        </span>
                        <span className="truncate">
                          {shelfStatus ? shelfStatusLabel[shelfStatus] : 'Save to My Shelf (TBR)'}
                        </span>
                        <span className="material-symbols-outlined text-[18px] text-secondary" aria-hidden="true">
                          expand_more
                        </span>
                      </button>

                      {shelfDropdownOpen && (
                        <div className="absolute right-0 left-0 mt-xs bg-surface border border-border rounded-md shadow-lg z-20 py-xs">
                          {(
                            [
                              { id: 'tbr', label: 'Want to Read (TBR)' },
                              { id: 'reading', label: 'Currently Reading' },
                              { id: 'read', label: 'Finished Reading' },
                              { id: 'dnf', label: 'Did Not Finish (DNF)' },
                            ] as { id: ShelfStatus; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setShelfStatus(book.id, opt.id);
                                setShelfDropdownOpen(false);
                              }}
                              className="w-full text-left px-md py-sm text-body-sm text-ink hover:bg-surface-subtle flex items-center justify-between"
                            >
                              <span>{opt.label}</span>
                              {shelfStatus === opt.id && (
                                <span className="material-symbols-outlined text-[16px] text-primary">
                                  check
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Optional Gift Wrap Checkbox */}
                <label className="flex items-center gap-sm pt-xs border-t border-border text-body-sm text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftWrapEnabled}
                    onChange={(e) => setGiftWrapEnabled(e.target.checked)}
                    className="rounded-sm border-border text-primary focus:ring-primary"
                  />
                  <span>
                    Add Kraft Gift Wrap &amp; Handwritten Note (
                    <span className="tabular-nums font-medium">+₹49</span>)
                  </span>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* BELOW THE FOLD: SYNOPSIS, BOOKSELLER CALLOUT, SPECS, WARNINGS, REVIEWS */}
        <section className="border-t border-border bg-surface">
          <div className="max-w-[1280px] mx-auto px-4 md:px-lg py-xl md:py-2xl grid grid-cols-1 lg:grid-cols-12 gap-xl md:gap-2xl">
            <div className="lg:col-span-8 flex flex-col gap-xl">
              {/* Editorial Synopsis */}
              <div className="flex flex-col gap-sm">
                <h2 className="font-headline text-headline-md text-ink">Editorial Synopsis</h2>
                {book.synopsis.map((p, idx) => (
                  <p
                    key={idx}
                    className={`text-body-md max-w-prose text-pretty ${
                      idx === 0 ? 'text-ink' : 'text-secondary'
                    }`}
                  >
                    {p}
                  </p>
                ))}
              </div>

              {/* Warm Linen Callout Card: Why Our Booksellers Love This */}
              {book.booksellerNote && (
                <div className="bg-surface-subtle border border-border rounded-md p-lg flex items-start gap-md">
                  <SafeImage
                    src={book.booksellerNote.curatorAvatar}
                    alt={`${book.booksellerNote.curatorName}, ${book.booksellerNote.curatorRole}`}
                    isAvatar
                    fallbackTitle={book.booksellerNote.curatorName}
                    className="w-12 h-12 rounded-full object-cover border border-border shrink-0"
                  />
                  <div className="flex flex-col gap-xs">
                    <span className="font-mono text-label-mono text-primary uppercase">
                      Why Our Booksellers Love This
                    </span>
                    <p className="font-headline italic text-body-md text-ink">
                      {book.booksellerNote.quote}
                    </p>
                    <span className="text-label-sm text-secondary">
                      — {book.booksellerNote.curatorName}, {book.booksellerNote.curatorRole}
                    </span>
                  </div>
                </div>
              )}

              {/* Bibliographic Specs Table in JetBrains Mono */}
              <div className="flex flex-col gap-sm">
                <h2 className="font-headline text-headline-md text-ink">
                  Bibliographic Specifications
                </h2>
                <div className="border border-border rounded-md overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <tbody className="divide-y divide-border font-mono text-label-mono">
                      <tr className="bg-neutral">
                        <th scope="row" className="px-md py-sm text-secondary w-40">
                          ISBN-13
                        </th>
                        <td className="px-md py-sm text-ink">{book.isbn13}</td>
                        <th scope="row" className="px-md py-sm text-secondary w-40">
                          Publisher
                        </th>
                        <td className="px-md py-sm text-ink">{book.publisher}</td>
                      </tr>
                      <tr className="bg-surface">
                        <th scope="row" className="px-md py-sm text-secondary">
                          Edition
                        </th>
                        <td className="px-md py-sm text-ink">{book.editionNote}</td>
                        <th scope="row" className="px-md py-sm text-secondary">
                          Binding
                        </th>
                        <td className="px-md py-sm text-ink">{book.binding}</td>
                      </tr>
                      <tr className="bg-neutral">
                        <th scope="row" className="px-md py-sm text-secondary">
                          Dimensions
                        </th>
                        <td className="px-md py-sm text-ink">{book.dimensions}</td>
                        <th scope="row" className="px-md py-sm text-secondary">
                          Weight
                        </th>
                        <td className="px-md py-sm text-ink">{book.weight}</td>
                      </tr>
                      <tr className="bg-surface">
                        <th scope="row" className="px-md py-sm text-secondary">
                          Country of Origin
                        </th>
                        <td className="px-md py-sm text-ink">India</td>
                        <th scope="row" className="px-md py-sm text-secondary">
                          Importer Details
                        </th>
                        <td className="px-md py-sm text-ink">Folio &amp; Ink Booksellers, Bengaluru</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Expandable Content Warnings Accordion */}
              <details className="border border-border rounded-md bg-neutral p-md">
                <summary className="flex items-center justify-between cursor-pointer list-none text-label-lg text-ink">
                  <span>Content Warnings &amp; Reader Notes</span>
                  <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
                    expand_more
                  </span>
                </summary>
                <div className="pt-md mt-md border-t border-border flex flex-col gap-sm">
                  <div className="flex flex-wrap items-center gap-sm">
                    {book.contentWarnings.map((cw) => (
                      <span
                        key={cw.label}
                        className={`px-sm py-xs rounded-pill bg-surface border border-border text-label-sm ${
                          cw.tone === 'warning'
                            ? 'text-warning'
                            : cw.tone === 'success'
                            ? 'text-success'
                            : 'text-secondary'
                        }`}
                      >
                        {cw.label}
                      </span>
                    ))}
                  </div>
                  <p className="text-body-sm text-secondary">
                    Crowdsourced and verified by Folio &amp; Ink editors to help you choose with confidence.
                  </p>
                </div>
              </details>

              {/* Verified Reader Reviews */}
              <div id="reviews" className="flex flex-col gap-md pt-md border-t border-border">
                <div className="flex items-center justify-between gap-md flex-wrap">
                  <div>
                    <h2 className="font-headline text-headline-md text-ink">
                      Verified Reader Reviews
                    </h2>
                    <p className="text-body-sm text-secondary tabular-nums">
                      {book.rating.toFixed(1)} out of 5 stars based on{' '}
                      {book.reviewCount + (customReviews[book.id]?.length || 0)} verified purchases
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReviewFormOpen((v) => !v)}
                    className="h-[40px] px-md bg-surface text-primary border border-primary rounded-md text-label-lg hover:bg-surface-subtle"
                  >
                    {reviewFormOpen ? 'Cancel' : 'Write a Review'}
                  </button>
                </div>

                {reviewFormOpen && (
                  <form
                    onSubmit={handleSubmitReview}
                    className="bg-neutral border border-border rounded-md p-md flex flex-col gap-sm"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
                      <div>
                        <label htmlFor="rev-name" className="block text-label-sm text-ink mb-xs">
                          Your Name
                        </label>
                        <input
                          id="rev-name"
                          type="text"
                          required
                          value={reviewName}
                          onChange={(e) => setReviewName(e.target.value)}
                          placeholder="e.g. Meenakshi S."
                          className="w-full h-[40px] px-sm bg-surface border border-border rounded-md text-body-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="rev-rating" className="block text-label-sm text-ink mb-xs">
                          Rating
                        </label>
                        <select
                          id="rev-rating"
                          value={reviewRating}
                          onChange={(e) => setReviewRating(Number(e.target.value))}
                          className="w-full h-[40px] px-sm bg-surface border border-border rounded-md text-body-sm"
                        >
                          <option value={5}>5.0 ★ — Loved it</option>
                          <option value={4}>4.0 ★ — Very good</option>
                          <option value={3}>3.0 ★ — Good</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="rev-text" className="block text-label-sm text-ink mb-xs">
                        Your Review
                      </label>
                      <textarea
                        id="rev-text"
                        required
                        rows={3}
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Share your thoughts on the writing, translation, or edition quality..."
                        className="w-full p-sm bg-surface border border-border rounded-md text-body-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-[40px] px-lg bg-primary text-on-primary rounded-md text-label-sm font-semibold w-fit"
                    >
                      Publish Review
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-12 gap-lg items-start">
                  <div className="md:col-span-5 bg-neutral border border-border rounded-md p-md flex flex-col gap-xs tabular-nums">
                    {[
                      { label: '5 ★', pct: 68 },
                      { label: '4 ★', pct: 22 },
                      { label: '3 ★', pct: 7 },
                      { label: '2 ★', pct: 2 },
                      { label: '1 ★', pct: 1 },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center gap-sm text-label-sm">
                        <span className="w-10 text-ink">{row.label}</span>
                        <div className="flex-1 h-2 bg-surface-subtle rounded-pill overflow-hidden">
                          <div style={{ width: `${row.pct}%` }} className="h-full bg-accent-gold" />
                        </div>
                        <span className="w-8 text-right text-secondary">{row.pct}%</span>
                      </div>
                    ))}
                  </div>

                  <div className="md:col-span-7 flex flex-col gap-md">
                    {allReviews.length > 0 ? (
                      allReviews.map((rev) => (
                        <article
                          key={rev.id}
                          className="bg-neutral border border-border rounded-md p-md flex flex-col gap-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-label-lg text-ink">
                              {rev.author} {rev.verified ? '· Verified Buyer' : ''}
                            </span>
                            <span className="inline-flex items-center gap-xs font-mono text-label-mono text-ink bg-surface border border-border px-sm py-xs rounded-sm">
                              <span
                                className="material-symbols-outlined material-symbols-filled text-[14px] text-accent-gold"
                                aria-hidden="true"
                              >
                                star
                              </span>
                              <span>{rev.rating.toFixed(1)}</span>
                            </span>
                          </div>
                          <p className="text-body-sm text-ink">{rev.comment}</p>
                          <span className="text-label-sm text-secondary">{rev.date}</span>
                        </article>
                      ))
                    ) : (
                      <article className="bg-neutral border border-border rounded-md p-md flex flex-col gap-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-label-lg text-ink">Ananya Deshmukh · Verified Buyer</span>
                          <span className="inline-flex items-center gap-xs font-mono text-label-mono text-ink bg-surface border border-border px-sm py-xs rounded-sm">
                            <span
                              className="material-symbols-outlined material-symbols-filled text-[14px] text-accent-gold"
                              aria-hidden="true"
                            >
                              star
                            </span>
                            <span>5.0</span>
                          </span>
                        </div>
                        <p className="text-body-sm text-ink">
                          “Arrived in Bengaluru in two days wrapped in kraft paper with zero bent corners. A book to savour.”
                        </p>
                        <span className="text-label-sm text-secondary">Reviewed on Nov 28, 2026</span>
                      </article>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar (4/12): Series Quick Card */}
            <aside className="lg:col-span-4 flex flex-col gap-md">
              <div className="bg-surface-subtle border border-border rounded-md p-lg flex flex-col gap-md">
                <span className="font-mono text-label-mono text-primary uppercase">Part of a Series</span>
                <h3 className="font-headline text-title-sm text-ink">
                  {book.seriesName ? `${book.seriesName} (${book.seriesTotal || 3} Books)` : 'Malabar Chronicles (3 Books)'}
                </h3>
                <p className="text-body-sm text-secondary">
                  Follow the interconnected editions, reading order, and collector&apos;s linen slipcase.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('author', { authorId: book.authorId })}
                  className="h-[40px] inline-flex items-center justify-center bg-surface text-primary border border-primary rounded-md text-label-sm font-semibold hover:bg-neutral"
                >
                  View Reading Order →
                </button>
              </div>
            </aside>
          </div>
        </section>

        {/* Readers Who Loved This Also Bought */}
        <section className="max-w-[1280px] mx-auto px-4 md:px-lg py-xl md:py-2xl border-t border-border">
          <h2 className="font-headline text-headline-md text-ink mb-lg">
            Readers Who Loved This Also Bought
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-md md:gap-lg items-stretch">
            {relatedBooks.map((rel) => (
              <BookCard key={rel.id} book={rel} showBookmark={false} />
            ))}
          </div>
        </section>
      </main>

      <div className="hidden md:block">
        <Footer />
      </div>

      {/* Mobile Permanently Anchored Bottom Sticky Buy Bar in Thumb Zone (Matches Mobile_Book_PDP.html) */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border px-md py-sm flex items-center justify-between gap-sm">
        <div className="flex flex-col">
          <span className="text-title-sm font-bold text-ink tabular-nums">₹{activeEdition.price}</span>
          <span className="text-label-sm text-secondary">
            {activeEdition.format} · {activeEdition.stockStatus}
          </span>
        </div>

        <div className="flex items-center gap-sm">
          <button
            type="button"
            onClick={() => setShelfStatus(book.id, 'tbr')}
            aria-label="Save to My Shelf"
            className={`w-[44px] h-[44px] inline-flex items-center justify-center rounded-md border border-border bg-surface text-primary`}
          >
            <span
              className={`material-symbols-outlined text-[22px] ${
                shelfStatus ? 'material-symbols-filled' : ''
              }`}
              aria-hidden="true"
            >
              {shelfStatus ? 'bookmark' : 'bookmark_border'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => addToBag(book.id, activeEdition.format, true)}
            className="h-[44px] px-lg inline-flex items-center justify-center gap-xs bg-tertiary text-on-tertiary rounded-md text-label-lg font-semibold"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              shopping_bag
            </span>
            <span>Add to Bag</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
