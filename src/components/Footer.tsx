import { Globe } from 'lucide-react';
import type { TranslationDictionary } from '../i18n/translations';
import type { PageRoute } from '../types';

interface FooterProps {
  t: TranslationDictionary;
  onNavigate: (route: PageRoute) => void;
  onToggleLanguage: () => void;
}

export function Footer({ t, onNavigate, onToggleLanguage }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#07080D] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-3">
            <span className="font-display text-lg font-bold tracking-tight bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">
              {t.brand}
            </span>
            <p className="text-sm leading-relaxed text-slate-400">{t.footer.tagline}</p>
            <p className="text-xs leading-relaxed text-slate-500">{t.footer.architectureNote}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-400">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              {t.nav.home}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('create')}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              {t.nav.create}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              {t.nav.projects}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              {t.nav.history}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              {t.nav.pricing}
            </button>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.nav.switchLangLabel}</span>
            </button>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs text-slate-500">
          {t.footer.copyright}
        </div>
      </div>
    </footer>
  );
}
