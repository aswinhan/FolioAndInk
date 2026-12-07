import React, { createContext, useContext, useEffect, useState } from 'react';
import { BOOKS, CROSS_SELL_BOOKMARK, IMAGES } from '../data/catalog';
import {
  AppRoute,
  BagItem,
  BookReview,
  EditionFormat,
  OrderRecord,
  ReadingMood,
  ShelfEntry,
  ShelfStatus,
} from '../types';

export interface InfoModalState {
  title: string;
  subtitle?: string;
  body: string[];
}

interface StoreContextValue {
  route: AppRoute;
  selectedBookId: string;
  selectedAuthorId: string;
  catalogCategory: string;
  catalogMoodFilter: ReadingMood | null;
  navigate: (route: AppRoute, opts?: { bookId?: string; authorId?: string; category?: string; mood?: ReadingMood | null }) => void;

  // Modals & Drawers
  isSearchOpen: boolean;
  openSearch: (initialQuery?: string) => void;
  closeSearch: () => void;
  searchInitialQuery: string;

  readerBookId: string | null;
  openReader: (bookId: string) => void;
  closeReader: () => void;

  isBagOpen: boolean;
  openBag: () => void;
  closeBag: () => void;

  infoModal: InfoModalState | null;
  openInfoModal: (modal: InfoModalState) => void;
  closeInfoModal: () => void;

  // Bag State
  bagItems: BagItem[];
  totalBagCount: number;
  bagSubtotal: number;
  giftWrapEnabled: boolean;
  setGiftWrapEnabled: (val: boolean) => void;
  giftNote: string;
  setGiftNote: (val: string) => void;
  promoCode: string;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  discountAmount: number;
  addToBag: (bookId: string, format?: EditionFormat, openDrawer?: boolean) => void;
  addBookmarkToBag: () => void;
  addBoxSetToBag: () => void;
  updateBagQty: (itemId: string, delta: number) => void;
  removeBagItem: (itemId: string) => void;
  clearBag: () => void;

  // Shelf & Reader Hub State
  shelfEntries: ShelfEntry[];
  toggleTbr: (bookId: string) => void;
  isOnShelf: (bookId: string) => boolean;
  getShelfStatus: (bookId: string) => ShelfStatus | null;
  setShelfStatus: (bookId: string, status: ShelfStatus) => void;
  updateReadingProgress: (bookId: string, page: number) => void;
  annualGoal: number;
  booksReadCount: number;
  setAnnualGoal: (goal: number) => void;

  // Author Follow State
  followedAuthors: string[];
  toggleFollowAuthor: (authorId: string) => void;

  // Reviews
  customReviews: Record<string, BookReview[]>;
  addBookReview: (bookId: string, review: Omit<BookReview, 'id' | 'date'>) => void;

  // Account & Orders
  readerName: string;
  readerEmail: string;
  hasAccount: boolean;
  createQuickAccount: (name?: string, email?: string) => void;
  orders: OrderRecord[];
  latestOrder: OrderRecord;
  placeOrder: (params: {
    customerName: string;
    email: string;
    phone: string;
    address: string;
    pincode: string;
    shippingMethod: string;
    paymentMethod: string;
    codFee: number;
    whatsappOptIn: boolean;
    newsletterOptIn: boolean;
  }) => OrderRecord;

  // Toast feedback
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_BAG: BagItem[] = [
  {
    id: 'architecture-of-monsoon-Paperback',
    bookId: 'architecture-of-monsoon',
    title: 'The Architecture of Monsoon',
    authorName: 'Meera Subramanian',
    coverUrl: IMAGES.coverMonsoon,
    format: 'Paperback',
    price: 499,
    quantity: 1,
  },
  {
    id: 'the-glass-banyan-Hardcover',
    bookId: 'the-glass-banyan',
    title: 'The Glass Banyan',
    authorName: 'Ananya Sen',
    coverUrl: IMAGES.coverGlassBanyan,
    format: 'Hardcover',
    price: 549,
    quantity: 1,
  },
];

const DEFAULT_SHELF: ShelfEntry[] = [
  {
    bookId: 'architecture-of-monsoon',
    status: 'reading',
    currentPage: 142,
    totalPages: 348,
    notesCount: 2,
    userRating: 4.5,
  },
  {
    bookId: 'history-of-forgotten-spices',
    status: 'reading',
    currentPage: 210,
    totalPages: 290,
    notesCount: 1,
    userRating: 5.0,
  },
  {
    bookId: 'shadows-along-the-ghats',
    status: 'tbr',
    currentPage: 0,
    totalPages: 318,
    notesCount: 0,
    savedLabel: 'Saved 3 days ago · Atmospheric',
  },
  {
    bookId: 'bombay-nocturne',
    status: 'tbr',
    currentPage: 0,
    totalPages: 242,
    notesCount: 0,
    savedLabel: 'Saved last week · Fast-Paced',
  },
  {
    bookId: 'letters-on-paper-boats',
    status: 'tbr',
    currentPage: 0,
    totalPages: 188,
    notesCount: 0,
    savedLabel: 'Saved 2 weeks ago · Cozy',
  },
  {
    bookId: 'tomb-of-sand',
    status: 'read',
    currentPage: 736,
    totalPages: 736,
    notesCount: 4,
    userRating: 4.9,
  },
  {
    bookId: 'the-salt-clock',
    status: 'dnf',
    currentPage: 94,
    totalPages: 280,
    notesCount: 1,
  },
];

const DEFAULT_ORDER: OrderRecord = {
  id: '#FI-2026-8492',
  date: 'Dec 07, 2026',
  customerName: 'Ananya Rao',
  email: 'ananya.rao@example.in',
  phone: '+91 98450 21904',
  address: '14 Indiranagar 100ft Rd, Bengaluru',
  pincode: '560038',
  shippingMethod: 'Free Standard Delivery (Arrives Thu, Dec 10)',
  paymentMethod: 'UPI 1-Click Intent (GPay)',
  items: DEFAULT_BAG,
  subtotal: 1048,
  shippingFee: 0,
  codFee: 0,
  giftWrapFee: 0,
  discount: 0,
  gstAmount: 0,
  total: 1048,
  estimatedDelivery: 'Thu, Dec 10',
  statusStep: 2,
  whatsappOptIn: false,
  newsletterOptIn: false,
};

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>('home');
  const [selectedBookId, setSelectedBookId] = useState<string>('architecture-of-monsoon');
  const [selectedAuthorId, setSelectedAuthorId] = useState<string>('meera-subramanian');
  const [catalogCategory, setCatalogCategory] = useState<string>('Literary Fiction');
  const [catalogMoodFilter, setCatalogMoodFilter] = useState<ReadingMood | null>('Atmospheric');

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState('monsoon');
  const [readerBookId, setReaderBookId] = useState<string | null>(null);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalState | null>(null);

  const [bagItems, setBagItems] = useState<BagItem[]>(() => {
    try {
      const saved = localStorage.getItem('folio_bag_v1');
      return saved ? JSON.parse(saved) : DEFAULT_BAG;
    } catch {
      return DEFAULT_BAG;
    }
  });
  const [giftWrapEnabled, setGiftWrapEnabled] = useState(false);
  const [giftNote, setGiftNote] = useState('');
  const [promoCode, setPromoCode] = useState('');

  const [shelfEntries, setShelfEntries] = useState<ShelfEntry[]>(() => {
    try {
      const saved = localStorage.getItem('folio_shelf_v1');
      return saved ? JSON.parse(saved) : DEFAULT_SHELF;
    } catch {
      return DEFAULT_SHELF;
    }
  });

  const [annualGoal, setAnnualGoal] = useState<number>(24);
  const [booksReadCount] = useState<number>(18);
  const [followedAuthors, setFollowedAuthors] = useState<string[]>([]);
  const [customReviews, setCustomReviews] = useState<Record<string, BookReview[]>>({});
  const [readerName, setReaderName] = useState('Ananya Rao');
  const [readerEmail, setReaderEmail] = useState('ananya.rao@example.in');
  const [hasAccount, setHasAccount] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([DEFAULT_ORDER]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('folio_bag_v1', JSON.stringify(bagItems));
    } catch {
      // ignore storage quota errors
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      localStorage.setItem('folio_shelf_v1', JSON.stringify(shelfEntries));
    } catch {
      // ignore
    }
  }, [shelfEntries]);

  // Global keyboard shortcuts: Cmd/Ctrl + K for Search, Escape to close modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      } else if (e.key === 'Escape') {
        if (infoModal) setInfoModal(null);
        else if (readerBookId) setReaderBookId(null);
        else if (isSearchOpen) setIsSearchOpen(false);
        else if (isBagOpen) setIsBagOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [infoModal, readerBookId, isSearchOpen, isBagOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const navigate = (
    nextRoute: AppRoute,
    opts?: { bookId?: string; authorId?: string; category?: string; mood?: ReadingMood | null }
  ) => {
    if (opts?.bookId) setSelectedBookId(opts.bookId);
    if (opts?.authorId) setSelectedAuthorId(opts.authorId);
    if (opts?.category !== undefined) setCatalogCategory(opts.category);
    if (opts?.mood !== undefined) setCatalogMoodFilter(opts.mood);
    setRoute(nextRoute);
    setIsSearchOpen(false);
    setIsBagOpen(false);
    setReaderBookId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSearch = (initialQuery = 'monsoon') => {
    setSearchInitialQuery(initialQuery);
    setIsSearchOpen(true);
  };

  const totalBagCount = bagItems.reduce((sum, i) => sum + i.quantity, 0);
  const bagSubtotal = bagItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const discountAmount = promoCode ? Math.round(bagSubtotal * 0.1) : 0;

  const applyPromoCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'MONSOON10' || normalized === 'FOLIO10' || normalized === 'READ10') {
      setPromoCode(normalized);
      return { ok: true, message: `${normalized} applied — 10% off your books` };
    }
    if (!normalized) {
      setPromoCode('');
      return { ok: false, message: 'Enter a promo code (try FOLIO10)' };
    }
    return { ok: false, message: 'Code not recognized. Try FOLIO10 for 10% off.' };
  };

  const addToBag = (bookId: string, format?: EditionFormat, openDrawer = true) => {
    const book = BOOKS.find((b) => b.id === bookId);
    if (!book) return;
    const chosenFormat = format || book.defaultFormat;
    const edition = book.editions.find((e) => e.format === chosenFormat);
    const price = edition ? edition.price : book.price;
    const itemId = `${book.id}-${chosenFormat}`;

    setBagItems((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) => (i.id === itemId ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: itemId,
          bookId: book.id,
          title: book.title,
          authorName: book.authorName,
          coverUrl: book.coverUrl,
          format: chosenFormat,
          price,
          quantity: 1,
          isEbook: chosenFormat === 'E-book',
        },
      ];
    });

    if (openDrawer) {
      setIsBagOpen(true);
    } else {
      showToast(`Added "${book.title}" (${chosenFormat}) to bag`);
    }
  };

  const addBookmarkToBag = () => {
    setBagItems((prev) => {
      const existing = prev.find((i) => i.id === CROSS_SELL_BOOKMARK.id);
      if (existing) {
        return prev.map((i) =>
          i.id === CROSS_SELL_BOOKMARK.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: CROSS_SELL_BOOKMARK.id,
          bookId: CROSS_SELL_BOOKMARK.id,
          title: CROSS_SELL_BOOKMARK.title,
          authorName: 'Folio & Ink Atelier',
          coverUrl: CROSS_SELL_BOOKMARK.coverUrl,
          format: 'Accessory',
          price: CROSS_SELL_BOOKMARK.price,
          quantity: 1,
        },
      ];
    });
    showToast('Added Brass Page Anchor Bookmark to bag');
  };

  const addBoxSetToBag = () => {
    const itemId = 'malabar-chronicles-boxset';
    setBagItems((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) => (i.id === itemId ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: itemId,
          bookId: 'architecture-of-monsoon',
          title: 'Malabar Chronicles 3-Book Box Set',
          authorName: 'Meera Subramanian',
          coverUrl: IMAGES.coverMonsoon,
          format: 'Box Set',
          price: 1229,
          quantity: 1,
        },
      ];
    });
    setIsBagOpen(true);
  };

  const updateBagQty = (itemId: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((i) => (i.id === itemId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeBagItem = (itemId: string) => {
    setBagItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const clearBag = () => setBagItems([]);

  const toggleTbr = (bookId: string) => {
    const book = BOOKS.find((b) => b.id === bookId);
    setShelfEntries((prev) => {
      const exists = prev.find((e) => e.bookId === bookId);
      if (exists) {
        showToast(`Removed "${book?.title ?? 'Book'}" from My Shelf`);
        return prev.filter((e) => e.bookId !== bookId);
      }
      showToast(`Saved "${book?.title ?? 'Book'}" to Want to Read (TBR)`);
      return [
        ...prev,
        {
          bookId,
          status: 'tbr',
          currentPage: 0,
          totalPages: book?.pages ?? 300,
          notesCount: 0,
          savedLabel: `Saved just now · ${book?.moods[0] ?? 'Literary'}`,
        },
      ];
    });
  };

  const isOnShelf = (bookId: string) => shelfEntries.some((e) => e.bookId === bookId);
  const getShelfStatus = (bookId: string) =>
    shelfEntries.find((e) => e.bookId === bookId)?.status ?? null;

  const setShelfStatus = (bookId: string, status: ShelfStatus) => {
    const book = BOOKS.find((b) => b.id === bookId);
    setShelfEntries((prev) => {
      const exists = prev.find((e) => e.bookId === bookId);
      if (exists) {
        return prev.map((e) =>
          e.bookId === bookId
            ? {
                ...e,
                status,
                currentPage: status === 'read' ? e.totalPages : e.currentPage,
              }
            : e
        );
      }
      return [
        ...prev,
        {
          bookId,
          status,
          currentPage: status === 'read' ? book?.pages ?? 300 : 0,
          totalPages: book?.pages ?? 300,
          notesCount: 0,
          savedLabel: `Saved just now · ${book?.moods[0] ?? 'Literary'}`,
        },
      ];
    });
    const labels: Record<ShelfStatus, string> = {
      reading: 'Currently Reading',
      tbr: 'Want to Read (TBR)',
      read: 'Read',
      dnf: 'Did Not Finish',
    };
    showToast(`Moved "${book?.title ?? 'Book'}" to ${labels[status]}`);
  };

  const updateReadingProgress = (bookId: string, page: number) => {
    setShelfEntries((prev) =>
      prev.map((e) =>
        e.bookId === bookId
          ? { ...e, currentPage: Math.max(0, Math.min(page, e.totalPages)) }
          : e
      )
    );
  };

  const toggleFollowAuthor = (authorId: string) => {
    setFollowedAuthors((prev) => {
      const following = prev.includes(authorId);
      if (following) {
        showToast('Unfollowed author release alerts');
        return prev.filter((id) => id !== authorId);
      }
      showToast('Following author for new releases & signed editions');
      return [...prev, authorId];
    });
  };

  const addBookReview = (bookId: string, review: Omit<BookReview, 'id' | 'date'>) => {
    const newRev: BookReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: 'Reviewed on Dec 07, 2026',
    };
    setCustomReviews((prev) => ({
      ...prev,
      [bookId]: [newRev, ...(prev[bookId] || [])],
    }));
    showToast('Thank you! Your verified reader review has been published.');
  };

  const createQuickAccount = (name?: string, email?: string) => {
    if (name) setReaderName(name);
    if (email) setReaderEmail(email);
    setHasAccount(true);
    showToast('Your Reading Shelf & address have been saved!');
    navigate('shelf');
  };

  const placeOrder: StoreContextValue['placeOrder'] = (params) => {
    const giftWrapFee = giftWrapEnabled ? 49 : 0;
    const shippingFee = bagSubtotal >= 499 || bagItems.every((i) => i.isEbook) ? 0 : 49;
    const ebookSubtotal = bagItems
      .filter((i) => i.isEbook)
      .reduce((sum, i) => sum + i.price * i.quantity, 0);
    const gstAmount = Math.round(ebookSubtotal * 0.05);
    const total = Math.max(0, bagSubtotal + shippingFee + params.codFee + giftWrapFee - discountAmount + gstAmount);

    const newOrder: OrderRecord = {
      id: `#FI-2026-${Math.floor(8490 + Math.random() * 100)}`,
      date: 'Dec 07, 2026',
      customerName: params.customerName,
      email: params.email,
      phone: params.phone,
      address: params.address,
      pincode: params.pincode,
      shippingMethod: params.shippingMethod,
      paymentMethod: params.paymentMethod,
      items: [...bagItems],
      subtotal: bagSubtotal,
      shippingFee,
      codFee: params.codFee,
      giftWrapFee,
      discount: discountAmount,
      gstAmount,
      total,
      estimatedDelivery: 'Thu, Dec 10',
      statusStep: 2,
      whatsappOptIn: params.whatsappOptIn,
      newsletterOptIn: params.newsletterOptIn,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setReaderName(params.customerName);
    setReaderEmail(params.email);
    setBagItems([]);
    setGiftWrapEnabled(false);
    setGiftNote('');
    setPromoCode('');
    return newOrder;
  };

  return (
    <StoreContext.Provider
      value={{
        route,
        selectedBookId,
        selectedAuthorId,
        catalogCategory,
        catalogMoodFilter,
        navigate,
        isSearchOpen,
        openSearch,
        closeSearch: () => setIsSearchOpen(false),
        searchInitialQuery,
        readerBookId,
        openReader: (id) => setReaderBookId(id),
        closeReader: () => setReaderBookId(null),
        isBagOpen,
        openBag: () => setIsBagOpen(true),
        closeBag: () => setIsBagOpen(false),
        infoModal,
        openInfoModal: (m) => setInfoModal(m),
        closeInfoModal: () => setInfoModal(null),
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
        addToBag,
        addBookmarkToBag,
        addBoxSetToBag,
        updateBagQty,
        removeBagItem,
        clearBag,
        shelfEntries,
        toggleTbr,
        isOnShelf,
        getShelfStatus,
        setShelfStatus,
        updateReadingProgress,
        annualGoal,
        booksReadCount,
        setAnnualGoal,
        followedAuthors,
        toggleFollowAuthor,
        customReviews,
        addBookReview,
        readerName,
        readerEmail,
        hasAccount,
        createQuickAccount,
        orders,
        latestOrder: orders[0],
        placeOrder,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
