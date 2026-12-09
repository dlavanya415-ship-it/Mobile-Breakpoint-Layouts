import {
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
} from 'react';
import { Check, RotateCcw, Trash2 } from 'lucide-react';
import { clampSwipeOffset, evaluateSwipeGesture, type SwipePoint } from '../lib/swipe';
import { CATEGORY_LABELS } from '../lib/validation';
import type { FieldCard } from '../types/card';

interface SwipeableCardProps {
  card: FieldCard;
  onToggleComplete: (id: string, viaSwipe?: boolean) => void;
  onRemove: (id: string, viaSwipe?: boolean) => void;
}

export function SwipeableCard({
  card,
  onToggleComplete,
  onRemove,
}: SwipeableCardProps) {
  const startPointRef = useRef<SwipePoint | null>(null);
  const gestureSourceRef = useRef<'touch' | 'pointer' | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const beginGesture = (point: SwipePoint, source: 'touch' | 'pointer') => {
    startPointRef.current = point;
    gestureSourceRef.current = source;
    setIsDragging(true);
  };

  const moveGesture = (point: SwipePoint) => {
    if (!startPointRef.current) return;
    const deltaX = point.x - startPointRef.current.x;
    const deltaY = point.y - startPointRef.current.y;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      setDragOffset(clampSwipeOffset(deltaX));
    }
  };

  const endGesture = (point: SwipePoint) => {
    if (!startPointRef.current) return;
    const evaluation = evaluateSwipeGesture(startPointRef.current, point);

    startPointRef.current = null;
    gestureSourceRef.current = null;
    setIsDragging(false);
    setDragOffset(0);

    if (evaluation.direction === 'right') {
      onToggleComplete(card.id, true);
    } else if (evaluation.direction === 'left') {
      onRemove(card.id, true);
    }
  };

  const cancelGesture = () => {
    startPointRef.current = null;
    gestureSourceRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  const handleTouchStart = (event: ReactTouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    beginGesture({ x: touch.clientX, y: touch.clientY }, 'touch');
  };

  const handleTouchMove = (event: ReactTouchEvent<HTMLElement>) => {
    if (gestureSourceRef.current !== 'touch') return;
    const touch = event.touches[0];
    if (!touch) return;
    moveGesture({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchEnd = (event: ReactTouchEvent<HTMLElement>) => {
    if (gestureSourceRef.current !== 'touch') return;
    const touch = event.changedTouches[0];
    if (!touch) {
      cancelGesture();
      return;
    }
    endGesture({ x: touch.clientX, y: touch.clientY });
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') return;
    if ((event.target as HTMLElement).closest('button')) return;
    beginGesture({ x: event.clientX, y: event.clientY }, 'pointer');
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (gestureSourceRef.current !== 'pointer') return;
    moveGesture({ x: event.clientX, y: event.clientY });
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    if (gestureSourceRef.current !== 'pointer') return;
    endGesture({ x: event.clientX, y: event.clientY });
  };

  const swipeHintText =
    dragOffset > 28
      ? card.completed
        ? 'Release to reopen'
        : 'Release to complete'
      : dragOffset < -28
        ? 'Release to remove'
        : null;

  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div
        aria-hidden="true"
        className={`absolute inset-0 flex items-center justify-between px-5 rounded-2xl transition-colors ${
          dragOffset > 20
            ? 'bg-emerald-50 text-emerald-800'
            : dragOffset < -20
              ? 'bg-rose-50 text-rose-800'
              : 'bg-slate-100 text-slate-500'
        }`}
      >
        <span className="text-xs font-semibold tracking-tight">
          {dragOffset > 16 ? (card.completed ? 'Reopen' : 'Complete') : ''}
        </span>
        <span className="text-xs font-semibold tracking-tight">
          {dragOffset < -16 ? 'Remove' : ''}
        </span>
      </div>

      <article
        data-testid={`field-card-${card.id}`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={cancelGesture}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={cancelGesture}
        style={{ transform: `translateX(${dragOffset}px)` }}
        className={`swipe-card relative rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
          isDragging ? 'is-dragging' : ''
        } ${
          card.completed
            ? 'bg-slate-50 border-slate-200'
            : 'bg-white border-slate-200'
        }`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="font-medium text-slate-700">
              {CATEGORY_LABELS[card.category]}
            </span>
            <span aria-hidden="true">·</span>
            <span>{card.createdAt}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                card.completed ? 'font-medium text-emerald-700' : 'text-slate-500'
              }
            >
              {card.completed ? 'Completed' : 'Active'}
            </span>
          </div>

          <h3
            className={`font-display text-base font-semibold leading-snug ${
              card.completed ? 'line-through text-slate-500' : 'text-slate-900'
            }`}
          >
            {card.title}
          </h3>

          {card.summary && (
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {card.summary}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <span className="fine-pointer-hint text-xs text-slate-500 truncate">
            {swipeHintText ?? 'Swipe right to toggle · left to remove'}
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleComplete(card.id, false)}
              aria-label={
                card.completed
                  ? `Reopen ${card.title}`
                  : `Mark ${card.title} complete`
              }
              className={`adaptive-btn touch-target inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl whitespace-nowrap cursor-pointer ${
                card.completed
                  ? 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              {card.completed ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Reopen</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Done</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onRemove(card.id, false)}
              aria-label={`Remove ${card.title}`}
              className="adaptive-btn touch-target inline-flex items-center justify-center p-2 text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl cursor-pointer"
            >
              <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
