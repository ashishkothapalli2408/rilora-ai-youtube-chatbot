import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AlertCircle, Bot, ChevronDown, ChevronUp, History, Send, Trash2, User } from 'lucide-react';
import type { ChatMessage, QueryContextSnapshot, SearchFilterMode } from '../types/chat';
import {
  clearRecentSearches,
  filterVideosByChannel,
  loadRecentSearches,
  saveRecentSearch,
} from '../utils/formatters';
import { VideoCard } from './VideoCard';

export const WELCOME_MESSAGE =
  'Hello! Welcome to AI YouTube Search Assistant. What would you like to learn today?';

export const SUGGESTED_PROMPTS = [
  'Learn Python',
  'Learn Java',
  'DBMS tutorials',
  'Machine Learning',
  'Operating Systems',
  'Data Structures',
];

const PROGRESS_STEPS = [
  'Understanding natural-language query',
  'Prioritizing CHAITHUTECHS247 tutorials',
  'Fetching relevant YouTube videos',
];

interface ChatbotSectionProps {
  externalQueryTrigger?: { id: number; query: string } | null;
  focusInputSignal?: number;
}

function createInitialMessage(): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    content: WELCOME_MESSAGE,
    timestamp: new Date().toISOString(),
  };
}

export function ChatbotSection({
  externalQueryTrigger,
  focusInputSignal,
}: ChatbotSectionProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([createInitialMessage()]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [progressStepIndex, setProgressStepIndex] = useState(0);
  const [inputError, setInputError] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<SearchFilterMode>('all');
  const [recentSearches, setRecentSearches] = useState<string[]>(() => loadRecentSearches());
  const [historyOpen, setHistoryOpen] = useState<boolean>(true);

  const inputRef = useRef<HTMLInputElement>(null);
  const transcriptContainerRef = useRef<HTMLDivElement>(null);
  const latestTurnRef = useRef<HTMLDivElement>(null);
  const latestVideoGridRef = useRef<HTMLDivElement>(null);
  const lastTriggerIdRef = useRef<number | null>(null);
  const sessionGenerationRef = useRef<number>(0);
  const isSubmittingRef = useRef<boolean>(false);
  const lastAnalysisRef = useRef<QueryContextSnapshot | undefined>(undefined);

  useEffect(() => {
    if (focusInputSignal && focusInputSignal > 0) {
      inputRef.current?.focus();
    }
  }, [focusInputSignal]);

  useEffect(() => {
    if (!isLoading) {
      setProgressStepIndex(0);
      return;
    }
    const timer = window.setInterval(() => {
      setProgressStepIndex((prev) => (prev + 1) % PROGRESS_STEPS.length);
    }, 850);
    return () => window.clearInterval(timer);
  }, [isLoading]);

  const submitQuery = async (rawQuery: string) => {
    if (isLoading || isSubmittingRef.current) return;

    const trimmed = rawQuery.trim();
    if (!trimmed) {
      setInputError(
        'Please enter a topic or question before searching (e.g., "Learn Python" or "DBMS normalization").'
      );
      inputRef.current?.focus();
      return;
    }

    if (trimmed.length < 2) {
      setInputError('Please enter at least 2 characters describing what you want to learn.');
      inputRef.current?.focus();
      return;
    }

    if (!/[a-zA-Z0-9]/.test(trimmed)) {
      setInputError('Please include words or letters describing the tutorial you want to find.');
      inputRef.current?.focus();
      return;
    }

    setInputError(null);
    setFilterMode('all');
    setRecentSearches((prev) => saveRecentSearch(trimmed, prev));

    const activeGeneration = sessionGenerationRef.current;
    isSubmittingRef.current = true;
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          previousContext: lastAnalysisRef.current,
        }),
      });

      if (sessionGenerationRef.current !== activeGeneration) {
        return;
      }

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const errorText =
          data?.error ??
          'Unable to complete your search right now. Please try again in a moment.';
        const errorMsg: ChatMessage = {
          id: `assistant-err-${Date.now()}`,
          role: 'assistant',
          content: errorText,
          error: errorText,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, errorMsg]);
        return;
      }

      if (data.analysis) {
        lastAnalysisRef.current = {
          originalQuery: data.analysis.originalQuery,
          subject: data.analysis.subject,
          subtopic: data.analysis.subtopic,
          learningLevel: data.analysis.learningLevel,
          optimizedQuery: data.analysis.optimizedQuery,
          keywords: data.analysis.keywords,
        };
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toISOString(),
        analysis: data.analysis,
        videos: Array.isArray(data.videos) ? data.videos : [],
        prioritizedCount: typeof data.prioritizedCount === 'number' ? data.prioritizedCount : 0,
        source: data.source,
        notice: data.notice ?? null,
      };

      setFilterMode('all');
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      if (sessionGenerationRef.current !== activeGeneration) {
        return;
      }
      const netErr =
        'Network connection failed while reaching the search backend. Please check your connection and try again.';
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-net-${Date.now()}`,
          role: 'assistant',
          content: netErr,
          error: netErr,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      if (sessionGenerationRef.current === activeGeneration) {
        isSubmittingRef.current = false;
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    if (
      externalQueryTrigger &&
      externalQueryTrigger.id !== lastTriggerIdRef.current
    ) {
      lastTriggerIdRef.current = externalQueryTrigger.id;
      void submitQuery(externalQueryTrigger.query);
    }
  }, [externalQueryTrigger]);

  useEffect(() => {
    const container = transcriptContainerRef.current;
    if (!container || messages.length <= 1) return;

    const latestMsg = messages[messages.length - 1];
    const hasReturnedVideos =
      !isLoading &&
      latestMsg?.role === 'assistant' &&
      Array.isArray(latestMsg.videos) &&
      latestMsg.videos.length > 0;

    const frameId = window.requestAnimationFrame(() => {
      const targetEl =
        hasReturnedVideos && latestVideoGridRef.current
          ? (latestVideoGridRef.current.querySelector('article') ?? latestVideoGridRef.current)
          : latestTurnRef.current;

      let targetTop = container.scrollHeight;
      if (targetEl) {
        const containerRect = container.getBoundingClientRect();
        const targetRect = targetEl.getBoundingClientRect();
        targetTop = Math.max(0, container.scrollTop + (targetRect.top - containerRect.top) - 12);
      }

      if (typeof container.scrollTo === 'function') {
        container.scrollTo({ top: targetTop, behavior: 'smooth' });
      } else {
        container.scrollTop = targetTop;
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [messages, isLoading]);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuery(inputValue);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitQuery(inputValue);
    }
  };

  const handleClearChat = () => {
    sessionGenerationRef.current += 1;
    isSubmittingRef.current = false;
    lastAnalysisRef.current = undefined;
    setIsLoading(false);
    setMessages([createInitialMessage()]);
    setInputValue('');
    setInputError(null);
    setFilterMode('all');
    inputRef.current?.focus();
  };

  const latestVideoMessage = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant' && Array.isArray(m.videos) && m.videos.length > 0);

  const hasConversation = messages.length > 1 || isLoading;

  return (
    <section id="chatbot" className="relative z-[1] scroll-mt-16 bg-[#FAFAFA]/32 pt-6 pb-12 backdrop-blur-[2px] sm:pb-14 dark:bg-[#090D16]/32">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
        {/* Workspace Toolbar Header */}
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-[#09090B] dark:text-[#F8FAFC] sm:text-xl">
              AI Video Search Assistant
            </h2>
            <p className="text-xs text-[#52525B] dark:text-[#CBD5E1] sm:text-sm">
              Conversational query understanding with CHAITHUTECHS247 prioritized first.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {latestVideoMessage && (
              <div
                role="group"
                aria-label="Filter video results"
                className="flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  aria-pressed={filterMode === 'all'}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    filterMode === 'all'
                      ? 'pill-3d-active bg-[#2563EB] text-white'
                      : 'pill-3d border border-[#D4D4D8] bg-white text-[#09090B] hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#93C5FD] dark:hover:text-[#93C5FD]'
                  }`}
                >
                  All Results
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('priority')}
                  aria-pressed={filterMode === 'priority'}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    filterMode === 'priority'
                      ? 'pill-3d-active bg-[#2563EB] text-white'
                      : 'pill-3d border border-[#D4D4D8] bg-white text-[#09090B] hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#93C5FD] dark:hover:text-[#93C5FD]'
                  }`}
                >
                  CHAITHUTECHS247
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('beginner')}
                  aria-pressed={filterMode === 'beginner'}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    filterMode === 'beginner'
                      ? 'pill-3d-active bg-[#2563EB] text-white'
                      : 'pill-3d border border-[#D4D4D8] bg-white text-[#09090B] hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#93C5FD] dark:hover:text-[#93C5FD]'
                  }`}
                >
                  Beginner / Crash Course
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('indepth')}
                  aria-pressed={filterMode === 'indepth'}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    filterMode === 'indepth'
                      ? 'pill-3d-active bg-[#2563EB] text-white'
                      : 'pill-3d border border-[#D4D4D8] bg-white text-[#09090B] hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#93C5FD] dark:hover:text-[#93C5FD]'
                  }`}
                >
                  In-Depth / Full Lecture
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleClearChat}
              disabled={isLoading}
              aria-label="Clear chat history"
              className="btn-3d-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#D4D4D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:bg-[#334155] dark:hover:text-[#F8FAFC] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Chat</span>
            </button>
          </div>
        </div>

        {/* Main Elevated Card */}
        <div className="surface-3d-panel glass-panel overflow-hidden rounded-2xl border border-[#D4D4D8]/90 dark:border-[#334155]/90">
          {/* Chat Transcript Area */}
          <div
            ref={transcriptContainerRef}
            role="log"
            aria-live="polite"
            aria-label="Chat conversation and video results"
            className={`relative space-y-5 overflow-y-auto p-4 sm:p-6 ${
              hasConversation ? 'max-h-[620px] min-h-[240px]' : 'min-h-[84px]'
            }`}
          >
            {messages.map((msg, idx) => {
              const isLatestTurn = idx === messages.length - 1;
              if (msg.role === 'user') {
                return (
                  <div
                    key={msg.id}
                    ref={isLatestTurn ? latestTurnRef : undefined}
                    className="flex items-start justify-end gap-2.5 sm:gap-3"
                  >
                    <div className="max-w-xl rounded-2xl rounded-tr-sm bg-[#2563EB] px-4 py-2.5 text-sm leading-relaxed text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_3px_0_#1d4ed8]">
                      {msg.content}
                    </div>
                    <div
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] text-[#2563EB] dark:border-[#1E3A8A] dark:bg-[#1E3A8A]/40 dark:text-[#93C5FD]"
                    >
                      <User className="h-4 w-4" />
                    </div>
                  </div>
                );
              }

              const filteredVideos = msg.videos
                ? filterVideosByChannel(msg.videos, filterMode)
                : [];

              return (
                <div
                  key={msg.id}
                  ref={isLatestTurn ? latestTurnRef : undefined}
                  className="space-y-4"
                >
                  <div className="flex items-start gap-2.5 sm:gap-3">
                    <div
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-[#FAFAFA] text-[#2563EB] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#93C5FD]"
                    >
                      <Bot className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      {/* Assistant Bubble */}
                      <div
                        className={`rounded-2xl rounded-tl-sm border px-4 py-3 text-sm leading-relaxed ${
                          msg.error
                            ? 'border-[#FECACA] bg-[#FEF2F2]/90 text-[#991B1B] dark:border-red-500/40 dark:bg-red-950/60 dark:text-red-200'
                            : 'glass-panel-soft border-[#E4E4E7]/90 text-[#09090B] dark:border-[#273449]/90 dark:text-[#F8FAFC]'
                        }`}
                      >
                        {msg.error ? (
                          <div className="flex items-start gap-2.5">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626] dark:text-red-400" aria-hidden="true" />
                            <p>{msg.content}</p>
                          </div>
                        ) : (
                          <p>{msg.content}</p>
                        )}

                        {/* Unboxed Query Analysis Summary */}
                        {msg.analysis && !msg.error && (
                          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E4E4E7] pt-2.5 text-xs text-[#71717A] dark:border-[#273449] dark:text-[#94A3B8]">
                            <span>
                              Subject: <strong className="font-semibold text-[#09090B] dark:text-[#F8FAFC]">{msg.analysis.subject}</strong>
                            </span>
                            {msg.analysis.subtopic && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>
                                  Topic: <strong className="font-semibold text-[#09090B] dark:text-[#F8FAFC]">{msg.analysis.subtopic}</strong>
                                </span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span>
                              Level: <strong className="font-semibold text-[#09090B] dark:text-[#F8FAFC]">{msg.analysis.learningLevel}</strong>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-[#2563EB] dark:text-[#93C5FD]">
                              Query: &ldquo;{msg.analysis.optimizedQuery}&rdquo;
                            </span>
                          </div>
                        )}

                        {/* Optional Preview Catalog Notice */}
                        {msg.notice && (
                          <p className="mt-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1.5 text-xs font-medium text-[#92400E] dark:border-amber-500/35 dark:bg-amber-950/40 dark:text-amber-200">
                            {msg.notice}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Full-Width Video Results Grid: 3-col desktop, 2-col tablet, 1-col mobile */}
                  {msg.videos && (
                    <>
                      {filteredVideos.length > 0 ? (
                        <div
                          ref={isLatestTurn ? latestVideoGridRef : undefined}
                          data-testid="video-results-grid"
                          className="grid grid-cols-1 gap-5 px-0.5 pt-1 pb-2 md:grid-cols-2 lg:grid-cols-3"
                        >
                          {filteredVideos.map((video) => (
                            <VideoCard key={`${msg.id}-${video.videoId}`} video={video} />
                          ))}
                        </div>
                      ) : (
                        <div className="glass-panel-soft rounded-xl border border-[#E4E4E7]/90 p-5 text-sm text-[#52525B] dark:border-[#273449]/90 dark:text-[#CBD5E1]">
                          <p className="font-semibold text-[#09090B] dark:text-[#F8FAFC]">
                            {filterMode === 'priority'
                              ? 'No CHAITHUTECHS247 matches for this specific query.'
                              : filterMode === 'beginner'
                                ? 'No Beginner / Crash Course matches in this result set.'
                                : filterMode === 'indepth'
                                  ? 'No In-Depth / Full Lecture matches in this result set.'
                                  : 'No relevant videos found for that query.'}
                          </p>
                          <p className="mt-1 text-[#71717A] dark:text-[#94A3B8]">
                            {filterMode !== 'all'
                              ? 'Switch back to "All Results" to inspect all returned tutorials.'
                              : 'Try a clearer subject keyword like "Python beginners", "DBMS normalization", or "Operating Systems".'}
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}

            {/* Loading & Search Progress Indicator */}
            {isLoading && (
              <div className="flex items-start gap-3" aria-label="Searching for videos">
                <div
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] text-[#2563EB] dark:border-[#1E3A8A] dark:bg-[#1E3A8A]/40 dark:text-[#93C5FD]"
                >
                  <Bot className="h-4 w-4" />
                </div>
                <div className="glass-panel-soft rounded-2xl rounded-tl-sm border border-[#E4E4E7]/90 px-4 py-3 text-sm text-[#52525B] dark:border-[#273449]/90 dark:text-[#CBD5E1]">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2563EB] [animation-delay:-0.3s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2563EB]/75 [animation-delay:-0.15s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2563EB]/50" />
                    </div>
                    <span className="font-medium text-[#09090B] dark:text-[#F8FAFC]">
                      {PROGRESS_STEPS[progressStepIndex]}…
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Prompt Composer */}
          <div className="glass-panel-soft border-t border-[#E4E4E7]/85 p-4 sm:p-5 dark:border-[#273449]/85">
            {/* Compact Collapsible Session Search History */}
            {recentSearches.length > 0 && (
              <div
                data-testid="recent-searches-bar"
                className="glass-card mb-3 rounded-xl border border-[#E4E4E7]/90 px-3.5 py-2 dark:border-[#273449]/90"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setHistoryOpen((prev) => !prev)}
                    aria-expanded={historyOpen}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#09090B] dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC] cursor-pointer"
                  >
                    <History className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#93C5FD]" aria-hidden="true" />
                    <span>Recent Searches ({recentSearches.length})</span>
                    {historyOpen ? (
                      <ChevronUp className="h-3.5 w-3.5 text-[#71717A] dark:text-[#94A3B8]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 text-[#71717A] dark:text-[#94A3B8]" aria-hidden="true" />
                    )}
                  </button>
                  {historyOpen && (
                    <button
                      type="button"
                      onClick={() => setRecentSearches(clearRecentSearches())}
                      className="text-[11px] font-medium text-[#71717A] hover:text-[#09090B] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC] cursor-pointer"
                    >
                      Clear history
                    </button>
                  )}
                </div>

                {historyOpen && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {recentSearches.map((item) => (
                      <button
                        key={item}
                        type="button"
                        disabled={isLoading}
                        onClick={() => void submitQuery(item)}
                        className="pill-3d rounded-full border border-[#D4D4D8] bg-[#FAFAFA] px-3 py-1 text-xs font-semibold text-[#09090B] hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#93C5FD] dark:hover:bg-[#1E3A8A]/40 dark:hover:text-[#93C5FD] disabled:opacity-50 cursor-pointer"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Suggested Topic Chips */}
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="mr-0.5 text-xs font-semibold text-[#52525B] dark:text-[#94A3B8]">Try asking:</span>
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void submitQuery(prompt)}
                  className="pill-3d min-h-[34px] rounded-full border border-[#D4D4D8] bg-white px-3.5 py-1 text-xs font-semibold text-[#2563EB] hover:border-[#2563EB] hover:bg-[#EFF6FF] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#93C5FD] dark:hover:border-[#93C5FD] dark:hover:bg-[#1E3A8A]/35 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Validation Error Banner */}
            {inputError && (
              <div
                role="alert"
                className="mb-3 flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B] dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626] dark:text-red-400" aria-hidden="true" />
                <span>{inputError}</span>
              </div>
            )}

            {/* Pill Input Box with Embedded Send Button */}
            <form
              onSubmit={handleFormSubmit}
              className="flex items-center gap-2 rounded-full border border-[#D4D4D8] bg-white/90 p-1.5 pl-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all focus-within:border-[#2563EB] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2563EB]/20 dark:border-[#334155] dark:bg-[#111827]/90 dark:focus-within:border-[#93C5FD] dark:focus-within:bg-[#111827] dark:focus-within:ring-[#93C5FD]/25"
            >
              <label htmlFor="chat-query-input" className="sr-only">
                Search educational YouTube videos
              </label>
              <input
                ref={inputRef}
                id="chat-query-input"
                type="text"
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (inputError) setInputError(null);
                }}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                placeholder="Ask anything, e.g. 'Find Python programming tutorials for beginners'..."
                className="min-h-[40px] min-w-0 flex-1 bg-transparent text-sm text-[#09090B] placeholder:text-[#71717A] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8] focus:outline-none disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={isLoading}
                className="btn-3d-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#93C5FD] focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{isLoading ? 'Searching…' : 'Send'}</span>
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
