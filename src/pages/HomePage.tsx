import { ArrowLeft, ArrowRight, Film, Info } from 'lucide-react';
import { useState } from 'react';
import { StyleThumbnail } from '../components/StyleThumbnail';
import { ASPECT_RATIOS, HERO_STUDIO_IMAGE, VIDEO_STYLES } from '../data/catalog';
import type { TranslationDictionary } from '../i18n/translations';
import type { AspectRatio, Language, PageRoute, VideoStyleId } from '../types';

interface HomePageProps {
  t: TranslationDictionary;
  lang: Language;
  onNavigate: (route: PageRoute) => void;
  onSelectStyleForStudio: (style: VideoStyleId) => void;
  onSelectRatioForStudio: (ratio: AspectRatio) => void;
}

export function HomePage({
  t,
  lang,
  onNavigate,
  onSelectStyleForStudio,
  onSelectRatioForStudio,
}: HomePageProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const DirectionalArrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10 pt-10 pb-14 sm:pt-14 sm:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 start-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-600/20 via-indigo-500/15 to-cyan-500/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Hero Copy */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-6">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-wide text-cyan-300">
                  {t.home.kicker}
                </p>

                <h1 className="text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-[2.85rem]">
                  {t.home.heroTitle}
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-slate-300">
                  {t.home.heroSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('create')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <span>{t.home.primaryCta}</span>
                  <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('pricing')}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  {t.home.secondaryCta}
                </button>
              </div>
            </div>

            {/* Hero 16:9 Studio Visual */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[240px] overflow-hidden rounded-2xl border border-white/10 bg-[#10131F]">
                {!heroImgError ? (
                  <img
                    src={HERO_STUDIO_IMAGE}
                    alt={t.home.heroImageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover aspect-[16/9] lg:aspect-auto"
                  />
                ) : (
                  <div className="flex h-full min-h-[260px] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-violet-950/60 via-[#0F121D] to-cyan-950/50 p-6">
                    <Film className="h-10 w-10 text-cyan-300" aria-hidden="true" />
                    <span className="text-sm font-medium text-slate-300">{t.brand}</span>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080D]/70 via-transparent to-transparent" />
              </div>
            </div>
          </div>

          {/* 4-column Specifications Strip below split */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 md:grid-cols-4">
            {t.home.specsStrip.map((spec) => (
              <div key={spec.label} className="space-y-1">
                <div className="text-xs text-slate-400">{spec.label}</div>
                <div className="font-mono-num text-sm font-semibold text-white">
                  {spec.value}
                </div>
              </div>
            ))}
          </div>

          {/* Honest MVP Architecture Notice */}
          <div className="mt-8 rounded-2xl border border-cyan-500/25 bg-[#0F1320] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-white">{t.home.heroNoticeTitle}</h2>
                <p className="text-sm leading-relaxed text-slate-300">{t.home.heroNoticeDesc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            {t.home.workflowHeading}
          </h2>
          <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
            {t.home.workflowSubheading}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {t.home.workflowSteps.map((step) => (
            <div
              key={step.index}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#10131F] p-6"
            >
              <div className="space-y-3">
                <div className="font-mono-num text-sm font-semibold bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">
                  {step.index}.
                </div>
                <h3 className="text-lg font-semibold text-white">{step.title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Visual Styles Gallery */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              {t.home.stylesHeading}
            </h2>
            <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
              {t.home.stylesSubheading}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {VIDEO_STYLES.map((preset) => {
            const copy = t.styles[preset.id];
            return (
              <div
                key={preset.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#10131F] transition-colors hover:border-cyan-400/40"
              >
                <StyleThumbnail
                  imageUrl={preset.imageUrl}
                  alt={copy.name}
                  accentGradient={preset.accentGradient}
                />
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold text-white">{copy.name}</h3>
                    <p className="text-sm leading-relaxed text-slate-400">{copy.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectStyleForStudio(preset.id)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-violet-400/50 hover:bg-white/10 whitespace-nowrap"
                  >
                    <span>{t.home.openInStudio}</span>
                    <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Aspect Ratio Section */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            {t.home.aspectHeading}
          </h2>
          <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
            {t.home.aspectSubheading}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ASPECT_RATIOS.map((ratio) => {
            const info = t.aspectRatios[ratio];
            const boxClass =
              ratio === '9:16'
                ? 'h-24 w-14'
                : ratio === '16:9'
                  ? 'h-16 w-28'
                  : 'h-20 w-20';
            return (
              <button
                key={ratio}
                type="button"
                onClick={() => onSelectRatioForStudio(ratio)}
                className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-white/10 bg-[#10131F] p-6 text-start transition-colors hover:border-cyan-400/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <div className="flex h-28 w-full items-center justify-center rounded-xl border border-white/5 bg-[#090B12]">
                  <div
                    className={`${boxClass} rounded-lg border border-cyan-400/50 bg-gradient-to-br from-violet-600/20 to-cyan-500/20 flex items-center justify-center font-mono-num text-xs font-semibold text-cyan-200`}
                  >
                    {ratio}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-base font-semibold text-white">{info.label}</div>
                  <div className="text-xs text-slate-400">{info.useCase}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Final Conversion CTA */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-violet-950/40 via-[#10131F] to-cyan-950/40 p-8 sm:p-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                {t.home.finalCtaTitle}
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                {t.home.finalCtaDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap"
            >
              <span>{t.home.finalCtaButton}</span>
              <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
