import { useMemo, useState } from 'react';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { MobileBottomNav } from '../components/InfoModal';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { BOOKS, CURATED_LISTS } from '../data/catalog';
import { ReadingMood, ReadingPace } from '../types';

const QUIZ_MOODS: ReadingMood[] = [
  'Atmospheric',
  'Hopeful',
  'Fast-Paced',
  'Thought-Provoking',
  'Cozy',
  'Dark & Twisty',
];

export function CuratedQuizPage() {
  const { navigate, addToBag, openReader } = useStore();

  // Quiz state
  const [step, setStep] = useState<number>(1); // 1..4, 5 = results
  const [pickedMoods, setPickedMoods] = useState<ReadingMood[]>(['Atmospheric', 'Hopeful']);
  const [pickedPace, setPickedPace] = useState<ReadingPace>('Medium');
  const [pickedLength, setPickedLength] = useState<'short' | 'medium' | 'epic'>('medium');
  const [pickedFormat, setPickedFormat] = useState<'Paperback' | 'Hardcover' | 'E-book'>('Paperback');

  // Curated shelf filter state
  const [shelfFilter, setShelfFilter] = useState<'All Shelves' | 'Bookseller Picks' | 'Guest Authors'>(
    'All Shelves'
  );

  const toggleQuizMood = (mood: ReadingMood) => {
    setPickedMoods((prev) => {
      if (prev.includes(mood)) return prev.filter((m) => m !== mood);
      if (prev.length >= 2) return [prev[1], mood];
      return [...prev, mood];
    });
  };

  const quizRecommendations = useMemo(() => {
    const scored = BOOKS.map((book) => {
      let score = 0;
      pickedMoods.forEach((m) => {
        if (book.moods.includes(m)) score += 3;
      });
      if (book.pace === pickedPace) score += 2;
      if (pickedLength === 'short' && book.pages < 250) score += 2;
      if (pickedLength === 'medium' && book.pages >= 250 && book.pages <= 420) score += 2;
      if (pickedLength === 'epic' && book.pages > 420) score += 2;
      if (book.editions.some((e) => e.format === pickedFormat)) score += 1;
      return { book, score };
    });

    return scored
      .sort((a, b) => b.score - a.score || b.book.rating - a.book.rating)
      .slice(0, 3)
      .map((s) => s.book);
  }, [pickedMoods, pickedPace, pickedLength, pickedFormat]);

  const filteredLists =
    shelfFilter === 'All Shelves'
      ? CURATED_LISTS
      : CURATED_LISTS.filter((l) => l.curatorType === shelfFilter);

  return (
    <div className="min-h-screen flex flex-col bg-neutral text-ink">
      <Header variant="storefront" activeNav="Curated Lists" />

      <main className="flex-1">
        {/* Split Top Feature Banner in Forest Green */}
        <section className="bg-primary text-on-primary border-b border-border">
          <div className="max-w-[1280px] mx-auto px-4 md:px-lg py-xl md:py-2xl grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-md">
              <span className="font-mono text-label-mono text-admin-sidebar-ink uppercase tracking-widest">
                PERSONALIZED MATCHMAKER
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-primary text-balance">
                Not sure what to read next? Take our 60-Second Mood &amp; Pace Quiz
              </h1>
              <p className="text-body-md text-admin-sidebar-ink max-w-prose text-pretty">
                Answer four quick questions about the atmosphere, pacing, and length you&apos;re in the mood for, and our booksellers&apos; engine will pair you with three handpicked editions.
              </p>
            </div>

            {/* Interactive 4-Step Quiz Card */}
            <div className="lg:col-span-6">
              <div className="bg-surface text-ink border border-border rounded-lg p-lg flex flex-col gap-md shadow-lg">
                <div className="flex items-center justify-between border-b border-border pb-sm">
                  <span className="font-mono text-label-mono text-primary uppercase">
                    {step <= 4 ? `Step ${step} of 4` : 'Your 3 Handpicked Matches'}
                  </span>
                  <div className="flex items-center gap-xs">
                    {[1, 2, 3, 4].map((s) => (
                      <span
                        key={s}
                        className={`w-6 h-1.5 rounded-pill transition-colors ${
                          s <= Math.min(4, step) ? 'bg-primary' : 'bg-surface-subtle'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {step === 1 && (
                  <>
                    <h2 className="font-headline text-headline-md text-ink">
                      Pick 2 moods you&apos;re craving right now
                    </h2>
                    <div className="flex flex-wrap gap-sm">
                      {QUIZ_MOODS.map((mood) => {
                        const selected = pickedMoods.includes(mood);
                        return (
                          <button
                            key={mood}
                            type="button"
                            onClick={() => toggleQuizMood(mood)}
                            className={`px-md py-sm rounded-pill text-label-sm border transition-colors ${
                              selected
                                ? 'bg-primary text-on-primary border-primary font-medium'
                                : 'bg-neutral text-ink border-border hover:bg-surface-subtle'
                            }`}
                          >
                            {mood}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between pt-sm border-t border-border">
                      <span className="text-label-sm text-secondary tabular-nums">
                        {pickedMoods.length} of 2 moods selected
                      </span>
                      <button
                        type="button"
                        disabled={pickedMoods.length === 0}
                        onClick={() => setStep(2)}
                        className="inline-flex items-center justify-center h-[44px] px-lg bg-tertiary text-on-tertiary rounded-md text-label-lg hover:opacity-90 disabled:opacity-50"
                      >
                        Next Step →
                      </button>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <h2 className="font-headline text-headline-md text-ink">
                      What reading pace feels right this week?
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm">
                      {(
                        [
                          { id: 'Slow', desc: 'Reflective, unhurried prose' },
                          { id: 'Medium', desc: 'Balanced character & plot' },
                          { id: 'Fast', desc: 'Gripping page-turners' },
                        ] as { id: ReadingPace; desc: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPickedPace(opt.id)}
                          className={`p-md rounded-md text-left border transition-colors ${
                            pickedPace === opt.id
                              ? 'bg-neutral border-2 border-primary'
                              : 'bg-surface border-border hover:bg-surface-subtle'
                          }`}
                        >
                          <p className="text-label-lg text-ink">{opt.id}</p>
                          <p className="text-label-sm text-secondary mt-xs">{opt.desc}</p>
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-sm border-t border-border">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-label-sm text-secondary hover:text-ink"
                      >
                        ← Back
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="inline-flex items-center justify-center h-[44px] px-lg bg-tertiary text-on-tertiary rounded-md text-label-lg hover:opacity-90"
                      >
                        Next Step →
                      </button>
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <h2 className="font-headline text-headline-md text-ink">
                      How long do you want to spend in this world?
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm">
                      {[
                        { id: 'short', title: 'Under 250 pp', desc: 'A weekend novella' },
                        { id: 'medium', title: '250–420 pp', desc: 'Classic full novel' },
                        { id: 'epic', title: '420+ pp', desc: 'Immersive saga' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPickedLength(opt.id as 'short' | 'medium' | 'epic')}
                          className={`p-md rounded-md text-left border transition-colors ${
                            pickedLength === opt.id
                              ? 'bg-neutral border-2 border-primary'
                              : 'bg-surface border-border hover:bg-surface-subtle'
                          }`}
                        >
                          <p className="text-label-lg text-ink">{opt.title}</p>
                          <p className="text-label-sm text-secondary mt-xs">{opt.desc}</p>
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-sm border-t border-border">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-label-sm text-secondary hover:text-ink"
                      >
                        ← Back
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="inline-flex items-center justify-center h-[44px] px-lg bg-tertiary text-on-tertiary rounded-md text-label-lg hover:opacity-90"
                      >
                        Next Step →
                      </button>
                    </div>
                  </>
                )}

                {step === 4 && (
                  <>
                    <h2 className="font-headline text-headline-md text-ink">
                      Choose your preferred reading format
                    </h2>
                    <div className="grid grid-cols-3 gap-sm">
                      {(['Paperback', 'Hardcover', 'E-book'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setPickedFormat(fmt)}
                          className={`p-md rounded-md text-center border transition-colors ${
                            pickedFormat === fmt
                              ? 'bg-neutral border-2 border-primary font-semibold'
                              : 'bg-surface border-border hover:bg-surface-subtle'
                          }`}
                        >
                          <span className="text-label-lg text-ink">{fmt}</span>
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-sm border-t border-border">
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="text-label-sm text-secondary hover:text-ink"
                      >
                        ← Back
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(5)}
                        className="inline-flex items-center justify-center h-[44px] px-lg bg-primary text-on-primary rounded-md text-label-lg hover:opacity-90"
                      >
                        Reveal My 3 Books
                      </button>
                    </div>
                  </>
                )}

                {step === 5 && (
                  <>
                    <div className="flex flex-col gap-sm">
                      {quizRecommendations.map((book) => (
                        <div
                          key={book.id}
                          className="flex items-center justify-between gap-md p-sm bg-neutral border border-border rounded-md"
                        >
                          <button
                            type="button"
                            onClick={() => navigate('book', { bookId: book.id })}
                            className="flex items-center gap-md min-w-0 flex-1 text-left"
                          >
                            <div className="w-[46px] aspect-[2/3] shrink-0 rounded-sm overflow-hidden border border-border">
                              <SafeImage
                                src={book.coverUrl}
                                alt={book.title}
                                fallbackTitle={book.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-headline text-body-md font-semibold text-ink truncate">
                                {book.title}
                              </p>
                              <p className="text-label-sm text-secondary truncate">
                                {book.authorName} · {book.moods.slice(0, 2).join(', ')}
                              </p>
                            </div>
                          </button>
                          <div className="flex items-center gap-xs shrink-0">
                            <button
                              type="button"
                              onClick={() => openReader(book.id)}
                              className="h-[34px] px-sm border border-primary text-primary rounded-md text-label-sm font-semibold hover:bg-surface"
                            >
                              Sample
                            </button>
                            <button
                              type="button"
                              onClick={() => addToBag(book.id, book.defaultFormat, true)}
                              className="h-[34px] px-md bg-tertiary text-on-tertiary rounded-md text-label-sm font-semibold hover:opacity-90 tabular-nums"
                            >
                              ₹{book.price} +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-sm border-t border-border">
                      <span className="text-label-sm text-secondary">
                        Matched for {pickedMoods.join(' & ')} · {pickedPace} Pace
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-label-sm text-primary font-semibold hover:underline"
                      >
                        Retake Quiz
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Curated Collections Editorial Grid */}
        <section className="max-w-[1280px] mx-auto px-4 md:px-lg py-xl md:py-2xl">
          <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-md mb-xl">
            <div>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink">
                Curated Reading Lists
              </h2>
              <p className="text-body-md text-secondary mt-xs">
                Themed shelves assembled by our independent booksellers and guest authors.
              </p>
            </div>
            <div className="flex items-center gap-xs flex-wrap">
              {(['All Shelves', 'Bookseller Picks', 'Guest Authors'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setShelfFilter(tab)}
                  className={`px-md py-xs rounded-pill text-label-sm border transition-colors ${
                    shelfFilter === tab
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface border-border text-ink hover:bg-surface-subtle'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg items-stretch">
            {filteredLists.map((list) => {
              const listBooks = list.bookIds
                .map((id) => BOOKS.find((b) => b.id === id))
                .filter(Boolean);
              return (
                <article
                  key={list.id}
                  className="bg-surface border border-border rounded-md p-lg flex flex-col gap-md h-full"
                >
                  <div
                    onClick={() =>
                      navigate('catalog', {
                        category: list.categoryFilter || 'Literary Fiction',
                        mood: list.moodFilter || null,
                      })
                    }
                    className="bg-surface-subtle rounded-md p-md flex items-center justify-center h-[210px] border border-border cursor-pointer"
                  >
                    <div className="flex items-end -space-x-6">
                      {listBooks[0] && (
                        <div className="w-[88px] aspect-[2/3] rounded-sm overflow-hidden border border-border shadow-[0_6px_16px_rgba(28,25,23,0.12)] -rotate-3">
                          <SafeImage
                            src={listBooks[0].coverUrl}
                            alt={listBooks[0].title}
                            fallbackTitle={listBooks[0].title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      {listBooks[1] && (
                        <div className="w-[104px] aspect-[2/3] rounded-sm overflow-hidden border border-border shadow-[0_6px_16px_rgba(28,25,23,0.12)] z-10">
                          <SafeImage
                            src={listBooks[1].coverUrl}
                            alt={listBooks[1].title}
                            fallbackTitle={listBooks[1].title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      {listBooks[2] && (
                        <div className="w-[88px] aspect-[2/3] rounded-sm overflow-hidden border border-border shadow-[0_6px_16px_rgba(28,25,23,0.12)] rotate-3">
                          <SafeImage
                            src={listBooks[2].coverUrl}
                            alt={listBooks[2].title}
                            fallbackTitle={listBooks[2].title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-xs flex-1">
                    <h3 className="font-headline text-title-sm text-ink">{list.title}</h3>
                    <p className="text-body-sm text-secondary">{list.description}</p>
                  </div>

                  <footer className="pt-md border-t border-border flex items-center justify-between gap-sm">
                    <div className="flex items-center gap-sm min-w-0">
                      <SafeImage
                        src={list.curatorAvatar}
                        alt={list.curatorName}
                        isAvatar
                        fallbackTitle={list.curatorName}
                        className="w-[36px] h-[36px] rounded-full object-cover border border-border shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-label-sm text-ink font-medium truncate">
                          {list.curatorName}
                        </p>
                        <p className="text-label-sm text-secondary tabular-nums">
                          {list.bookCount} books
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('catalog', {
                          category: list.categoryFilter || 'Literary Fiction',
                          mood: list.moodFilter || null,
                        })
                      }
                      className="h-[36px] px-md bg-surface text-primary border border-primary rounded-md text-label-sm font-semibold hover:bg-surface-subtle shrink-0"
                    >
                      Explore Shelf
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
