import { useEffect, useState } from 'react';
import { Github, Menu, Moon, Sun, X } from 'lucide-react';

interface NavbarProps {
  onNavigate?: (sectionId: string) => void;
}

const THEME_STORAGE_KEY = 'ai_yt_theme';

const NAV_LINKS = [
  { label: 'Chatbot', href: '#chatbot' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

function getInitialDarkTheme(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Ignore storage access errors
  }
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

export function Navbar({ onNavigate }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => getInitialDarkTheme());

  useEffect(() => {
    document.body.classList.toggle('dark-theme', isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const handleToggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.body.classList.toggle('dark-theme', nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextDark ? 'dark' : 'light');
    } catch {
      // Ignore storage access errors
    }
  };

  const handleLinkClick = (href: string) => {
    setMobileMenuOpen(false);
    if (onNavigate) {
      onNavigate(href.replace('#', ''));
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E4E7]/80 bg-[#FAFAFA]/78 backdrop-blur-md dark:border-[#273449]/80 dark:bg-[#0B1120]/78">
      <div className="mx-auto flex h-[62px] max-w-[1160px] items-center justify-between gap-3 sm:gap-8 px-3 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={() => handleLinkClick('#home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[13px] sm:text-[15px] font-bold tracking-tight text-[#09090B] dark:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#93C5FD] focus-visible:outline-offset-2 rounded-md"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_3px_0_#1d4ed8]"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="7 4 20 12 7 20 7 4" />
            </svg>
          </span>
          <span className="font-display">AI YouTube Search</span>
        </a>

        {/* Zone 2: Minimal Single-line Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => handleLinkClick(item.href)}
              className="whitespace-nowrap shrink-0 text-sm font-medium text-[#52525B] dark:text-[#CBD5E1] transition-colors duration-150 hover:text-[#09090B] dark:hover:text-[#93C5FD] focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#93C5FD] focus-visible:outline-offset-4 rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme Toggle, GitHub Icon Link & Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            id="themeToggleBtn"
            type="button"
            onClick={handleToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            title="Toggle Dark / Light Mode"
            className="pill-3d rounded-full border border-[#D4D4D8] bg-white px-2.5 py-1.5 sm:px-3.5 text-[11px] sm:text-xs font-semibold text-[#09090B] hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#93C5FD] dark:hover:text-[#93C5FD] focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#93C5FD] focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            )}
            <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          <a
            href="https://github.com/ashishkothapalli2408/rilora-ai-youtube-chatbot"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              window.open(
                'https://github.com/ashishkothapalli2408/rilora-ai-youtube-chatbot',
                '_blank',
                'noopener,noreferrer'
              );
            }}
            aria-label="View project on GitHub"
            title="GitHub Repository"
            className="btn-3d-secondary inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-[#D4D4D8] bg-white text-[#52525B] hover:border-[#A1A1AA] hover:text-[#09090B] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:border-[#64748B] dark:hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#93C5FD] focus-visible:outline-offset-2 shrink-0"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="btn-3d-secondary inline-flex md:hidden h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-[#D4D4D8] bg-white text-[#09090B] hover:bg-[#F4F4F5] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-[#334155] focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#93C5FD] shrink-0"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#E4E4E7] bg-white dark:border-[#273449] dark:bg-[#111827] px-4 py-2.5 space-y-1"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => handleLinkClick(item.href)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[#52525B] dark:text-[#CBD5E1] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
