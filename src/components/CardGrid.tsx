import { RotateCcw } from 'lucide-react';
import { CATEGORY_LABELS, VALID_CATEGORIES } from '../lib/validation';
import type { BreakpointName } from '../lib/breakpoints';
import type { CardCategory, FieldCard } from '../types/card';
import { SwipeableCard } from './SwipeableCard';

export type FilterValue = 'all' | CardCategory;

interface CardGridProps {
  cards: FieldCard[];
  activeFilter: FilterValue;
  breakpointName: BreakpointName;
  announcement: string | null;
  canUndoRemove: boolean;
  onFilterChange: (nextFilter: FilterValue) => void;
  onToggleComplete: (id: string, viaSwipe?: boolean) => void;
  onRemove: (id: string, viaSwipe?: boolean) => void;
  onUndoRemove: () => void;
  onResetDeck: () => void;
}

export function CardGrid({
  cards,
  activeFilter,
  breakpointName,
  announcement,
  canUndoRemove,
  onFilterChange,
  onToggleComplete,
  onRemove,
  onUndoRemove,
  onResetDeck,
}: CardGridProps) {
  const filteredCards =
    activeFilter === 'all'
      ? cards
      : cards.filter((card) => card.category === activeFilter);

  const countFor = (filter: FilterValue) =>
    filter === 'all'
      ? cards.length
      : cards.filter((card) => card.category === filter).length;

  return (
    <section id="cards-section" aria-labelledby="cards-heading" className="min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2
            id="cards-heading"
            className="font-display text-xl font-semibold text-slate-900"
          >
            Field cards
          </h2>
          <p className="text-sm text-slate-600">
            Showing{' '}
            <span className="font-mono-tabular font-medium text-slate-900">
              {filteredCards.length}
            </span>{' '}
            of{' '}
            <span className="font-mono-tabular font-medium text-slate-900">
              {cards.length}
            </span>{' '}
            cards
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDeck}
          className="adaptive-btn touch-target self-start sm:self-auto inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Reset Demo Deck</span>
        </button>
      </div>

      <div
        role="group"
        aria-label="Filter cards by category"
        className="flex flex-wrap items-center gap-1.5 p-1.5 mb-5 bg-slate-200/70 rounded-2xl"
      >
        <button
          type="button"
          aria-pressed={activeFilter === 'all'}
          onClick={() => onFilterChange('all')}
          className={`adaptive-btn touch-target px-3.5 py-2 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${
            activeFilter === 'all'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-700 hover:text-slate-900'
          }`}
        >
          All <span className="font-mono-tabular ml-1">({countFor('all')})</span>
        </button>

        {VALID_CATEGORIES.map((category) => {
          const isActive = activeFilter === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={isActive}
              onClick={() => onFilterChange(category)}
              className={`adaptive-btn touch-target px-3.5 py-2 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {CATEGORY_LABELS[category]}{' '}
              <span className="font-mono-tabular ml-1">({countFor(category)})</span>
            </button>
          );
        })}
      </div>

      {announcement && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700"
        >
          <span>{announcement}</span>
          {canUndoRemove && (
            <button
              type="button"
              onClick={onUndoRemove}
              className="adaptive-btn touch-target px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded-lg whitespace-nowrap cursor-pointer"
            >
              Undo remove
            </button>
          )}
        </div>
      )}

      {filteredCards.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No cards in {activeFilter === 'all' ? 'this deck' : CATEGORY_LABELS[activeFilter]}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Add a new card using the form or switch back to view all cards.
          </p>
          {activeFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onFilterChange('all')}
              className="adaptive-btn touch-target mt-4 inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-xl cursor-pointer"
            >
              Show all cards
            </button>
          )}
        </div>
      ) : (
        <div
          data-testid="card-grid"
          data-breakpoint={breakpointName}
          className="adaptive-card-grid"
        >
          {filteredCards.map((card) => (
            <SwipeableCard
              key={card.id}
              card={card}
              onToggleComplete={onToggleComplete}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </section>
  );
}
