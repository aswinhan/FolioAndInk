import { useStore } from '../context/StoreContext';

export function Footer() {
  const { openInfoModal } = useStore();

  return (
    <footer className="bg-surface-subtle border-t border-border mt-xl pb-20 md:pb-0">
      <div className="max-w-[1280px] mx-auto px-4 md:px-lg py-xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg pb-xl border-b border-border">
          <div className="flex items-center gap-md">
            <span className="material-symbols-outlined text-primary text-[28px] shrink-0" aria-hidden="true">
              local_shipping
            </span>
            <div>
              <p className="text-label-lg text-ink">Free shipping above ₹499</p>
              <p className="text-body-sm text-secondary">
                Dispatched in eco-friendly kraft mailers across India
              </p>
            </div>
          </div>
          <div className="flex items-center gap-md">
            <span className="material-symbols-outlined text-primary text-[28px] shrink-0" aria-hidden="true">
              verified
            </span>
            <div>
              <p className="text-label-lg text-ink">100% Authentic Publisher Editions</p>
              <p className="text-body-sm text-secondary">
                Sourced directly from independent &amp; global presses
              </p>
            </div>
          </div>
          <div className="flex items-center gap-md">
            <span className="material-symbols-outlined text-primary text-[28px] shrink-0" aria-hidden="true">
              assignment_return
            </span>
            <div>
              <p className="text-label-lg text-ink">Easy 7-Day Returns</p>
              <p className="text-body-sm text-secondary">
                No-questions replacement for damaged corners or print defects
              </p>
            </div>
          </div>
        </div>

        <div className="pt-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-md text-body-sm text-secondary">
          <p>© 2026 Folio &amp; Ink Booksellers Pvt. Ltd. · Independent Online Bookshop</p>
          <div className="flex items-center gap-lg flex-wrap">
            <button
              type="button"
              onClick={() =>
                openInfoModal({
                  title: 'Plain-Language Privacy Notice (DPDP Act)',
                  subtitle: 'Effective January 2026 · Folio & Ink Booksellers Pvt. Ltd.',
                  body: [
                    'We collect only your name, delivery address, email, and phone number strictly to pack, dispatch, and deliver your books.',
                    'Optional WhatsApp courier alerts and curated newsletter emails are off by default and require explicit opt-in.',
                    'You may export or erase your saved Reading Shelf and address at any time from Reader Account Hub → Privacy & Consent.',
                  ],
                })
              }
              className="hover:text-primary"
            >
              Privacy Notice
            </button>
            <button
              type="button"
              onClick={() =>
                openInfoModal({
                  title: 'Grievance Officer & Reader Care',
                  subtitle: 'Consumer Protection (E-Commerce) Rules Compliance',
                  body: [
                    'Grievance Officer: Kavya Raghavan · Folio & Ink Booksellers Pvt. Ltd., 24 Church Street, Bengaluru 560001.',
                    'Email: care@folioandink.in · Phone: +91 80 4120 8890 (Mon–Sat, 9:30 AM – 6:30 PM IST).',
                    'Every damaged parcel or print defect is acknowledged within 24 hours and replaced within 7 days.',
                  ],
                })
              }
              className="hover:text-primary"
            >
              Grievance Officer
            </button>
            <button
              type="button"
              onClick={() =>
                openInfoModal({
                  title: 'Legal & Tax Disclosures',
                  subtitle: 'GST & Publisher Imprint Details',
                  body: [
                    'Printed Books carry 0% GST under HSN Code 4901. Digital E-books carry 5% GST where applicable.',
                    'All hardcover and paperback editions are 100% authentic publisher-sourced printings with full ISBN-13 provenance.',
                  ],
                })
              }
              className="hover:text-primary"
            >
              Legal Disclosures
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
