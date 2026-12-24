export type Language = 'ar' | 'en';

export type PageRoute =
  | 'home'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'create'
  | 'projects'
  | 'history'
  | 'pricing';

export type PlanId = 'starter' | 'creator' | 'studio';

export type VideoStyleId =
  | 'cinematic'
  | 'motion3d'
  | 'scifi'
  | 'commercial'
  | 'documentary'
  | 'minimal';

export type AspectRatio = '9:16' | '16:9' | '1:1';

export type DurationSeconds = 3 | 5 | 10 | 15 | 30;

export type VideoRequestStatus = 'saved' | 'processing' | 'completed' | 'failed';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  planId: PlanId;
  creditsBalance: number;
  creditsMonthlyAllowance: number;
  preferredLanguage: Language;
  createdAt: string;
}

export interface VideoRequest {
  id: string;
  userId: string;
  requestId?: string | null;
  title: string;
  prompt: string;
  style: VideoStyleId;
  durationSeconds: DurationSeconds;
  aspectRatio: AspectRatio;
  estimatedCredits: number;
  status: VideoRequestStatus;
  providerRequired: boolean;
  errorMessage?: string | null;
  providerName?: string | null;
  providerJobId?: string | null;
  outputVideoUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type VideoProject = VideoRequest;

export interface VideoGenerationSegment {
  id: string;
  requestId: string;
  userId: string;
  segmentIndex: number;
  prompt: string;
  durationSeconds: number;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  providerName?: string | null;
  providerJobId?: string | null;
  outputVideoUrl?: string | null;
  errorMessage?: string | null;
}

export interface StudioDraft {
  prompt: string;
  style: VideoStyleId;
  durationSeconds: DurationSeconds;
  aspectRatio: AspectRatio;
  targetDurationSeconds?: 300 | 600 | 900;
}

export interface PricingPlan {
  id: PlanId;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
  monthlyCredits: number;
  maxDurationSeconds: DurationSeconds;
  maxResolution: string;
  concurrentQueue: number;
  recommended?: boolean;
}
