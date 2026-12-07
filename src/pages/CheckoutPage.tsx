import { useState } from 'react';
import { Header } from '../components/Header';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';

type PaymentOption = 'upi' | 'card' | 'netbanking' | 'cod';
type UpiApp = 'GPay' | 'PhonePe' | 'Paytm';

export function CheckoutPage() {
  const {
    bagItems,
    bagSubtotal,
    giftWrapEnabled,
    discountAmount,
    promoCode,
    placeOrder,
    navigate,
    openInfoModal,
    readerName,
    readerEmail,
  } = useStore();

  // Step 1: Contact & Delivery
  const [editingAddress, setEditingAddress] = useState(false);
  const [customerName, setCustomerName] = useState(readerName || 'Ananya Rao');
  const [email, setEmail] = useState(readerEmail || 'ananya.rao@example.in');
  const [phone, setPhone] = useState('+91 98450 21904');
  const [address, setAddress] = useState('14 Indiranagar 100ft Rd, Bengaluru');
  const [pincode, setPincode] = useState('560038');

  // Step 2: Shipping Method
  const [editingShipping, setEditingShipping] = useState(false);
  const [shippingOption, setShippingOption] = useState<'standard' | 'express'>('standard');

  // Step 3: Payment Method
  const [paymentMethod, setPaymentMethod] = useState<PaymentOption>('upi');
  const [upiApp, setUpiApp] = useState<UpiApp>('GPay');
  const [cardNumber, setCardNumber] = useState('4532 8810 4291 0048');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvv, setCardCvv] = useState('428');
  const [netbankName, setNetbankName] = useState('HDFC Bank');

  // DPDP Compliance: ZERO pre-ticked checkboxes
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);

  const totalCount = bagItems.reduce((sum, i) => sum + i.quantity, 0);
  const isAllEbook = bagItems.length > 0 && bagItems.every((i) => i.isEbook);
  const baseShipping = bagSubtotal >= 499 || isAllEbook ? 0 : 49;
  const expressUpgrade = shippingOption === 'express' && !isAllEbook ? 79 : 0;
  const shippingFee = baseShipping + expressUpgrade;
  const codFee = paymentMethod === 'cod' ? 36 : 0;
  const giftWrapFee = giftWrapEnabled ? 49 : 0;
  const ebookSubtotal = bagItems
    .filter((i) => i.isEbook)
    .reduce((sum, i) => sum + i.price * i.quantity, 0);
  const gstAmount = Math.round(ebookSubtotal * 0.05);
  const grandTotal = Math.max(
    0,
    bagSubtotal + shippingFee + codFee + giftWrapFee - discountAmount + gstAmount
  );

  const shippingLabel =
    shippingOption === 'express'
      ? 'Express Courier (Arrives Tomorrow, Dec 08)'
      : 'Free Standard Delivery (Arrives Thu, Dec 10)';

  const paymentLabel =
    paymentMethod === 'upi'
      ? `UPI 1-Click Intent (${upiApp})`
      : paymentMethod === 'card'
      ? 'Credit / Debit Card'
      : paymentMethod === 'netbanking'
      ? `NetBanking (${netbankName})`
      : 'Cash on Delivery';

  const handleCheckoutSubmit = () => {
    if (!customerName.trim() || !email.trim() || !address.trim() || !/^\d{6}$/.test(pincode.trim())) {
      setFormError('Please enter a valid recipient name, email, street address, and 6-digit pincode.');
      setEditingAddress(true);
      return;
    }
    setFormError(null);
    placeOrder({
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      pincode: pincode.trim(),
      shippingMethod: shippingLabel,
      paymentMethod: paymentLabel,
      codFee,
      whatsappOptIn,
      newsletterOptIn,
    });
    navigate('confirmation');
  };

  if (bagItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-neutral">
        <Header variant="checkout" />
        <main className="flex-1 max-w-[640px] w-full mx-auto px-4 py-2xl flex flex-col items-center justify-center text-center gap-md">
          <span className="material-symbols-outlined text-primary text-[48px]" aria-hidden="true">
            shopping_bag
          </span>
          <h1 className="font-headline text-headline-lg text-ink">Your reading bag is empty</h1>
          <p className="text-body-md text-secondary">
            Add an independent press paperback, hardcover, or box set to continue to guest checkout.
          </p>
          <div className="flex items-center gap-sm pt-sm">
            <button
              type="button"
              onClick={() => navigate('catalog')}
              className="h-[44px] px-lg bg-primary text-on-primary rounded-md text-label-lg hover:opacity-90"
            >
              Browse Curated Books
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="h-[44px] px-lg bg-surface text-ink border border-border rounded-md text-label-lg hover:bg-surface-subtle"
            >
              Return Home
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-neutral">
      {/* Desktop Minimalist Distraction-Free Checkout Header */}
      <div className="hidden md:block">
        <Header variant="checkout" />
      </div>

      {/* Mobile Minimalist Checkout Header (matches Mobile_Express_UPI_Checkout.html) */}
      <header className="md:hidden bg-surface border-b border-border sticky top-0 z-30 px-md py-sm flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('home')}
          aria-label="Back to store"
          className="w-[40px] h-[40px] inline-flex items-center justify-center rounded-md text-ink hover:bg-surface-subtle"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex items-center gap-xs">
          <span className="material-symbols-outlined text-primary text-[18px]" aria-hidden="true">
            lock
          </span>
          <span className="font-headline text-title-sm text-ink">Express Checkout</span>
        </div>
        <span className="w-[40px]" />
      </header>

      {/* DESKTOP ONE-PAGE ACCORDION GUEST CHECKOUT */}
      <main className="hidden md:block flex-1 max-w-[1280px] w-full mx-auto px-lg py-2xl">
        <div className="grid grid-cols-12 gap-2xl items-start">
          {/* Left Column (7/12): 3 Accordion Steps */}
          <div className="col-span-7 flex flex-col gap-md">
            <h1 className="font-headline text-headline-lg text-ink mb-xs">Guest Checkout</h1>

            {formError && (
              <div
                role="alert"
                className="bg-surface border border-danger text-danger rounded-md p-md text-body-sm font-medium"
              >
                {formError}
              </div>
            )}

            {/* Step 1: Contact & Delivery */}
            <section className="bg-surface border border-border rounded-md p-md">
              {!editingAddress ? (
                <div className="flex items-center justify-between gap-md">
                  <div className="flex items-start gap-sm">
                    <span className="material-symbols-outlined text-success text-[20px] mt-xs" aria-hidden="true">
                      check_circle
                    </span>
                    <div>
                      <h2 className="text-label-lg text-ink">1. Contact &amp; Delivery</h2>
                      <p className="text-body-sm text-secondary">
                        {customerName} · {address} {pincode} · {phone}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingAddress(true)}
                    className="text-label-sm text-primary font-semibold hover:underline shrink-0"
                  >
                    Edit
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-md">
                  <div className="flex items-center justify-between border-b border-border pb-sm">
                    <h2 className="text-title-sm text-ink">1. Contact &amp; Delivery</h2>
                    <button
                      type="button"
                      onClick={() => setEditingAddress(false)}
                      className="text-label-sm text-primary font-semibold hover:underline"
                    >
                      Save &amp; Collapse
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-sm">
                    <div>
                      <label htmlFor="chk-name" className="block text-label-sm text-secondary mb-xs">
                        Full Name
                      </label>
                      <input
                        id="chk-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full h-[40px] px-sm bg-neutral border border-border rounded-md text-body-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-email" className="block text-label-sm text-secondary mb-xs">
                        Receipt Email
                      </label>
                      <input
                        id="chk-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-[40px] px-sm bg-neutral border border-border rounded-md text-body-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <label htmlFor="chk-addr" className="block text-label-sm text-secondary mb-xs">
                        Street Address &amp; Landmark
                      </label>
                      <input
                        id="chk-addr"
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full h-[40px] px-sm bg-neutral border border-border rounded-md text-body-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-pin" className="block text-label-sm text-secondary mb-xs">
                        Pincode
                      </label>
                      <input
                        id="chk-pin"
                        type="text"
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                        className="w-full h-[40px] px-sm bg-neutral border border-border rounded-md font-mono text-body-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-phone" className="block text-label-sm text-secondary mb-xs">
                        Mobile (for Courier Handoff)
                      </label>
                      <input
                        id="chk-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full h-[40px] px-sm bg-neutral border border-border rounded-md font-mono text-body-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Step 2: Shipping Method */}
            <section className="bg-surface border border-border rounded-md p-md">
              {!editingShipping ? (
                <div className="flex items-center justify-between gap-md">
                  <div className="flex items-start gap-sm">
                    <span className="material-symbols-outlined text-success text-[20px] mt-xs" aria-hidden="true">
                      check_circle
                    </span>
                    <div>
                      <h2 className="text-label-lg text-ink">2. Shipping Method</h2>
                      <p className="text-body-sm text-secondary">{shippingLabel}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingShipping(true)}
                    className="text-label-sm text-primary font-semibold hover:underline shrink-0"
                  >
                    Edit
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-sm">
                  <div className="flex items-center justify-between border-b border-border pb-sm">
                    <h2 className="text-title-sm text-ink">2. Shipping Method</h2>
                    <button
                      type="button"
                      onClick={() => setEditingShipping(false)}
                      className="text-label-sm text-primary font-semibold hover:underline"
                    >
                      Confirm
                    </button>
                  </div>
                  <label
                    className={`flex items-center justify-between p-sm rounded-md border cursor-pointer ${
                      shippingOption === 'standard' ? 'border-primary bg-neutral' : 'border-border bg-surface'
                    }`}
                  >
                    <span className="flex items-center gap-sm">
                      <input
                        type="radio"
                        name="ship-opt"
                        checked={shippingOption === 'standard'}
                        onChange={() => setShippingOption('standard')}
                        className="text-primary focus:ring-primary"
                      />
                      <span className="text-body-sm text-ink">
                        Standard Kraft Mailer (Arrives Thu, Dec 10)
                      </span>
                    </span>
                    <span className="text-label-sm font-semibold text-success tabular-nums">
                      {baseShipping === 0 ? 'FREE' : `₹${baseShipping}`}
                    </span>
                  </label>
                  <label
                    className={`flex items-center justify-between p-sm rounded-md border cursor-pointer ${
                      shippingOption === 'express' ? 'border-primary bg-neutral' : 'border-border bg-surface'
                    }`}
                  >
                    <span className="flex items-center gap-sm">
                      <input
                        type="radio"
                        name="ship-opt"
                        checked={shippingOption === 'express'}
                        onChange={() => setShippingOption('express')}
                        className="text-primary focus:ring-primary"
                      />
                      <span className="text-body-sm text-ink">
                        Express Air Courier (Arrives Tomorrow, Dec 08)
                      </span>
                    </span>
                    <span className="text-label-sm font-semibold text-ink tabular-nums">+₹79</span>
                  </label>
                </div>
              )}
            </section>

            {/* Step 3: Expanded Active Step — Payment */}
            <section className="bg-surface border border-border rounded-md p-lg flex flex-col gap-md">
              <div className="flex items-center justify-between border-b border-border pb-sm">
                <h2 className="text-title-sm text-ink">3. Payment Method</h2>
                <span className="font-mono text-label-mono text-secondary">INR (₹)</span>
              </div>

              <div className="flex flex-col gap-sm">
                {/* Option 1: UPI 1-Click Intent */}
                <div
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-md rounded-md cursor-pointer transition-colors ${
                    paymentMethod === 'upi'
                      ? 'bg-neutral border-2 border-primary'
                      : 'bg-surface border border-border hover:bg-neutral'
                  }`}
                >
                  <label className="flex items-start gap-md cursor-pointer">
                    <input
                      type="radio"
                      name="payment-desktop"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className="mt-xs text-primary focus:ring-primary"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-sm flex-wrap">
                        <span className="text-label-lg text-ink">UPI 1-Click Intent — GPay, PhonePe, Paytm</span>
                        <span className="px-sm py-xs bg-surface-subtle text-primary rounded-pill text-label-sm font-semibold">
                          Recommended · Instant
                        </span>
                      </div>
                      <p className="text-body-sm text-secondary mt-xs">
                        Approve securely in your UPI app with zero extra fees.
                      </p>
                      {paymentMethod === 'upi' && (
                        <div className="flex items-center gap-xs pt-sm">
                          {(['GPay', 'PhonePe', 'Paytm'] as UpiApp[]).map((app) => (
                            <button
                              key={app}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setUpiApp(app);
                              }}
                              className={`h-[32px] px-md rounded-pill text-label-sm font-medium border transition-colors ${
                                upiApp === app
                                  ? 'bg-primary text-on-primary border-primary'
                                  : 'bg-surface text-ink border-border hover:bg-surface-subtle'
                              }`}
                            >
                              {app}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </label>
                </div>

                {/* Option 2: Credit / Debit Card */}
                <div
                  onClick={() => setPaymentMethod('card')}
                  className={`p-md rounded-md flex flex-col gap-md cursor-pointer transition-colors ${
                    paymentMethod === 'card'
                      ? 'bg-neutral border-2 border-primary'
                      : 'bg-surface border border-border hover:bg-neutral'
                  }`}
                >
                  <label className="flex items-center gap-md cursor-pointer">
                    <input
                      type="radio"
                      name="payment-desktop"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="text-primary focus:ring-primary"
                    />
                    <span className="text-label-lg text-ink">Credit / Debit Card</span>
                  </label>
                  <div className="pl-lg grid grid-cols-12 gap-sm">
                    <div className="col-span-6">
                      <label htmlFor="card-num" className="block text-label-sm text-secondary mb-xs">
                        Card Number
                      </label>
                      <input
                        id="card-num"
                        type="text"
                        value={cardNumber}
                        onFocus={() => setPaymentMethod('card')}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full h-[40px] px-sm bg-surface border border-border rounded-md font-mono text-body-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div className="col-span-3">
                      <label htmlFor="card-exp" className="block text-label-sm text-secondary mb-xs">
                        Expiry
                      </label>
                      <input
                        id="card-exp"
                        type="text"
                        value={cardExpiry}
                        onFocus={() => setPaymentMethod('card')}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full h-[40px] px-sm bg-surface border border-border rounded-md font-mono text-body-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div className="col-span-3">
                      <label htmlFor="card-cvv" className="block text-label-sm text-secondary mb-xs">
                        CVV
                      </label>
                      <input
                        id="card-cvv"
                        type="password"
                        value={cardCvv}
                        onFocus={() => setPaymentMethod('card')}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full h-[40px] px-sm bg-surface border border-border rounded-md font-mono text-body-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Option 3: NetBanking */}
                <div
                  onClick={() => setPaymentMethod('netbanking')}
                  className={`p-md rounded-md cursor-pointer transition-colors ${
                    paymentMethod === 'netbanking'
                      ? 'bg-neutral border-2 border-primary'
                      : 'bg-surface border border-border hover:bg-neutral'
                  }`}
                >
                  <label className="flex items-center gap-md cursor-pointer">
                    <input
                      type="radio"
                      name="payment-desktop"
                      checked={paymentMethod === 'netbanking'}
                      onChange={() => setPaymentMethod('netbanking')}
                      className="text-primary focus:ring-primary"
                    />
                    <span className="text-label-lg text-ink">
                      NetBanking (HDFC, ICICI, SBI, Axis &amp; 40+ banks)
                    </span>
                  </label>
                  {paymentMethod === 'netbanking' && (
                    <div className="pl-lg pt-sm">
                      <select
                        aria-label="Select NetBanking bank"
                        value={netbankName}
                        onChange={(e) => setNetbankName(e.target.value)}
                        className="h-[40px] px-sm bg-surface border border-border rounded-md text-body-sm text-ink focus:border-primary focus:outline-none"
                      >
                        <option value="HDFC Bank">HDFC Bank</option>
                        <option value="ICICI Bank">ICICI Bank</option>
                        <option value="State Bank of India">State Bank of India</option>
                        <option value="Axis Bank">Axis Bank</option>
                        <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Option 4: Cash on Delivery */}
                <label
                  onClick={() => setPaymentMethod('cod')}
                  className={`flex items-start gap-md p-md rounded-md cursor-pointer transition-colors ${
                    paymentMethod === 'cod'
                      ? 'bg-neutral border-2 border-primary'
                      : 'bg-surface border border-border hover:bg-neutral'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment-desktop"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-xs text-primary focus:ring-primary"
                  />
                  <div>
                    <span className="text-label-lg text-ink">Cash on Delivery</span>
                    <p className="text-body-sm text-secondary">
                      ₹36 COD handling fee · Quick WhatsApp confirmation required
                    </p>
                  </div>
                </label>
              </div>

              {/* Plain-Language DPDP Compliance Consent Block (ZERO Pre-Ticked Checkboxes) */}
              <div className="bg-surface-subtle border border-border rounded-md p-md flex flex-col gap-sm mt-xs">
                <span className="font-mono text-label-mono text-primary uppercase">
                  Communication Preferences (Optional)
                </span>
                <label className="flex items-start gap-sm text-body-sm text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={whatsappOptIn}
                    onChange={(e) => setWhatsappOptIn(e.target.checked)}
                    className="mt-xs rounded-sm border-border text-primary focus:ring-primary"
                  />
                  <span>Send me courier delivery alerts on WhatsApp</span>
                </label>
                <label className="flex items-start gap-sm text-body-sm text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newsletterOptIn}
                    onChange={(e) => setNewsletterOptIn(e.target.checked)}
                    className="mt-xs rounded-sm border-border text-primary focus:ring-primary"
                  />
                  <span>Email me curated book picks and author release alerts</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    openInfoModal({
                      title: 'Plain-Language Privacy Notice (DPDP Act)',
                      subtitle: 'Zero dark patterns · Explicit opt-in only',
                      body: [
                        'Your delivery details are used strictly to dispatch your parcel and send your GST tax receipt.',
                        'WhatsApp courier alerts and curated email dispatches are completely optional and never pre-checked.',
                        'You can change or delete your consent preferences anytime from My Shelf → Privacy & Consent.',
                      ],
                    })
                  }
                  className="text-label-sm text-primary underline w-fit text-left"
                >
                  Read our Plain-Language Privacy Notice
                </button>
              </div>

              {/* Full-Width Terracotta CTA */}
              <button
                type="button"
                onClick={handleCheckoutSubmit}
                className="w-full h-[48px] inline-flex items-center justify-center gap-sm bg-tertiary text-on-tertiary rounded-md text-label-lg hover:opacity-90"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  lock
                </span>
                <span className="tabular-nums">Pay ₹{grandTotal.toLocaleString('en-IN')} Securely</span>
              </button>
            </section>
          </div>

          {/* Right Sticky Order Summary Card (5/12) */}
          <aside className="col-span-5 bg-surface border border-border rounded-lg p-lg sticky top-8 flex flex-col gap-md">
            <h2 className="font-headline text-title-sm text-ink border-b border-border pb-sm">
              Order Summary ({totalCount} {totalCount === 1 ? 'item' : 'books'})
            </h2>

            <div className="flex flex-col gap-sm">
              {bagItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-sm">
                  <div className="flex items-center gap-sm min-w-0">
                    <div className="w-[44px] aspect-[2/3] shrink-0 rounded-sm overflow-hidden border border-border">
                      <SafeImage
                        src={item.coverUrl}
                        alt={item.title}
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-headline text-body-sm font-semibold text-ink truncate">
                        {item.title}
                      </p>
                      <p className="text-label-sm text-secondary">
                        {item.format} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-body-sm font-semibold text-ink tabular-nums shrink-0">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-md flex flex-col gap-xs text-body-sm">
              <div className="flex justify-between">
                <span className="text-secondary">Subtotal</span>
                <span className="text-ink tabular-nums">₹{bagSubtotal.toLocaleString('en-IN')}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between">
                  <span className="text-success">Promo ({promoCode})</span>
                  <span className="text-success tabular-nums font-medium">
                    -₹{discountAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              {giftWrapFee > 0 && (
                <div className="flex justify-between">
                  <span className="text-secondary">Kraft Gift Wrap</span>
                  <span className="text-ink tabular-nums">₹{giftWrapFee}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-secondary">
                  {shippingOption === 'express' ? 'Express Courier' : 'Standard Delivery'}
                </span>
                <span
                  className={`tabular-nums font-medium ${
                    shippingFee === 0 ? 'text-success' : 'text-ink'
                  }`}
                >
                  {shippingFee === 0 ? '₹0 (Free)' : `₹${shippingFee}`}
                </span>
              </div>
              {codFee > 0 && (
                <div className="flex justify-between">
                  <span className="text-secondary">COD Handling Fee</span>
                  <span className="text-ink tabular-nums">₹{codFee}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-secondary">
                  GST ({gstAmount > 0 ? '5% on E-books' : 'Printed Books HSN 4901'})
                </span>
                <span className="text-ink tabular-nums">₹{gstAmount}</span>
              </div>
              <div className="flex justify-between items-baseline pt-sm mt-xs border-t border-border">
                <span className="text-title-sm text-ink font-semibold">Total</span>
                <span className="font-headline text-headline-md text-ink tabular-nums">
                  ₹{grandTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="bg-surface-subtle border border-border rounded-md p-sm flex items-center gap-sm text-label-sm text-ink">
              <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">
                verified_user
              </span>
              <span>7-Day Damaged-Book Replacement Guarantee</span>
            </div>

            <p className="text-label-sm text-secondary">
              Need delivery assistance? Your phone number is used strictly for courier handoff &amp; optional alerts.
            </p>
          </aside>
        </div>
      </main>

      {/* MOBILE EXPRESS UPI CHECKOUT (matches Mobile_Express_UPI_Checkout.html) */}
      <main className="md:hidden flex-1 px-md py-md flex flex-col gap-md pb-24 max-w-[480px] w-full mx-auto">
        {/* Collapsible Order Summary Pill at Top */}
        <details className="bg-surface-subtle border border-border rounded-md p-sm">
          <summary className="flex items-center justify-between cursor-pointer list-none text-label-lg text-ink tabular-nums">
            <span className="inline-flex items-center gap-xs">
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                shopping_bag
              </span>
              <span>
                {totalCount} {totalCount === 1 ? 'book' : 'books'} · ₹{grandTotal.toLocaleString('en-IN')}
              </span>
            </span>
            <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
              expand_more
            </span>
          </summary>
          <div className="pt-sm mt-sm border-t border-border flex flex-col gap-xs text-body-sm">
            {bagItems.map((item) => (
              <div key={item.id} className="flex justify-between gap-sm">
                <span className="text-secondary truncate">
                  {item.title} ({item.format}) × {item.quantity}
                </span>
                <span className="text-ink tabular-nums shrink-0">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </details>

        {/* Saved Delivery Address Card */}
        <section className="bg-surface border border-border rounded-md p-md flex flex-col gap-sm">
          <div className="flex items-start justify-between gap-sm">
            <div className="flex flex-col gap-xs">
              <span className="font-mono text-label-mono text-primary uppercase">Delivering to</span>
              <p className="text-label-lg text-ink">
                {customerName} · {pincode}
              </p>
              <p className="text-body-sm text-secondary">
                {address} · {baseShipping === 0 ? 'Free by Thu, Dec 10' : 'Standard by Thu, Dec 10'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingAddress(!editingAddress)}
              className="text-label-sm text-primary font-semibold shrink-0"
            >
              {editingAddress ? 'Done' : 'Change'}
            </button>
          </div>
          {editingAddress && (
            <div className="pt-sm border-t border-border flex flex-col gap-sm">
              <input
                type="text"
                aria-label="Recipient name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full Name"
                className="w-full h-[40px] px-sm bg-neutral border border-border rounded-md text-body-sm"
              />
              <input
                type="text"
                aria-label="Delivery address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street Address"
                className="w-full h-[40px] px-sm bg-neutral border border-border rounded-md text-body-sm"
              />
              <div className="grid grid-cols-2 gap-sm">
                <input
                  type="text"
                  aria-label="Pincode"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Pincode"
                  className="h-[40px] px-sm bg-neutral border border-border rounded-md font-mono text-body-sm"
                />
                <input
                  type="tel"
                  aria-label="Phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone"
                  className="h-[40px] px-sm bg-neutral border border-border rounded-md font-mono text-body-sm"
                />
              </div>
            </div>
          )}
        </section>

        {/* Fastest Checkout: Pay via UPI App */}
        <section className="bg-surface border border-border rounded-md p-md flex flex-col gap-sm">
          <div className="flex items-center justify-between">
            <h1 className="text-label-lg text-ink">Fastest Checkout: Pay via UPI App</h1>
            <span className="px-sm py-xs bg-surface-subtle text-primary rounded-pill text-label-sm font-medium">
              Instant
            </span>
          </div>

          <div className="grid grid-cols-3 gap-sm pt-xs">
            {(
              [
                { app: 'GPay' as UpiApp, icon: 'account_balance_wallet' },
                { app: 'PhonePe' as UpiApp, icon: 'qr_code_2' },
                { app: 'Paytm' as UpiApp, icon: 'payments' },
              ]
            ).map(({ app, icon }) => {
              const selected = paymentMethod === 'upi' && upiApp === app;
              return (
                <button
                  key={app}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setPaymentMethod('upi');
                    setUpiApp(app);
                  }}
                  className={`py-md px-sm rounded-md flex flex-col items-center gap-xs transition-colors ${
                    selected
                      ? 'bg-neutral border-2 border-primary'
                      : 'bg-surface border border-border'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[24px] ${
                      selected ? 'text-primary' : 'text-secondary'
                    }`}
                    aria-hidden="true"
                  >
                    {icon}
                  </span>
                  <span className={`text-label-sm text-ink ${selected ? 'font-semibold' : 'font-medium'}`}>
                    {app}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Expandable Card & COD Options */}
        <section className="flex flex-col gap-xs">
          <details
            open={paymentMethod === 'card'}
            onToggle={(e) => {
              if ((e.target as HTMLDetailsElement).open) setPaymentMethod('card');
            }}
            className="bg-surface border border-border rounded-md p-md"
          >
            <summary className="flex items-center justify-between cursor-pointer list-none text-body-sm font-medium text-ink">
              <span>Credit / Debit Card</span>
              <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
                expand_more
              </span>
            </summary>
            <div className="pt-sm mt-sm border-t border-border flex flex-col gap-sm">
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => {
                  setPaymentMethod('card');
                  setCardNumber(e.target.value);
                }}
                placeholder="Card number"
                className="w-full h-[40px] px-sm bg-neutral border border-border rounded-md font-mono text-body-sm"
              />
              <div className="grid grid-cols-2 gap-sm">
                <input
                  type="text"
                  value={cardExpiry}
                  onChange={(e) => {
                    setPaymentMethod('card');
                    setCardExpiry(e.target.value);
                  }}
                  placeholder="MM/YY"
                  className="h-[40px] px-sm bg-neutral border border-border rounded-md font-mono text-body-sm"
                />
                <input
                  type="password"
                  value={cardCvv}
                  onChange={(e) => {
                    setPaymentMethod('card');
                    setCardCvv(e.target.value);
                  }}
                  placeholder="CVV"
                  className="h-[40px] px-sm bg-neutral border border-border rounded-md font-mono text-body-sm"
                />
              </div>
            </div>
          </details>

          <details
            open={paymentMethod === 'cod'}
            onToggle={(e) => {
              if ((e.target as HTMLDetailsElement).open) setPaymentMethod('cod');
              else if (paymentMethod === 'cod') setPaymentMethod('upi');
            }}
            className="bg-surface border border-border rounded-md p-md"
          >
            <summary className="flex items-center justify-between cursor-pointer list-none text-body-sm font-medium text-ink">
              <span>Cash on Delivery (+₹36 handling fee)</span>
              <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
                expand_more
              </span>
            </summary>
            <p className="text-label-sm text-secondary pt-sm mt-sm border-t border-border">
              Quick WhatsApp confirmation required before dispatch.
            </p>
          </details>
        </section>

        {/* Two Separate Unchecked DPDP Consent Toggles */}
        <section className="bg-surface-subtle border border-border rounded-md p-md flex flex-col gap-sm">
          <span className="font-mono text-label-mono text-primary uppercase">Optional Preferences</span>
          <label className="flex items-start gap-sm text-body-sm text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={whatsappOptIn}
              onChange={(e) => setWhatsappOptIn(e.target.checked)}
              className="mt-xs rounded-sm border-border text-primary focus:ring-primary"
            />
            <span>Send me courier delivery alerts on WhatsApp</span>
          </label>
          <label className="flex items-start gap-sm text-body-sm text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={newsletterOptIn}
              onChange={(e) => setNewsletterOptIn(e.target.checked)}
              className="mt-xs rounded-sm border-border text-primary focus:ring-primary"
            />
            <span>Email me curated book recommendation picks</span>
          </label>
        </section>
      </main>

      {/* Mobile Sticky Bottom Terracotta CTA */}
      <footer className="md:hidden sticky bottom-0 z-30 bg-surface border-t border-border p-md">
        <button
          type="button"
          onClick={handleCheckoutSubmit}
          className="w-full h-[48px] inline-flex items-center justify-center gap-sm bg-tertiary text-on-tertiary rounded-md text-label-lg font-semibold tabular-nums hover:opacity-90"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            lock
          </span>
          <span>
            Pay ₹{grandTotal.toLocaleString('en-IN')}{' '}
            {paymentMethod === 'upi' ? `via ${upiApp}` : paymentMethod === 'cod' ? '(COD)' : 'Securely'}
          </span>
        </button>
      </footer>
    </div>
  );
}
