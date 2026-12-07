import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BOOKS } from '../data/catalog';

type ReaderTheme = 'paper' | 'sepia' | 'dark';

export function SampleReaderModal() {
  const { readerBookId, closeReader, addToBag } = useStore();
  const [theme, setTheme] = useState<ReaderTheme>('paper');
  const [fontSize, setFontSize] = useState<number>(17);
  const [pageIdx, setPageIdx] = useState<number>(0);

  if (!readerBookId) return null;

  const book = BOOKS.find((b) => b.id === readerBookId) || BOOKS[0];
  const pagesTotal = 18;
  const currentDisplayPage = Math.min(pagesTotal, 3 + pageIdx);

  const canvasClass =
    theme === 'paper'
      ? 'bg-neutral text-ink'
      : theme === 'sepia'
      ? 'bg-surface-subtle text-ink'
      : 'bg-admin-sidebar text-admin-sidebar-ink';

  const paragraphs = book.sampleChapter.paragraphs;

  return (
    <div
      onClick={closeReader}
      className="fixed inset-0 bg-ink/60 z-50 flex items-center justify-center p-4 md:p-lg"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Chapter 1 sample reader for ${book.title}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[960px] bg-neutral border border-border rounded-lg shadow-2xl flex flex-col overflow-hidden max-h-[92vh]"
      >
        {/* Slim Top Toolbar */}
        <header className="bg-surface border-b border-border px-4 md:px-lg py-sm flex items-center justify-between gap-sm md:gap-md shrink-0 flex-wrap">
          <div className="flex items-center gap-sm min-w-0">
            <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">
              auto_stories
            </span>
            <p className="text-body-sm font-semibold text-ink truncate">{book.title}</p>
            <span className="hidden sm:inline text-body-sm text-secondary truncate">
              — {book.authorName}
            </span>
          </div>

          <div className="flex items-center gap-sm md:gap-md shrink-0">
            {/* Theme Toggle: Paper / Sepia / Dark */}
            <div
              className="flex items-center bg-neutral border border-border rounded-md p-xs gap-xs"
              role="group"
              aria-label="Reading theme"
            >
              {(['paper', 'sepia', 'dark'] as ReaderTheme[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTheme(t)}
                  className={`px-sm py-xs rounded-sm text-label-sm capitalize transition-colors ${
                    theme === t
                      ? 'bg-surface text-ink font-semibold border border-border'
                      : 'text-secondary hover:text-ink'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Font Size Controls */}
            <div className="flex items-center border border-border rounded-md bg-surface">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(14, s - 1))}
                aria-label="Decrease font size"
                className="h-[32px] px-sm text-label-sm text-ink hover:bg-surface-subtle border-r border-border"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(23, s + 1))}
                aria-label="Increase font size"
                className="h-[32px] px-sm text-label-sm text-ink hover:bg-surface-subtle"
              >
                A+
              </button>
            </div>

            {/* Progress Indicator */}
            <span className="hidden lg:inline font-mono text-label-mono text-secondary tabular-nums">
              Page {currentDisplayPage} of {pagesTotal} · Sample Preview
            </span>

            {/* Close Button */}
            <button
              type="button"
              onClick={closeReader}
              aria-label="Close sample reader"
              className="w-[36px] h-[36px] inline-flex items-center justify-center rounded-md border border-border bg-surface text-ink hover:bg-surface-subtle"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </header>

        {/* Center Reading Canvas */}
        <main className={`flex-1 overflow-y-auto px-6 md:px-2xl py-xl md:py-2xl transition-colors ${canvasClass}`}>
          <article className="max-w-[640px] mx-auto flex flex-col gap-lg">
            <div
              className={`text-center pb-md border-b ${
                theme === 'dark' ? 'border-admin-sidebar-ink/20' : 'border-border'
              }`}
            >
              <span
                className={`font-mono text-label-mono uppercase tracking-widest ${
                  theme === 'dark' ? 'text-admin-sidebar-ink/75' : 'text-secondary'
                }`}
              >
                {book.sampleChapter.chapterLabel}
              </span>
              <h1 className="font-headline text-headline-lg mt-xs">{book.sampleChapter.chapterTitle}</h1>
            </div>

            <div
              style={{ fontSize: `${fontSize}px`, lineHeight: 1.72 }}
              className="font-headline flex flex-col gap-md"
            >
              {paragraphs.map((para, index) => {
                if (index === 0) {
                  const firstChar = para.charAt(0);
                  const rest = para.slice(1);
                  return (
                    <p key={index} className="text-pretty">
                      <span
                        className={`float-left font-headline text-display-lg pr-sm leading-none pt-xs ${
                          theme === 'dark' ? 'text-admin-sidebar-ink' : 'text-primary'
                        }`}
                      >
                        {firstChar}
                      </span>
                      {rest}
                    </p>
                  );
                }
                return (
                  <p key={index} className="text-pretty">
                    {para}
                  </p>
                );
              })}

              {pageIdx > 0 && (
                <p className="text-pretty italic opacity-85 pt-sm border-t border-border/30">
                  “Every courtyard keeps its own ledger of rainfall and footsteps,” Nila wrote in the margin of her notebook before folding the linen map back into its cedar case.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-md">
              <button
                type="button"
                disabled={pageIdx === 0}
                onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                className="h-[36px] px-md rounded-md border border-border bg-surface text-ink text-label-sm font-medium disabled:opacity-40"
              >
                ← Previous Page
              </button>
              <span className="font-mono text-label-mono opacity-75 tabular-nums">
                Page {currentDisplayPage} / {pagesTotal}
              </span>
              <button
                type="button"
                disabled={currentDisplayPage >= pagesTotal}
                onClick={() => setPageIdx((p) => Math.min(pagesTotal - 3, p + 1))}
                className="h-[36px] px-md rounded-md border border-border bg-surface text-ink text-label-sm font-medium disabled:opacity-40"
              >
                Next Page →
              </button>
            </div>
          </article>
        </main>

        {/* Subtle Sticky Bottom Bar */}
        <footer className="bg-surface border-t border-border px-4 md:px-lg py-md flex items-center justify-between gap-sm shrink-0">
          <div className="flex items-center gap-sm md:gap-md flex-wrap">
            <span className="text-body-sm text-secondary hidden sm:inline">Enjoying the preview?</span>
            <span className="text-body-sm font-semibold text-ink tabular-nums">
              {book.defaultFormat} ₹{book.price}
            </span>
            <span className="font-mono text-label-mono text-success">In Stock</span>
          </div>
          <button
            type="button"
            onClick={() => {
              closeReader();
              addToBag(book.id, book.defaultFormat, true);
            }}
            className="h-[40px] px-lg inline-flex items-center justify-center gap-sm bg-tertiary text-on-tertiary rounded-md text-label-lg hover:opacity-90 shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              shopping_bag
            </span>
            <span>Add to Bag</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
