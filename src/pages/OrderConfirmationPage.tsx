import { useState } from 'react';
import { Header } from '../components/Header';
import { useStore } from '../context/StoreContext';

export function OrderConfirmationPage() {
  const {
    latestOrder,
    hasAccount,
    createQuickAccount,
    openReader,
    navigate,
    openInfoModal,
    showToast,
  } = useStore();

  const [quickPassword, setQuickPassword] = useState('');
  const [passError, setPassError] = useState<string | null>(null);

  const firstName = latestOrder.customerName.split(' ')[0] || 'Reader';
  const primaryBookId = latestOrder.items[0]?.bookId || 'architecture-of-monsoon';
  const primaryBookTitle = latestOrder.items[0]?.title || 'The Architecture of Monsoon';

  const handleDownloadInvoice = () => {
    const lines = [
      'FOLIO & INK BOOKSELLERS PVT. LTD.',
      '24 Church Street, Bengaluru 560001 · GSTIN: 29AABCF1234D1Z5',
      '------------------------------------------------------------',
      `TAX INVOICE / ORDER RECEIPT: ${latestOrder.id}`,
      `Date: ${latestOrder.date}`,
      `Recipient: ${latestOrder.customerName} (${latestOrder.email})`,
      `Delivery Address: ${latestOrder.address}, ${latestOrder.pincode}`,
      `Payment Method: ${latestOrder.paymentMethod}`,
      '------------------------------------------------------------',
      ...latestOrder.items.map(
        (i) =>
          `${i.title} [${i.format}] x${i.quantity} — INR ${(i.price * i.quantity).toLocaleString('en-IN')} (${
            i.isEbook ? '5% GST' : 'HSN 4901 · 0% GST'
          })`
      ),
      '------------------------------------------------------------',
      `Subtotal: INR ${latestOrder.subtotal.toLocaleString('en-IN')}`,
      `Shipping: INR ${latestOrder.shippingFee}`,
      ...(latestOrder.giftWrapFee > 0 ? [`Gift Wrap: INR ${latestOrder.giftWrapFee}`] : []),
      ...(latestOrder.codFee > 0 ? [`COD Handling Fee: INR ${latestOrder.codFee}`] : []),
      ...(latestOrder.discount > 0 ? [`Promo Discount: -INR ${latestOrder.discount}`] : []),
      `GST Total: INR ${latestOrder.gstAmount}`,
      `GRAND TOTAL PAID: INR ${latestOrder.total.toLocaleString('en-IN')}`,
      '------------------------------------------------------------',
      'Thank you for supporting independent publishing.',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FolioAndInk-GST-Invoice-${latestOrder.id.replace('#', '')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    openInfoModal({
      title: `GST Tax Invoice — ${latestOrder.id}`,
      subtitle: 'Printed Books HSN 4901 (0% GST) · E-books (5% GST)',
      body: [
        `Issued to ${latestOrder.customerName} · ${latestOrder.address}, ${latestOrder.pincode}`,
        `Items: ${latestOrder.items.map((i) => `${i.title} (${i.format} × ${i.quantity})`).join(', ')}`,
        `Total Paid: ₹${latestOrder.total.toLocaleString('en-IN')} via ${latestOrder.paymentMethod}. A copy has been downloaded to your device.`,
      ],
    });
    showToast('GST Tax Invoice downloaded');
  };

  const handleSaveShelfPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickPassword.trim().length < 8) {
      setPassError('Please choose a password of at least 8 characters.');
      return;
    }
    setPassError(null);
    createQuickAccount(latestOrder.customerName, latestOrder.email);
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral">
      <Header variant="confirmation" />

      <main className="flex-1 max-w-[800px] w-full mx-auto px-4 md:px-lg py-xl md:py-2xl flex flex-col gap-xl">
        {/* Centered Celebratory Order Confirmation Card */}
        <section className="bg-surface border border-border rounded-lg p-lg md:p-xl flex flex-col items-center text-center gap-md">
          <div className="w-14 h-14 rounded-full bg-surface-subtle border border-border flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
              check_circle
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-ink text-balance">
            Your books are reserved, {firstName}!
          </h1>

          <p className="text-body-md text-secondary max-w-md">
            We&apos;ve sent your receipt to{' '}
            <span className="text-ink font-medium">{latestOrder.email}</span>. Our Bengaluru bookshop team is
            packing your kraft parcel today.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-md py-sm px-lg bg-neutral border border-border rounded-md">
            <div className="flex items-center gap-xs">
              <span className="text-label-sm text-secondary">Order ID:</span>
              <span className="font-mono text-label-mono text-ink font-semibold">{latestOrder.id}</span>
            </div>
            <span className="text-border hidden sm:inline">|</span>
            <div className="flex items-center gap-xs">
              <span className="text-label-sm text-secondary">Estimated Delivery:</span>
              <span className="text-label-sm text-success font-semibold">
                {latestOrder.estimatedDelivery}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-md pt-xs">
            <button
              type="button"
              onClick={handleDownloadInvoice}
              className="h-[44px] px-lg inline-flex items-center gap-sm bg-surface text-primary border border-primary rounded-md text-label-lg hover:bg-surface-subtle"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                receipt_long
              </span>
              <span>Download GST Tax Invoice (PDF)</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('shelf')}
              className="inline-flex items-center gap-xs px-md py-sm rounded-pill bg-surface-subtle border border-border text-label-sm text-secondary hover:text-primary"
            >
              <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                chat
              </span>
              <span>
                {latestOrder.whatsappOptIn
                  ? 'WhatsApp Tracking: Active for this parcel'
                  : 'WhatsApp Tracking: Manage in My Shelf'}
              </span>
            </button>
          </div>
        </section>

        {/* 1-Click Deferred Account Creation Card */}
        <section className="bg-surface-subtle border border-border rounded-lg p-lg md:p-xl flex flex-col gap-md">
          {!hasAccount ? (
            <>
              <div className="flex flex-col gap-xs">
                <span className="font-mono text-label-mono text-primary uppercase">
                  Save Your Reading History
                </span>
                <h2 className="font-headline text-headline-md text-ink">
                  Save your delivery address &amp; start your Reading Shelf — create your account in 1 click
                </h2>
                <p className="text-body-sm text-secondary">
                  Track this parcel, manage your TBR shelf, and log your 2026 reading goal without
                  re-entering your address.
                </p>
              </div>

              <div className="flex items-center gap-md flex-wrap pt-xs">
                <button
                  type="button"
                  onClick={() => createQuickAccount(latestOrder.customerName, latestOrder.email)}
                  className="h-[44px] px-lg inline-flex items-center gap-sm bg-surface text-ink border border-border rounded-md text-label-lg hover:bg-neutral shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                    account_circle
                  </span>
                  <span>Continue with Google</span>
                </button>

                <span className="text-label-sm text-secondary">or</span>

                <form
                  onSubmit={handleSaveShelfPassword}
                  className="flex-1 flex items-center gap-sm min-w-[260px]"
                >
                  <label htmlFor="quick-pass" className="sr-only">
                    Set a quick password
                  </label>
                  <input
                    id="quick-pass"
                    type="password"
                    value={quickPassword}
                    onChange={(e) => {
                      setQuickPassword(e.target.value);
                      if (passError) setPassError(null);
                    }}
                    placeholder="Set a Quick Password (min 8 chars)"
                    className="flex-1 h-[44px] px-md bg-surface border border-border rounded-md text-body-sm text-ink placeholder:text-secondary focus:border-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-[44px] px-lg bg-primary text-on-primary rounded-md text-label-lg hover:opacity-90 shrink-0"
                  >
                    Save Shelf
                  </button>
                </form>
              </div>
              {passError && <p className="text-label-sm text-danger">{passError}</p>}
            </>
          ) : (
            <div className="flex items-center justify-between gap-md flex-wrap">
              <div>
                <span className="font-mono text-label-mono text-success uppercase">
                  Reader Shelf Active
                </span>
                <h2 className="font-headline text-title-sm text-ink mt-xs">
                  Your delivery address and Reading Shelf are saved to {latestOrder.email}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('shelf')}
                className="h-[44px] px-lg bg-primary text-on-primary rounded-md text-label-lg hover:opacity-90"
              >
                Open My Shelf →
              </button>
            </div>
          )}
        </section>

        {/* Two Side-by-Side Engagement Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-lg">
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col justify-between gap-md">
            <div className="flex flex-col gap-xs">
              <span className="material-symbols-outlined text-primary text-[28px]" aria-hidden="true">
                auto_stories
              </span>
              <h3 className="font-headline text-title-sm text-ink">
                Start reading Chapter 1 while your parcel travels
              </h3>
              <p className="text-body-sm text-secondary">
                Open our distraction-free sample reader for <em>{primaryBookTitle}</em> right now.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openReader(primaryBookId)}
              className="h-[40px] px-md inline-flex items-center justify-center bg-surface text-primary border border-primary rounded-md text-label-sm font-semibold hover:bg-surface-subtle w-fit"
            >
              Look Inside Chapter 1 →
            </button>
          </article>

          <article className="bg-surface border border-border rounded-md p-lg flex flex-col justify-between gap-md">
            <div className="flex flex-col gap-xs">
              <span className="material-symbols-outlined text-accent-gold text-[28px]" aria-hidden="true">
                auto_awesome
              </span>
              <h3 className="font-headline text-title-sm text-ink">Take the 60-Second Mood Quiz</h3>
              <p className="text-body-sm text-secondary">
                Tell us what atmosphere and pacing you&apos;re craving next for three tailored bookseller
                picks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('curated')}
              className="h-[40px] px-md inline-flex items-center justify-center bg-primary text-on-primary rounded-md text-label-sm font-semibold hover:opacity-90 w-fit"
            >
              Start Mood Quiz →
            </button>
          </article>
        </section>
      </main>
    </div>
  );
}
