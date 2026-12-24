import {
  AlertCircle,
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Cpu,
  Edit3,
  FolderOpen,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { VideoOutputPlayer } from '../components/VideoOutputPlayer';
import { ASPECT_RATIOS, VIDEO_DURATIONS, VIDEO_STYLES } from '../data/catalog';
import type { TranslationDictionary } from '../i18n/translations';
import { isValidVideoUrl } from '../lib/supabase';
import { calculateEstimatedCredits } from '../services/dataService';
import type { EdgeDispatchResult } from '../services/edgeVideoService';
import type {
  AspectRatio,
  DurationSeconds,
  Language,
  PageRoute,
  VideoGenerationSegment,
  VideoRequest,
  VideoRequestStatus,
  VideoStyleId,
} from '../types';

interface MyProjectsPageProps {
  t: TranslationDictionary;
  lang: Language;
  requests: VideoRequest[];
  loading: boolean;
  errorCode: string | null;
  onRefresh: () => Promise<void>;
  onListVideoSegments: (project: VideoRequest) => Promise<VideoGenerationSegment[]>;
  onUpdateVideoSegment: (params: {
    project: VideoRequest;
    segment: VideoGenerationSegment;
    prompt: string;
  }) => Promise<VideoGenerationSegment>;
  onUpdateProject: (params: {
    requestId: string;
    title: string;
    prompt: string;
    style: VideoStyleId;
    durationSeconds: DurationSeconds;
    aspectRatio: AspectRatio;
  }) => Promise<VideoRequest>;
  onDeleteProject: (requestId: string) => Promise<void>;
  onCheckEdgeStatus: (project: VideoRequest) => Promise<EdgeDispatchResult>;
  onReuseInStudio: (req: VideoRequest) => void;
  onNavigate: (route: PageRoute) => void;
}

const ALL_STATUSES: VideoRequestStatus[] = ['saved', 'processing', 'completed', 'failed'];

export function MyProjectsPage({
  t,
  lang,
  requests,
  loading,
  errorCode,
  onRefresh,
  onUpdateProject,
  onListVideoSegments,
  onUpdateVideoSegment,
  onDeleteProject,
  onCheckEdgeStatus,
  onReuseInStudio,
  onNavigate,
}: MyProjectsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | VideoRequestStatus>('all');
  const [editingProject, setEditingProject] = useState<VideoRequest | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPrompt, setEditPrompt] = useState('');
  const [editStyle, setEditStyle] = useState<VideoStyleId>('cinematic');
  const [editDuration, setEditDuration] = useState<DurationSeconds>(10);
  const [editRatio, setEditRatio] = useState<AspectRatio>('16:9');
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [checkingEdgeId, setCheckingEdgeId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [expandedScenesId, setExpandedScenesId] = useState<string | null>(null);
  const [sceneItems, setSceneItems] = useState<VideoGenerationSegment[]>([]);
  const [sceneDrafts, setSceneDrafts] = useState<Record<string, string>>({});
  const [loadingScenes, setLoadingScenes] = useState(false);
  const [savingSceneId, setSavingSceneId] = useState<string | null>(null);
  const [sceneError, setSceneError] = useState<string | null>(null);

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

  const statusCounts = useMemo(() => {
    const counts: Record<'all' | VideoRequestStatus, number> = {
      all: requests.length,
      saved: 0,
      processing: 0,
      completed: 0,
      failed: 0,
    };
    for (const item of requests) {
      counts[item.status] += 1;
    }
    return counts;
  }, [requests]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        t.styles[item.style].name.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [requests, searchQuery, statusFilter, t.styles]);

  const openEditor = (project: VideoRequest) => {
    setEditingProject(project);
    setEditTitle(project.title);
    setEditPrompt(project.prompt);
    setEditStyle(project.style);
    setEditDuration(project.durationSeconds);
    setEditRatio(project.aspectRatio);
    setEditError(null);
  };

  const closeEditor = () => {
    if (savingEdit) return;
    setEditingProject(null);
    setEditError(null);
  };

  useEffect(() => {
    if (!editingProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeEditor();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleSaveChanges = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setEditError(null);

    if (editPrompt.trim().length < 12) {
      setEditError(t.projects.validationShortPrompt);
      return;
    }

    setSavingEdit(true);
    try {
      await onUpdateProject({
        requestId: editingProject.id,
        title: editTitle,
        prompt: editPrompt,
        style: editStyle,
        durationSeconds: editDuration,
        aspectRatio: editRatio,
      });
      setEditingProject(null);
      setToastMsg(t.projects.savedSuccessToast);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      switch (code) {
        case 'PROMPT_TOO_SHORT':
          setEditError(t.projects.validationShortPrompt);
          break;
        case 'AUTH_REQUIRED':
          setEditError(t.studio.saveErrors.authRequired);
          break;
        case 'RLS_DENIED':
          setEditError(t.studio.saveErrors.rlsDenied);
          break;
        case 'DB_SCHEMA_ERROR':
          setEditError(t.studio.saveErrors.schemaError);
          break;
        case 'INVALID_SUPABASE_CONFIG':
          setEditError(t.studio.saveErrors.invalidConfig);
          break;
        case 'SECRET_KEY_NOT_ALLOWED':
          setEditError(t.studio.saveErrors.secretKeyNotAllowed);
          break;
        case 'NETWORK_ERROR':
          setEditError(t.studio.saveErrors.networkError);
          break;
        default:
          setEditError(t.studio.saveErrors.generic);
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteClick = async (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setDeletingId(id);
    try {
      await onDeleteProject(id);
      if (editingProject?.id === id) {
        setEditingProject(null);
      }
      setToastMsg(t.projects.deletedSuccessToast);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const handleToggleScenes = async (project: VideoRequest) => {
    if (expandedScenesId === project.id) {
      setExpandedScenesId(null);
      setSceneError(null);
      return;
    }
    setExpandedScenesId(project.id);
    setLoadingScenes(true);
    setSceneError(null);
    try {
      const items = await onListVideoSegments(project);
      setSceneItems(items);
      setSceneDrafts(Object.fromEntries(items.map((item) => [item.id, item.prompt])));
      if (items.length === 0) {
        setSceneError(lang === 'ar' ? 'لا توجد مشاهد محفوظة لهذا المشروع. أنشئ مخططاً لمدة 5 أو 10 أو 15 دقيقة أولاً.' : 'No saved scenes for this project. Create a 5, 10, or 15 minute outline first.');
      }
    } catch {
      setSceneError(lang === 'ar' ? 'تعذر تحميل المشاهد. تحقق من تطبيق ترحيل قاعدة البيانات.' : 'Could not load scenes. Check that the database migration has been applied.');
    } finally {
      setLoadingScenes(false);
    }
  };

  const handleSaveScene = async (project: VideoRequest, segment: VideoGenerationSegment) => {
    setSavingSceneId(segment.id);
    setSceneError(null);
    try {
      const updated = await onUpdateVideoSegment({ project, segment, prompt: sceneDrafts[segment.id] ?? segment.prompt });
      setSceneItems((current) => current.map((item) => item.id === updated.id ? updated : item));
      setSceneDrafts((current) => ({ ...current, [updated.id]: updated.prompt }));
      setToastMsg(lang === 'ar' ? `تم حفظ تعديل المشهد ${updated.segmentIndex}` : `Scene ${updated.segmentIndex} saved`);
    } catch {
      setSceneError(lang === 'ar' ? 'تعذر حفظ المشهد. حاول مرة أخرى.' : 'Could not save this scene. Please try again.');
    } finally {
      setSavingSceneId(null);
    }
  };

  const handleCheckEdge = async (project: VideoRequest) => {
    setCheckingEdgeId(project.id);
    try {
      const res = await onCheckEdgeStatus(project);
      if (res.messageCode === 'PROVIDER_ADAPTER_PENDING' || res.messageCode === 'PROVIDER_NOT_CONFIGURED') {
        setToastMsg(t.projects.edgePendingToast);
      } else if (res.messageCode === 'EDGE_FUNCTION_NOT_DEPLOYED') {
        setToastMsg(t.projects.edgeNotDeployedToast);
      } else {
        setToastMsg(t.projects.edgeDemoToast);
      }
    } finally {
      setCheckingEdgeId(null);
    }
  };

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

  const renderStatusLabel = (status: VideoRequestStatus) => {
    switch (status) {
      case 'saved':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
            <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.statuses.saved}</span>
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.statuses.processing}</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.statuses.completed}</span>
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.statuses.failed}</span>
          </span>
        );
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.projects.heading}</h1>
          <p className="text-sm text-slate-400">{t.projects.subtitle}</p>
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
            <span>{t.projects.newProjectButton}</span>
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

      {/* RLS Ownership Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#0E121E] p-4 sm:p-5">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
          {t.projects.rlsProtectionNote}
        </p>
      </div>

      {toastMsg && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-cyan-400/40 bg-cyan-500/10 p-4 text-sm text-cyan-100"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
            <span>{toastMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="text-slate-300 hover:text-white"
            aria-label={t.projects.cancelButton}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filters & Search Toolbar */}
      {requests.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#10131F] p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.projects.searchPlaceholder}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#090B12] ps-10 pe-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {/* Status Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#090B12] p-1">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === 'all'
                    ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>{t.projects.allStatuses}</span>
                <span className="font-mono-num opacity-80">({statusCounts.all})</span>
              </button>

              {ALL_STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    statusFilter === status
                      ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span>{t.statuses[status]}</span>
                  <span className="font-mono-num opacity-80">({statusCounts[status]})</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Projects List or Empty States */}
      {loading && requests.length === 0 ? (
        <div className="space-y-4">
          <div className="text-sm text-slate-400">{t.history.loadingText}</div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="h-48 animate-pulse rounded-2xl border border-white/10 bg-[#10131F]" />
            <div className="h-48 animate-pulse rounded-2xl border border-white/10 bg-[#10131F]" />
          </div>
        </div>
      ) : requests.length === 0 && !errorCode ? (
        <div className="rounded-2xl border border-white/10 bg-[#10131F] p-12 text-center">
          <FolderOpen className="mx-auto h-10 w-10 text-slate-500" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-white">{t.projects.emptyTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{t.projects.emptyDesc}</p>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white"
          >
            {t.projects.emptyCta}
          </button>
        </div>
      ) : requests.length === 0 && errorCode ? null : filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#10131F] p-10 text-center">
          <h2 className="text-base font-semibold text-white">{t.projects.noFilterMatchTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{t.projects.noFilterMatchDesc}</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:text-white"
          >
            {t.projects.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredProjects.map((project) => {
            const isConfirming = confirmDeleteId === project.id;
            return (
              <article
                key={project.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#10131F] p-5 sm:p-6 transition-colors hover:border-white/20"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openEditor(project)}
                      className="text-start text-base font-semibold text-white hover:text-cyan-300 transition-colors"
                    >
                      {project.title}
                    </button>
                    <div className="shrink-0">{renderStatusLabel(project.status)}</div>
                  </div>

                  {/* Unboxed Metadata Line */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="text-slate-200">{t.styles[project.style].name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{project.aspectRatio}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{t.durations[project.durationSeconds]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">
                      {project.estimatedCredits} {t.studio.creditsUnit}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{formatDate(project.updatedAt)}</span>
                  </div>

                  <p className="line-clamp-3 rounded-xl border border-white/5 bg-[#090B12] p-3.5 text-sm leading-relaxed text-slate-300">
                    {project.prompt}
                  </p>

                  <div className="rounded-xl border border-white/10 bg-[#090B12] p-3.5">
                    <button
                      type="button"
                      onClick={() => void handleToggleScenes(project)}
                      className="flex min-h-[40px] w-full items-center justify-between gap-3 text-start text-sm font-semibold text-cyan-200"
                    >
                      <span>{lang === 'ar' ? 'مشاهد الفيديو وتعديلها' : 'Video scenes and editing'}</span>
                      <span className="text-xs text-slate-400">{expandedScenesId === project.id ? (lang === 'ar' ? 'إخفاء' : 'Hide') : (lang === 'ar' ? 'عرض المشاهد' : 'Show scenes')}</span>
                    </button>
                    {expandedScenesId === project.id && (
                      <div className="mt-3 space-y-3 border-t border-white/10 pt-3">
                        {loadingScenes ? (
                          <p className="text-xs text-slate-400">{lang === 'ar' ? 'جارٍ تحميل المشاهد...' : 'Loading scenes...'}</p>
                        ) : (
                          <>
                            {sceneItems.map((scene) => (
                              <div key={scene.id} className="space-y-2 rounded-lg border border-white/10 p-3">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <strong className="text-white">{lang === 'ar' ? `المشهد ${scene.segmentIndex}` : `Scene ${scene.segmentIndex}`}</strong>
                                  <span className="text-slate-400">{scene.durationSeconds} {lang === 'ar' ? 'ثوانٍ' : 'sec'} · {scene.status}</span>
                                </div>
                                <textarea
                                  rows={3}
                                  value={sceneDrafts[scene.id] ?? scene.prompt}
                                  onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: event.target.value }))}
                                  className="w-full rounded-lg border border-white/15 bg-[#10131F] p-3 text-sm leading-relaxed text-white focus:border-cyan-400 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  disabled={savingSceneId === scene.id || !(sceneDrafts[scene.id] ?? scene.prompt).trim()}
                                  onClick={() => void handleSaveScene(project, scene)}
                                  className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-100 disabled:opacity-50"
                                >
                                  {savingSceneId === scene.id ? (lang === 'ar' ? 'جارٍ الحفظ...' : 'Saving...') : (lang === 'ar' ? 'حفظ المشهد' : 'Save scene')}
                                </button>
                              </div>
                            ))}
                            {sceneError && <p role="status" className="text-xs text-amber-200">{sceneError}</p>}
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <VideoOutputPlayer
                    status={project.status}
                    outputVideoUrl={project.outputVideoUrl}
                    aspectRatio={project.aspectRatio}
                    providerName={project.providerName}
                    title={project.title}
                    labels={t.videoOutput}
                  />

                  {project.status === 'failed' && project.errorMessage && (
                    <p className="text-xs text-rose-300">{project.errorMessage}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditor(project)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600/90 to-cyan-500/90 px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.projects.openEditButton}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onReuseInStudio(project)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                      <span>{t.projects.loadInStudioButton}</span>
                    </button>

                    <button
                      type="button"
                      disabled={checkingEdgeId === project.id}
                      onClick={() => void handleCheckEdge(project)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-violet-400/50 hover:text-white disabled:opacity-60 whitespace-nowrap"
                    >
                      <Cpu className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                      <span>
                        {checkingEdgeId === project.id
                          ? t.projects.checkingEdgeButton
                          : t.projects.checkEdgeButton}
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={deletingId === project.id}
                    onClick={() => handleDeleteClick(project.id)}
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
                      {isConfirming ? t.projects.confirmDeleteButton : t.projects.deleteButton}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Project Detail & Prompt Editor Modal */}
      {editingProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-editor-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeEditor();
          }}
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#10131F] p-5 sm:p-7">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="space-y-1">
                <h2 id="project-editor-title" className="text-lg font-bold text-white">
                  {t.projects.editorTitle}
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{renderStatusLabel(editingProject.status)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">
                    {t.projects.createdAtLabel}: {formatDate(editingProject.createdAt)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={closeEditor}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-300 hover:text-white"
                aria-label={t.projects.cancelButton}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveChanges} className="mt-5 space-y-5" noValidate>
              {/* Title */}
              <div className="space-y-1.5">
                <label htmlFor="edit-project-title" className="block text-sm font-medium text-slate-200">
                  {t.projects.titleLabel}
                </label>
                <input
                  id="edit-project-title"
                  type="text"
                  maxLength={80}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder={t.projects.titlePlaceholder}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#090B12] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {/* Prompt */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="edit-project-prompt" className="text-sm font-medium text-slate-200">
                    {t.projects.promptLabel}
                  </label>
                  <span className="font-mono-num text-xs text-slate-400">
                    {editPrompt.length} / 500
                  </span>
                </div>
                <textarea
                  id="edit-project-prompt"
                  rows={4}
                  maxLength={500}
                  value={editPrompt}
                  onChange={(e) => {
                    setEditError(null);
                    setEditPrompt(e.target.value);
                  }}
                  placeholder={t.projects.promptPlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-[#090B12] p-3.5 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {/* Style, Duration, Ratio */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label htmlFor="edit-project-style" className="block text-xs font-medium text-slate-300">
                    {t.projects.styleLabel}
                  </label>
                  <select
                    id="edit-project-style"
                    value={editStyle}
                    onChange={(e) => setEditStyle(e.target.value as VideoStyleId)}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#090B12] px-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {VIDEO_STYLES.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {t.styles[preset.id].name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="edit-project-duration" className="block text-xs font-medium text-slate-300">
                    {t.projects.durationLabel}
                  </label>
                  <select
                    id="edit-project-duration"
                    value={editDuration}
                    onChange={(e) => setEditDuration(Number(e.target.value) as DurationSeconds)}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#090B12] px-3 text-sm font-mono-num text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {VIDEO_DURATIONS.map((sec) => (
                      <option key={sec} value={sec}>
                        {t.durations[sec]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="edit-project-ratio" className="block text-xs font-medium text-slate-300">
                    {t.projects.aspectRatioLabel}
                  </label>
                  <select
                    id="edit-project-ratio"
                    value={editRatio}
                    onChange={(e) => setEditRatio(e.target.value as AspectRatio)}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#090B12] px-3 text-sm font-mono-num text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {ASPECT_RATIOS.map((ratio) => (
                      <option key={ratio} value={ratio}>
                        {ratio}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <VideoOutputPlayer
                status={editingProject.status}
                outputVideoUrl={editingProject.outputVideoUrl}
                aspectRatio={editRatio}
                providerName={editingProject.providerName}
                title={editingProject.title}
                labels={t.videoOutput}
              />

              {!(editingProject.status === 'completed' && isValidVideoUrl(editingProject.outputVideoUrl)) && (
                <div className="rounded-xl border border-white/10 bg-[#090B12] p-3.5 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
                  <span>{t.projects.providerPendingNote}</span>
                  <span className="font-mono-num font-semibold text-cyan-300">
                    {t.projects.estimatedCostLabel}: {calculateEstimatedCredits(editDuration, editStyle)}{' '}
                    {t.studio.creditsUnit}
                  </span>
                </div>
              )}

              {editError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>{editError}</span>
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:text-white"
                >
                  {t.projects.cancelButton}
                </button>

                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
                >
                  {savingEdit ? t.projects.savingChangesButton : t.projects.saveChangesButton}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
