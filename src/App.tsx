import { useEffect, useRef, useState } from 'react';
import { INITIAL_CARDS } from './data/initialCards';
import { CardComposer } from './components/CardComposer';
import { CardGrid, type FilterValue } from './components/CardGrid';
import { Header } from './components/Header';
import {
  detectPointerProfile,
  resolveBreakpoint,
  type BreakpointInfo,
  type PointerProfile,
} from './lib/breakpoints';
import type { CardCategory, FieldCard } from './types/card';

const STORAGE_KEY = 'fieldboard.cards.v1';

function loadStoredCards(): FieldCard[] {
  if (typeof window === 'undefined') return INITIAL_CARDS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_CARDS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as FieldCard[];
    }
    return INITIAL_CARDS;
  } catch {
    return INITIAL_CARDS;
  }
}

export default function App() {
  const [cards, setCards] = useState<FieldCard[]>(loadStoredCards);
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [announcement, setAnnouncement] = useState<string | null>(null);
  const [lastRemoved, setLastRemoved] = useState<{
    card: FieldCard;
    index: number;
  } | null>(null);

  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024,
  );
  const [pointerProfile, setPointerProfile] = useState<PointerProfile>(() =>
    detectPointerProfile(),
  );

  const titleInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [cards]);

  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
      setPointerProfile(detectPointerProfile());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const breakpoint: BreakpointInfo = resolveBreakpoint(viewportWidth);

  const handleFocusComposer = () => {
    titleInputRef.current?.focus();
    titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleAddCard = (payload: {
    title: string;
    summary: string;
    category: CardCategory;
  }) => {
    const newCard: FieldCard = {
      id: `card-${Date.now()}`,
      title: payload.title,
      summary: payload.summary,
      category: payload.category,
      completed: false,
      createdAt: 'Just now',
    };
    setCards((prev) => [newCard, ...prev]);
    setLastRemoved(null);
    setAnnouncement(`Added "${newCard.title}" to the board.`);
  };

  const handleToggleComplete = (id: string, viaSwipe = false) => {
    setCards((prev) =>
      prev.map((card) => {
        if (card.id !== id) return card;
        const nextCompleted = !card.completed;
        setLastRemoved(null);
        setAnnouncement(
          `${nextCompleted ? 'Completed' : 'Reopened'} "${card.title}"${
            viaSwipe ? ' via right swipe.' : '.'
          }`,
        );
        return { ...card, completed: nextCompleted };
      }),
    );
  };

  const handleRemoveCard = (id: string, viaSwipe = false) => {
    setCards((prev) => {
      const index = prev.findIndex((c) => c.id === id);
      if (index === -1) return prev;
      const target = prev[index];
      setLastRemoved({ card: target, index });
      setAnnouncement(
        `Removed "${target.title}"${viaSwipe ? ' via left swipe.' : '.'}`,
      );
      return prev.filter((c) => c.id !== id);
    });
  };

  const handleUndoRemove = () => {
    if (!lastRemoved) return;
    setCards((prev) => {
      const copy = [...prev];
      const insertAt = Math.min(lastRemoved.index, copy.length);
      copy.splice(insertAt, 0, lastRemoved.card);
      return copy;
    });
    setAnnouncement(`Restored "${lastRemoved.card.title}".`);
    setLastRemoved(null);
  };

  const handleResetDeck = () => {
    setCards(INITIAL_CARDS);
    setActiveFilter('all');
    setLastRemoved(null);
    setAnnouncement('Restored the starter field cards.');
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#f7f8fa] text-slate-900">
      <Header onNewCardClick={handleFocusComposer} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        <section
          id="breakpoints-section"
          aria-labelledby="hero-heading"
          className="space-y-6"
        >
          <div className="max-w-3xl">
            <h1
              id="hero-heading"
              className="font-display text-[clamp(1.85rem,3.6vw,2.75rem)] font-bold leading-[1.12] tracking-tight text-slate-900 [text-wrap:balance]"
            >
              Adaptive cards built for thumb reach and fine pointers
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Single-column layout under 640px with 44px touch targets, expanding to
              two columns on tablet and three columns on desktop with pointer-aware
              hover and horizontal swipe gestures.
            </p>
          </div>

          <div
            aria-label="Active viewport and pointer profile"
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
              <p className="text-xs font-medium text-slate-500">Active Breakpoint</p>
              <p
                data-testid="active-breakpoint-label"
                className="mt-1 font-display text-lg font-semibold text-slate-900"
              >
                {breakpoint.label}
              </p>
              <p className="mt-1 font-mono-tabular text-xs text-slate-600">
                {viewportWidth}px · {breakpoint.range} · {breakpoint.columns}{' '}
                {breakpoint.columns === 1 ? 'column' : 'columns'}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
              <p className="text-xs font-medium text-slate-500">Pointer Adaptation</p>
              <p
                data-testid="active-pointer-label"
                className="mt-1 font-display text-lg font-semibold text-slate-900"
              >
                {pointerProfile.interactionMode === 'hover-fine'
                  ? 'Hover + Fine Pointer'
                  : 'Coarse Touch Mode'}
              </p>
              <p className="mt-1 text-xs text-slate-600">{pointerProfile.summary}</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
              <p className="text-xs font-medium text-slate-500">Touch Ergonomics</p>
              <p className="mt-1 font-display text-lg font-semibold text-slate-900">
                {breakpoint.touchTargetPx}px minimum target
              </p>
              <p className="mt-1 font-mono-tabular text-xs text-slate-600">
                touch-action: pan-y · swipe &gt;= 56px
              </p>
            </div>
          </div>
        </section>

        <section className="adaptive-workspace">
          <CardComposer titleInputRef={titleInputRef} onAddCard={handleAddCard} />
          <CardGrid
            cards={cards}
            activeFilter={activeFilter}
            breakpointName={breakpoint.name}
            announcement={announcement}
            canUndoRemove={Boolean(lastRemoved)}
            onFilterChange={setActiveFilter}
            onToggleComplete={handleToggleComplete}
            onRemove={handleRemoveCard}
            onUndoRemove={handleUndoRemove}
            onResetDeck={handleResetDeck}
          />
        </section>

        <section
          id="gestures-section"
          aria-labelledby="gestures-heading"
          className="pt-4 border-t border-slate-200"
        >
          <div className="mb-4">
            <h2
              id="gestures-heading"
              className="font-display text-xl font-semibold text-slate-900"
            >
              Responsive and gesture behavior
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="font-display text-base font-semibold text-slate-900">
                Mobile-first breakpoints
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Starts as a 1-column stack below 640px, shifts to 2 columns at
                640px, and expands into a sidebar plus 3-column grid at 1024px.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="font-display text-base font-semibold text-slate-900">
                Pointer &amp; hover media queries
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Fine-pointer mice receive card elevation on hover; touch devices
                suppress sticky hover states and apply immediate active press scale.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="font-display text-base font-semibold text-slate-900">
                Horizontal swipe gestures
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Cards keep vertical scroll smooth via pan-y while recognizing
                horizontal swipes: swipe right to toggle done, left to remove.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>Fieldboard — Mobile Breakpoint &amp; Gesture Workspace</span>
          <span>WCAG AA contrast · 44px touch hitboxes · Keyboard accessible</span>
        </div>
      </footer>
    </div>
  );
}
