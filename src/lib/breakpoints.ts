export type BreakpointName = 'mobile' | 'tablet' | 'desktop';

export const BREAKPOINT_THRESHOLDS = {
  tablet: 640,
  desktop: 1024,
} as const;

export const MIN_TOUCH_TARGET_PX = 44;

export interface BreakpointInfo {
  name: BreakpointName;
  label: string;
  range: string;
  columns: 1 | 2 | 3;
  touchTargetPx: number;
}

export interface PointerProfile {
  supportsHover: boolean;
  pointerType: 'fine' | 'coarse';
  interactionMode: 'hover-fine' | 'touch-coarse';
  summary: string;
}

export function resolveBreakpoint(width: number): BreakpointInfo {
  const safeWidth = Number.isFinite(width) && width >= 0 ? width : 375;

  if (safeWidth >= BREAKPOINT_THRESHOLDS.desktop) {
    return {
      name: 'desktop',
      label: 'Desktop',
      range: '>= 1024px',
      columns: 3,
      touchTargetPx: MIN_TOUCH_TARGET_PX,
    };
  }

  if (safeWidth >= BREAKPOINT_THRESHOLDS.tablet) {
    return {
      name: 'tablet',
      label: 'Tablet',
      range: '640px - 1023px',
      columns: 2,
      touchTargetPx: MIN_TOUCH_TARGET_PX,
    };
  }

  return {
    name: 'mobile',
    label: 'Mobile',
    range: '< 640px',
    columns: 1,
    touchTargetPx: MIN_TOUCH_TARGET_PX,
  };
}

export type MatchMediaLike = (query: string) => { matches: boolean };

export function detectPointerProfile(matchMediaFn?: MatchMediaLike): PointerProfile {
  const queryFn =
    matchMediaFn ??
    (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia.bind(window)
      : undefined);

  if (!queryFn) {
    return {
      supportsHover: false,
      pointerType: 'coarse',
      interactionMode: 'touch-coarse',
      summary: 'Touch press feedback (coarse pointer fallback)',
    };
  }

  const hoverFine = queryFn('(hover: hover) and (pointer: fine)').matches;
  const touchCoarse = queryFn('(hover: none), (pointer: coarse)').matches;

  if (hoverFine && !touchCoarse) {
    return {
      supportsHover: true,
      pointerType: 'fine',
      interactionMode: 'hover-fine',
      summary: 'Hover elevation active (fine pointer)',
    };
  }

  return {
    supportsHover: false,
    pointerType: 'coarse',
    interactionMode: 'touch-coarse',
    summary: 'Coarse touch press feedback (no hover)',
  };
}
