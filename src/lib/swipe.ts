export interface SwipePoint {
  x: number;
  y: number;
}

export type SwipeDirection = 'left' | 'right' | 'none';

export interface SwipeOptions {
  minDistance?: number;
  maxVerticalDrift?: number;
}

export interface SwipeEvaluation {
  direction: SwipeDirection;
  deltaX: number;
  deltaY: number;
  distance: number;
  isHorizontalSwipe: boolean;
}

export const DEFAULT_SWIPE_MIN_DISTANCE = 56;
export const DEFAULT_SWIPE_MAX_VERTICAL_DRIFT = 48;

export function evaluateSwipeGesture(
  start: SwipePoint,
  end: SwipePoint,
  options: SwipeOptions = {},
): SwipeEvaluation {
  const minDistance = options.minDistance ?? DEFAULT_SWIPE_MIN_DISTANCE;
  const maxVerticalDrift = options.maxVerticalDrift ?? DEFAULT_SWIPE_MAX_VERTICAL_DRIFT;

  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);

  const isHorizontalSwipe =
    absX >= minDistance && absY <= maxVerticalDrift && absX > absY * 1.2;

  if (!isHorizontalSwipe) {
    return {
      direction: 'none',
      deltaX,
      deltaY,
      distance: absX,
      isHorizontalSwipe: false,
    };
  }

  return {
    direction: deltaX > 0 ? 'right' : 'left',
    deltaX,
    deltaY,
    distance: absX,
    isHorizontalSwipe: true,
  };
}

export function clampSwipeOffset(deltaX: number, maxOffset = 112): number {
  if (!Number.isFinite(deltaX)) {
    return 0;
  }
  return Math.max(-maxOffset, Math.min(maxOffset, deltaX));
}
