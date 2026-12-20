import type { AspectRatio, DurationSeconds, PricingPlan, VideoStyleId } from '../types';

export const HERO_STUDIO_IMAGE = '/src/assets/images/hero_video_studio_1797017885127.jpg';

export interface VideoStylePreset {
  id: VideoStyleId;
  imageUrl?: string;
  accentGradient: string;
}

export const VIDEO_STYLES: VideoStylePreset[] = [
  {
    id: 'cinematic',
    imageUrl: '/src/assets/images/style_cinematic_film_1797017884912.jpg',
    accentGradient: 'from-violet-600/30 via-slate-900 to-cyan-500/20',
  },
  {
    id: 'motion3d',
    imageUrl: '/src/assets/images/style_3d_motion_1797017885228.jpg',
    accentGradient: 'from-cyan-500/25 via-slate-900 to-violet-600/25',
  },
  {
    id: 'scifi',
    imageUrl: '/src/assets/images/style_sci_fi_1797017886023.jpg',
    accentGradient: 'from-indigo-600/30 via-slate-900 to-cyan-400/25',
  },
  {
    id: 'commercial',
    imageUrl: '/src/assets/images/style_commercial_1797017886818.jpg',
    accentGradient: 'from-violet-500/25 via-slate-900 to-cyan-500/25',
  },
  {
    id: 'documentary',
    accentGradient: 'from-slate-800 via-[#121521] to-cyan-950/60',
  },
  {
    id: 'minimal',
    accentGradient: 'from-violet-950/50 via-[#121521] to-slate-900',
  },
];

export const VIDEO_DURATIONS: DurationSeconds[] = [3, 5, 10, 15, 30];

export const ASPECT_RATIOS: AspectRatio[] = ['9:16', '16:9', '1:1'];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    monthlyPriceUsd: 0,
    annualPriceUsd: 0,
    monthlyCredits: 120,
    maxDurationSeconds: 10,
    maxResolution: '720p HD',
    concurrentQueue: 1,
  },
  {
    id: 'creator',
    monthlyPriceUsd: 24,
    annualPriceUsd: 19,
    monthlyCredits: 600,
    maxDurationSeconds: 15,
    maxResolution: '1080p Full HD',
    concurrentQueue: 3,
    recommended: true,
  },
  {
    id: 'studio',
    monthlyPriceUsd: 79,
    annualPriceUsd: 63,
    monthlyCredits: 2400,
    maxDurationSeconds: 30,
    maxResolution: '4K Master',
    concurrentQueue: 8,
  },
];
