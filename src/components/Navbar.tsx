import { Menu, X, Globe, LogOut } from 'lucide-react';
import { useState } from 'react';
import type { TranslationDictionary } from '../i18n/translations';
import type { Language, PageRoute, UserProfile } from '../types';

interface NavbarProps {
  t: TranslationDictionary;
  lang: Language;
  currentRoute: PageRoute;
  user: UserProfile | null;
  onNavigate: (route: PageRoute) => void;
  onToggleLanguage: () => void;
  onLogout: () => void;
}

export function Navbar({
  t,
  currentRoute,
  user,
  onNavigate,
  onToggleLanguage,
  onLogout,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ route: PageRoute; label: string }> = [
    { route: 'home', label: t.nav.home },
    { route: 'create', label: t.nav.create },
    { route: 'projects', label: t.nav.projects },
    { route: 'pricing', label: t.nav.pricing },
    { route: 'dashboard', label: t.nav.dashboard },
  ];

  const mobileNavItems: Array<{ route: PageRoute; label: string }> = [
    { route: 'home', label: t.nav.home },
    { route: 'create', label: t.nav.create },
    { route: 'projects', label: t.nav.projects },
    { route: 'history', label: t.nav.history },
    { route: 'pricing', label: t.nav.pricing },
    { route: 'dashboard', label: t.nav.dashboard },
  ];

  const handleNavClick = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07080D]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-display shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md px-1"
        >
          <span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">
            {t.brand}
          </span>
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNavClick(item.route)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-sm ${
                  isActive
                    ? 'text-white underline decoration-cyan-400 decoration-2 underline-offset-8'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language switch + Single Primary CTA (Desktop) */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span>{t.nav.switchLangLabel}</span>
          </button>

          {user ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 text-xs font-semibold text-slate-100 transition-colors hover:border-violet-400/50 hover:bg-white/10 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <LogOut className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
              <span>{t.nav.logout}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNavClick('login')}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-xs font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              {t.nav.login}
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 md:hidden shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs font-semibold text-slate-200 whitespace-nowrap"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span>{t.nav.switchLangLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 hover:text-white"
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.menu}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B0D15] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
            {mobileNavItems.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  className={`flex min-h-[44px] w-full items-center rounded-lg px-3 text-start text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-violet-600/20 to-cyan-500/20 text-white border border-white/15'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            <div className="mt-3 border-t border-white/10 pt-3 flex flex-col gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 text-sm font-semibold text-slate-100"
                >
                  <LogOut className="h-4 w-4 text-violet-300" aria-hidden="true" />
                  <span>{t.nav.logout}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleNavClick('login')}
                    className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white"
                  >
                    {t.nav.login}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavClick('register')}
                    className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-white/15 bg-white/5 px-4 text-sm font-semibold text-slate-200"
                  >
                    {t.nav.register}
                  </button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
