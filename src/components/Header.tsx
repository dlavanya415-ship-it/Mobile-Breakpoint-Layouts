interface HeaderProps {
  onNewCardClick: () => void;
}

export function Header({ onNewCardClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[52px] flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Fieldboard
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#breakpoints-section"
            className="adaptive-nav-link py-2 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            Breakpoints
          </a>
          <a
            href="#compose-section"
            className="adaptive-nav-link py-2 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            Compose
          </a>
          <a
            href="#cards-section"
            className="adaptive-nav-link py-2 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            Cards
          </a>
          <a
            href="#gestures-section"
            className="adaptive-nav-link py-2 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            Gestures
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewCardClick}
            className="adaptive-btn touch-target px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Card
          </button>
        </div>
      </div>
    </header>
  );
}
