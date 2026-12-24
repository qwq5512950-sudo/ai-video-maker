import {
  SUPABASE_TABLES,
  hasInvalidSupabaseEnv,
  hasSecretKeyInFrontend,
  isSupabaseConfigured,
  isValidVideoUrl,
  supabase,
  type ProfileRow,
  type VideoProjectRow,
  type VideoRequestRow,
} from '../lib/supabase';
import type {
  AspectRatio,
  DurationSeconds,
  Language,
  PlanId,
  UserProfile,
  VideoGenerationSegment,
  VideoProject,
  VideoRequest,
  VideoStyleId,
} from '../types';

const STORAGE_KEYS = {
  USERS: 'avm_mvp_users_v1',
  SESSION_USER_ID: 'avm_mvp_session_user_id_v1',
  VIDEO_REQUESTS: 'avm_mvp_video_requests_v1',
  VIDEO_PROJECTS: 'avm_mvp_video_projects_v1',
  LANG: 'avm_mvp_language_v1',
  VIDEO_OUTLINES: 'avm_mvp_video_outlines_v1',
} as const;

interface StoredLocalUser {
  id: string;
  fullName: string;
  email: string;
  passwordDigest: string;
  planId: PlanId;
  creditsBalance: number;
  creditsMonthlyAllowance: number;
  preferredLanguage: Language;
  createdAt: string;
}

const PLAN_ALLOWANCES: Record<PlanId, number> = {
  starter: 120,
  creator: 600,
  studio: 2400,
};

async function digestPassword(password: string, email: string): Promise<string> {
  const normalized = `${email.trim().toLowerCase()}::${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(normalized);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(normalized);
}

function readLocalUsers(): StoredLocalUser[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    return raw ? (JSON.parse(raw) as StoredLocalUser[]) : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users: StoredLocalUser[]): void {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function normalizeStatus(raw: string | undefined): VideoRequest['status'] {
  if (raw === 'processing' || raw === 'completed' || raw === 'failed' || raw === 'saved') {
    return raw;
  }
  return 'saved';
}

function normalizeStoredRequest(item: VideoRequest): VideoRequest {
  return {
    ...item,
    status: normalizeStatus(item.status),
    providerName: item.providerName ?? null,
    providerJobId: item.providerJobId ?? null,
    outputVideoUrl: isValidVideoUrl(item.outputVideoUrl) ? item.outputVideoUrl.trim() : null,
    updatedAt: item.updatedAt ?? item.createdAt,
  };
}

function readLocalRequests(): VideoRequest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.VIDEO_REQUESTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as VideoRequest[];
    return Array.isArray(parsed) ? parsed.map(normalizeStoredRequest) : [];
  } catch {
    return [];
  }
}

function writeLocalRequests(items: VideoRequest[]): void {
  localStorage.setItem(STORAGE_KEYS.VIDEO_REQUESTS, JSON.stringify(items));
}

function readLocalProjects(): VideoProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.VIDEO_PROJECTS);
    if (!raw) {
      const legacyRequests = readLocalRequests();
      if (legacyRequests.length === 0) return [];
      const migrated: VideoProject[] = legacyRequests.map((req) => ({
        ...req,
        id: req.id.startsWith('proj-') ? req.id : `proj-${req.id}`,
        requestId: req.id,
      }));
      writeLocalProjects(migrated);
      return migrated;
    }
    const parsed = JSON.parse(raw) as VideoProject[];
    return Array.isArray(parsed) ? parsed.map(normalizeStoredRequest) : [];
  } catch {
    return [];
  }
}

function writeLocalProjects(items: VideoProject[]): void {
  localStorage.setItem(STORAGE_KEYS.VIDEO_PROJECTS, JSON.stringify(items));
}

function buildStarterRequests(userId: string, lang: Language): VideoRequest[] {
  const now = Date.now();
  const t1 = new Date(now - 1000 * 60 * 60 * 5).toISOString();
  const t2 = new Date(now - 1000 * 60 * 60 * 26).toISOString();
  const t3 = new Date(now - 1000 * 60 * 60 * 54).toISOString();
  return [
    {
      id: `req-${userId}-1`,
      userId,
      title: lang === 'ar' ? 'إعلان منتج تقني في استوديو مظلم' : 'Dark Studio Tech Product Teaser',
      prompt:
        lang === 'ar'
          ? 'لقطة مقربة سينمائية لسماعات رأس سوداء مطفية على حجر داكن مع إضاءة حواف بنفسجية وسماوية هادئة وحركة كاميرا بطيئة.'
          : 'Cinematic macro dolly shot of matte black studio headphones resting on dark basalt slate with subtle violet and cyan rim lighting.',
      style: 'commercial',
      durationSeconds: 10,
      aspectRatio: '16:9',
      estimatedCredits: 25,
      status: 'saved',
      providerRequired: true,
      createdAt: t1,
      updatedAt: t1,
    },
    {
      id: `req-${userId}-2`,
      userId,
      title: lang === 'ar' ? 'مقطع عمودي لمنصة تيك توك وريلز' : 'Vertical Social Reel Concept',
      prompt:
        lang === 'ar'
          ? 'محطة قطار مستقبلية تحت المطر ليلاً مع انعكاسات ضوئية سماوية على الرصيف الرطب وحركة تتبع انسيابية.'
          : 'Futuristic concrete transit pavilion at night after rain with cool cyan reflections on wet stone and smooth tracking camera.',
      style: 'scifi',
      durationSeconds: 15,
      aspectRatio: '9:16',
      estimatedCredits: 40,
      status: 'saved',
      providerRequired: true,
      createdAt: t2,
      updatedAt: t2,
    },
    {
      id: `req-${userId}-3`,
      userId,
      title: lang === 'ar' ? 'رسوم ثلاثية الأبعاد لهوية بصرية' : '3D Brand Identity Loop',
      prompt:
        lang === 'ar'
          ? 'أشرطة زجاجية داكنة تدور بانسيابية في فضاء رمادي عميق مع انعكاسات لونية بنفسجية وسماوية هادئة.'
          : 'Smooth looping rotation of dark obsidian glass ribbons floating in a deep charcoal void with studio cyan and violet reflections.',
      style: 'motion3d',
      durationSeconds: 5,
      aspectRatio: '1:1',
      estimatedCredits: 15,
      status: 'failed',
      providerRequired: true,
      errorMessage:
        lang === 'ar'
          ? 'تعذر بدء التوليد لعدم ربط مزود ذكاء اصطناعي خارجي بعد.'
          : 'Rendering paused: external AI video provider integration required.',
      createdAt: t3,
      updatedAt: t3,
    },
  ];
}

export function calculateEstimatedCredits(
  durationSeconds: DurationSeconds,
  style: VideoStyleId
): number {
  const baseByDuration: Record<DurationSeconds, number> = {
    3: 9,
    5: 15,
    10: 25,
    15: 40,
    30: 75,
  };
  const styleMultiplier = style === 'motion3d' || style === 'scifi' ? 1.2 : 1;
  return Math.round(baseByDuration[durationSeconds] * styleMultiplier);
}

export function getSavedLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.LANG);
    return saved === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
  } catch {
    // Ignore storage quota errors
  }
}

function isLocalUser(userId: string): boolean {
  if (userId.startsWith('user-')) return true;
  try {
    return localStorage.getItem(STORAGE_KEYS.SESSION_USER_ID) === userId;
  } catch {
    return false;
  }
}

function mapSupabaseAuthError(err: unknown): Error {
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message: unknown }).message)
        : '';
  const msg = rawMessage.toLowerCase();

  if (
    msg.includes('invalid path specified in request url') ||
    msg.includes('invalid url') ||
    msg.includes('failed to construct')
  ) {
    return new Error('INVALID_SUPABASE_CONFIG');
  }
  if (msg.includes('invalid login credentials') || msg.includes('invalid_credentials')) {
    return new Error('INVALID_CREDENTIALS');
  }
  if (msg.includes('email not confirmed') || msg.includes('email_not_confirmed')) {
    return new Error('EMAIL_NOT_CONFIRMED');
  }
  if (
    msg.includes('user already registered') ||
    msg.includes('already been registered') ||
    msg.includes('already exists') ||
    msg.includes('email_exists')
  ) {
    return new Error('EMAIL_EXISTS');
  }
  if (msg.includes('weak_password') || msg.includes('password should be at least')) {
    return new Error('WEAK_PASSWORD');
  }
  if (msg.includes('rate limit') || msg.includes('too many requests') || msg.includes('429')) {
    return new Error('RATE_LIMITED');
  }
  if (msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('network')) {
    return new Error('NETWORK_ERROR');
  }
  return new Error('AUTH_GENERIC');
}

function mapVideoRow(row: VideoRequestRow | VideoProjectRow): VideoRequest {
  const projectRow = row as VideoProjectRow;
  return {
    id: row.id,
    userId: row.user_id,
    requestId: projectRow.request_id ?? null,
    title: row.title,
    prompt: row.prompt,
    style: row.style,
    durationSeconds: row.duration_seconds,
    aspectRatio: row.aspect_ratio,
    estimatedCredits: row.estimated_credits,
    status: normalizeStatus(row.status),
    providerRequired: row.provider_required,
    errorMessage: row.error_message ?? null,
    providerName: row.provider_name ?? null,
    providerJobId: row.provider_job_id ?? null,
    outputVideoUrl: isValidVideoUrl(row.output_video_url) ? row.output_video_url.trim() : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? row.created_at,
  };
}

function isMissingTableError(err: unknown): boolean {
  const rawCode =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message: unknown }).message)
        : '';
  const msg = rawMessage.toLowerCase();
  return (
    rawCode === '42P01' ||
    rawCode === 'PGRST205' ||
    msg.includes('could not find the table') ||
    (msg.includes('relation') && msg.includes('does not exist'))
  );
}

function mapSupabaseDbError(err: unknown, fallbackCode: 'SAVE_FAILED' | 'LOAD_FAILED'): Error {
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message: unknown }).message)
        : '';
  const rawCode =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  const msg = rawMessage.toLowerCase();

  if (
    rawCode === '42501' ||
    msg.includes('row-level security') ||
    msg.includes('permission denied') ||
    msg.includes('not authorized')
  ) {
    return new Error('RLS_DENIED');
  }
  if (
    rawCode === '42P01' ||
    rawCode === '42703' ||
    rawCode === '23514' ||
    rawCode === '23502' ||
    rawCode === 'PGRST204' ||
    rawCode === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('check constraint') ||
    msg.includes('schema cache')
  ) {
    return new Error('DB_SCHEMA_ERROR');
  }
  if (
    msg.includes('jwt') ||
    msg.includes('not authenticated') ||
    msg.includes('invalid claim') ||
    rawCode === 'PGRST301'
  ) {
    return new Error('AUTH_REQUIRED');
  }
  if (msg.includes('failed to fetch') || msg.includes('network')) {
    return new Error('NETWORK_ERROR');
  }
  return new Error(fallbackCode);
}

const KNOWN_ERROR_CODES = new Set([
  'SECRET_KEY_NOT_ALLOWED',
  'INVALID_SUPABASE_CONFIG',
  'AUTH_REQUIRED',
  'RLS_DENIED',
  'DB_SCHEMA_ERROR',
  'NETWORK_ERROR',
  'PROMPT_TOO_SHORT',
  'PROJECT_NOT_FOUND',
  'SAVE_FAILED',
  'LOAD_FAILED',
]);

function assertValidSupabaseEnv(): void {
  if (hasSecretKeyInFrontend) {
    throw new Error('SECRET_KEY_NOT_ALLOWED');
  }
  if (hasInvalidSupabaseEnv) {
    throw new Error('INVALID_SUPABASE_CONFIG');
  }
}

export interface RegisterResult {
  user: UserProfile | null;
  confirmationRequired: boolean;
}

export const dataService = {
  isSupabaseMode(): boolean {
    return isSupabaseConfigured && supabase !== null;
  },

  async getCurrentSession(): Promise<UserProfile | null> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: authData } = await supabase.auth.getUser();
        if (authData.user) {
          localStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authData.user.id)
            .maybeSingle();
          const profile = profileData as ProfileRow | null;
          if (profile) {
            return {
              id: profile.id,
              fullName: profile.full_name,
              email: profile.email,
              planId: profile.plan_id,
              creditsBalance: profile.credits_balance,
              creditsMonthlyAllowance: profile.credits_monthly_allowance,
              preferredLanguage: profile.preferred_language,
              createdAt: profile.created_at,
            };
          }
          const email = authData.user.email ?? '';
          const metaName =
            typeof authData.user.user_metadata?.full_name === 'string'
              ? authData.user.user_metadata.full_name
              : email.split('@')[0] || 'Creator';
          const metaLang =
            authData.user.user_metadata?.preferred_language === 'en' ? 'en' : 'ar';
          return {
            id: authData.user.id,
            fullName: metaName,
            email,
            planId: 'starter',
            creditsBalance: PLAN_ALLOWANCES.starter,
            creditsMonthlyAllowance: PLAN_ALLOWANCES.starter,
            preferredLanguage: metaLang,
            createdAt: authData.user.created_at ?? new Date().toISOString(),
          };
        }
      } catch {
        // Fall through to check local demo session when no Supabase auth session is active
      }
    }

    const localSessionId = localStorage.getItem(STORAGE_KEYS.SESSION_USER_ID);
    if (localSessionId) {
      const users = readLocalUsers();
      const found = users.find((u) => u.id === localSessionId);
      if (found) {
        return {
          id: found.id,
          fullName: found.fullName,
          email: found.email,
          planId: found.planId,
          creditsBalance: found.creditsBalance,
          creditsMonthlyAllowance: found.creditsMonthlyAllowance,
          preferredLanguage: found.preferredLanguage,
          createdAt: found.createdAt,
        };
      }
    }

    return null;
  },

  async registerUser(params: {
    fullName: string;
    email: string;
    password: string;
    preferredLanguage: Language;
  }): Promise<RegisterResult> {
    const cleanEmail = params.email.trim().toLowerCase();
    const cleanName = params.fullName.trim();

    assertValidSupabaseEnv();

    if (isSupabaseConfigured && supabase) {
      localStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
      try {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: params.password,
          options: {
            data: {
              full_name: cleanName,
              preferred_language: params.preferredLanguage,
            },
          },
        });
        if (error) {
          throw mapSupabaseAuthError(error);
        }
        if (!data.user) {
          throw new Error('AUTH_GENERIC');
        }
        if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          throw new Error('EMAIL_EXISTS');
        }

        if (!data.session) {
          return { user: null, confirmationRequired: true };
        }

        const profile: UserProfile = {
          id: data.user.id,
          fullName: cleanName,
          email: cleanEmail,
          planId: 'starter',
          creditsBalance: PLAN_ALLOWANCES.starter,
          creditsMonthlyAllowance: PLAN_ALLOWANCES.starter,
          preferredLanguage: params.preferredLanguage,
          createdAt: data.user.created_at ?? new Date().toISOString(),
        };
        return { user: profile, confirmationRequired: false };
      } catch (err) {
        if (
          err instanceof Error &&
          [
            'INVALID_SUPABASE_CONFIG',
            'EMAIL_EXISTS',
            'WEAK_PASSWORD',
            'RATE_LIMITED',
            'NETWORK_ERROR',
            'AUTH_GENERIC',
          ].includes(err.message)
        ) {
          throw err;
        }
        throw mapSupabaseAuthError(err);
      }
    }

    const users = readLocalUsers();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('EMAIL_EXISTS');
    }

    const passwordDigest = await digestPassword(params.password, cleanEmail);
    const newUser: StoredLocalUser = {
      id: `user-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`,
      fullName: cleanName,
      email: cleanEmail,
      passwordDigest,
      planId: 'starter',
      creditsBalance: PLAN_ALLOWANCES.starter,
      creditsMonthlyAllowance: PLAN_ALLOWANCES.starter,
      preferredLanguage: params.preferredLanguage,
      createdAt: new Date().toISOString(),
    };

    writeLocalUsers([...users, newUser]);
    localStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, newUser.id);

    const existingRequests = readLocalRequests();
    const existingProjects = readLocalProjects();
    const seeded = buildStarterRequests(newUser.id, params.preferredLanguage);
    writeLocalRequests([...seeded, ...existingRequests]);

    const seededProjects: VideoProject[] = seeded.map((req) => ({
      ...req,
      id: `proj-${req.id}`,
      requestId: req.id,
    }));
    writeLocalProjects([...seededProjects, ...existingProjects]);

    return {
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        planId: newUser.planId,
        creditsBalance: newUser.creditsBalance,
        creditsMonthlyAllowance: newUser.creditsMonthlyAllowance,
        preferredLanguage: newUser.preferredLanguage,
        createdAt: newUser.createdAt,
      },
      confirmationRequired: false,
    };
  },

  async loginUser(params: { email: string; password: string }): Promise<UserProfile> {
    const cleanEmail = params.email.trim().toLowerCase();

    assertValidSupabaseEnv();

    if (isSupabaseConfigured && supabase) {
      localStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: params.password,
        });
        if (error) {
          throw mapSupabaseAuthError(error);
        }
        if (!data.user) {
          throw new Error('INVALID_CREDENTIALS');
        }

        const sessionProfile = await this.getCurrentSession();
        if (sessionProfile) return sessionProfile;

        const metaName =
          typeof data.user.user_metadata?.full_name === 'string'
            ? data.user.user_metadata.full_name
            : cleanEmail.split('@')[0];
        const metaLang =
          data.user.user_metadata?.preferred_language === 'en' ? 'en' : 'ar';

        return {
          id: data.user.id,
          fullName: metaName,
          email: data.user.email ?? cleanEmail,
          planId: 'starter',
          creditsBalance: PLAN_ALLOWANCES.starter,
          creditsMonthlyAllowance: PLAN_ALLOWANCES.starter,
          preferredLanguage: metaLang,
          createdAt: data.user.created_at ?? new Date().toISOString(),
        };
      } catch (err) {
        if (
          err instanceof Error &&
          [
            'INVALID_SUPABASE_CONFIG',
            'INVALID_CREDENTIALS',
            'EMAIL_NOT_CONFIRMED',
            'RATE_LIMITED',
            'NETWORK_ERROR',
            'AUTH_GENERIC',
          ].includes(err.message)
        ) {
          throw err;
        }
        throw mapSupabaseAuthError(err);
      }
    }

    const users = readLocalUsers();
    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) throw new Error('INVALID_CREDENTIALS');

    const digest = await digestPassword(params.password, cleanEmail);
    if (digest !== user.passwordDigest) {
      throw new Error('INVALID_CREDENTIALS');
    }

    localStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, user.id);

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      planId: user.planId,
      creditsBalance: user.creditsBalance,
      creditsMonthlyAllowance: user.creditsMonthlyAllowance,
      preferredLanguage: user.preferredLanguage,
      createdAt: user.createdAt,
    };
  },

  async loginDemoWorkspace(preferredLanguage: Language): Promise<UserProfile> {
    const demoEmail = 'creator@aivideomaker.demo';
    const users = readLocalUsers();
    let demoUser = users.find((u) => u.email === demoEmail);

    if (!demoUser) {
      const passwordDigest = await digestPassword('demo-workspace-access', demoEmail);
      demoUser = {
        id: 'user-demo-creator',
        fullName: preferredLanguage === 'ar' ? 'سارة المنصور' : 'Sara Al-Mansour',
        email: demoEmail,
        passwordDigest,
        planId: 'creator',
        creditsBalance: 520,
        creditsMonthlyAllowance: 600,
        preferredLanguage,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
      };
      writeLocalUsers([...users, demoUser]);

      const existing = readLocalRequests();
      const existingProjects = readLocalProjects();
      if (!existing.some((r) => r.userId === demoUser!.id)) {
        const seeded = buildStarterRequests(demoUser.id, preferredLanguage);
        writeLocalRequests([...seeded, ...existing]);
        const seededProjects: VideoProject[] = seeded.map((req) => ({
          ...req,
          id: `proj-${req.id}`,
          requestId: req.id,
        }));
        writeLocalProjects([...seededProjects, ...existingProjects]);
      }
    }

    localStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, demoUser.id);
    return {
      id: demoUser.id,
      fullName: demoUser.fullName,
      email: demoUser.email,
      planId: demoUser.planId,
      creditsBalance: demoUser.creditsBalance,
      creditsMonthlyAllowance: demoUser.creditsMonthlyAllowance,
      preferredLanguage: demoUser.preferredLanguage,
      createdAt: demoUser.createdAt,
    };
  },

  async logoutUser(): Promise<void> {
    localStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore signOut errors when clearing local session
      }
    }
  },

  async listVideoRequests(userId: string): Promise<VideoRequest[]> {
    if (!isLocalUser(userId)) {
      assertValidSupabaseEnv();
    }

    if (isSupabaseConfigured && supabase && !isLocalUser(userId)) {
      try {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) {
          throw new Error('AUTH_REQUIRED');
        }
        const activeUserId = authData.user.id;
        const { data, error } = await supabase
          .from(SUPABASE_TABLES.videoRequests)
          .select('*')
          .eq('user_id', activeUserId)
          .order('created_at', { ascending: false });
        if (error) {
          throw mapSupabaseDbError(error, 'LOAD_FAILED');
        }
        const rows = (data ?? []) as VideoRequestRow[];
        return rows.map(mapVideoRow);
      } catch (err) {
        if (err instanceof Error && KNOWN_ERROR_CODES.has(err.message)) {
          throw err;
        }
        throw mapSupabaseDbError(err, 'LOAD_FAILED');
      }
    }

    return readLocalRequests()
      .filter((item) => item.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async listVideoProjects(userId: string): Promise<VideoProject[]> {
    if (!isLocalUser(userId)) {
      assertValidSupabaseEnv();
    }

    if (isSupabaseConfigured && supabase && !isLocalUser(userId)) {
      try {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) {
          throw new Error('AUTH_REQUIRED');
        }
        const activeUserId = authData.user.id;
        const { data, error } = await supabase
          .from(SUPABASE_TABLES.videoProjects)
          .select('*')
          .eq('user_id', activeUserId)
          .order('created_at', { ascending: false });

        if (error) {
          if (isMissingTableError(error)) {
            return await this.listVideoRequests(userId);
          }
          throw mapSupabaseDbError(error, 'LOAD_FAILED');
        }

        const rows = (data ?? []) as VideoProjectRow[];
        return rows.map(mapVideoRow);
      } catch (err) {
        if (err instanceof Error && KNOWN_ERROR_CODES.has(err.message)) {
          throw err;
        }
        throw mapSupabaseDbError(err, 'LOAD_FAILED');
      }
    }

    return readLocalProjects()
      .filter((item) => item.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },


  async createVideoOutline(params: {
    userId: string;
    requestId: string;
    prompt: string;
    targetDurationSeconds: 300 | 600 | 900;
  }): Promise<number> {
    const totalScenes = params.targetDurationSeconds / 10;
    const phases = [
      'افتتاحية وتمهيد بصري',
      'تقديم الموضوع والسياق',
      'شرح الفكرة أو الخطوة الأولى',
      'تفاصيل ومراحل متتابعة',
      'أمثلة وتطبيقات واقعية',
      'النتيجة والخلاصة',
    ];
    const rows = Array.from({ length: totalScenes }, (_, index) => {
      const phaseIndex = Math.min(phases.length - 1, Math.floor(index * phases.length / totalScenes));
      const phase = phases[phaseIndex];
      const scenePrompt = `المشهد ${index + 1} من ${totalScenes}: ${phase}. الموضوع الأساسي: ${params.prompt}. لقطة وثائقية مترابطة، انتقال طبيعي من المشهد السابق، دون نصوص مكتوبة داخل الصورة.`;
      return {
        request_id: params.requestId,
        user_id: params.userId,
        segment_index: index + 1,
        prompt: scenePrompt,
        duration_seconds: 10,
        status: 'queued',
      };
    });

    if (supabase && !isLocalUser(params.userId)) {
      const { error: requestError } = await supabase
        .from(SUPABASE_TABLES.videoRequests)
        .update({ target_duration_seconds: params.targetDurationSeconds })
        .eq('id', params.requestId)
        .eq('user_id', params.userId);
      if (requestError) throw mapSupabaseDbError(requestError, 'SAVE_FAILED');

      const { error: projectError } = await supabase
        .from(SUPABASE_TABLES.videoProjects)
        .update({ target_duration_seconds: params.targetDurationSeconds })
        .eq('request_id', params.requestId)
        .eq('user_id', params.userId);
      if (projectError) console.warn('[AI Video Maker] long video project mirror update failed', projectError.message);

      const { error: segmentError } = await supabase
        .from('video_generation_segments')
        .upsert(rows, { onConflict: 'request_id,segment_index' });
      if (segmentError) throw mapSupabaseDbError(segmentError, 'SAVE_FAILED');
    } else {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.VIDEO_OUTLINES) || '{}') as Record<string, unknown>;
      saved[params.requestId] = {
        targetDurationSeconds: params.targetDurationSeconds,
        segments: rows.map(({ request_id, user_id, ...segment }) => segment),
      };
      localStorage.setItem(STORAGE_KEYS.VIDEO_OUTLINES, JSON.stringify(saved));
    }
    return totalScenes;
  },

  async listVideoSegments(userId: string, requestId: string): Promise<VideoGenerationSegment[]> {
    if (supabase && !isLocalUser(userId)) {
      const { data, error } = await supabase
        .from('video_generation_segments')
        .select('id, request_id, user_id, segment_index, prompt, duration_seconds, status, provider_name, provider_job_id, output_video_url, error_message')
        .eq('request_id', requestId)
        .eq('user_id', userId)
        .order('segment_index', { ascending: true });
      if (error) throw mapSupabaseDbError(error, 'LOAD_FAILED');
      return (data ?? []).map((row) => ({
        id: row.id,
        requestId: row.request_id,
        userId: row.user_id,
        segmentIndex: row.segment_index,
        prompt: row.prompt,
        durationSeconds: row.duration_seconds,
        status: row.status,
        providerName: row.provider_name,
        providerJobId: row.provider_job_id,
        outputVideoUrl: row.output_video_url,
        errorMessage: row.error_message,
      }));
    }

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.VIDEO_OUTLINES) || '{}') as Record<string, {
      segments?: Array<{ segment_index: number; prompt: string; duration_seconds: number; status: VideoGenerationSegment['status'] }>;
    }>;
    const outline = saved[requestId];
    return (outline?.segments ?? []).map((segment) => ({
      id: `${requestId}-${segment.segment_index}`,
      requestId,
      userId,
      segmentIndex: segment.segment_index,
      prompt: segment.prompt,
      durationSeconds: segment.duration_seconds,
      status: segment.status ?? 'queued',
    }));
  },

  async updateVideoSegmentPrompt(params: {
    userId: string;
    requestId: string;
    segmentId: string;
    segmentIndex: number;
    prompt: string;
  }): Promise<VideoGenerationSegment> {
    const cleanPrompt = params.prompt.trim();
    if (!cleanPrompt) throw new Error('PROMPT_TOO_SHORT');

    if (supabase && !isLocalUser(params.userId)) {
      const { data, error } = await supabase
        .from('video_generation_segments')
        .update({ prompt: cleanPrompt, updated_at: new Date().toISOString() })
        .eq('id', params.segmentId)
        .eq('request_id', params.requestId)
        .eq('user_id', params.userId)
        .select('id, request_id, user_id, segment_index, prompt, duration_seconds, status, provider_name, provider_job_id, output_video_url, error_message')
        .single();
      if (error) throw mapSupabaseDbError(error, 'SAVE_FAILED');
      return {
        id: data.id,
        requestId: data.request_id,
        userId: data.user_id,
        segmentIndex: data.segment_index,
        prompt: data.prompt,
        durationSeconds: data.duration_seconds,
        status: data.status,
        providerName: data.provider_name,
        providerJobId: data.provider_job_id,
        outputVideoUrl: data.output_video_url,
        errorMessage: data.error_message,
      };
    }

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.VIDEO_OUTLINES) || '{}') as Record<string, {
      targetDurationSeconds?: number;
      segments?: Array<{ segment_index: number; prompt: string; duration_seconds: number; status: VideoGenerationSegment['status'] }>;
    }>;
    const outline = saved[params.requestId];
    if (!outline?.segments) throw new Error('SEGMENT_NOT_FOUND');
    const target = outline.segments.find((segment) => segment.segment_index === params.segmentIndex);
    if (!target) throw new Error('SEGMENT_NOT_FOUND');
    target.prompt = cleanPrompt;
    localStorage.setItem(STORAGE_KEYS.VIDEO_OUTLINES, JSON.stringify(saved));
    return {
      id: params.segmentId,
      requestId: params.requestId,
      userId: params.userId,
      segmentIndex: target.segment_index,
      prompt: target.prompt,
      durationSeconds: target.duration_seconds,
      status: target.status ?? 'queued',
    };
  },

  async createVideoRequest(params: {
    userId: string;
    prompt: string;
    style: VideoStyleId;
    durationSeconds: DurationSeconds;
    aspectRatio: AspectRatio;
  }): Promise<VideoRequest> {
    const cleanPrompt = params.prompt.trim();
    if (cleanPrompt.length < 12) {
      throw new Error('PROMPT_TOO_SHORT');
    }
    const title =
      cleanPrompt.length > 48 ? `${cleanPrompt.slice(0, 48).trim()}...` : cleanPrompt;
    const estimatedCredits = calculateEstimatedCredits(params.durationSeconds, params.style);
    const nowIso = new Date().toISOString();

    if (!isLocalUser(params.userId)) {
      assertValidSupabaseEnv();
    }

    if (isSupabaseConfigured && supabase && !isLocalUser(params.userId)) {
      try {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) {
          throw new Error('AUTH_REQUIRED');
        }
        const activeUserId = authData.user.id;

        const { data: rawData, error } = await supabase
          .from(SUPABASE_TABLES.videoRequests)
          .insert({
            user_id: activeUserId,
            title,
            prompt: cleanPrompt,
            style: params.style,
            duration_seconds: params.durationSeconds,
            aspect_ratio: params.aspectRatio,
            estimated_credits: estimatedCredits,
            status: 'saved',
            provider_required: true,
          })
          .select()
          .single();
        const data = rawData as VideoRequestRow | null;
        if (error || !data || !data.id) {
          throw mapSupabaseDbError(error, 'SAVE_FAILED');
        }

        // Keep public.video_projects connected and synchronized with every saved request
        const { error: projectInsertError } = await supabase
          .from(SUPABASE_TABLES.videoProjects)
          .insert({
            user_id: activeUserId,
            request_id: data.id,
            title: data.title,
            prompt: data.prompt,
            style: data.style,
            duration_seconds: data.duration_seconds,
            aspect_ratio: data.aspect_ratio,
            estimated_credits: data.estimated_credits,
            status: data.status,
            provider_required: data.provider_required,
          });
        if (projectInsertError) {
          // video_requests is the canonical record. A failure to create the
          // secondary project-list mirror must not discard a valid request or
          // prevent the video provider from receiving it.
          console.warn('[AI Video Maker] video_projects mirror insert failed', {
            code: projectInsertError.code ?? null,
            message: projectInsertError.message ?? null,
            details: projectInsertError.details ?? null,
            hint: projectInsertError.hint ?? null,
          });
        }

        return mapVideoRow(data);
      } catch (err) {
        if (err instanceof Error && KNOWN_ERROR_CODES.has(err.message)) {
          throw err;
        }
        throw mapSupabaseDbError(err, 'SAVE_FAILED');
      }
    }

    const reqId = `req-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;
    const newItem: VideoRequest = {
      id: reqId,
      userId: params.userId,
      requestId: reqId,
      title,
      prompt: cleanPrompt,
      style: params.style,
      durationSeconds: params.durationSeconds,
      aspectRatio: params.aspectRatio,
      estimatedCredits,
      status: 'saved',
      providerRequired: true,
      errorMessage: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const existing = readLocalRequests();
    const existingProjects = readLocalProjects();
    writeLocalRequests([newItem, ...existing]);
    const verified = readLocalRequests().find(
      (item) => item.id === newItem.id && item.userId === params.userId
    );
    if (!verified) {
      throw new Error('SAVE_FAILED');
    }

    const newProject: VideoProject = {
      ...newItem,
      id: `proj-${reqId}`,
      requestId: reqId,
    };
    writeLocalProjects([newProject, ...existingProjects]);

    return verified;
  },

  async updateVideoRequest(params: {
    userId: string;
    requestId: string;
    title?: string;
    prompt: string;
    style: VideoStyleId;
    durationSeconds: DurationSeconds;
    aspectRatio: AspectRatio;
  }): Promise<VideoRequest> {
    const cleanPrompt = params.prompt.trim();
    if (cleanPrompt.length < 12) {
      throw new Error('PROMPT_TOO_SHORT');
    }
    const cleanTitle = (params.title ?? '').trim();
    const resolvedTitle =
      cleanTitle.length > 0
        ? cleanTitle.slice(0, 80)
        : cleanPrompt.length > 48
          ? `${cleanPrompt.slice(0, 48).trim()}...`
          : cleanPrompt;
    const estimatedCredits = calculateEstimatedCredits(params.durationSeconds, params.style);
    const nowIso = new Date().toISOString();

    if (!isLocalUser(params.userId)) {
      assertValidSupabaseEnv();
    }

    if (isSupabaseConfigured && supabase && !isLocalUser(params.userId)) {
      try {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) {
          throw new Error('AUTH_REQUIRED');
        }
        const activeUserId = authData.user.id;
        const { data: rawData, error } = await supabase
          .from(SUPABASE_TABLES.videoRequests)
          .update({
            title: resolvedTitle,
            prompt: cleanPrompt,
            style: params.style,
            duration_seconds: params.durationSeconds,
            aspect_ratio: params.aspectRatio,
            estimated_credits: estimatedCredits,
            updated_at: nowIso,
          })
          .eq('id', params.requestId)
          .eq('user_id', activeUserId)
          .select()
          .single();
        const data = rawData as VideoRequestRow | null;
        if (error || !data) throw mapSupabaseDbError(error, 'SAVE_FAILED');

        await supabase
          .from(SUPABASE_TABLES.videoProjects)
          .update({
            title: resolvedTitle,
            prompt: cleanPrompt,
            style: params.style,
            duration_seconds: params.durationSeconds,
            aspect_ratio: params.aspectRatio,
            estimated_credits: estimatedCredits,
            updated_at: nowIso,
          })
          .eq('request_id', data.id)
          .eq('user_id', activeUserId);

        return mapVideoRow(data);
      } catch (err) {
        if (err instanceof Error && KNOWN_ERROR_CODES.has(err.message)) {
          throw err;
        }
        throw mapSupabaseDbError(err, 'SAVE_FAILED');
      }
    }

    const existing = readLocalRequests();
    const targetIndex = existing.findIndex(
      (item) => item.id === params.requestId && item.userId === params.userId
    );
    if (targetIndex === -1) {
      throw new Error('PROJECT_NOT_FOUND');
    }
    const updatedItem: VideoRequest = {
      ...existing[targetIndex],
      title: resolvedTitle,
      prompt: cleanPrompt,
      style: params.style,
      durationSeconds: params.durationSeconds,
      aspectRatio: params.aspectRatio,
      estimatedCredits,
      updatedAt: nowIso,
    };
    const nextList = [...existing];
    nextList[targetIndex] = updatedItem;
    writeLocalRequests(nextList);

    const existingProjects = readLocalProjects();
    writeLocalProjects(
      existingProjects.map((proj) =>
        proj.userId === params.userId && (proj.requestId === params.requestId || proj.id === params.requestId)
          ? {
              ...proj,
              title: resolvedTitle,
              prompt: cleanPrompt,
              style: params.style,
              durationSeconds: params.durationSeconds,
              aspectRatio: params.aspectRatio,
              estimatedCredits,
              updatedAt: nowIso,
            }
          : proj
      )
    );

    return updatedItem;
  },

  async updateVideoProject(params: {
    userId: string;
    projectId: string;
    title?: string;
    prompt: string;
    style: VideoStyleId;
    durationSeconds: DurationSeconds;
    aspectRatio: AspectRatio;
  }): Promise<VideoProject> {
    const cleanPrompt = params.prompt.trim();
    if (cleanPrompt.length < 12) {
      throw new Error('PROMPT_TOO_SHORT');
    }
    const cleanTitle = (params.title ?? '').trim();
    const resolvedTitle =
      cleanTitle.length > 0
        ? cleanTitle.slice(0, 80)
        : cleanPrompt.length > 48
          ? `${cleanPrompt.slice(0, 48).trim()}...`
          : cleanPrompt;
    const estimatedCredits = calculateEstimatedCredits(params.durationSeconds, params.style);
    const nowIso = new Date().toISOString();

    if (!isLocalUser(params.userId)) {
      assertValidSupabaseEnv();
    }

    if (isSupabaseConfigured && supabase && !isLocalUser(params.userId)) {
      try {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) {
          throw new Error('AUTH_REQUIRED');
        }
        const activeUserId = authData.user.id;
        const { data: rawData, error } = await supabase
          .from(SUPABASE_TABLES.videoProjects)
          .update({
            title: resolvedTitle,
            prompt: cleanPrompt,
            style: params.style,
            duration_seconds: params.durationSeconds,
            aspect_ratio: params.aspectRatio,
            estimated_credits: estimatedCredits,
            updated_at: nowIso,
          })
          .eq('id', params.projectId)
          .eq('user_id', activeUserId)
          .select()
          .maybeSingle();

        if (error) {
          if (isMissingTableError(error)) {
            return await this.updateVideoRequest({
              userId: params.userId,
              requestId: params.projectId,
              title: params.title,
              prompt: params.prompt,
              style: params.style,
              durationSeconds: params.durationSeconds,
              aspectRatio: params.aspectRatio,
            });
          }
          throw mapSupabaseDbError(error, 'SAVE_FAILED');
        }

        const data = rawData as VideoProjectRow | null;
        if (!data) {
          return await this.updateVideoRequest({
            userId: params.userId,
            requestId: params.projectId,
            title: params.title,
            prompt: params.prompt,
            style: params.style,
            durationSeconds: params.durationSeconds,
            aspectRatio: params.aspectRatio,
          });
        }

        if (data.request_id) {
          await supabase
            .from(SUPABASE_TABLES.videoRequests)
            .update({
              title: resolvedTitle,
              prompt: cleanPrompt,
              style: params.style,
              duration_seconds: params.durationSeconds,
              aspect_ratio: params.aspectRatio,
              estimated_credits: estimatedCredits,
              updated_at: nowIso,
            })
            .eq('id', data.request_id)
            .eq('user_id', activeUserId);
        }

        return mapVideoRow(data);
      } catch (err) {
        if (err instanceof Error && KNOWN_ERROR_CODES.has(err.message)) {
          throw err;
        }
        throw mapSupabaseDbError(err, 'SAVE_FAILED');
      }
    }

    const existingProjects = readLocalProjects();
    const targetIndex = existingProjects.findIndex(
      (item) => item.id === params.projectId && item.userId === params.userId
    );
    if (targetIndex === -1) {
      return this.updateVideoRequest({
        userId: params.userId,
        requestId: params.projectId,
        title: params.title,
        prompt: params.prompt,
        style: params.style,
        durationSeconds: params.durationSeconds,
        aspectRatio: params.aspectRatio,
      });
    }
    const updatedProject: VideoProject = {
      ...existingProjects[targetIndex],
      title: resolvedTitle,
      prompt: cleanPrompt,
      style: params.style,
      durationSeconds: params.durationSeconds,
      aspectRatio: params.aspectRatio,
      estimatedCredits,
      updatedAt: nowIso,
    };
    const nextProjects = [...existingProjects];
    nextProjects[targetIndex] = updatedProject;
    writeLocalProjects(nextProjects);

    const linkedRequestId = updatedProject.requestId ?? updatedProject.id;
    const existingRequests = readLocalRequests();
    writeLocalRequests(
      existingRequests.map((req) =>
        req.userId === params.userId && req.id === linkedRequestId
          ? {
              ...req,
              title: resolvedTitle,
              prompt: cleanPrompt,
              style: params.style,
              durationSeconds: params.durationSeconds,
              aspectRatio: params.aspectRatio,
              estimatedCredits,
              updatedAt: nowIso,
            }
          : req
      )
    );

    return updatedProject;
  },

  async deleteVideoRequest(userId: string, requestId: string): Promise<void> {
    if (!isLocalUser(userId)) {
      assertValidSupabaseEnv();
    }

    if (isSupabaseConfigured && supabase && !isLocalUser(userId)) {
      try {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) {
          throw new Error('AUTH_REQUIRED');
        }
        const activeUserId = authData.user.id;
        const { error } = await supabase
          .from(SUPABASE_TABLES.videoRequests)
          .delete()
          .eq('id', requestId)
          .eq('user_id', activeUserId);
        if (error) throw mapSupabaseDbError(error, 'SAVE_FAILED');

        const { error: projectDeleteError } = await supabase
          .from(SUPABASE_TABLES.videoProjects)
          .delete()
          .eq('request_id', requestId)
          .eq('user_id', activeUserId);
        if (projectDeleteError && !isMissingTableError(projectDeleteError)) {
          throw mapSupabaseDbError(projectDeleteError, 'SAVE_FAILED');
        }
        return;
      } catch (err) {
        if (err instanceof Error && KNOWN_ERROR_CODES.has(err.message)) {
          throw err;
        }
        throw mapSupabaseDbError(err, 'SAVE_FAILED');
      }
    }

    const existing = readLocalRequests();
    writeLocalRequests(
      existing.filter((item) => !(item.id === requestId && item.userId === userId))
    );
    const existingProjects = readLocalProjects();
    writeLocalProjects(
      existingProjects.filter(
        (proj) => !(proj.userId === userId && (proj.requestId === requestId || proj.id === requestId))
      )
    );
  },

  async deleteVideoProject(userId: string, projectId: string): Promise<void> {
    if (!isLocalUser(userId)) {
      assertValidSupabaseEnv();
    }

    if (isSupabaseConfigured && supabase && !isLocalUser(userId)) {
      try {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) {
          throw new Error('AUTH_REQUIRED');
        }
        const activeUserId = authData.user.id;
        const { data: deletedRows, error } = await supabase
          .from(SUPABASE_TABLES.videoProjects)
          .delete()
          .eq('id', projectId)
          .eq('user_id', activeUserId)
          .select('id, request_id');

        if (error) {
          if (isMissingTableError(error)) {
            await this.deleteVideoRequest(userId, projectId);
            return;
          }
          throw mapSupabaseDbError(error, 'SAVE_FAILED');
        }

        const deleted = (deletedRows ?? []) as Array<{ id: string; request_id?: string | null }>;
        if (deleted.length === 0) {
          await this.deleteVideoRequest(userId, projectId);
          return;
        }

        for (const row of deleted) {
          if (row.request_id) {
            await supabase
              .from(SUPABASE_TABLES.videoRequests)
              .delete()
              .eq('id', row.request_id)
              .eq('user_id', activeUserId);
          }
        }
        return;
      } catch (err) {
        if (err instanceof Error && KNOWN_ERROR_CODES.has(err.message)) {
          throw err;
        }
        throw mapSupabaseDbError(err, 'SAVE_FAILED');
      }
    }

    const existingProjects = readLocalProjects();
    const target = existingProjects.find(
      (proj) => proj.id === projectId && proj.userId === userId
    );
    writeLocalProjects(
      existingProjects.filter((item) => !(item.id === projectId && item.userId === userId))
    );
    const linkedRequestId = target?.requestId ?? projectId;
    const existingRequests = readLocalRequests();
    writeLocalRequests(
      existingRequests.filter(
        (req) => !(req.id === linkedRequestId && req.userId === userId)
      )
    );
  },

  async selectPlanPreview(userId: string, planId: PlanId): Promise<UserProfile> {
    // A browser client must never grant paid plans or mint credits. Real subscriptions
    // must be confirmed by a trusted server-side payment webhook.
    if (!isLocalUser(userId)) {
      throw new Error('PAYMENT_SETUP_REQUIRED');
    }

    const allowance = PLAN_ALLOWANCES[planId];


    const users = readLocalUsers();
    const updated = users.map((u) =>
      u.id === userId
        ? {
            ...u,
            planId,
            creditsMonthlyAllowance: allowance,
            creditsBalance: allowance,
          }
        : u
    );
    writeLocalUsers(updated);
    const target = updated.find((u) => u.id === userId);
    if (!target) throw new Error('USER_NOT_FOUND');
    return {
      id: target.id,
      fullName: target.fullName,
      email: target.email,
      planId: target.planId,
      creditsBalance: target.creditsBalance,
      creditsMonthlyAllowance: target.creditsMonthlyAllowance,
      preferredLanguage: target.preferredLanguage,
      createdAt: target.createdAt,
    };
  },
};
