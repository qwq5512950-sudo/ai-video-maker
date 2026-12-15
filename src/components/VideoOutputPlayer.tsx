import { AlertTriangle, ExternalLink, Film } from 'lucide-react';
import { useState } from 'react';
import { isValidVideoUrl } from '../lib/supabase';
import type { AspectRatio, VideoRequestStatus } from '../types';

interface VideoOutputPlayerProps {
  status: VideoRequestStatus;
  outputVideoUrl?: string | null;
  aspectRatio: AspectRatio;
  providerName?: string | null;
  title: string;
  labels: {
    heading: string;
    openLink: string;
    playbackError: string;
  };
}

export function VideoOutputPlayer({
  status,
  outputVideoUrl,
  aspectRatio,
  providerName,
  title,
  labels,
}: VideoOutputPlayerProps) {
  const [playbackFailed, setPlaybackFailed] = useState(false);

  if (status !== 'completed' || !isValidVideoUrl(outputVideoUrl)) {
    return null;
  }

  const ratioFrameClass =
    aspectRatio === '9:16'
      ? 'aspect-[9/16] max-w-[240px]'
      : aspectRatio === '1:1'
        ? 'aspect-square max-w-[300px]'
        : 'aspect-[16/9] w-full';

  return (
    <div className="space-y-3 rounded-xl border border-cyan-400/30 bg-[#090B12] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-1.5 font-semibold text-cyan-300">
          <Film className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{labels.heading}</span>
          {providerName && (
            <span className="font-mono-num text-[11px] font-normal text-slate-400">
              · {providerName}
            </span>
          )}
        </div>

        <a
          href={outputVideoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 transition-colors hover:text-cyan-300 whitespace-nowrap"
        >
          <span>{labels.openLink}</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>

      {playbackFailed ? (
        <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <span>{labels.playbackError}</span>
        </div>
      ) : (
        <div className="flex justify-center overflow-hidden rounded-lg bg-black/50">
          <video
            controls
            playsInline
            preload="metadata"
            src={outputVideoUrl}
            aria-label={`${labels.heading}: ${title}`}
            onError={() => setPlaybackFailed(true)}
            className={`${ratioFrameClass} max-h-80 w-full rounded-lg object-contain`}
          />
        </div>
      )}
    </div>
  );
}
