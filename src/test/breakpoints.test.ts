import { describe, expect, it } from 'vitest';
import {
  BREAKPOINT_THRESHOLDS,
  MIN_TOUCH_TARGET_PX,
  detectPointerProfile,
  resolveBreakpoint,
} from '../lib/breakpoints';

describe('resolveBreakpoint', () => {
  it('resolves mobile single-column layout below 640px', () => {
    const narrow = resolveBreakpoint(375);
    expect(narrow.name).toBe('mobile');
    expect(narrow.columns).toBe(1);
    expect(narrow.touchTargetPx).toBe(MIN_TOUCH_TARGET_PX);

    const upperEdge = resolveBreakpoint(BREAKPOINT_THRESHOLDS.tablet - 1);
    expect(upperEdge.name).toBe('mobile');
    expect(upperEdge.columns).toBe(1);
  });

  it('resolves tablet two-column layout from 640px to 1023px', () => {
    const lowerEdge = resolveBreakpoint(BREAKPOINT_THRESHOLDS.tablet);
    expect(lowerEdge.name).toBe('tablet');
    expect(lowerEdge.columns).toBe(2);

    const upperEdge = resolveBreakpoint(BREAKPOINT_THRESHOLDS.desktop - 1);
    expect(upperEdge.name).toBe('tablet');
    expect(upperEdge.columns).toBe(2);
  });

  it('resolves desktop three-column layout at 1024px and above', () => {
    const lowerEdge = resolveBreakpoint(BREAKPOINT_THRESHOLDS.desktop);
    expect(lowerEdge.name).toBe('desktop');
    expect(lowerEdge.columns).toBe(3);

    const wide = resolveBreakpoint(1440);
    expect(wide.name).toBe('desktop');
    expect(wide.columns).toBe(3);
  });

  it('falls back safely to mobile for invalid widths', () => {
    expect(resolveBreakpoint(-100).name).toBe('mobile');
    expect(resolveBreakpoint(Number.NaN).name).toBe('mobile');
  });
});

describe('detectPointerProfile', () => {
  it('detects hover and fine pointer capabilities when matched', () => {
    const profile = detectPointerProfile((query) => ({
      matches: query === '(hover: hover) and (pointer: fine)',
    }));

    expect(profile.supportsHover).toBe(true);
    expect(profile.pointerType).toBe('fine');
    expect(profile.interactionMode).toBe('hover-fine');
  });

  it('detects coarse touch mode when hover is none or pointer is coarse', () => {
    const profile = detectPointerProfile((query) => ({
      matches: query === '(hover: none), (pointer: coarse)',
    }));

    expect(profile.supportsHover).toBe(false);
    expect(profile.pointerType).toBe('coarse');
    expect(profile.interactionMode).toBe('touch-coarse');
  });
});
