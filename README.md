# Fieldboard — Mobile Breakpoint, Gesture & Hover Adaptation App

Fieldboard is a mobile-first web application built with HTML5, CSS3, TypeScript, React, Vite, and Vitest. It demonstrates progressive layout expansion across mobile, tablet, and desktop breakpoints alongside pointer-aware hover/touch adaptations, horizontal swipe gesture recognition, and accessible client-side form validation.

---

## 1. Responsive Breakpoints & Touch Targets

Styles in `src/index.css` and layout logic in `src/lib/breakpoints.ts` follow a mobile-first cascade:

| Breakpoint | Viewport Width | Card Grid Layout | Workspace Layout | Minimum Touch Target |
| :--- | :--- | :--- | :--- | :--- |
| **Mobile** (base) | `< 640px` | 1 column (`1fr`) | Single column stack | `44px × 44px` |
| **Tablet** | `>= 640px` | 2 columns (`repeat(2, minmax(0, 1fr))`) | Single column stack with wider padding | `44px × 44px` |
| **Desktop** | `>= 1024px` | 3 columns (`repeat(3, minmax(0, 1fr))`) | Two-column split (Composer sidebar + Card deck) | `44px × 44px` |

- Every interactive element (`button`, `input`, `select`, filter tabs, and card controls) enforces at least `44px` minimum height/width via `.touch-target` and `min-h-[44px]` to prevent accidental mis-taps on touchscreens.
- The sticky header stays compact (`52px`) to preserve vertical reading space on narrow viewports.

---

## 2. Pointer, Hover & Touch Gesture Adaptations

### CSS Media Queries (`src/index.css`)

- **Fine Pointer + Hover (`@media (hover: hover) and (pointer: fine)`)**:
  - Cards lift subtly (`translateY(-2px)`) with border and shadow emphasis on hover.
  - Navigation links animate a crisp bottom underline on hover.
  - Card swipe hints brighten on card hover.
- **Touch / Coarse Pointer (`@media (hover: none), (pointer: coarse)`)**:
  - Suppresses sticky hover effects that linger after a tap.
  - Replaces hover states with immediate `:active` tactile press feedback (`transform: scale(0.985)` on cards, `scale(0.97)` on buttons).
  - Keeps swipe hint text and action controls visible at full opacity without requiring hover.
- **Reduced Motion (`@media (prefers-reduced-motion: reduce)`)**:
  - Disables transitions and smooth scrolling when requested by the user's OS/browser preferences.

### Horizontal Swipe Gestures (`src/lib/swipe.ts`, `src/components/SwipeableCard.tsx`)

- Each card applies `touch-action: pan-y` so vertical page scrolling remains fluid while horizontal drags are tracked cleanly.
- `evaluateSwipeGesture(start, end)` detects a valid horizontal swipe only when:
  - Horizontal travel `|deltaX| >= 56px`
  - Vertical drift `|deltaY| <= 48px`
  - Horizontal motion dominates vertical motion (`|deltaX| > |deltaY| * 1.2`)
- **Swipe Right**: Toggles the card's completed/active state.
- **Swipe Left**: Removes the card and surfaces an accessible **Undo remove** button in the live status region.
- Keyboard and mouse users have equivalent `44px+` **Done/Reopen** and **Remove** buttons on every card.

---

## 3. Client-Side Input Validation Rules

Validation logic lives in `src/lib/validation.ts` and powers `src/components/CardComposer.tsx` (`<form noValidate>`):

| Field | Rules |
| :--- | :--- |
| **Title** | Required (cannot be empty or whitespace-only). Minimum `3` characters, maximum `60` characters. Allows letters, numbers, spaces, and standard punctuation (`.,!?'"():;-/&`). Rejects `<`, `>`, `{`, `}`, and unsupported symbols. |
| **Category** | Must be one of the valid categories: `task`, `research`, `reference`, or `reminder`. Empty or unknown values produce an explicit error alert. |
| **Notes (optional)** | Maximum `180` characters. Rejects `<`, `>`, `{`, `}`, and unsupported control characters. |

### Accessibility

- Errors render inside `role="alert"` regions (`aria-live="assertive"` on the summary alert) and link directly to inputs via `aria-invalid` and `aria-describedby`.
- Error states always combine color, an explicit alert icon, and descriptive guidance text.

---

## 4. Automated Unit & DOM Tests (Vitest)

Automated tests use **Vitest**, **jsdom**, and **@testing-library/react**:

- `src/test/breakpoints.test.ts` — Tests `resolveBreakpoint` across `< 640px`, `640px–1023px`, `>= 1024px`, invalid inputs, and `detectPointerProfile` for fine-hover vs coarse-touch media queries.
- `src/test/swipe.test.ts` — Tests `evaluateSwipeGesture` for left/right swipes, sub-threshold taps, vertical scroll rejection, and `clampSwipeOffset`.
- `src/test/validation.test.ts` — Tests `validateCardInput` for valid input, empty/whitespace titles, too-short/too-long titles, invalid characters, invalid/empty categories, and summary bounds.
- `src/test/app.dom.test.tsx` — DOM integration tests verifying initial form/grid rendering, breakpoint updates on window resize, accessible `role="alert"` validation errors, card creation, category filtering, and touch swipe right/left + undo behavior.

### Test Commands

```bash
# Run the full unit and DOM test suite once
npm test

# Run Vitest in watch mode during development
npm run test:watch
```

---

## 5. Running the Project Locally

### Prerequisites

- Node.js 20+ and npm

### Commands

```bash
# 1. Install dependencies
npm install

# 2. Start the development server on http://localhost:3000
npm run dev

# 3. Run type-checking
npm run lint

# 4. Run automated unit and DOM tests
npm test

# 5. Build for production
npm run build
```
