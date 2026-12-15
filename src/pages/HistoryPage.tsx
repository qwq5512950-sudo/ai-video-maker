import { AlertCircle, Film, Info, Plus, RefreshCw, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { VideoOutputPlayer } from '../components/VideoOutputPlayer';
import { ASPECT_RATIOS } from '../data/catalog';
import type { TranslationDictionary } from '../i18n/translations';
import { isValidVideoUrl } from '../lib/supabase';
import type { AspectRatio, Language, PageRoute, VideoRequest, VideoRequestStatus } from '../types';

interface HistoryPageProps {
  t: TranslationDictionary;
  lang: Language;
  requests: VideoRequest[];
  loading: boolean;
  errorCode: string | null;
  onRefresh: () => Promise<void>;
  onReuseRequest: (req: VideoRequest) => void;
  onDeleteRequest: (requestId: string) => Promise<void>;
  onNavigate: (route: PageRoute) => void;
}

export function HistoryPage({
  t,
  lang,
  requests,
  loading,
  errorCode,
  onRefresh,
  onReuseRequest,
  onDeleteRequest,
  onNavigate,
}: HistoryPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [ratioFilter, setRatioFilter] = useState<'all' | AspectRatio>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | VideoRequestStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    void onRefresh();
  }, [onRefresh]);

  const resolveLoadError = (code: string): string => {
    switch (code) {
      case 'RLS_DENIED':
        return t.history.loadErrorRls;
      case 'AUTH_REQUIRED':
        return t.history.loadErrorAuth;
      case 'NETWORK_ERROR':
        return t.history.loadErrorNetwork;
      case 'SECRET_KEY_NOT_ALLOWED':
      case 'INVALID_SUPABASE_CONFIG':
        return t.history.loadErrorConfig;
      default:
        return t.history.loadErrorGeneric;
    }
  };

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((item) => {
      const matchesRatio = ratioFilter === 'all' || item.aspectRatio === ratioFilter;
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        t.styles[item.style].name.toLowerCase().includes(q);
      return matchesRatio && matchesStatus && matchesQuery;
    });
  }, [requests, searchQuery, ratioFilter, statusFilter, t.styles]);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  const handleDeleteClick = async (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setDeletingId(id);
    try {
      await onDeleteRequest(id);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.history.heading}</h1>
          <p className="text-sm text-slate-400">{t.history.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={loading}
            onClick={() => void onRefresh()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{t.history.refreshButton}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t.dashboard.newVideoButton}</span>
          </button>
        </div>
      </div>

      {errorCode && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-rose-100">{t.history.loadErrorTitle}</h2>
              <p className="text-sm text-rose-200/90">{resolveLoadError(errorCode)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void onRefresh()}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl border border-rose-400/40 bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-100 hover:bg-rose-500/30 whitespace-nowrap"
          >
            {t.history.retryButton}
          </button>
        </div>
      )}

      {/* Filters Toolbar */}
      {requests.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#10131F] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.history.searchPlaceholder}
              className="h-10 w-full rounded-xl border border-white/15 bg-[#090B12] ps-10 pe-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Aspect Ratio Segmented Filter */}
            <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#090B12] p-1">
              <button
                type="button"
                onClick={() => setRatioFilter('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  ratioFilter === 'all'
                    ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.history.allRatios}
              </button>
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setRatioFilter(ratio)}
                  className={`font-mono-num rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    ratioFilter === ratio
                      ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | VideoRequestStatus)}
              aria-label={t.history.allStatuses}
              className="h-10 rounded-xl border border-white/15 bg-[#090B12] px-3 text-xs font-medium text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              <option value="all">{t.history.allStatuses}</option>
              <option value="saved">{t.statuses.saved}</option>
              <option value="processing">{t.statuses.processing}</option>
              <option value="completed">{t.statuses.completed}</option>
              <option value="failed">{t.statuses.failed}</option>
            </select>
          </div>
        </div>
      )}

      {/* Loading, Empty States, or List */}
      {loading && requests.length === 0 ? (
        <div className="space-y-4">
          <div className="text-sm text-slate-400">{t.history.loadingText}</div>
          <div className="h-32 animate-pulse rounded-2xl border border-white/10 bg-[#10131F]" />
          <div className="h-32 animate-pulse rounded-2xl border border-white/10 bg-[#10131F]" />
        </div>
      ) : requests.length === 0 && !errorCode ? (
        <div className="rounded-2xl border border-white/10 bg-[#10131F] p-12 text-center">
          <Film className="mx-auto h-10 w-10 text-slate-500" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-white">{t.history.emptyTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{t.history.emptyDesc}</p>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white"
          >
            {t.history.emptyCta}
          </button>
        </div>
      ) : requests.length === 0 && errorCode ? null : filteredRequests.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#10131F] p-10 text-center">
          <h2 className="text-base font-semibold text-white">{t.history.noFilterMatchTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{t.history.noFilterMatchDesc}</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setRatioFilter('all');
              setStatusFilter('all');
            }}
            className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:text-white"
          >
            {t.history.clearFilters}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((item) => {
            const isConfirming = confirmDeleteId === item.id;
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-white/10 bg-[#10131F] p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 space-y-2">
                    <h2 className="text-base font-semibold text-white">{item.title}</h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-medium text-slate-200">
                        {t.styles[item.style].name}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{item.aspectRatio}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{t.durations[item.durationSeconds]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">
                        {t.history.estimatedCostShort}: {item.estimatedCredits} {t.studio.creditsUnit}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-cyan-300 font-medium">
                        {t.statuses[item.status]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{formatDate(item.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onReuseRequest(item)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-cyan-400/50 hover:text-white whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                      <span>{t.history.reuseSettings}</span>
                    </button>

                    <button
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => handleDeleteClick(item.id)}
                      onBlur={() => {
                        if (isConfirming) setConfirmDeleteId(null);
                      }}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isConfirming
                          ? 'border-rose-500/60 bg-rose-500/20 text-rose-200'
                          : 'border-white/15 bg-white/5 text-slate-300 hover:border-rose-400/40 hover:text-rose-200'
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isConfirming ? t.history.confirmDelete : t.history.deleteRequest}
                      </span>
                    </button>
                  </div>
                </div>

                <p className="rounded-xl border border-white/5 bg-[#090B12] p-3.5 text-sm leading-relaxed text-slate-300">
                  {item.prompt}
                </p>

                <VideoOutputPlayer
                  status={item.status}
                  outputVideoUrl={item.outputVideoUrl}
                  aspectRatio={item.aspectRatio}
                  providerName={item.providerName}
                  title={item.title}
                  labels={t.videoOutput}
                />

                {!(item.status === 'completed' && isValidVideoUrl(item.outputVideoUrl)) && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Info className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                    <span>{t.history.providerRequiredNote}</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
