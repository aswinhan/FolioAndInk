import { useState } from 'react';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { MobileBottomNav } from '../components/InfoModal';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { BOOKS } from '../data/catalog';
import { ShelfStatus } from '../types';

type HubTab = 'shelf' | 'orders' | 'goals' | 'privacy';

export function ReaderHubPage() {
  const {
    shelfEntries,
    setShelfStatus,
    updateReadingProgress,
    annualGoal,
    booksReadCount,
    setAnnualGoal,
    orders,
    latestOrder,
    addToBag,
    navigate,
    readerName,
    readerEmail,
    openInfoModal,
    showToast,
  } = useStore();

  // Desktop tab & filter
  const [activeTab, setActiveTab] = useState<HubTab>('shelf');
  const [shelfFilter, setShelfFilter] = useState<'pinned' | ShelfStatus>('pinned');
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(annualGoal);
  const [editingProgressBookId, setEditingProgressBookId] = useState<string | null>(null);

  // Mobile segmented tab
  const [mobileTab, setMobileTab] = useState<'shelf' | 'orders'>('shelf');

  // Privacy & consent state (DPDP)
  const [whatsappConsent, setWhatsappConsent] = useState(latestOrder.whatsappOptIn);
  const [newsletterConsent, setNewsletterConsent] = useState(false);

  // Return / Replacement support ticket state
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportReason, setSupportReason] = useState('Damaged corner in transit');
  const [supportNote, setSupportNote] = useState('');
  const [ticketSubmittedId, setTicketSubmittedId] = useState<string | null>(null);

  const readingEntries = shelfEntries.filter((e) => e.status === 'reading');
  const tbrEntries = shelfEntries.filter((e) => e.status === 'tbr');
  const readEntries = shelfEntries.filter((e) => e.status === 'read');
  const dnfEntries = shelfEntries.filter((e) => e.status === 'dnf');

  const visibleEntries =
    shelfFilter === 'pinned'
      ? [
          ...readingEntries.slice(0, 2),
          ...tbrEntries.slice(0, 2),
        ]
      : shelfEntries.filter((e) => e.status === shelfFilter);

  const progressPct = Math.min(100, Math.round((booksReadCount / Math.max(1, annualGoal)) * 100));
  const booksRemaining = Math.max(0, annualGoal - booksReadCount);

  const handleExportShelf = () => {
    const data = {
      reader: { name: readerName, email: readerEmail },
      annualGoal,
      booksReadCount,
      shelves: shelfEntries,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'folio-and-ink-reading-shelf.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Exported your Reading Shelf archive (JSON)');
  };

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `GRV-${Math.floor(4100 + Math.random() * 800)}`;
    setTicketSubmittedId(id);
    setSupportOpen(false);
    showToast(`Support ticket ${id} logged — replacement review within 24 hrs`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral">
      {/* DESKTOP SHELL & HEADER */}
      <div className="hidden md:block">
        <Header variant="shelf" />
        {/* Reader Account Hub Horizontal Tabs */}
        <div className="bg-surface border-b border-border">
          <nav
            aria-label="Reader account sections"
            className="max-w-[1280px] mx-auto px-lg flex items-center gap-xl"
          >
            {(
              [
                { id: 'shelf', label: 'My Shelf' },
                { id: 'orders', label: 'Orders & Returns' },
                { id: 'goals', label: 'Reading Goals' },
                { id: 'privacy', label: 'Privacy & Consent' },
              ] as { id: HubTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`text-label-lg py-md border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'text-primary font-semibold border-primary'
                    : 'text-secondary hover:text-ink border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* MOBILE HEADER + SEGMENTED TOGGLE (matches Mobile_My_Shelf___Order_Tracker.html) */}
      <header className="md:hidden bg-surface border-b border-border sticky top-0 z-30 px-md py-sm flex flex-col gap-sm">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-xs"
          >
            <span className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">
              menu_book
            </span>
            <span className="font-headline text-title-sm text-primary font-semibold">Folio &amp; Ink</span>
          </button>
          <span className="text-label-sm text-secondary">{readerName}</span>
        </div>

        {/* Top Segmented Toggle: My Shelf | My Orders */}
        <div className="grid grid-cols-2 bg-neutral border border-border rounded-md p-xs gap-xs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'shelf'}
            onClick={() => setMobileTab('shelf')}
            className={`py-xs rounded-sm text-label-sm transition-colors ${
              mobileTab === 'shelf'
                ? 'bg-primary text-on-primary font-semibold'
                : 'text-ink font-medium'
            }`}
          >
            My Shelf
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'orders'}
            onClick={() => setMobileTab('orders')}
            className={`py-xs rounded-sm text-label-sm transition-colors ${
              mobileTab === 'orders'
                ? 'bg-primary text-on-primary font-semibold'
                : 'text-ink font-medium'
            }`}
          >
            My Orders
          </button>
        </div>
      </header>

      {/* DESKTOP MAIN CONTENT */}
      <main className="hidden md:flex flex-1 max-w-[1280px] w-full mx-auto px-lg py-xl flex-col gap-xl">
        {/* TAB 1: MY SHELF */}
        {activeTab === 'shelf' && (
          <>
            {/* Top Calm Annual Reading Goal Card on Soft Linen */}
            <section className="bg-surface-subtle border border-border rounded-lg p-lg flex items-center justify-between gap-xl">
              <div className="flex flex-col gap-sm flex-1">
                <div className="flex items-center gap-md flex-wrap">
                  <h1 className="font-headline text-headline-md text-ink">
                    2026 Reading Journey —{' '}
                    <span className="tabular-nums">
                      {booksReadCount} of {annualGoal}
                    </span>{' '}
                    books read
                  </h1>
                  <span className="px-md py-xs bg-surface border border-border rounded-pill text-label-sm text-success font-medium">
                    1 book ahead of pace
                  </span>
                </div>
                <div className="w-full max-w-2xl h-3 bg-surface border border-border rounded-pill overflow-hidden">
                  <div
                    style={{ width: `${progressPct}%` }}
                    className="h-full bg-primary rounded-pill transition-all duration-300"
                  />
                </div>
                <p className="text-body-sm text-secondary tabular-nums">
                  {progressPct}% complete · {booksRemaining} books remaining before Dec 31
                </p>
              </div>

              {!editingGoal ? (
                <button
                  type="button"
                  onClick={() => {
                    setGoalInput(annualGoal);
                    setEditingGoal(true);
                  }}
                  className="h-[40px] px-md bg-surface text-primary border border-primary rounded-md text-label-sm font-semibold hover:bg-neutral shrink-0"
                >
                  Edit 2026 Goal
                </button>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const clamped = Math.max(1, Math.min(120, Number(goalInput) || 24));
                    setAnnualGoal(clamped);
                    setEditingGoal(false);
                    showToast(`Updated 2026 reading goal to ${clamped} books`);
                  }}
                  className="flex items-center gap-xs shrink-0"
                >
                  <label htmlFor="desktop-goal-input" className="sr-only">
                    Target books for 2026
                  </label>
                  <input
                    id="desktop-goal-input"
                    type="number"
                    min={1}
                    max={120}
                    value={goalInput}
                    onChange={(e) => setGoalInput(Number(e.target.value))}
                    className="w-20 h-[40px] px-sm bg-surface border border-border rounded-md font-mono text-body-sm text-ink"
                  />
                  <button
                    type="submit"
                    className="h-[40px] px-md bg-primary text-on-primary rounded-md text-label-sm font-semibold"
                  >
                    Save
                  </button>
                </form>
              )}
            </section>

            {/* Visual Shelf Filter Tabs */}
            <div className="flex items-center justify-between border-b border-border pb-md flex-wrap gap-md">
              <div className="flex items-center gap-sm flex-wrap">
                <button
                  type="button"
                  onClick={() => setShelfFilter(shelfFilter === 'reading' ? 'pinned' : 'reading')}
                  className={`px-md py-sm rounded-pill text-label-sm font-semibold tabular-nums transition-colors ${
                    shelfFilter === 'reading' || shelfFilter === 'pinned'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface border border-border text-ink hover:bg-surface-subtle'
                  }`}
                >
                  Currently Reading ({readingEntries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShelfFilter(shelfFilter === 'tbr' ? 'pinned' : 'tbr')}
                  className={`px-md py-sm rounded-pill text-label-sm tabular-nums transition-colors ${
                    shelfFilter === 'tbr'
                      ? 'bg-primary text-on-primary font-semibold'
                      : 'bg-surface border border-border text-ink hover:bg-surface-subtle'
                  }`}
                >
                  Want to Read / TBR ({tbrEntries.length + 11})
                </button>
                <button
                  type="button"
                  onClick={() => setShelfFilter(shelfFilter === 'read' ? 'pinned' : 'read')}
                  className={`px-md py-sm rounded-pill text-label-sm tabular-nums transition-colors ${
                    shelfFilter === 'read'
                      ? 'bg-primary text-on-primary font-semibold'
                      : 'bg-surface border border-border text-ink hover:bg-surface-subtle'
                  }`}
                >
                  Read ({readEntries.length + 17})
                </button>
                <button
                  type="button"
                  onClick={() => setShelfFilter(shelfFilter === 'dnf' ? 'pinned' : 'dnf')}
                  className={`px-md py-sm rounded-pill text-label-sm tabular-nums transition-colors ${
                    shelfFilter === 'dnf'
                      ? 'bg-primary text-on-primary font-semibold'
                      : 'bg-surface border border-border text-ink hover:bg-surface-subtle'
                  }`}
                >
                  Did Not Finish / DNF ({dnfEntries.length})
                </button>
              </div>
              <div className="flex items-center gap-sm">
                <span className="text-body-sm text-secondary">
                  {shelfFilter === 'pinned'
                    ? `Showing ${visibleEntries.length} pinned titles from your shelves`
                    : `Showing ${visibleEntries.length} titles`}
                </span>
                {shelfFilter !== 'pinned' && (
                  <button
                    type="button"
                    onClick={() => setShelfFilter('pinned')}
                    className="text-label-sm text-primary font-semibold hover:underline"
                  >
                    Show All Pinned
                  </button>
                )}
              </div>
            </div>

            {/* 4-Column Shelf Book Grid */}
            <section className="grid grid-cols-4 gap-lg items-stretch">
              {visibleEntries.map((entry) => {
                const book = BOOKS.find((b) => b.id === entry.bookId);
                if (!book) return null;
                const pct = Math.round((entry.currentPage / Math.max(1, entry.totalPages)) * 100);
                const isEditingProg = editingProgressBookId === book.id;

                return (
                  <article
                    key={book.id}
                    className="bg-surface border border-border rounded-md p-md flex flex-col gap-sm h-full"
                  >
                    <button
                      type="button"
                      onClick={() => navigate('book', { bookId: book.id })}
                      className="relative aspect-[2/3] w-full rounded-sm overflow-hidden border border-border bg-surface-subtle shadow-[0_6px_16px_rgba(28,25,23,0.12)] text-left"
                    >
                      <SafeImage
                        src={book.coverUrl}
                        alt={book.title}
                        fallbackTitle={book.title}
                        className="w-full h-full object-cover"
                      />
                      <span
                        className={`font-mono text-label-mono px-sm py-xs rounded-sm absolute top-sm left-sm ${
                          entry.status === 'reading'
                            ? 'text-on-primary bg-primary'
                            : entry.status === 'read'
                            ? 'text-on-primary bg-success'
                            : 'text-ink bg-surface border border-border'
                        }`}
                      >
                        {entry.status === 'reading'
                          ? 'Reading'
                          : entry.status === 'tbr'
                          ? 'TBR'
                          : entry.status === 'read'
                          ? 'Read'
                          : 'DNF'}
                      </span>
                    </button>

                    <div className="flex flex-col gap-xs flex-1">
                      <button
                        type="button"
                        onClick={() => navigate('book', { bookId: book.id })}
                        className="font-headline text-body-md font-semibold text-ink text-left hover:text-primary line-clamp-2"
                      >
                        {book.title}
                      </button>
                      <p className="text-body-sm text-secondary">{book.authorName}</p>

                      {entry.status === 'reading' ? (
                        <>
                          <div className="flex items-center justify-between text-label-sm pt-xs">
                            <span className="text-ink tabular-nums font-medium">
                              Page {entry.currentPage} of {entry.totalPages}
                            </span>
                            <span className="text-secondary tabular-nums">{pct}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-surface-subtle rounded-pill overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className="h-full bg-primary rounded-pill transition-all duration-200"
                            />
                          </div>
                          <div className="flex items-center justify-between pt-xs">
                            <span className="inline-flex items-center gap-xs text-label-sm text-ink tabular-nums">
                              <span
                                className="material-symbols-outlined material-symbols-filled text-[16px] text-accent-gold"
                                aria-hidden="true"
                              >
                                star
                              </span>
                              {(entry.userRating || book.rating).toFixed(1)} ★
                            </span>
                            <span className="inline-flex items-center gap-xs text-label-sm text-secondary">
                              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                edit_note
                              </span>
                              {entry.notesCount} {entry.notesCount === 1 ? 'note' : 'notes'}
                            </span>
                          </div>
                        </>
                      ) : (
                        <p className="text-label-sm text-secondary pt-xs">
                          {entry.savedLabel || `${book.pages} pages · ${book.moods[0]}`}
                        </p>
                      )}
                    </div>

                    {entry.status === 'reading' ? (
                      isEditingProg ? (
                        <div className="mt-auto flex flex-col gap-xs pt-xs border-t border-border">
                          <input
                            type="range"
                            min={0}
                            max={entry.totalPages}
                            value={entry.currentPage}
                            onChange={(e) => updateReadingProgress(book.id, Number(e.target.value))}
                            aria-label={`Update page for ${book.title}`}
                            className="w-full accent-primary"
                          />
                          <div className="flex items-center justify-between gap-xs">
                            <button
                              type="button"
                              onClick={() => setShelfStatus(book.id, 'read')}
                              className="text-label-sm text-success font-semibold hover:underline"
                            >
                              Mark Read
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingProgressBookId(null)}
                              className="h-[30px] px-sm bg-primary text-on-primary rounded-sm text-label-sm font-semibold"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setEditingProgressBookId(book.id)}
                          className="mt-auto h-[36px] w-full bg-surface text-primary border border-primary rounded-md text-label-sm font-semibold hover:bg-surface-subtle"
                        >
                          Update Progress
                        </button>
                      )
                    ) : entry.status === 'tbr' ? (
                      <button
                        type="button"
                        onClick={() => addToBag(book.id, 'Paperback', true)}
                        className="mt-auto h-[36px] w-full bg-tertiary text-on-tertiary rounded-md text-label-sm font-semibold hover:opacity-90 tabular-nums"
                      >
                        Buy Paperback · ₹{book.price}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShelfStatus(book.id, 'reading')}
                        className="mt-auto h-[36px] w-full bg-surface text-ink border border-border rounded-md text-label-sm font-semibold hover:bg-surface-subtle"
                      >
                        Move to Currently Reading
                      </button>
                    )}
                  </article>
                );
              })}
            </section>

            {/* Compact Bottom Preview Panel: Recent Order & Quick Support */}
            <section className="bg-surface border border-border rounded-lg p-lg flex flex-col gap-md">
              <div className="flex items-center justify-between flex-wrap gap-md">
                <div className="flex items-center gap-md flex-wrap">
                  <h2 className="font-headline text-title-sm text-ink">Recent Order &amp; Quick Support</h2>
                  <span className="font-mono text-label-mono text-primary bg-surface-subtle border border-border px-sm py-xs rounded-sm">
                    {latestOrder.id}
                  </span>
                  <span className="text-body-sm text-secondary tabular-nums">
                    {latestOrder.items.reduce((s, i) => s + i.quantity, 0)} books · ₹
                    {latestOrder.total.toLocaleString('en-IN')} · Est. {latestOrder.estimatedDelivery}
                  </span>
                </div>
                <div className="flex items-center gap-md">
                  <button
                    type="button"
                    onClick={() => setSupportOpen(!supportOpen)}
                    className="h-[36px] px-md bg-surface text-ink border border-border rounded-md text-label-sm font-semibold hover:bg-surface-subtle"
                  >
                    Request Return / Replacement
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openInfoModal({
                        title: 'Grievance & Parcel Ticket Desk',
                        subtitle: ticketSubmittedId
                          ? `Active Ticket: ${ticketSubmittedId}`
                          : '24-Hour Acknowledgement · 7-Day Free Replacement',
                        body: [
                          ticketSubmittedId
                            ? `Ticket ${ticketSubmittedId} for order ${latestOrder.id} is logged with our Bengaluru fulfillment desk.`
                            : `No open grievances on order ${latestOrder.id}. If a kraft parcel arrives with dented corners or a binding flaw, log a replacement request directly here.`,
                          'Grievance Officer: Kavya Raghavan · care@folioandink.in · +91 80 4120 8890.',
                        ],
                      })
                    }
                    className="text-label-sm text-primary font-semibold hover:underline"
                  >
                    {ticketSubmittedId ? `Track Ticket (${ticketSubmittedId})` : 'Log Grievance / Track Ticket'}
                  </button>
                </div>
              </div>

              {supportOpen && (
                <form
                  onSubmit={handleSubmitTicket}
                  className="bg-surface-subtle border border-border rounded-md p-md flex flex-col gap-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-label-lg text-ink">
                      7-Day Damaged-Book Replacement / Return ({latestOrder.id})
                    </span>
                    <button
                      type="button"
                      onClick={() => setSupportOpen(false)}
                      className="text-label-sm text-secondary hover:text-ink"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-sm">
                    <select
                      aria-label="Issue reason"
                      value={supportReason}
                      onChange={(e) => setSupportReason(e.target.value)}
                      className="h-[40px] px-sm bg-surface border border-border rounded-md text-body-sm text-ink"
                    >
                      <option value="Damaged corner in transit">Damaged corner in transit</option>
                      <option value="Missing pages or print defect">Missing pages or print defect</option>
                      <option value="Wrong edition received">Wrong edition received</option>
                      <option value="Return unopened book">Return unopened book</option>
                    </select>
                    <input
                      type="text"
                      value={supportNote}
                      onChange={(e) => setSupportNote(e.target.value)}
                      placeholder="Brief note (e.g., send fresh Paperback replacement)"
                      className="h-[40px] px-sm bg-surface border border-border rounded-md text-body-sm text-ink"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-[38px] px-lg bg-primary text-on-primary rounded-md text-label-sm font-semibold w-fit"
                  >
                    Submit Replacement Request
                  </button>
                </form>
              )}

              {/* 4-Step Order Status Bar */}
              <div className="grid grid-cols-4 gap-sm pt-sm border-t border-border">
                <div className="flex items-center gap-xs text-success text-label-sm font-semibold">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span>Packed</span>
                </div>
                <div className="flex items-center gap-xs text-primary text-label-sm font-semibold">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    local_shipping
                  </span>
                  <span>Shipped (In Transit)</span>
                </div>
                <div className="flex items-center gap-xs text-secondary text-label-sm">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    radio_button_unchecked
                  </span>
                  <span>Out for Delivery</span>
                </div>
                <div className="flex items-center gap-xs text-secondary text-label-sm">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    radio_button_unchecked
                  </span>
                  <span>Delivered</span>
                </div>
              </div>
            </section>
          </>
        )}

        {/* TAB 2: ORDERS & RETURNS */}
        {activeTab === 'orders' && (
          <section className="flex flex-col gap-lg">
            <div>
              <h1 className="font-headline text-headline-lg text-ink">Orders &amp; Returns</h1>
              <p className="text-body-md text-secondary">
                Track parcels packed at our Bengaluru bookshop or request a 7-day replacement.
              </p>
            </div>
            {orders.map((ord) => (
              <article
                key={ord.id}
                className="bg-surface border border-border rounded-lg p-lg flex flex-col gap-md"
              >
                <div className="flex items-center justify-between border-b border-border pb-md flex-wrap gap-sm">
                  <div className="flex items-center gap-md">
                    <span className="font-mono text-label-mono text-primary font-semibold bg-surface-subtle px-sm py-xs rounded-sm border border-border">
                      {ord.id}
                    </span>
                    <span className="text-body-sm text-secondary">
                      Placed {ord.date} · {ord.paymentMethod}
                    </span>
                  </div>
                  <div className="flex items-center gap-md">
                    <span className="text-title-sm font-semibold text-ink tabular-nums">
                      ₹{ord.total.toLocaleString('en-IN')}
                    </span>
                    <span className="px-sm py-xs bg-surface-subtle text-success rounded-pill text-label-sm font-semibold">
                      Est. {ord.estimatedDelivery}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                  {ord.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-md">
                      <div className="w-[48px] aspect-[2/3] rounded-sm overflow-hidden border border-border shrink-0">
                        <SafeImage
                          src={item.coverUrl}
                          alt={item.title}
                          fallbackTitle={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-headline text-body-md font-semibold text-ink">{item.title}</p>
                        <p className="text-label-sm text-secondary">
                          {item.format} · Qty {item.quantity} · ₹{item.price}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-sm border-t border-border flex items-center justify-between flex-wrap gap-sm">
                  <span className="text-label-sm text-secondary">
                    Delivering to {ord.customerName}, {ord.address} ({ord.pincode})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('shelf');
                      setSupportOpen(true);
                    }}
                    className="h-[36px] px-md bg-surface text-primary border border-primary rounded-md text-label-sm font-semibold hover:bg-surface-subtle"
                  >
                    Request Return / Replacement
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}

        {/* TAB 3: READING GOALS */}
        {activeTab === 'goals' && (
          <section className="flex flex-col gap-lg">
            <h1 className="font-headline text-headline-lg text-ink">2026 Reading Goals</h1>
            <div className="bg-surface-subtle border border-border rounded-lg p-xl flex flex-col gap-md">
              <div className="flex items-center justify-between flex-wrap gap-md">
                <div>
                  <p className="font-headline text-headline-md text-ink">
                    {booksReadCount} of {annualGoal} books completed
                  </p>
                  <p className="text-body-sm text-secondary">
                    Adjust your annual target below — calm progress tracking with zero streaks or guilt.
                  </p>
                </div>
                <div className="flex items-center gap-sm">
                  <button
                    type="button"
                    onClick={() => setAnnualGoal(Math.max(1, annualGoal - 1))}
                    className="w-[40px] h-[40px] bg-surface border border-border rounded-md text-ink font-semibold hover:bg-neutral"
                  >
                    -
                  </button>
                  <span className="font-mono text-title-sm text-ink px-sm tabular-nums">{annualGoal}</span>
                  <button
                    type="button"
                    onClick={() => setAnnualGoal(Math.min(120, annualGoal + 1))}
                    className="w-[40px] h-[40px] bg-surface border border-border rounded-md text-ink font-semibold hover:bg-neutral"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="w-full h-3 bg-surface border border-border rounded-pill overflow-hidden">
                <div style={{ width: `${progressPct}%` }} className="h-full bg-primary rounded-pill" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-lg">
              {readingEntries.map((entry) => {
                const book = BOOKS.find((b) => b.id === entry.bookId);
                if (!book) return null;
                const pct = Math.round((entry.currentPage / Math.max(1, entry.totalPages)) * 100);
                return (
                  <article
                    key={book.id}
                    className="bg-surface border border-border rounded-md p-md flex gap-md items-center"
                  >
                    <div className="w-[72px] aspect-[2/3] rounded-sm overflow-hidden border border-border shrink-0">
                      <SafeImage
                        src={book.coverUrl}
                        alt={book.title}
                        fallbackTitle={book.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col gap-xs">
                      <h2 className="font-headline text-title-sm text-ink truncate">{book.title}</h2>
                      <p className="text-body-sm text-secondary">{book.authorName}</p>
                      <div className="flex justify-between text-label-sm tabular-nums">
                        <span>
                          Page {entry.currentPage} of {entry.totalPages}
                        </span>
                        <span className="text-primary font-semibold">{pct}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={entry.totalPages}
                        value={entry.currentPage}
                        onChange={(e) => updateReadingProgress(book.id, Number(e.target.value))}
                        aria-label={`Reading progress slider for ${book.title}`}
                        className="w-full accent-primary"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 4: PRIVACY & CONSENT */}
        {activeTab === 'privacy' && (
          <section className="flex flex-col gap-lg max-w-3xl">
            <div>
              <h1 className="font-headline text-headline-lg text-ink">Privacy &amp; DPDP Consent</h1>
              <p className="text-body-md text-secondary">
                Granular, plain-language control over your reading shelf and courier notifications.
              </p>
            </div>
            <div className="bg-surface border border-border rounded-lg p-lg flex flex-col gap-md">
              <label className="flex items-start justify-between gap-md p-sm bg-neutral rounded-md border border-border cursor-pointer">
                <div>
                  <span className="text-label-lg text-ink block">WhatsApp Courier Delivery Alerts</span>
                  <span className="text-body-sm text-secondary">
                    Receive dispatch and out-for-delivery milestones only for active parcels.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={whatsappConsent}
                  onChange={(e) => {
                    setWhatsappConsent(e.target.checked);
                    showToast(
                      e.target.checked ? 'WhatsApp courier alerts enabled' : 'WhatsApp alerts paused'
                    );
                  }}
                  className="mt-xs rounded-sm border-border text-primary focus:ring-primary"
                />
              </label>

              <label className="flex items-start justify-between gap-md p-sm bg-neutral rounded-md border border-border cursor-pointer">
                <div>
                  <span className="text-label-lg text-ink block">
                    Curated Bookseller Notes &amp; Release Alerts
                  </span>
                  <span className="text-body-sm text-secondary">
                    Bi-weekly literary dispatches from our Church Street bookshop editors.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={newsletterConsent}
                  onChange={(e) => {
                    setNewsletterConsent(e.target.checked);
                    showToast(
                      e.target.checked
                        ? 'Subscribed to bookseller dispatches'
                        : 'Unsubscribed from newsletters'
                    );
                  }}
                  className="mt-xs rounded-sm border-border text-primary focus:ring-primary"
                />
              </label>

              <div className="pt-sm border-t border-border flex items-center gap-md flex-wrap">
                <button
                  type="button"
                  onClick={handleExportShelf}
                  className="h-[40px] px-md bg-surface text-primary border border-primary rounded-md text-label-sm font-semibold hover:bg-surface-subtle"
                >
                  Export My Reading Shelf (JSON)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openInfoModal({
                      title: 'Grievance Officer — DPDP Compliance',
                      subtitle: 'Folio & Ink Booksellers Pvt. Ltd.',
                      body: [
                        'Data Protection & Grievance Officer: Kavya Raghavan · care@folioandink.in.',
                        'We never sell reader browsing history or shelf ratings to third-party ad networks.',
                      ],
                    })
                  }
                  className="text-label-sm text-primary font-semibold hover:underline"
                >
                  Contact Grievance Officer
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* MOBILE MAIN CONTENT (matches Mobile_My_Shelf___Order_Tracker.html) */}
      <main className="md:hidden flex-1 px-md py-md flex flex-col gap-lg pb-24 max-w-[480px] w-full mx-auto">
        {mobileTab === 'shelf' ? (
          <>
            {/* Live Order Status Card */}
            <section className="bg-surface border border-border rounded-lg p-md flex flex-col gap-sm">
              <div className="flex items-center justify-between gap-xs flex-wrap">
                <span className="font-mono text-label-mono text-primary font-semibold">
                  Order {latestOrder.id}
                </span>
                <span className="px-sm py-xs bg-surface-subtle text-success rounded-pill text-label-sm font-semibold">
                  Out for Delivery Today
                </span>
              </div>

              {/* Visual Milestone Dots */}
              <div className="flex items-center justify-between pt-xs">
                <div className="flex flex-col items-center gap-xs">
                  <span className="w-3 h-3 rounded-full bg-success" />
                  <span className="text-label-sm text-secondary">Packed</span>
                </div>
                <div className="flex-1 h-0.5 bg-success mx-xs mb-4" />
                <div className="flex flex-col items-center gap-xs">
                  <span className="w-3 h-3 rounded-full bg-success" />
                  <span className="text-label-sm text-secondary">Shipped</span>
                </div>
                <div className="flex-1 h-0.5 bg-primary mx-xs mb-4" />
                <div className="flex flex-col items-center gap-xs">
                  <span className="w-3.5 h-3.5 rounded-full bg-primary ring-4 ring-surface-subtle" />
                  <span className="text-label-sm text-primary font-semibold">Out Today</span>
                </div>
                <div className="flex-1 h-0.5 bg-border mx-xs mb-4" />
                <div className="flex flex-col items-center gap-xs">
                  <span className="w-3 h-3 rounded-full bg-border" />
                  <span className="text-label-sm text-secondary">Delivered</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMobileTab('orders')}
                className="w-full h-[36px] bg-surface text-ink border border-border rounded-md text-label-sm font-semibold hover:bg-surface-subtle"
              >
                Need Help / Return
              </button>
            </section>

            {/* Currently Reading with Thumb-Friendly Page-Progress Sliders */}
            <section className="flex flex-col gap-sm">
              <h1 className="font-headline text-title-sm text-ink">
                Currently Reading ({readingEntries.length})
              </h1>

              {readingEntries.map((entry) => {
                const book = BOOKS.find((b) => b.id === entry.bookId);
                if (!book) return null;
                const pct = Math.round((entry.currentPage / Math.max(1, entry.totalPages)) * 100);
                return (
                  <article key={book.id} className="bg-surface border border-border rounded-md p-sm flex gap-sm">
                    <button
                      type="button"
                      onClick={() => navigate('book', { bookId: book.id })}
                      className="w-[64px] aspect-[2/3] shrink-0 rounded-sm overflow-hidden border border-border bg-surface-subtle"
                    >
                      <SafeImage
                        src={book.coverUrl}
                        alt={book.title}
                        fallbackTitle={book.title}
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <button
                          type="button"
                          onClick={() => navigate('book', { bookId: book.id })}
                          className="font-headline text-body-sm font-semibold text-ink truncate block text-left w-full"
                        >
                          {book.title}
                        </button>
                        <p className="text-label-sm text-secondary">{book.authorName}</p>
                      </div>
                      <div className="flex flex-col gap-xs pt-xs">
                        <div className="flex justify-between text-label-sm tabular-nums">
                          <span className="text-ink font-medium">
                            Page {entry.currentPage} of {entry.totalPages}
                          </span>
                          <span className="text-primary font-semibold">{pct}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={entry.totalPages}
                          value={entry.currentPage}
                          onChange={(e) => updateReadingProgress(book.id, Number(e.target.value))}
                          aria-label={`Reading progress for ${book.title}`}
                          className="w-full accent-primary"
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            {/* Want to Read (TBR) 3-Column 2:3 Cover Shelf */}
            <section className="flex flex-col gap-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-title-sm text-ink">
                  Want to Read (TBR · {tbrEntries.length + 11})
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('catalog')}
                  className="text-label-sm text-primary font-semibold"
                >
                  View all →
                </button>
              </div>

              <div className="grid grid-cols-3 gap-sm">
                {tbrEntries.slice(0, 3).map((entry) => {
                  const book = BOOKS.find((b) => b.id === entry.bookId);
                  if (!book) return null;
                  return (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => navigate('book', { bookId: book.id })}
                      className="flex flex-col gap-xs text-left"
                    >
                      <div className="aspect-[2/3] w-full rounded-sm overflow-hidden border border-border bg-surface-subtle shadow-[0_6px_16px_rgba(28,25,23,0.12)]">
                        <SafeImage
                          src={book.coverUrl}
                          alt={book.title}
                          fallbackTitle={book.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-label-sm text-ink font-medium line-clamp-1">{book.title}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        ) : (
          /* Mobile Orders View */
          <section className="flex flex-col gap-md">
            <h1 className="font-headline text-title-sm text-ink">My Orders ({orders.length})</h1>
            {orders.map((ord) => (
              <article key={ord.id} className="bg-surface border border-border rounded-lg p-md flex flex-col gap-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-label-mono text-primary font-semibold">{ord.id}</span>
                  <span className="text-label-sm text-success font-semibold">Est. {ord.estimatedDelivery}</span>
                </div>
                <p className="text-body-sm text-secondary">
                  {ord.items.map((i) => `${i.title} (${i.format})`).join(', ')}
                </p>
                <div className="flex items-center justify-between pt-xs border-t border-border">
                  <span className="text-label-lg text-ink tabular-nums">
                    ₹{ord.total.toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      openInfoModal({
                        title: `7-Day Return & Support — ${ord.id}`,
                        subtitle: 'Folio & Ink Reader Care',
                        body: [
                          'Damaged corners or print defects are replaced within 7 days at zero cost.',
                          'Write to care@folioandink.in or call +91 80 4120 8890 for instant pickup scheduling.',
                        ],
                      })
                    }
                    className="h-[34px] px-sm bg-surface text-primary border border-primary rounded-md text-label-sm font-semibold"
                  >
                    Need Help / Return
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      <div className="hidden md:block">
        <Footer />
      </div>
      <MobileBottomNav />
    </div>
  );
}
