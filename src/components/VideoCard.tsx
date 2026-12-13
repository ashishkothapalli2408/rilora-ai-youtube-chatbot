import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import type { VideoResult } from '../types/chat';
import { formatPublishedDate, truncateText } from '../utils/formatters';

interface VideoCardProps {
  video: VideoResult;
}

export function VideoCard({ video }: VideoCardProps) {
  const thumbnailCandidates = useMemo(() => {
    const candidates: string[] = [];
    const primary = video.thumbnailUrl?.trim();
    if (primary) {
      candidates.push(primary);
    }
    if (video.videoId) {
      const encodedId = encodeURIComponent(video.videoId);
      const hq = `https://i.ytimg.com/vi/${encodedId}/hqdefault.jpg`;
      const mq = `https://i.ytimg.com/vi/${encodedId}/mqdefault.jpg`;
      if (!candidates.includes(hq)) candidates.push(hq);
      if (!candidates.includes(mq)) candidates.push(mq);
    }
    return candidates;
  }, [video.thumbnailUrl, video.videoId]);

  const [attemptIndex, setAttemptIndex] = useState(0);

  useEffect(() => {
    setAttemptIndex(0);
  }, [video.videoId, video.thumbnailUrl]);

  const activeThumbnailUrl = thumbnailCandidates[attemptIndex];

  return (
    <article className="card-3d group flex flex-col overflow-hidden rounded-2xl border border-[#D4D4D8] bg-white hover:border-[#A1A1AA] dark:border-[#334155] dark:bg-[#111827] dark:hover:border-[#475569]">
      {/* 16:9 Rounded (10px) Thumbnail Container */}
      <div className="p-2.5 pb-0">
        <div className="relative aspect-video w-full overflow-hidden rounded-[10px] border border-[#E4E4E7] bg-[#F4F4F5] dark:border-[#273449] dark:bg-[#1E293B]">
          {activeThumbnailUrl ? (
            <img
              src={activeThumbnailUrl}
              alt={video.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setAttemptIndex((prev) => prev + 1)}
              className="video-thumbnail h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#F4F4F5] dark:bg-[#1E293B] p-4 text-center">
              <Play className="mb-1.5 h-7 w-7 text-[#2563EB] dark:text-[#93C5FD]" aria-hidden="true" />
              <span className="line-clamp-2 text-xs font-medium text-[#52525B] dark:text-[#CBD5E1]">{video.title}</span>
            </div>
          )}

          {video.duration && (
            <span
              data-testid="video-duration-badge"
              aria-label={`Duration ${video.duration}`}
              className="absolute right-2 bottom-2 rounded-md bg-[#09090B]/88 px-1.5 py-0.5 text-[11px] font-semibold tracking-tight text-white tabular-nums"
            >
              {video.duration}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Priority Badge or Muted Tutorial Kicker */}
        <div className="mb-2 flex min-h-[24px] items-center">
          {video.isPriorityChannel ? (
            <span className="badge-3d-emerald inline-flex items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:border-[#10B981]/45 dark:bg-[#059669]/20 dark:text-[#6EE7B7]">
              CHAITHUTECHS247 · Priority
            </span>
          ) : (
            <span className="text-[11px] font-medium text-[#71717A] dark:text-[#94A3B8]">
              Relevant Tutorial
            </span>
          )}
        </div>

        <h3 className="font-display line-clamp-2 min-h-[41px] text-[15px] font-semibold leading-[1.36] text-[#09090B] dark:text-[#F8FAFC]">
          {video.title}
        </h3>

        {/* Channel, Views & Date Row */}
        <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-[#71717A] dark:text-[#94A3B8] tabular-nums">
          <span className="font-medium text-[#52525B] dark:text-[#CBD5E1]">{video.channelTitle}</span>
          {video.formattedViews && (
            <>
              <span aria-hidden="true">·</span>
              <span data-testid="video-views-text">{video.formattedViews}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>{formatPublishedDate(video.publishedAt)}</span>
        </div>

        <p className="mt-2.5 line-clamp-2 min-h-[39px] flex-1 text-[13px] leading-[1.5] text-[#52525B] dark:text-[#CBD5E1]">
          {truncateText(video.description, 125)}
        </p>

        <div className="mt-4 border-t border-[#F4F4F5] pt-3 dark:border-[#273449]">
          <a
            href={video.watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#93C5FD] focus-visible:outline-offset-2 whitespace-nowrap ${
              video.isPriorityChannel
                ? 'btn-3d-primary bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                : 'btn-3d-secondary border border-[#D4D4D8] bg-white text-[#09090B] hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#93C5FD] dark:hover:text-[#93C5FD]'
            }`}
          >
            <span>Watch on YouTube</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
