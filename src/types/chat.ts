export type LearningLevel = 'beginner' | 'intermediate' | 'advanced' | 'all levels';

export interface QueryContextSnapshot {
  originalQuery?: string;
  subject?: string;
  subtopic?: string;
  learningLevel?: LearningLevel;
  optimizedQuery?: string;
  keywords?: string[];
}

export interface QueryAnalysis {
  originalQuery: string;
  cleanedQuery: string;
  subject: string;
  subtopic?: string;
  learningLevel: LearningLevel;
  keywords: string[];
  optimizedQuery: string;
  aiEnhanced: boolean;
  preferPriorityChannel?: boolean;
}

export interface VideoResult {
  videoId: string;
  title: string;
  channelTitle: string;
  channelId: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
  isPriorityChannel: boolean;
  isPriority?: boolean;
  watchUrl: string;
  duration?: string;
  durationSeconds?: number;
  viewCount?: number;
  formattedViews?: string;
}

export type SearchFilterMode = 'all' | 'priority' | 'beginner' | 'indepth';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  analysis?: QueryAnalysis;
  videos?: VideoResult[];
  prioritizedCount?: number;
  source?: 'youtube_api' | 'preview_catalog';
  notice?: string | null;
  error?: string;
}
