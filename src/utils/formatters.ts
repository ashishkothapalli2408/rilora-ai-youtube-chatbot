import type { SearchFilterMode, VideoResult } from '../types/chat';

export function formatPublishedDate(isoDate: string): string {
  if (!isoDate) return 'Recent';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function truncateText(text: string, maxLength = 135): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

const BEGINNER_PATTERN =
  /\b(beginner|beginners|crash\s*course|basics?|intro|introduction|fundamentals?|101|quick|getting\s*started|overview|for\s+all)\b/i;
const INDEPTH_PATTERN =
  /\b(full\s*course|complete\s*course|complete\s*explanation|deep\s*dive|in-depth|full\s*lecture|masterclass|architecture|step\s+by\s+step|end\s+to\s+end|lab\s+class|playlist)\b/i;

export function isBeginnerOrCrashCourse(video: VideoResult): boolean {
  const text = `${video.title} ${video.description}`;
  if (BEGINNER_PATTERN.test(text)) return true;
  if (
    typeof video.durationSeconds === 'number' &&
    video.durationSeconds > 0 &&
    video.durationSeconds <= 25 * 60 &&
    !/\badvanced\b/i.test(text)
  ) {
    return true;
  }
  return false;
}

export function isInDepthOrFullLecture(video: VideoResult): boolean {
  const text = `${video.title} ${video.description}`;
  if (typeof video.durationSeconds === 'number' && video.durationSeconds >= 25 * 60) {
    return true;
  }
  return INDEPTH_PATTERN.test(text);
}

export function filterVideosByChannel(
  videos: VideoResult[],
  mode: SearchFilterMode
): VideoResult[] {
  if (mode === 'priority') {
    return videos.filter((v) => v.isPriorityChannel || v.isPriority);
  }
  if (mode === 'beginner') {
    return videos.filter(isBeginnerOrCrashCourse);
  }
  if (mode === 'indepth') {
    return videos.filter(isInDepthOrFullLecture);
  }
  return videos;
}

const RECENT_SEARCHES_KEY = 'ai_yt_recent_searches_v1';
const MAX_RECENT_SEARCHES = 5;

export function loadRecentSearches(): string[] {
  if (typeof window === 'undefined' || !window.sessionStorage) return [];
  try {
    const raw = window.sessionStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

export function saveRecentSearch(query: string, existing?: string[]): string[] {
  const clean = query.trim();
  const base = existing ?? loadRecentSearches();
  if (!clean) return base;
  const deduped = [clean, ...base.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(
    0,
    MAX_RECENT_SEARCHES
  );
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      window.sessionStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(deduped));
    } catch {
      // Ignore storage quota errors
    }
  }
  return deduped;
}

export function clearRecentSearches(): string[] {
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      window.sessionStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return [];
}

export function validateContactInput(fields: {
  name: string;
  email: string;
  message: string;
}): { valid: true } | { valid: false; error: string } {
  const name = fields.name.trim();
  const email = fields.email.trim();
  const message = fields.message.trim();

  if (name.length < 2) {
    return { valid: false, error: 'Please enter your name (at least 2 characters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  if (message.length < 10) {
    return { valid: false, error: 'Please write a message of at least 10 characters.' };
  }
  return { valid: true };
}
