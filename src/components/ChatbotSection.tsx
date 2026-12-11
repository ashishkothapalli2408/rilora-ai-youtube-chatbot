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

  return (
    <section id="chatbot" className="scroll-mt-16 pt-2 pb-14 sm:pb-16">
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
        {/* Workspace Toolbar Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-[#09090B] sm:text-xl">
              AI Video Search Assistant
            </h2>
            <p className="text-xs text-[#52525B] sm:text-sm">
              Conversational query understanding with CHAITHUTECHS247 prioritized first.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {latestVideoMessage && (
              <div
                role="group"
                aria-label="Filter video results"
                className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] p-1"
              >
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  aria-pressed={filterMode === 'all'}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterMode === 'all'
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-[#52525B] hover:text-[#09090B]'
                  }`}
                >
                  All Results
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('priority')}
                  aria-pressed={filterMode === 'priority'}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterMode === 'priority'
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-[#52525B] hover:text-[#09090B]'
                  }`}
                >
                  CHAITHUTECHS247
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('beginner')}
                  aria-pressed={filterMode === 'beginner'}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterMode === 'beginner'
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-[#52525B] hover:text-[#09090B]'
                  }`}
                >
                  Beginner / Crash Course
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('indepth')}
                  aria-pressed={filterMode === 'indepth'}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterMode === 'indepth'
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-[#52525B] hover:text-[#09090B]'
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
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#52525B] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Chat</span>
            </button>
          </div>
        </div>

        {/* Main Perplexity-Inspired Elevated White Card */}
        <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {/* Chat Transcript Area */}
          <div
            ref={transcriptContainerRef}
            role="log"
            aria-live="polite"
            aria-label="Chat conversation and video results"
            className="relative max-h-[600px] min-h-[260px] space-y-6 overflow-y-auto p-4 sm:p-6"
          >
            {messages.map((msg, idx) => {
              const isLatestTurn = idx === messages.length - 1;
              if (msg.role === 'user') {
                return (
                  <div
                    key={msg.id}
                    ref={isLatestTurn ? latestTurnRef : undefined}
                    className="flex items-start justify-end gap-3"
                  >
                    <div className="max-w-xl rounded-2xl rounded-tr-sm bg-[#2563EB] px-4 py-2.5 text-sm leading-relaxed text-white shadow-xs">
                      {msg.content}
                    </div>
                    <div
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] text-[#2563EB]"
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
                  className="flex items-start gap-3"
                >
                  <div
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-[#FAFAFA] text-[#2563EB]"
                  >
                    <Bot className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1 space-y-4">
                    {/* Assistant Bubble */}
                    <div
                      className={`rounded-2xl rounded-tl-sm border px-4 py-3.5 text-sm leading-relaxed ${
                        msg.error
                          ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#09090B]'
                      }`}
                    >
                      {msg.error ? (
                        <div className="flex items-start gap-2.5">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
                          <p>{msg.content}</p>
                        </div>
                      ) : (
                        <p>{msg.content}</p>
                      )}

                      {/* Unboxed Query Analysis Summary */}
                      {msg.analysis && !msg.error && (
                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E4E4E7] pt-2.5 text-xs text-[#71717A]">
                          <span>
                            Subject: <strong className="font-semibold text-[#09090B]">{msg.analysis.subject}</strong>
                          </span>
                          {msg.analysis.subtopic && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                Topic: <strong className="font-semibold text-[#09090B]">{msg.analysis.subtopic}</strong>
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>
                            Level: <strong className="font-semibold text-[#09090B]">{msg.analysis.learningLevel}</strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[#2563EB]">
                            Query: &ldquo;{msg.analysis.optimizedQuery}&rdquo;
                          </span>
                        </div>
                      )}

                      {/* Optional Preview Catalog Notice */}
                      {msg.notice && (
                        <p className="mt-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1.5 text-xs font-medium text-[#92400E]">
                          {msg.notice}
                        </p>
                      )}
                    </div>

                    {/* Video Results Grid: 3-col desktop, 2-col tablet, 1-col mobile */}
                    {msg.videos && (
                      <>
                        {filteredVideos.length > 0 ? (
                          <div
                            ref={isLatestTurn ? latestVideoGridRef : undefined}
                            data-testid="video-results-grid"
                            className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
                          >
                            {filteredVideos.map((video) => (
                              <VideoCard key={`${msg.id}-${video.videoId}`} video={video} />
                            ))}
                          </div>
                        ) : (
                          <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-5 text-sm text-[#52525B]">
                            <p className="font-semibold text-[#09090B]">
                              {filterMode === 'priority'
                                ? 'No CHAITHUTECHS247 matches for this specific query.'
                                : filterMode === 'beginner'
                                  ? 'No Beginner / Crash Course matches in this result set.'
                                  : filterMode === 'indepth'
                                    ? 'No In-Depth / Full Lecture matches in this result set.'
                                    : 'No relevant videos found for that query.'}
                            </p>
                            <p className="mt-1 text-[#71717A]">
                              {filterMode !== 'all'
                                ? 'Switch back to "All Results" to inspect all returned tutorials.'
                                : 'Try a clearer subject keyword like "Python beginners", "DBMS normalization", or "Operating Systems".'}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Loading & Search Progress Indicator */}
            {isLoading && (
              <div className="flex items-start gap-3" aria-label="Searching for videos">
                <div
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] text-[#2563EB]"
                >
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-2xl rounded-tl-sm border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3 text-sm text-[#52525B]">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2563EB] [animation-delay:-0.3s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2563EB]/75 [animation-delay:-0.15s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2563EB]/50" />
                    </div>
                    <span className="font-medium text-[#09090B]">
                      {PROGRESS_STEPS[progressStepIndex]}…
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Prompt Composer */}
          <div className="border-t border-[#E4E4E7] bg-[#FAFAFA] p-4 sm:p-5">
            {/* Compact Collapsible Session Search History */}
            {recentSearches.length > 0 && (
              <div
                data-testid="recent-searches-bar"
                className="mb-3 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setHistoryOpen((prev) => !prev)}
                    aria-expanded={historyOpen}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#09090B] cursor-pointer"
                  >
                    <History className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                    <span>Recent Searches ({recentSearches.length})</span>
                    {historyOpen ? (
                      <ChevronUp className="h-3.5 w-3.5 text-[#71717A]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 text-[#71717A]" aria-hidden="true" />
                    )}
                  </button>
                  {historyOpen && (
                    <button
                      type="button"
                      onClick={() => setRecentSearches(clearRecentSearches())}
                      className="text-[11px] font-medium text-[#71717A] hover:text-[#09090B] cursor-pointer"
                    >
                      Clear history
                    </button>
                  )}
                </div>

                {historyOpen && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {recentSearches.map((item) => (
                      <button
                        key={item}
                        type="button"
                        disabled={isLoading}
                        onClick={() => void submitQuery(item)}
                        className="rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 text-xs font-medium text-[#52525B] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB] disabled:opacity-50 cursor-pointer"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Suggested Topic Chips */}
            <div className="mb-3.5 flex flex-wrap items-center gap-2">
              <span className="mr-0.5 text-xs font-medium text-[#71717A]">Try asking:</span>
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void submitQuery(prompt)}
                  className="min-h-[32px] rounded-full border border-[#E4E4E7] bg-white px-3 py-1 text-xs font-medium text-[#52525B] shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors duration-150 hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Validation Error Banner */}
            {inputError && (
              <div
                role="alert"
                className="mb-3 flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
                <span>{inputError}</span>
              </div>
            )}

            {/* Perplexity-Style Pill Input Box with Embedded Send Button */}
            <form
              onSubmit={handleFormSubmit}
              className="flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-white p-1.5 pl-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/15"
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
                className="min-h-[40px] min-w-0 flex-1 bg-transparent text-sm text-[#09090B] placeholder:text-[#71717A] focus:outline-none disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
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
