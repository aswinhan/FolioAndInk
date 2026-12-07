import { useStore } from '../context/StoreContext';
import { Book } from '../types';
import { SafeImage } from './SafeImage';

interface BookCardProps {
  book: Book;
  showQuickAdd?: boolean;
  showStaffQuote?: boolean;
  showTranslator?: boolean;
  showBookmark?: boolean;
}

export function BookCard({
  book,
  showQuickAdd = false,
  showStaffQuote = false,
  showTranslator = false,
  showBookmark = true,
}: BookCardProps) {
  const { navigate, addToBag, toggleTbr, isOnShelf } = useStore();
  const saved = isOnShelf(book.id);

  return (
    <article
      onClick={() => navigate('book', { bookId: book.id })}
      className="group bg-surface border border-border rounded-md p-md flex flex-col gap-sm h-full cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(28,25,23,0.08)]"
    >
      <div className="relative aspect-[2/3] w-full rounded-sm overflow-hidden border border-border bg-surface-subtle shadow-[0_6px_16px_rgba(28,25,23,0.12)]">
        <SafeImage
          src={book.coverUrl}
          alt={`${book.title} cover`}
          fallbackTitle={book.title}
          className="w-full h-full object-cover"
        />

        {book.badge && (
          <span
            className={`font-mono text-label-mono text-on-primary px-sm py-xs rounded-sm absolute top-sm left-sm ${
              book.badgeTone === 'gold' ? 'bg-accent-gold' : 'bg-primary'
            }`}
          >
            {book.badge}
          </span>
        )}

        {showBookmark && (
          <button
            type="button"
            aria-label={saved ? `Remove ${book.title} from shelf` : `Save ${book.title} to TBR shelf`}
            onClick={(e) => {
              e.stopPropagation();
              toggleTbr(book.id);
            }}
            className={`absolute top-sm right-sm w-[32px] h-[32px] rounded-full bg-surface border border-border flex items-center justify-center transition-colors ${
              saved ? 'text-primary' : 'text-secondary hover:text-primary'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[18px] ${saved ? 'material-symbols-filled' : ''}`}
              aria-hidden="true"
            >
              {saved ? 'bookmark' : 'bookmark_border'}
            </span>
          </button>
        )}

        {showQuickAdd && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addToBag(book.id, book.defaultFormat, true);
            }}
            className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-150 absolute bottom-sm left-sm right-sm h-[36px] bg-tertiary text-on-tertiary rounded-md text-label-sm font-semibold shadow-sm"
          >
            Quick Add +
          </button>
        )}
      </div>

      <div className="flex flex-col gap-xs flex-1">
        <h3 className="font-headline text-title-sm text-ink line-clamp-2">{book.title}</h3>
        <p className="text-body-sm text-secondary">
          {book.authorName}
          {showTranslator && book.translator ? ` · Tr. ${book.translator}` : ''}
        </p>

        {showStaffQuote && book.staffPickQuote && (
          <p className="text-label-sm text-primary italic line-clamp-2">{book.staffPickQuote}</p>
        )}

        <div className="flex items-center justify-between pt-xs mt-auto">
          <div className="flex items-center gap-xs">
            <span
              className="material-symbols-outlined material-symbols-filled text-[16px] text-accent-gold"
              aria-hidden="true"
            >
              star
            </span>
            <span className="text-body-sm text-ink tabular-nums font-medium">{book.rating.toFixed(1)}</span>
            <span className="text-label-sm text-secondary tabular-nums">({book.reviewCount})</span>
          </div>
          <span className="text-label-sm text-primary bg-surface-subtle px-sm py-0.5 rounded-pill">
            {book.defaultFormat}
          </span>
        </div>
      </div>

      <footer className="pt-sm border-t border-border flex items-baseline justify-between gap-sm">
        <div className="flex items-baseline gap-sm">
          <span className="text-title-sm text-ink tabular-nums font-semibold">₹{book.price}</span>
          <span className="text-label-sm text-secondary line-through tabular-nums">₹{book.mrp}</span>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            addToBag(book.id, book.defaultFormat, true);
          }}
          aria-label={`Add ${book.title} to bag`}
          className="text-label-sm text-primary font-semibold hover:underline md:opacity-0 md:group-hover:opacity-100 transition-opacity"
        >
          + Bag
        </button>
      </footer>
    </article>
  );
}
