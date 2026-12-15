import { ArrowLeft, ArrowRight, Database, Film, Info, Plus } from 'lucide-react';
import type { TranslationDictionary } from '../i18n/translations';
import { dataService } from '../services/dataService';
import type { Language, PageRoute, UserProfile, VideoRequest } from '../types';

interface DashboardPageProps {
  t: TranslationDictionary;
  lang: Language;
  user: UserProfile;
  requests: VideoRequest[];
  onNavigate: (route: PageRoute) => void;
  onReuseRequest: (req: VideoRequest) => void;
}

export function DashboardPage({
  t,
  lang,
  user,
  requests,
  onNavigate,
  onReuseRequest,
}: DashboardPageProps) {
  const DirectionalArrow = lang === 'ar' ? ArrowLeft : ArrowRight;
  const supabaseActive = dataService.isSupabaseMode();

  const creditPercentage = Math.min(
    100,
    Math.round((user.creditsBalance / Math.max(1, user.creditsMonthlyAllowance)) * 100)
  );
  const recentRequests = requests.slice(0, 4);
  const planName = t.plans[user.planId].name;

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            {t.dashboard.welcomePrefix} {user.fullName}
          </h1>
          <p className="text-sm text-slate-400">{t.dashboard.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('create')}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t.dashboard.newVideoButton}</span>
        </button>
      </div>

      {/* Primary KPI Grid: Credits + Plan + Queue */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Credits Card */}
        <div className="rounded-2xl border border-white/10 bg-[#10131F] p-6 lg:col-span-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-sm font-medium text-slate-400">
                {t.dashboard.creditsCardTitle}
              </h2>
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono-num text-4xl font-bold text-white">
                  {user.creditsBalance.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}
                </span>
                <span className="text-sm text-cyan-300">
                  {t.dashboard.creditsAvailableLabel}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white whitespace-nowrap"
            >
              {t.dashboard.upgradePlanButton}
            </button>
          </div>

          <div className="mt-6 space-y-2">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${creditPercentage}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono-num">
              <span>
                {user.creditsBalance} / {user.creditsMonthlyAllowance} {t.dashboard.creditsMonthlyLabel}
              </span>
              <span>{creditPercentage}%</span>
            </div>
          </div>
        </div>

        {/* Plan & Queue Summary */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-6">
          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#10131F] p-6">
            <div className="space-y-1">
              <div className="text-sm font-medium text-slate-400">{t.dashboard.planLabel}</div>
              <div className="text-2xl font-bold text-white">{planName}</div>
            </div>
            <div className="mt-4 text-xs text-slate-400">
              {t.plans[user.planId].audience}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#10131F] p-6">
            <div className="space-y-1">
              <div className="text-sm font-medium text-slate-400">
                {t.dashboard.queuedRequestsLabel}
              </div>
              <div className="font-mono-num text-3xl font-bold text-white">
                {requests.length}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
            >
              <span>{t.dashboard.viewAllHistory}</span>
              <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Integration & Supabase Status Banner */}
      <div className="rounded-2xl border border-cyan-500/25 bg-[#0E121E] p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-white">
                {t.dashboard.integrationBannerTitle}
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                {t.dashboard.integrationBannerDesc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 border-t border-white/10 pt-3 md:border-t-0 md:pt-0 shrink-0">
            <Database className="h-4 w-4 text-violet-300" aria-hidden="true" />
            <div className="text-xs">
              <span className="text-slate-400">{t.dashboard.supabaseStatusLabel}: </span>
              <span className="font-medium text-slate-100">
                {supabaseActive ? t.dashboard.supabaseConnectedText : t.dashboard.supabaseReadyText}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Video Requests */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-white">{t.dashboard.recentHeading}</h2>
          {requests.length > 0 && (
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-300 hover:text-violet-200 whitespace-nowrap"
              >
                <span>{t.nav.projects}</span>
                <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
              >
                <span>{t.dashboard.viewAllHistory}</span>
                <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {recentRequests.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#10131F] p-10 text-center">
            <Film className="mx-auto h-9 w-9 text-slate-500" aria-hidden="true" />
            <h3 className="mt-4 text-base font-semibold text-white">
              {t.dashboard.emptyRecentTitle}
            </h3>
            <p className="mt-1 text-sm text-slate-400">{t.dashboard.emptyRecentDesc}</p>
            <button
              type="button"
              onClick={() => onNavigate('create')}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white"
            >
              {t.dashboard.createFirstButton}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#10131F]">
            {recentRequests.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="min-w-0 space-y-1">
                  <div className="truncate text-sm font-semibold text-white">{item.title}</div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>{t.styles[item.style].name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{item.aspectRatio}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{t.durations[item.durationSeconds]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-cyan-300">{t.statuses[item.status]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{formatDate(item.createdAt)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onReuseRequest(item)}
                  className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white whitespace-nowrap"
                >
                  {t.history.reuseSettings}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
