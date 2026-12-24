import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Film, Info, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { StyleThumbnail } from '../components/StyleThumbnail';
import { ASPECT_RATIOS, VIDEO_DURATIONS, VIDEO_STYLES } from '../data/catalog';
import type { TranslationDictionary } from '../i18n/translations';
import { calculateEstimatedCredits } from '../services/dataService';
import type { EdgeDispatchResult, StudioExecutionMode } from '../services/edgeVideoService';
import type {
  AspectRatio,
  DurationSeconds,
  Language,
  PageRoute,
  StudioDraft,
  UserProfile,
  VideoRequest,
  VideoStyleId,
} from '../types';

interface CreateVideoPageProps {
  t: TranslationDictionary;
  lang: Language;
  user: UserProfile | null;
  draft: StudioDraft;
  onUpdateDraft: (next: StudioDraft) => void;
  onCreateRequest: (
    draft: StudioDraft,
    mode: StudioExecutionMode
  ) => Promise<{ request: VideoRequest; edgeResult: EdgeDispatchResult }>;
  onActivateDemoMode: () => Promise<void>;
  onRequireAuth: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function CreateVideoPage({
  t,
  lang,
  user,
  draft,
  onUpdateDraft,
  onCreateRequest,
  onActivateDemoMode,
  onRequireAuth,
  onNavigate,
}: CreateVideoPageProps) {
  const [executionMode, setExecutionMode] = useState<StudioExecutionMode>('demo');
  const [targetDurationSeconds, setTargetDurationSeconds] = useState<300 | 600 | 900>(300);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedRequest, setSavedRequest] = useState<VideoRequest | null>(null);
  const [edgeStatusNote, setEdgeStatusNote] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [activatingDemo, setActivatingDemo] = useState(false);

  const DirectionalArrow = lang === 'ar' ? ArrowLeft : ArrowRight;
  const estimatedCredits = executionMode === 'provider'
    ? (draft.durationSeconds === 3 ? 72 : null)
    : calculateEstimatedCredits(draft.durationSeconds, draft.style);
  const selectedStyleMeta = VIDEO_STYLES.find((s) => s.id === draft.style) ?? VIDEO_STYLES[0];

  const handlePromptChange = (prompt: string) => {
    setErrorMsg(null);
    onUpdateDraft({ ...draft, prompt });
  };

  const handleStyleChange = (style: VideoStyleId) => {
    onUpdateDraft({ ...draft, style });
  };

  const handleDurationChange = (durationSeconds: DurationSeconds) => {
    onUpdateDraft({ ...draft, durationSeconds });
  };

  const handleRatioChange = (aspectRatio: AspectRatio) => {
    onUpdateDraft({ ...draft, aspectRatio });
  };

  const resolveSaveError = (err: unknown): string => {
    const code = err instanceof Error ? err.message : '';
    switch (code) {
      case 'PROMPT_TOO_SHORT':
        return t.studio.validationShortPrompt;
      case 'AUTH_REQUIRED':
        return t.studio.saveErrors.authRequired;
      case 'RLS_DENIED':
        return t.studio.saveErrors.rlsDenied;
      case 'DB_SCHEMA_ERROR':
        return t.studio.saveErrors.schemaError;
      case 'INVALID_SUPABASE_CONFIG':
        return t.studio.saveErrors.invalidConfig;
      case 'SECRET_KEY_NOT_ALLOWED':
        return t.studio.saveErrors.secretKeyNotAllowed;
      case 'NETWORK_ERROR':
        return t.studio.saveErrors.networkError;
      default:
        return t.studio.saveErrors.generic;
    }
  };

  const resolveEdgeNote = (edgeResult: EdgeDispatchResult): string => {
    switch (edgeResult.messageCode) {
      case 'FREE_PLAN_DURATION_LIMIT':
        return lang === 'ar' ? 'حساب Magic Hour الحالي يسمح بمقاطع حتى 10 ثوانٍ فقط. اختر 5 أو 10 ثوانٍ.' : 'The connected Magic Hour Free account supports clips up to 10 seconds. Choose 5 or 10 seconds.';
      case 'PROVIDER_ADAPTER_PENDING':
      case 'PROVIDER_NOT_CONFIGURED':
        return t.studio.edgeMessages.providerPending;
      case 'EDGE_FUNCTION_NOT_DEPLOYED':
        return t.studio.edgeMessages.edgeNotDeployed;
      case 'VIDEO_GENERATION_FAILED':
      case 'PROVIDER_STATUS_FAILED':
      case 'PROVIDER_ERROR':
        return edgeResult.providerMessage
          ? (lang === 'ar'
              ? `فشل التوليد: ${edgeResult.providerMessage}`
              : `Generation failed: ${edgeResult.providerMessage}`)
          : (lang === 'ar'
              ? 'تعذر إكمال طلب الفيديو. افتح المشروع وتحقق من حالة المهمة.'
              : 'The video job could not be completed. Open the project and check its status.');
      default:
        if (edgeResult.mode === 'provider' && edgeResult.ok) {
          return lang === 'ar' ? 'تم إرسال الفيديو إلى Magic Hour وبدأت المعالجة. افتح «مشاريعي» لمتابعة النتيجة.' : 'Sent to Magic Hour. Rendering has started; open My Projects to track the result.';
        }
        return t.studio.edgeMessages.demoSaved;
    }
  };

  const handleEnableDemoClick = async () => {
    setErrorMsg(null);
    setActivatingDemo(true);
    try {
      await onActivateDemoMode();
      setExecutionMode('demo');
    } catch (err) {
      setErrorMsg(resolveSaveError(err));
    } finally {
      setActivatingDemo(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedRequest(null);
    setEdgeStatusNote(null);

    const trimmed = draft.prompt.trim();
    if (!trimmed) {
      setErrorMsg(t.studio.validationEmptyPrompt);
      return;
    }
    if (trimmed.length < 12) {
      setErrorMsg(t.studio.validationShortPrompt);
      return;
    }
    if (executionMode === 'provider' && draft.durationSeconds !== 3) {
      setErrorMsg(lang === 'ar' ? 'للتجربة ضمن رصيدك الحالي، اختر مدة 3 ثوانٍ فقط. آخر محاولة من Magic Hour أظهرت تكلفة 72 نقطة ورصيداً متاحاً قدره 22 نقطة. لا يمكن تنفيذ التوليد الحقيقي حتى يصبح الرصيد كافياً؛ استخدم الوضع التجريبي المجاني حالياً.' : 'Your latest Magic Hour attempt quoted 72 credits while the available balance was 22. Real rendering cannot proceed until the provider balance is sufficient; use Free Demo mode for now.');
      return;
    }
    if (executionMode === 'provider' && draft.durationSeconds > 10) {
      setErrorMsg(lang === 'ar' ? 'حساب Magic Hour الحالي يسمح بمقاطع حتى 10 ثوانٍ فقط. اختر 5 أو 10 ثوانٍ.' : 'The connected Magic Hour Free account supports clips up to 10 seconds. Choose 5 or 10 seconds.');
      return;
    }

    if (!user) {
      onRequireAuth();
      return;
    }

    setSubmitting(true);
    try {
      const { request: created, edgeResult } = await onCreateRequest({ ...draft, targetDurationSeconds }, executionMode);
      if (!created || !created.id) {
        throw new Error('SAVE_FAILED');
      }
      setSavedRequest(created);
      setEdgeStatusNote(resolveEdgeNote(edgeResult));
    } catch (err) {
      setErrorMsg(resolveSaveError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const previewRatioClass =
    draft.aspectRatio === '9:16'
      ? 'aspect-[9/16] max-w-[210px]'
      : draft.aspectRatio === '1:1'
        ? 'aspect-square max-w-[260px]'
        : 'aspect-[16/9] w-full';

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.studio.heading}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
          {t.studio.subtitle}
        </p>
      </div>

      {/* Mandatory Provider Integration Notice */}
      <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-amber-100">
              {lang === 'ar' ? 'التوليد الحقيقي عبر Magic Hour' : 'Real video generation with Magic Hour'}
            </h2>
            <p className="text-sm leading-relaxed text-amber-100/80">
              {lang === 'ar' ? 'الوضع الافتراضي الآن مجاني ويحفظ إعداداتك فقط ولا يرسل طلب توليد. اختر Magic Hour يدويًا فقط عندما يكون لديك رصيد كافٍ؛ تُخصم تكلفة التوليد من حسابك لدى المزود.' : 'Free Demo is selected by default and only saves your settings; it does not submit a generation job. Select Magic Hour manually only when your provider account has enough credits. Charges are billed by the provider.'}
            </p>
          </div>
        </div>
      </div>

      {!user && (
        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#10131F] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-white">{t.studio.authRequiredTitle}</h2>
            <p className="text-sm text-slate-400">{t.studio.authRequiredDesc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={activatingDemo}
              onClick={() => void handleEnableDemoClick()}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60 whitespace-nowrap"
            >
              {t.studio.activateDemoCta}
            </button>
            <button
              type="button"
              onClick={onRequireAuth}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20 whitespace-nowrap"
            >
              {t.studio.authRequiredCta}
            </button>
          </div>
        </div>
      )}

      {savedRequest && (
        <div
          role="status"
          className="rounded-2xl border border-cyan-400/40 bg-gradient-to-r from-violet-950/60 to-cyan-950/50 p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-white">
                  {t.studio.resultBannerTitle}
                </h2>
                <p className="text-sm leading-relaxed text-slate-300">
                  {edgeStatusNote && edgeStatusNote.includes('Magic Hour') ? (lang === 'ar' ? 'تم تسجيل الطلب في سجل المشروع. ستظهر معاينة الفيديو بعد اكتمال المعالجة.' : 'The request is saved in your project history. The video preview appears when rendering completes.') : t.studio.resultBannerBody}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-cyan-200/90">
                  <span className="font-medium text-white">{savedRequest.title}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.styles[savedRequest.style].name}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">{savedRequest.aspectRatio}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">{t.durations[savedRequest.durationSeconds]}</span>
                </div>
                {edgeStatusNote && (
                  <p className="pt-1 text-xs text-amber-200/90">{edgeStatusNote}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap"
              >
                <span>{t.nav.projects}</span>
                <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
              >
                <span>{t.studio.viewHistoryCta}</span>
                <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left / Start Column: Configuration Form */}
        <form onSubmit={handleSubmit} className="space-y-7 lg:col-span-7" noValidate>
          {/* Prompt Input */}
          <div className="rounded-2xl border border-white/10 bg-[#10131F] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="video-prompt" className="text-sm font-semibold text-white">
                {t.studio.promptLabel}
              </label>
              <span className="font-mono-num text-xs text-slate-400">
                {draft.prompt.length} / 500
              </span>
            </div>

            <textarea
              id="video-prompt"
              rows={4}
              maxLength={500}
              value={draft.prompt}
              onChange={(e) => handlePromptChange(e.target.value)}
              placeholder={t.studio.promptPlaceholder}
              className="w-full rounded-xl border border-white/15 bg-[#090B12] p-3.5 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />

            <p className="text-xs text-slate-400">{t.studio.promptHelper}</p>

            {/* Sample Prompts */}
            <div className="space-y-2 border-t border-white/10 pt-3">
              <div className="text-xs font-medium text-slate-400">
                {t.studio.samplePromptsLabel}
              </div>
              <div className="flex flex-wrap gap-2">
                {t.studio.samplePrompts.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePromptChange(sample)}
                    className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-start text-xs text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-white"
                  >
                    {sample.length > 54 ? `${sample.slice(0, 54)}...` : sample}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Style Selection */}
          <div className="rounded-2xl border border-white/10 bg-[#10131F] p-5 sm:p-6 space-y-4">
            <h2 className="text-sm font-semibold text-white">{t.studio.styleLabel}</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {VIDEO_STYLES.map((preset) => {
                const isSelected = draft.style === preset.id;
                const copy = t.styles[preset.id];
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleStyleChange(preset.id)}
                    aria-pressed={isSelected}
                    className={`group flex items-start gap-3 rounded-xl border p-3 text-start transition-colors ${
                      isSelected
                        ? 'border-cyan-400 bg-gradient-to-r from-violet-600/20 to-cyan-500/15'
                        : 'border-white/10 bg-[#090B12] hover:border-white/25'
                    }`}
                  >
                    <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10">
                      <StyleThumbnail
                        imageUrl={preset.imageUrl}
                        alt={copy.name}
                        accentGradient={preset.accentGradient}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-sm font-semibold text-white">{copy.name}</div>
                      <div className="line-clamp-2 text-xs leading-relaxed text-slate-400">
                        {copy.summary}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>


          {/* Long-form outline: free planning only */}
          <div className="rounded-2xl border border-cyan-400/25 bg-cyan-500/5 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white">{lang === 'ar' ? 'مخطط الفيديو الطويل' : 'Long-form video outline'}</h2>
            <p className="text-xs leading-relaxed text-slate-400">
              {lang === 'ar'
                ? 'اختر المدة لإنشاء مخطط مشاهد مجاني وحفظه في مشروعك. هذه خطوة تخطيط فقط؛ لا تنشئ فيديو ولا تخصم رصيد Magic Hour.'
                : 'Choose a duration to create and save a free scene outline. Planning only: no video is rendered and no Magic Hour credits are used.'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {([300, 600, 900] as const).map((seconds) => (
                <button
                  key={seconds}
                  type="button"
                  onClick={() => setTargetDurationSeconds(seconds)}
                  aria-pressed={targetDurationSeconds === seconds}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-semibold ${targetDurationSeconds === seconds ? 'border-cyan-400 bg-cyan-500/15 text-white' : 'border-white/10 bg-[#090B12] text-slate-300'}`}
                >
                  {seconds / 60} {lang === 'ar' ? 'دقائق' : 'min'}
                </button>
              ))}
            </div>
            <p className="text-xs text-cyan-200/80">
              {lang === 'ar'
                ? `سيُنشأ ${targetDurationSeconds / 10} مشهداً، مدة كل منها 10 ثوانٍ، كمخطط أولي قابل للتطوير.`
                : `${targetDurationSeconds / 10} outline scenes, 10 seconds each, will be saved as a starting plan.`}
            </p>
          </div>

          {/* Duration & Aspect Ratio */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Duration */}
            <div className="rounded-2xl border border-white/10 bg-[#10131F] p-5 space-y-3">
              <h2 className="text-sm font-semibold text-white">{t.studio.durationLabel}</h2>
              {executionMode === 'provider' ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleDurationChange(3)}
                      aria-pressed={draft.durationSeconds === 3}
                      className="min-h-[44px] rounded-xl border border-cyan-400 bg-gradient-to-r from-violet-600/25 to-cyan-500/20 px-3 py-2 text-sm font-semibold text-white"
                    >
                      {t.durations[3] ?? '3 ثوانٍ'} · 120 Credits
                    </button>
                    {[5, 10, 15, 30].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        disabled
                        title={lang === 'ar' ? 'غير متاح حالياً في وضع التوليد الحقيقي حتى التحقق من التكلفة والرصيد.' : 'Unavailable in real generation until cost and balance are verified.'}
                        className="min-h-[44px] cursor-not-allowed rounded-xl border border-white/10 bg-[#090B12] px-3 py-2 text-sm font-semibold text-slate-500 opacity-70"
                      >
                        {t.durations[sec as DurationSeconds]}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled
                      title={lang === 'ar' ? 'غير متاح حالياً في وضع التوليد الحقيقي.' : 'Not currently available in real generation.'}
                      className="min-h-[44px] cursor-not-allowed rounded-xl border border-white/10 bg-[#090B12] px-3 py-2 text-sm font-semibold text-slate-500 opacity-70"
                    >
                      {lang === 'ar' ? 'دقيقة واحدة' : '1 minute'}
                    </button>
                  </div>
                  <p className="text-xs text-slate-400">{lang === 'ar' ? 'أعدنا إظهار جميع المدد. مدة 3 ثوانٍ فقط متاحة الآن ضمن رصيدك المتحقق؛ المدد الأخرى ظاهرة لكنها مقفلة مؤقتاً حتى نتحقق من تكلفتها وحدود حساب Magic Hour.' : 'All durations are visible again. Only 3 seconds is currently enabled within your verified balance; the others remain locked until their costs and Magic Hour account limits are verified.'}</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {VIDEO_DURATIONS.filter((sec) => sec !== 3).map((sec) => {
                    const isSelected = draft.durationSeconds === sec;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => handleDurationChange(sec)}
                        aria-pressed={isSelected}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-semibold font-mono-num transition-colors ${
                          isSelected
                            ? 'border-cyan-400 bg-gradient-to-r from-violet-600/25 to-cyan-500/20 text-white'
                            : 'border-white/10 bg-[#090B12] text-slate-300 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        {t.durations[sec]}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Aspect Ratio */}
            <div className="rounded-2xl border border-white/10 bg-[#10131F] p-5 space-y-3">
              <h2 className="text-sm font-semibold text-white">{t.studio.aspectRatioLabel}</h2>
              <div className="space-y-2">
                {ASPECT_RATIOS.map((ratio) => {
                  const isSelected = draft.aspectRatio === ratio;
                  const info = t.aspectRatios[ratio];
                  return (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => handleRatioChange(ratio)}
                      aria-pressed={isSelected}
                      className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 py-2 text-start transition-colors ${
                        isSelected
                          ? 'border-cyan-400 bg-gradient-to-r from-violet-600/25 to-cyan-500/20 text-white'
                          : 'border-white/10 bg-[#090B12] text-slate-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <span className="text-xs font-semibold">{info.label}</span>
                      <span className="font-mono-num text-xs text-slate-400">{ratio}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Free Demo Mode vs Edge Function Queue Selector */}
          <div className="rounded-2xl border border-white/10 bg-[#10131F] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white">{t.studio.modeLabel}</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setExecutionMode('demo')}
                aria-pressed={executionMode === 'demo'}
                className={`rounded-xl border p-3.5 text-start transition-colors ${
                  executionMode === 'demo'
                    ? 'border-cyan-400 bg-gradient-to-r from-violet-600/20 to-cyan-500/15'
                    : 'border-white/10 bg-[#090B12] hover:border-white/25'
                }`}
              >
                <div className="text-xs font-semibold text-white">{t.studio.demoModeTitle}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {t.studio.demoModeDesc}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setExecutionMode('provider');
                  if (draft.durationSeconds !== 3) handleDurationChange(3);
                }}
                aria-pressed={executionMode === 'provider'}
                className={`rounded-xl border p-3.5 text-start transition-colors ${
                  executionMode === 'provider'
                    ? 'border-cyan-400 bg-gradient-to-r from-violet-600/20 to-cyan-500/15'
                    : 'border-white/10 bg-[#090B12] hover:border-white/25'
                }`}
              >
                <div className="text-xs font-semibold text-white">{lang === 'ar' ? 'Magic Hour – توليد حقيقي' : 'Magic Hour – Real generation'}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {lang === 'ar' ? 'يرسل الطلب إلى مزود الفيديو الحقيقي عبر الخادم. قد تُخصم أرصدة من حساب Magic Hour.' : 'Submits the request to the real video provider through the server. Magic Hour credits may be charged.'}
                </p>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-sm text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Submit Row */}
          <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#10131F] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <div className="text-xs text-slate-400">{t.studio.estimatedCostLabel}</div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono-num text-xl font-bold text-white">
                  {estimatedCredits ?? '—'}
                </span>
                <span className="text-xs text-cyan-300">{t.studio.creditsUnit}</span>
              </div>
              <p className="text-xs text-slate-500">{executionMode === 'provider' ? (lang === 'ar' ? (draft.durationSeconds === 3 ? 'آخر محاولة أعادت تكلفة 72 نقطة لمدة 3 ثوانٍ، بينما رصيدك المتاح 22 نقطة. قد تتغير التكلفة؛ تحقق من رصيد المزود قبل الإرسال.' : 'اختر 3 ثوانٍ لعرض تقدير Magic Hour الصحيح.') : (draft.durationSeconds === 3 ? 'Your latest attempt returned 72 credits for this 3-second setting while your balance was 22. Costs can change; verify the current provider quote before dispatch.' : 'Choose 3 seconds to show the verified Magic Hour estimate.')) : t.studio.creditsNote}</p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60 whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? t.studio.savingButton : t.studio.generateButton}</span>
            </button>
          </div>
        </form>

        {/* Right / End Column: Honest Specification Preview */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-white/10 bg-[#10131F] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-white">{t.studio.previewPanelTitle}</h2>
              <span className="font-mono-num text-xs text-cyan-300">
                {draft.aspectRatio} · {t.durations[draft.durationSeconds]}
              </span>
            </div>

            <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-white/10 bg-[#090B12] p-5">
              <div
                className={`${previewRatioClass} w-full overflow-hidden rounded-xl border border-cyan-400/40 bg-gradient-to-br ${selectedStyleMeta.accentGradient} relative flex flex-col items-center justify-center p-4 text-center`}
              >
                <Film className="h-8 w-8 text-cyan-300/80" aria-hidden="true" />
                <div className="mt-3 text-xs font-semibold text-white">
                  {t.styles[draft.style].name}
                </div>
                <div className="mt-1 font-mono-num text-[11px] text-slate-300">
                  {draft.aspectRatio} · {t.durations[draft.durationSeconds]}
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                  {t.studio.previewRequirementNote}
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-white/10 pt-4">
              <div className="text-xs font-medium text-slate-400">{t.studio.promptLabel}</div>
              <p className="text-sm leading-relaxed text-slate-200">
                {draft.prompt.trim() || t.studio.previewEmptyPrompt}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
