import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SWIPE_MIN_DISTANCE,
  clampSwipeOffset,
  evaluateSwipeGesture,
} from '../lib/swipe';

describe('evaluateSwipeGesture', () => {
  it('detects a right swipe when horizontal movement meets threshold', () => {
    const result = evaluateSwipeGesture(
      { x: 40, y: 120 },
      { x: 40 + DEFAULT_SWIPE_MIN_DISTANCE + 10, y: 126 },
    );

    expect(result.isHorizontalSwipe).toBe(true);
    expect(result.direction).toBe('right');
    expect(result.deltaX).toBe(DEFAULT_SWIPE_MIN_DISTANCE + 10);
  });

  it('detects a left swipe when negative horizontal movement meets threshold', () => {
    const result = evaluateSwipeGesture({ x: 220, y: 100 }, { x: 140, y: 108 });

    expect(result.isHorizontalSwipe).toBe(true);
    expect(result.direction).toBe('left');
    expect(result.deltaX).toBe(-80);
  });

  it('ignores short movements below the minimum swipe distance', () => {
    const result = evaluateSwipeGesture({ x: 100, y: 100 }, { x: 130, y: 102 });

    expect(result.isHorizontalSwipe).toBe(false);
    expect(result.direction).toBe('none');
  });

  it('rejects vertical scroll gestures even with minor horizontal drift', () => {
    const result = evaluateSwipeGesture({ x: 100, y: 100 }, { x: 162, y: 180 });

    expect(result.isHorizontalSwipe).toBe(false);
    expect(result.direction).toBe('none');
  });
});

describe('clampSwipeOffset', () => {
  it('clamps positive and negative offsets within bounds', () => {
    expect(clampSwipeOffset(200, 100)).toBe(100);
    expect(clampSwipeOffset(-200, 100)).toBe(-100);
    expect(clampSwipeOffset(42, 100)).toBe(42);
    expect(clampSwipeOffset(Number.NaN, 100)).toBe(0);
  });
});
