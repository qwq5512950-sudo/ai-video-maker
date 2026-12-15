import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AspectRatio,
  DurationSeconds,
  Language,
  PlanId,
  VideoRequestStatus,
  VideoStyleId,
} from '../types';

export interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  plan_id: PlanId;
  credits_balance: number;
  credits_monthly_allowance: number;
  preferred_language: Language;
  created_at: string;
  updated_at: string;
}

export interface VideoRequestRow {
  id: string;
  user_id: string;
  title: string;
  prompt: string;
  style: VideoStyleId;
  duration_seconds: DurationSeconds;
  aspect_ratio: AspectRatio;
  estimated_credits: number;
  status: VideoRequestStatus;
  provider_required: boolean;
  error_message?: string | null;
  provider_name?: string | null;
  provider_job_id?: string | null;
  output_video_url?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface VideoProjectRow extends VideoRequestRow {
  request_id?: string | null;
}

export const SUPABASE_TABLES = {
  profiles: 'profiles',
  videoProjects: 'video_projects',
  videoRequests: 'video_requests',
} as const;

export function isValidVideoUrl(rawUrl?: string | null): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    return Boolean(parsed.hostname && (parsed.hostname.includes('.') || parsed.hostname === 'localhost'));
  } catch {
    return false;
  }
}

function stripSurroundingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function normalizeValidSupabaseUrl(rawUrl: string): string | null {
  const cleaned = stripSurroundingQuotes(rawUrl).replace(/\/+$/, '');
  if (
    !cleaned ||
    /^MY_/i.test(cleaned) ||
    /your[-_]project/i.test(cleaned) ||
    cleaned === 'undefined' ||
    cleaned === 'null'
  ) {
    return null;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    if (!parsed.hostname || (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost')) {
      return null;
    }
    // Supabase project URL must be the origin root so /auth/v1 and /rest/v1 paths never double or break
    return parsed.origin;
  } catch {
    return null;
  }
}

function isForbiddenSecretKey(cleanedKey: string): boolean {
  if (/^sb_secret_/i.test(cleanedKey)) {
    return true;
  }
  const parts = cleanedKey.split('.');
  if (parts.length === 3 && typeof atob === 'function') {
    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const payload = JSON.parse(atob(padded)) as { role?: string };
      if (payload?.role === 'service_role') {
        return true;
      }
    } catch {
      // Non-JWT publishable keys or malformed strings are handled by key validation below
    }
  }
  return false;
}

function normalizeValidPublicKey(rawKey: string): string | null {
  const cleaned = stripSurroundingQuotes(rawKey);
  if (
    !cleaned ||
    cleaned.length < 20 ||
    /\s/.test(cleaned) ||
    /^MY_/i.test(cleaned) ||
    /^your[-_]/i.test(cleaned) ||
    cleaned === 'undefined' ||
    cleaned === 'null' ||
    isForbiddenSecretKey(cleaned)
  ) {
    return null;
  }
  return cleaned;
}

const rawSupabaseUrl = import.meta.env?.VITE_SUPABASE_URL ?? '';
const rawSupabasePublicKey =
  stripSurroundingQuotes(import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY ?? '') ||
  stripSurroundingQuotes(import.meta.env?.VITE_SUPABASE_ANON_KEY ?? '');

export const hasSecretKeyInFrontend = isForbiddenSecretKey(rawSupabasePublicKey);

const hasAnySupabaseEnv = Boolean(
  stripSurroundingQuotes(rawSupabaseUrl) || rawSupabasePublicKey
);

const validSupabaseUrl = normalizeValidSupabaseUrl(rawSupabaseUrl);
const validSupabaseKey = normalizeValidPublicKey(rawSupabasePublicKey);

export const hasInvalidSupabaseEnv =
  hasSecretKeyInFrontend ||
  (hasAnySupabaseEnv && (!validSupabaseUrl || !validSupabaseKey));

function createSafeSupabaseClient(): SupabaseClient | null {
  if (hasSecretKeyInFrontend || !validSupabaseUrl || !validSupabaseKey) return null;
  try {
    return createClient(validSupabaseUrl, validSupabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch {
    return null;
  }
}

export const supabase: SupabaseClient | null = createSafeSupabaseClient();
export const isSupabaseConfigured = supabase !== null;
