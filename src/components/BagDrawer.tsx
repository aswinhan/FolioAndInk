import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { CROSS_SELL_BOOKMARK } from '../data/catalog';
import { SafeImage } from './SafeImage';

export function BagDrawer() {
  const {
    isBagOpen,
    closeBag,
    bagItems,
    totalBagCount,
    bagSubtotal,
    giftWrapEnabled,
    setGiftWrapEnabled,
    giftNote,
    setGiftNote,
    promoCode,
    applyPromoCode,
    discountAmount,
    updateBagQty,
    removeBagItem,
    addBookmarkToBag,
    navigate,
  } = useStore();

  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  if (!isBagOpen) return null;

  const freeShippingThreshold = 499;
  const remainingForFree = Math.max(0, freeShippingThreshold - bagSubtotal);
  const shippingFee = bagItems.length === 0 || remainingForFree === 0 ? 0 : 49;
  const giftFee = giftWrapEnabled ? 49 : 0;
  const progressPct = Math.min(100, Math.round((bagSubtotal / freeShippingThreshold) * 100));
  const finalTotal = Math.max(0, bagSubtotal + shippingFee + giftFee - discountAmount);

  return (
    <div onClick={closeBag} className="fixed inset-0 bg-ink/55 z-50 flex justify-end">
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        onClick={(e) => e.stopPropagation()}
        className="w-[440px] max-w-full bg-surface border-l border-border shadow-2xl flex flex-col h-full"
      >
        {/* Drawer Header */}
        <header className="px-lg py-md border-b border-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-primary text-[22px]" aria-hidden="true">
              shopping_bag
            </span>
            <h1 className="font-headline text-title-sm text-ink">Your Reading Bag</h1>
            <span className="font-mono text-label-mono text-secondary tabular-nums">
              ({totalBagCount} {totalBagCount === 1 ? 'item' : 'items'})
            </span>
          </div>
          <button
            type="button"
            onClick={closeBag}
            aria-label="Close shopping bag"
            className="w-[36px] h-[36px] inline-flex items-center justify-center rounded-md border border-border text-ink hover:bg-surface-subtle"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Forest Green Free Shipping Progress Bar */}
        <div className="px-lg py-sm bg-primary text-on-primary flex flex-col gap-xs shrink-0">
          <div className="flex items-center gap-xs text-label-sm font-medium">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {remainingForFree === 0 ? 'check_circle' : 'local_shipping'}
            </span>
            <span>
              {remainingForFree === 0
                ? "You've unlocked FREE Pan-India Shipping!"
                : `Add ₹${remainingForFree} more to unlock FREE Pan-India Shipping`}
            </span>
          </div>
          <div className="w-full h-1.5 bg-admin-sidebar rounded-pill overflow-hidden">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full bg-on-primary rounded-pill transition-all duration-300"
            />
          </div>
        </div>

        {/* Scrollable Bag Items + Gift Wrap + Cross-Sell */}
        <div className="flex-1 overflow-y-auto px-lg py-md flex flex-col gap-md">
          {bagItems.length === 0 ? (
            <div className="py-2xl text-center flex flex-col items-center gap-md">
              <span className="material-symbols-outlined text-[40px] text-secondary" aria-hidden="true">
                shopping_bag
              </span>
              <div>
                <p className="font-headline text-title-sm text-ink">Your reading bag is empty</p>
                <p className="text-body-sm text-secondary mt-xs">
                  Explore our staff picks or take the 60-second mood quiz to find your next book.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('catalog')}
                className="h-[40px] px-lg bg-primary text-on-primary rounded-md text-label-sm font-semibold"
              >
                Browse Books
              </button>
            </div>
          ) : (
            <>
              {bagItems.map((item) => (
                <article key={item.id} className="flex gap-md pb-md border-b border-border">
                  <div className="w-[64px] aspect-[2/3] shrink-0 rounded-sm overflow-hidden border border-border bg-surface-subtle">
                    <SafeImage
                      src={item.coverUrl}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-sm">
                      <div className="min-w-0">
                        <h2 className="font-headline text-body-md font-semibold text-ink truncate">
                          {item.title}
                        </h2>
                        <p className="text-label-sm text-secondary truncate">{item.authorName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBagItem(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="text-secondary hover:text-danger p-xs"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          delete_outline
                        </span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-sm">
                      <div className="flex items-center gap-sm">
                        <span className="px-sm py-0.5 rounded-pill bg-surface-subtle border border-border text-label-sm text-primary">
                          {item.format}
                        </span>
                        <div className="inline-flex items-center border border-border rounded-md bg-neutral">
                          <button
                            type="button"
                            onClick={() => updateBagQty(item.id, -1)}
                            aria-label="Decrease quantity"
                            className="w-[28px] h-[28px] text-ink hover:bg-surface-subtle text-label-sm"
                          >
                            -
                          </button>
                          <span className="w-[28px] text-center text-label-sm tabular-nums font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateBagQty(item.id, 1)}
                            aria-label="Increase quantity"
                            className="w-[28px] h-[28px] text-ink hover:bg-surface-subtle text-label-sm"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <span className="text-body-md font-semibold text-ink tabular-nums">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  </div>
                </article>
              ))}

              {/* Collapsible Optional Gift Note & Kraft Wrap */}
              <details open className="bg-neutral border border-border rounded-md p-sm">
                <summary className="flex items-center justify-between cursor-pointer list-none text-label-sm font-medium text-ink">
                  <label className="inline-flex items-center gap-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={giftWrapEnabled}
                      onChange={(e) => setGiftWrapEnabled(e.target.checked)}
                      className="rounded-sm border-border text-primary focus:ring-primary"
                    />
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                      card_giftcard
                    </span>
                    <span>Add Handwritten Gift Note &amp; Kraft Wrap (+₹49)</span>
                  </label>
                  <span className="material-symbols-outlined text-[18px] text-secondary" aria-hidden="true">
                    expand_more
                  </span>
                </summary>
                <div className="pt-sm mt-sm border-t border-border flex flex-col gap-xs">
                  <label htmlFor="gift-note" className="sr-only">
                    Gift note message
                  </label>
                  <input
                    id="gift-note"
                    type="text"
                    value={giftNote}
                    onChange={(e) => {
                      setGiftNote(e.target.value);
                      if (e.target.value && !giftWrapEnabled) setGiftWrapEnabled(true);
                    }}
                    placeholder="Write a short note for the recipient..."
                    className="w-full h-[36px] px-sm bg-surface border border-border rounded-md text-body-sm text-ink placeholder:text-secondary focus:border-primary focus:outline-none"
                  />
                </div>
              </details>

              {/* Mini Cross-Sell Card */}
              <div className="bg-surface-subtle border border-border rounded-md p-sm flex items-center justify-between gap-sm">
                <div className="flex items-center gap-sm min-w-0">
                  <SafeImage
                    src={CROSS_SELL_BOOKMARK.coverUrl}
                    alt={CROSS_SELL_BOOKMARK.title}
                    fallbackTitle="Bookmark"
                    className="w-[48px] h-[48px] rounded-sm object-cover border border-border shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-label-mono text-primary uppercase">
                      Complete your reading setup
                    </p>
                    <p className="text-body-sm font-semibold text-ink truncate">
                      {CROSS_SELL_BOOKMARK.title} ·{' '}
                      <span className="tabular-nums">₹{CROSS_SELL_BOOKMARK.price}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={addBookmarkToBag}
                  className="h-[32px] px-sm bg-surface text-primary border border-primary rounded-md text-label-sm font-semibold hover:bg-neutral shrink-0"
                >
                  + Add
                </button>
              </div>
            </>
          )}
        </div>

        {/* Upfront Cost Summary Footer */}
        <footer className="px-lg py-md bg-neutral border-t border-border flex flex-col gap-sm shrink-0">
          <div className="flex items-center justify-between text-body-sm">
            <span className="text-secondary">Subtotal</span>
            <span className="text-ink tabular-nums font-medium">₹{bagSubtotal}</span>
          </div>
          {giftFee > 0 && (
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-secondary">Kraft Gift Wrap &amp; Note</span>
              <span className="text-ink tabular-nums font-medium">₹{giftFee}</span>
            </div>
          )}
          {discountAmount > 0 && (
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-success">Promo ({promoCode})</span>
              <span className="text-success tabular-nums font-medium">-₹{discountAmount}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-body-sm">
            <span className="text-secondary">Shipping</span>
            <span className={`tabular-nums font-medium ${shippingFee === 0 ? 'text-success' : 'text-ink'}`}>
              {shippingFee === 0 ? '₹0 (Free)' : `₹${shippingFee}`}
            </span>
          </div>
          <p className="font-mono text-label-mono text-secondary">
            ₹0 GST on Printed Books HSN 4901; 5% GST on standalone E-books
          </p>

          <details className="text-label-sm">
            <summary className="text-primary hover:underline cursor-pointer">Have a promo code?</summary>
            <div className="flex flex-col gap-xs mt-xs">
              <div className="flex gap-xs">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Enter code (e.g. FOLIO10)"
                  className="flex-1 h-[36px] px-sm bg-surface border border-border rounded-md text-body-sm focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const res = applyPromoCode(promoInput);
                    setPromoFeedback(res.message);
                  }}
                  className="h-[36px] px-md bg-surface border border-border rounded-md text-label-sm font-semibold hover:bg-surface-subtle"
                >
                  Apply
                </button>
              </div>
              {promoFeedback && <span className="text-label-sm text-primary">{promoFeedback}</span>}
            </div>
          </details>

          <div className="flex items-center justify-between pt-sm border-t border-border">
            <span className="text-title-sm text-ink font-semibold">Total</span>
            <span className="font-headline text-headline-md text-ink tabular-nums">₹{finalTotal}</span>
          </div>

          <button
            type="button"
            disabled={bagItems.length === 0}
            onClick={() => navigate('checkout')}
            className="w-full h-[44px] inline-flex items-center justify-center gap-sm bg-tertiary text-on-tertiary rounded-md text-label-lg hover:opacity-90 mt-xs disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              lock
            </span>
            <span>Proceed to Secure Checkout</span>
          </button>
        </footer>
      </aside>
    </div>
  );
}
