export type EditionFormat = 'Paperback' | 'Hardcover' | 'E-book' | 'Audiobook' | 'Box Set';

export type ReadingMood =
  | 'Atmospheric'
  | 'Fast-Paced'
  | 'Thought-Provoking'
  | 'Hopeful'
  | 'Dark & Twisty'
  | 'Cozy'
  | 'Literary';

export type ReadingPace = 'Slow' | 'Medium' | 'Fast';

export type ShelfStatus = 'reading' | 'tbr' | 'read' | 'dnf';

export type AppRoute =
  | 'home'
  | 'catalog'
  | 'book'
  | 'author'
  | 'curated'
  | 'checkout'
  | 'confirmation'
  | 'shelf';

export interface EditionOption {
  format: EditionFormat;
  label: string;
  price: number;
  mrp: number;
  stockStatus: string;
  stockTone: 'success' | 'warning' | 'primary';
}

export interface BookGalleryItem {
  label: string;
  url: string;
  alt: string;
}

export interface BookReview {
  id: string;
  author: string;
  verified: boolean;
  rating: number;
  comment: string;
  date: string;
}

export interface Book {
  id: string;
  title: string;
  authorId: string;
  authorName: string;
  translator?: string;
  coverUrl: string;
  gallery?: BookGalleryItem[];
  badge?: string;
  badgeTone?: 'primary' | 'gold';
  category: 'Fiction' | 'Non-Fiction' | 'Indian Writing' | 'Classics';
  subCategory: string;
  moods: ReadingMood[];
  pace: ReadingPace;
  pages: number;
  language: string;
  isTranslation?: boolean;
  rating: number;
  reviewCount: number;
  defaultFormat: EditionFormat;
  price: number;
  mrp: number;
  editions: EditionOption[];
  inStock: boolean;
  publishedYear: number;
  isbn13: string;
  publisher: string;
  editionNote: string;
  binding: string;
  dimensions: string;
  weight: string;
  seriesName?: string;
  seriesNumber?: number;
  seriesTotal?: number;
  staffPickQuote?: string;
  staffCurator?: string;
  synopsis: string[];
  booksellerNote?: {
    curatorName: string;
    curatorRole: string;
    curatorAvatar: string;
    quote: string;
  };
  contentWarnings: { level: string; label: string; tone: 'secondary' | 'warning' | 'success' }[];
  sampleChapter: {
    chapterLabel: string;
    chapterTitle: string;
    paragraphs: string[];
  };
  reviews: BookReview[];
  shelvesSection: ('bestsellers' | 'staff-picks' | 'translated')[];
}

export interface Author {
  id: string;
  name: string;
  avatarUrl: string;
  spotlightLabel: string;
  bio: string;
  awards: string[];
  seriesName?: string;
  seriesSubtitle?: string;
  knownFor: string;
  bookCountInStore: number;
}

export interface CuratedList {
  id: string;
  title: string;
  description: string;
  curatorName: string;
  curatorAvatar: string;
  curatorType: 'Bookseller Picks' | 'Guest Authors';
  bookCount: number;
  bookIds: string[];
  moodFilter?: ReadingMood;
  categoryFilter?: string;
}

export interface BagItem {
  id: string;
  bookId: string;
  title: string;
  authorName: string;
  coverUrl: string;
  format: EditionFormat | 'Accessory';
  price: number;
  quantity: number;
  isEbook?: boolean;
}

export interface ShelfEntry {
  bookId: string;
  status: ShelfStatus;
  currentPage: number;
  totalPages: number;
  notesCount: number;
  userRating?: number;
  savedLabel?: string;
}

export interface OrderRecord {
  id: string;
  date: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  pincode: string;
  shippingMethod: string;
  paymentMethod: string;
  items: BagItem[];
  subtotal: number;
  shippingFee: number;
  codFee: number;
  giftWrapFee: number;
  discount: number;
  gstAmount: number;
  total: number;
  estimatedDelivery: string;
  statusStep: 1 | 2 | 3 | 4; // 1 Packed, 2 Shipped, 3 Out Today, 4 Delivered
  whatsappOptIn: boolean;
  newsletterOptIn: boolean;
}
