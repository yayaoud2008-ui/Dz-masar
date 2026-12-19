import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CalligraphyLogo } from './CalligraphyLogo.tsx';

export type RoutePath =
  | { page: 'story' }
  | { page: 'drops' }
  | { page: 'drop'; slug: string }
  | { page: 'product'; slug: string }
  | { page: 'order'; slug: string; size?: 'S' | 'M' | 'L' | 'XL' }
  | { page: 'confirmation' }
  | { page: 'contact' }
  | { page: 'admin' }
  | { page: 'notfound' };

interface HeaderProps {
  currentPage: RoutePath['page'];
  onNavigate: (path: string) => void;
}

// Strict 3-zone Top Bar Contract: [Brand wordmark] — [Concise nav links] — [1 Primary CTA]
export function Header({ currentPage, onNavigate }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'القصة', path: '/', active: currentPage === 'story' },
    {
      label: 'الدروب',
      path: '/drops',
      active:
        currentPage === 'drops' ||
        currentPage === 'drop' ||
        currentPage === 'product' ||
        currentPage === 'order',
    },
    { label: 'تواصل', path: '/contact', active: currentPage === 'contact' },
  ];

  const handleLink = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-16 transition-all duration-300 ${
          scrolled || currentPage !== 'story'
            ? 'border-b theme-divider backdrop-blur-md'
            : 'border-b border-transparent'
        }`}
        style={{
          backgroundColor:
            scrolled || currentPage !== 'story'
              ? 'color-mix(in srgb, var(--drop-bg) 86%, transparent)'
              : 'linear-gradient(to bottom, rgba(0,0,0,0.65), transparent)',
        }}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single text element wordmark in Aref Ruqaa */}
          <button
            type="button"
            onClick={() => handleLink('/')}
            className="cursor-pointer whitespace-nowrap shrink-0 text-[var(--drop-text)] transition-colors hover:text-[var(--drop-primary)]"
            aria-label="مسار — الصفحة الرئيسية"
          >
            <CalligraphyLogo text="مسار" size="sm" />
          </button>

          {/* Zone 2: Clean single-line text links */}
          <nav className="hidden items-center gap-8 md:flex" aria-label="التنقل الرئيسي">
            {navLinks.map((link) => (
              <button
                key={link.path}
                type="button"
                onClick={() => handleLink(link.path)}
                className={`relative cursor-pointer whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors ${
                  link.active
                    ? 'text-[var(--drop-primary)]'
                    : 'text-[var(--drop-text)]/85 hover:text-[var(--drop-text)]'
                }`}
              >
                {link.label}
                {link.active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[var(--drop-primary)]"
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single primary action button (desktop) / menu toggle (mobile) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleLink('/drops')}
              className="theme-primary-btn hidden cursor-pointer whitespace-nowrap shrink-0 rounded-sm px-5 py-2 text-xs font-bold md:inline-flex"
            >
              اكتشف الدروب
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[var(--drop-text)] md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-width RTL slide drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 top-16 z-40 flex flex-col justify-between p-6 backdrop-blur-xl md:hidden"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--drop-bg) 96%, transparent)',
          }}
        >
          <nav className="flex flex-col gap-6 pt-6" aria-label="القائمة المحمولة">
            {navLinks.map((link) => (
              <button
                key={link.path}
                type="button"
                onClick={() => handleLink(link.path)}
                className={`cursor-pointer border-b theme-divider pb-4 text-right text-2xl font-bold transition-colors ${
                  link.active ? 'text-[var(--drop-primary)]' : 'text-[var(--drop-text)]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="space-y-4 pb-6">
            <button
              type="button"
              onClick={() => handleLink('/drops')}
              className="theme-primary-btn w-full cursor-pointer rounded-sm py-4 text-base font-bold"
            >
              اكتشف الدروب
            </button>
            <p className="text-center font-calligraphy text-lg theme-muted">كل درب… مسار</p>
          </div>
        </div>
      )}
    </>
  );
}
