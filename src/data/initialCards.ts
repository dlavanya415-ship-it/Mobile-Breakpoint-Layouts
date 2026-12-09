import type { FieldCard } from '../types/card';

export const INITIAL_CARDS: FieldCard[] = [
  {
    id: 'card-1',
    title: 'Verify 44px touch targets on narrow viewports',
    summary:
      'Audit primary buttons, category tabs, and card controls at 375px width so thumb taps never clip.',
    category: 'task',
    completed: false,
    createdAt: 'Today',
  },
  {
    id: 'card-2',
    title: 'Compare hover vs coarse pointer CSS states',
    summary:
      'Fine pointers elevate cards on hover while touch screens switch to immediate press scaling on active.',
    category: 'research',
    completed: false,
    createdAt: 'Today',
  },
  {
    id: 'card-3',
    title: 'Keep pan-y touch-action on swipeable cards',
    summary:
      'Allows vertical page scrolling without fighting horizontal gesture detection on touch devices.',
    category: 'reference',
    completed: true,
    createdAt: 'Yesterday',
  },
  {
    id: 'card-4',
    title: 'Test tablet two-column wrap at 640px',
    summary:
      'Check grid spacing and form alignment as the workspace expands from single-column to tablet.',
    category: 'reminder',
    completed: false,
    createdAt: 'Yesterday',
  },
  {
    id: 'card-5',
    title: 'Enforce accessible form alerts on submit',
    summary:
      'Pair role="alert" messages with aria-invalid and clear guidance for empty, short, or invalid inputs.',
    category: 'reference',
    completed: false,
    createdAt: '2 days ago',
  },
  {
    id: 'card-6',
    title: 'Review desktop three-column deck balance',
    summary:
      'Ensure composer sidebar and card grid align cleanly above 1024px without horizontal overflow.',
    category: 'task',
    completed: false,
    createdAt: '3 days ago',
  },
];
