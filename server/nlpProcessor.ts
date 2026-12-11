import { GoogleGenAI, Type } from '@google/genai';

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

export type QueryValidationResult =
  | { valid: true; cleaned: string }
  | { valid: false; error: string };

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have',
  'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'can',
  'may', 'might', 'must', 'i', 'me', 'my', 'we', 'our', 'you', 'your', 'please',
  'find', 'show', 'give', 'get', 'want', 'need', 'like', 'looking', 'search',
  'learn', 'study', 'understand', 'watch', 'video', 'videos', 'class', 'classes',
  'tutorial', 'tutorials', 'course', 'courses', 'lecture', 'lectures', 'best',
  'good', 'top', 'great', 'about', 'how', 'what', 'explain', 'teach', 'some',
  'only', 'more', 'just', 'make', 'it', 'those', 'them', 'this', 'that',
]);

const SPELL_CORRECTION_MAP: Record<string, string> = {
  pythn: 'python',
  pyhton: 'python',
  pythno: 'python',
  phyton: 'python',
  tutorails: 'tutorial',
  tutroial: 'tutorial',
  tutuorial: 'tutorial',
  tutoral: 'tutorial',
  tutorals: 'tutorial',
  beginer: 'beginner',
  beginers: 'beginner',
  begineer: 'beginner',
  begginer: 'beginner',
  intermidiate: 'intermediate',
  intermedite: 'intermediate',
  advnced: 'advanced',
  advacned: 'advanced',
  progamming: 'programming',
  programing: 'programming',
  programmin: 'programming',
  algoritm: 'algorithm',
  algorthm: 'algorithm',
  algoritms: 'algorithm',
  algorithims: 'algorithm',
  normlization: 'normalization',
  normalisation: 'normalization',
  normalzation: 'normalization',
  operatng: 'operating',
  systms: 'systems',
  systm: 'system',
  datbase: 'database',
  databse: 'database',
  databas: 'database',
  javscript: 'javascript',
  jvascript: 'javascript',
  javascrpt: 'javascript',
  strctures: 'structures',
  structres: 'structures',
  machien: 'machine',
  learing: 'learning',
  lerning: 'learning',
  recurson: 'recursion',
  inheritence: 'inheritance',
  polymorfism: 'polymorphism',
};

const ACRONYM_EXPANSIONS: Record<string, string[]> = {
  os: ['operating', 'systems'],
  dbms: ['database', 'management', 'systems'],
  rdbms: ['relational', 'database'],
  dsa: ['data', 'structures', 'algorithms'],
  daa: ['design', 'analysis', 'algorithms'],
  oop: ['object', 'oriented', 'programming'],
  oops: ['object', 'oriented', 'programming'],
  cn: ['computer', 'networks'],
  ml: ['machine', 'learning'],
  dl: ['deep', 'learning'],
};

const SUBJECT_RULES: Array<{ subject: string; patterns: RegExp[] }> = [
  {
    subject: 'Database Management Systems (DBMS)',
    patterns: [/\bdbms\b/i, /\brdbms\b/i, /\bdatabase\s+management\b/i, /\bnormalization\b/i, /\b1nf\b/i, /\b2nf\b/i, /\b3nf\b/i, /\bbcnf\b/i, /\ber\s*diagram\b/i, /\brelational\s+algebra\b/i, /\bacid\s+properties\b/i],
  },
  {
    subject: 'SQL & MySQL',
    patterns: [/\bsql\b/i, /\bmysql\b/i, /\boracle\s*sql\b/i, /\bpl\/?sql\b/i, /\bpostgres/i, /\bjoins?\b/i],
  },
  {
    subject: 'Python Programming',
    patterns: [/\bpython\b/i, /\bdjango\b/i, /\bflask\b/i, /\bpandas\b/i, /\bnumpy\b/i],
  },
  {
    subject: 'Java Programming',
    patterns: [/\bjava\b/i, /\bspring\s*boot\b/i, /\bjvm\b/i, /\bjdbc\b/i],
  },
  {
    subject: 'Machine Learning',
    patterns: [/\bmachine\s*learning\b/i, /\bml\b/i, /\bdeep\s*learning\b/i, /\bneural\s*network/i, /\bsupervised\b/i, /\bunsupervised\b/i, /\bregression\b/i, /\bclassification\b/i, /\bscikit/i, /\btensorflow\b/i, /\bpytorch\b/i],
  },
  {
    subject: 'Operating Systems',
    patterns: [/\boperating\s*systems?\b/i, /\bos\b/i, /\bcpu\s*scheduling\b/i, /\bdeadlock/i, /\bpaging\b/i, /\bvirtual\s*memory\b/i, /\bsemaphore/i, /\bprocess\s*synchronization\b/i, /\bround\s*robin\b/i],
  },
  {
    subject: 'Data Structures & Algorithms',
    patterns: [/\bdata\s*structures?\b/i, /\bdsa\b/i, /\bdaa\b/i, /\balgorithms?\b/i, /\bbinary\s*tree/i, /\blinked\s*list/i, /\bdynamic\s*programming\b/i, /\bgraph\s*traversal/i, /\bsorting\b/i, /\bstack\b/i, /\bqueue\b/i],
  },
  {
    subject: 'Web Development',
    patterns: [/\bhtml\b/i, /\bcss\b/i, /\bjavascript\b/i, /\breact\b/i, /\bnode\.?js\b/i, /\bfull\s*stack\b/i, /\bfrontend\b/i, /\bbackend\b/i, /\brest\s*api\b/i],
  },
  {
    subject: 'Computer Networks',
    patterns: [/\bcomputer\s*networks?\b/i, /\bcn\b/i, /\bosi\s*model\b/i, /\btcp\/?ip\b/i, /\bsubnetting\b/i, /\bhttp\b/i, /\bdns\b/i],
  },
  {
    subject: 'C & C++ Programming',
    patterns: [/\bc\+\+\b/i, /\bcpp\b/i, /(?:^|\s)c(?:\s+programming|\s+language|\s+tutorial|\s+basics|\s*$)/i],
  },
];

const SUBTOPIC_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: 'Object Oriented Programming', pattern: /\b(oop|oops|object\s*oriented)\b/i },
  { label: 'Database Normalization', pattern: /\b(normalization|1nf|2nf|3nf|bcnf)\b/i },
  { label: 'CPU Scheduling', pattern: /\b(cpu\s*scheduling|scheduling|round\s*robin|fcfs|sjf)\b/i },
  { label: 'Deadlocks & Memory Management', pattern: /\b(deadlock|paging|virtual\s*memory|semaphore)\b/i },
  { label: 'Recursion & Dynamic Programming', pattern: /\b(recursion|dynamic\s*programming)\b/i },
  { label: 'Trees & Graphs', pattern: /\b(binary\s*tree|trees?|graphs?|bfs|dfs)\b/i },
  { label: 'SQL Queries & Joins', pattern: /\b(sql|joins?|ddl|dml|subquer(?:y|ies))\b/i },
  { label: 'Exception Handling', pattern: /\bexception\s*handling\b/i },
  { label: 'OSI Model & TCP/IP', pattern: /\b(osi\s*model|tcp\/?ip|subnetting)\b/i },
];

export function validateUserQuery(rawInput: unknown): QueryValidationResult {
  if (typeof rawInput !== 'string') {
    return { valid: false, error: 'Please enter a valid text search query.' };
  }

  const normalized = rawInput.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();

  if (!normalized) {
    return {
      valid: false,
      error: 'Please enter a topic or question (for example: "Learn Python" or "DBMS normalization").',
    };
  }

  if (normalized.length < 2) {
    return {
      valid: false,
      error: 'Your search query is too short. Try entering at least a subject or keyword.',
    };
  }

  if (normalized.length > 250) {
    return {
      valid: false,
      error: 'Please keep your search query under 250 characters.',
    };
  }

  const hasAlphanumeric = /[a-zA-Z0-9]/.test(normalized);
  if (!hasAlphanumeric) {
    return {
      valid: false,
      error: 'Please include words or letters describing the tutorial you want to find.',
    };
  }

  return { valid: true, cleaned: normalized };
}

export function applySpellCorrection(text: string): string {
  return text
    .split(/\s+/)
    .map((word) => {
      const match = word.match(/^([^a-zA-Z0-9]*)([a-zA-Z0-9+#./-]+)([^a-zA-Z0-9]*)$/);
      if (!match) return word;
      const [, prefix, core, suffix] = match;
      const corrected = SPELL_CORRECTION_MAP[core.toLowerCase()];
      return corrected ? `${prefix}${corrected}${suffix}` : word;
    })
    .join(' ');
}

export function detectLearningLevel(text: string): LearningLevel {
  const corrected = applySpellCorrection(text);
  const lower = corrected.toLowerCase();
  if (/\b(beginner|beginners|basic|basics|intro|introduction|scratch|zero|starting|fundamentals|101|crash\s*course)\b/.test(lower)) {
    return 'beginner';
  }
  if (/\b(intermediate|practical|projects?|hands-on|real-world)\b/.test(lower)) {
    return 'intermediate';
  }
  if (/\b(advanced|expert|deep\s*dive|internals|masterclass|optimization|system\s*design|in-depth|full\s*course)\b/.test(lower)) {
    return 'advanced';
  }
  return 'all levels';
}

export function detectSubject(text: string): string {
  const corrected = applySpellCorrection(text);
  for (const rule of SUBJECT_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(corrected))) {
      return rule.subject;
    }
  }
  return 'General Computer Science & Technology';
}

export function detectSubtopic(text: string): string | undefined {
  const corrected = applySpellCorrection(text);
  for (const entry of SUBTOPIC_PATTERNS) {
    if (entry.pattern.test(corrected)) {
      return entry.label;
    }
  }
  return undefined;
}

export function detectPriorityChannelPreference(text: string): boolean {
  return /\b(chaithu\s*techs?\s*247|chaithutechs|from\s+chaithu|priority\s+channel)\b/i.test(text);
}

const PLURAL_SINGULAR_MAP: Record<string, string> = {
  beginners: 'beginner',
  tutorials: 'tutorial',
  classes: 'class',
  courses: 'course',
  lectures: 'lecture',
  basics: 'basic',
  fundamentals: 'fundamental',
  projects: 'project',
  examples: 'example',
  concepts: 'concept',
  programs: 'program',
  languages: 'language',
  exercises: 'exercise',
  interviews: 'interview',
  questions: 'question',
};

export function normalizeQueryToken(token: string): string {
  const clean = token.toLowerCase().trim();
  const spellFixed = SPELL_CORRECTION_MAP[clean] ?? clean;
  return PLURAL_SINGULAR_MAP[spellFixed] ?? spellFixed;
}

export function extractKeywords(cleanedQuery: string): string[] {
  const tokens = cleanedQuery
    .toLowerCase()
    .replace(/[^a-z0-9+#/.\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => normalizeQueryToken(t.replace(/^[.-]+|[.-]+$/g, '')))
    .filter((t) => t.length > 0);

  const seen = new Set<string>();
  const keywords: string[] = [];

  for (const token of tokens) {
    if (STOP_WORDS.has(token)) continue;
    if (token === 'chaithutechs247' || token === 'chaithutechs') continue;
    if (token.length === 1 && !['c', 'r'].includes(token)) continue;
    if (!seen.has(token)) {
      seen.add(token);
      keywords.push(token);
    }
  }

  if (keywords.length === 0) {
    for (const token of tokens) {
      if (token === 'chaithutechs247' || token === 'chaithutechs') continue;
      if (!seen.has(token)) {
        seen.add(token);
        keywords.push(token);
      }
    }
  }

  return keywords.slice(0, 8);
}

export function expandAcronymsInTerms(tokens: string[]): string[] {
  const expanded: string[] = [];
  const seen = new Set<string>();
  for (const token of tokens) {
    const clean = normalizeQueryToken(token);
    if (!clean) continue;
    if (!seen.has(clean)) {
      seen.add(clean);
      expanded.push(clean);
    }
    const acronymParts = ACRONYM_EXPANSIONS[clean];
    if (acronymParts) {
      for (const part of acronymParts) {
        const normPart = normalizeQueryToken(part);
        if (!seen.has(normPart)) {
          seen.add(normPart);
          expanded.push(normPart);
        }
      }
    }
  }
  return expanded;
}

export function deduplicateQueryWords(query: string): string {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const rawWord of query.trim().split(/\s+/)) {
    const normalized = normalizeQueryToken(rawWord);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(normalized);
  }
  return result.join(' ');
}

const LEVEL_TOKENS = new Set(['beginner', 'intermediate', 'advanced']);

function isFollowUpRefinement(
  cleanedQuery: string,
  detectedSubject: string,
  previousContext?: QueryContextSnapshot
): boolean {
  if (!previousContext?.subject || previousContext.subject === 'General Computer Science & Technology') {
    return false;
  }
  if (detectedSubject !== 'General Computer Science & Technology') {
    return false;
  }
  const wordCount = cleanedQuery.trim().split(/\s+/).length;
  const hasRefinementCue =
    /\b(only|more|just|instead|filter|beginner|beginners|intermediate|advanced|crash\s*course|full\s*course|chaithu|chaithutechs247|priority|examples?)\b/i.test(
      cleanedQuery
    );
  return hasRefinementCue && wordCount <= 8;
}

export function processNaturalLanguageQuery(
  rawInput: string,
  previousContext?: QueryContextSnapshot
): QueryAnalysis {
  const validation = validateUserQuery(rawInput);
  const cleanedQuery = validation.valid ? validation.cleaned : rawInput.trim();
  const spellCorrectedQuery = applySpellCorrection(cleanedQuery);

  const learningLevel = detectLearningLevel(spellCorrectedQuery);
  let subject = detectSubject(spellCorrectedQuery);
  let subtopic = detectSubtopic(spellCorrectedQuery);
  const preferPriorityChannel = detectPriorityChannelPreference(spellCorrectedQuery);
  let keywords = extractKeywords(spellCorrectedQuery);

  if (isFollowUpRefinement(spellCorrectedQuery, subject, previousContext) && previousContext) {
    subject = previousContext.subject ?? subject;
    subtopic = subtopic ?? previousContext.subtopic;
    const prevKeywords = (previousContext.keywords ?? []).filter(
      (kw) => !(learningLevel !== 'all levels' && LEVEL_TOKENS.has(kw.toLowerCase()))
    );
    const merged: string[] = [];
    const seen = new Set<string>();
    for (const kw of [...prevKeywords, ...keywords]) {
      const norm = normalizeQueryToken(kw);
      if (!norm || seen.has(norm)) continue;
      seen.add(norm);
      merged.push(norm);
    }
    if (merged.length > 0) {
      keywords = merged.slice(0, 8);
    }
  }

  const expandedQueryTerms = expandAcronymsInTerms(keywords);
  const baseTerms = expandedQueryTerms.length > 0 ? expandedQueryTerms.join(' ') : spellCorrectedQuery;
  const hasExplicitFormatKeyword = keywords.some((k) =>
    ['tutorial', 'course', 'lecture', 'class', 'explained'].includes(k)
  );
  const hasCourseOrLectureSignal = /\b(courses?|lectures?|explained)\b/i.test(spellCorrectedQuery);
  const hasLevelKeyword =
    learningLevel !== 'all levels' &&
    keywords.some((k) => k === learningLevel || k.startsWith(learningLevel));
  const levelTerm =
    learningLevel !== 'all levels' && !hasLevelKeyword ? ` ${learningLevel}` : '';
  const suffix =
    hasExplicitFormatKeyword
      ? ''
      : hasCourseOrLectureSignal
        ? /\blectures?\b/i.test(spellCorrectedQuery)
          ? ' lecture'
          : ' course'
        : ' tutorial';

  const optimizedQuery = deduplicateQueryWords(`${baseTerms}${levelTerm}${suffix}`);

  return {
    originalQuery: rawInput,
    cleanedQuery,
    subject,
    subtopic,
    learningLevel,
    keywords,
    optimizedQuery,
    aiEnhanced: false,
    preferPriorityChannel,
  };
}

export async function enhanceQueryWithGemini(
  rawInput: string,
  baseAnalysis: QueryAnalysis,
  previousContext?: QueryContextSnapshot
): Promise<QueryAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return baseAnalysis;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const contextLines = previousContext?.subject
      ? `\nPrevious search context: subject="${previousContext.subject}", subtopic="${previousContext.subtopic ?? ''}", level="${previousContext.learningLevel ?? 'all levels'}", optimizedQuery="${previousContext.optimizedQuery ?? ''}". If the new query is a follow-up refinement (e.g., "only beginner tutorials", "show more from CHAITHUTECHS247"), preserve and refine the previous subject/topic.`
      : '';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Analyze this student's educational video search request and produce a concise, optimal YouTube search query.\nUser query: "${baseAnalysis.cleanedQuery}"${contextLines}`,
        config: {
          systemInstruction:
            'You are an educational NLP query optimizer for YouTube video search. Extract the main academic/programming subject, specific subtopic (or empty string if general), learning level (beginner, intermediate, advanced, or all levels), up to 6 concise spell-corrected lowercase keywords with acronyms expanded cleanly, whether the user explicitly asked for CHAITHUTECHS247 (preferPriorityChannel), and a clean 3-6 word YouTube search query using singular canonical forms with zero duplicate words.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subject: { type: Type.STRING },
              subtopic: { type: Type.STRING },
              learningLevel: { type: Type.STRING },
              keywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              optimizedQuery: { type: Type.STRING },
              preferPriorityChannel: { type: Type.BOOLEAN },
            },
            required: ['subject', 'subtopic', 'learningLevel', 'keywords', 'optimizedQuery', 'preferPriorityChannel'],
          },
          abortSignal: controller.signal,
        },
      });

      const text = (response.text ?? '').trim();
      if (!text) return baseAnalysis;

      const parsed = JSON.parse(text) as {
        subject?: string;
        subtopic?: string;
        learningLevel?: string;
        keywords?: string[];
        optimizedQuery?: string;
        preferPriorityChannel?: boolean;
      };

      const levelLower = (parsed.learningLevel ?? '').toLowerCase();
      const validLevel: LearningLevel =
        levelLower === 'beginner' || levelLower === 'intermediate' || levelLower === 'advanced'
          ? levelLower
          : baseAnalysis.learningLevel;

      const rawKeywords = Array.isArray(parsed.keywords)
        ? parsed.keywords
            .filter((k): k is string => typeof k === 'string' && k.trim().length > 0)
            .map((k) => normalizeQueryToken(k.trim()))
        : baseAnalysis.keywords;

      const safeKeywords: string[] = [];
      const kwSeen = new Set<string>();
      for (const kw of rawKeywords) {
        if (!kw || kwSeen.has(kw)) continue;
        kwSeen.add(kw);
        safeKeywords.push(kw);
        if (safeKeywords.length >= 8) break;
      }

      const safeOptimized =
        typeof parsed.optimizedQuery === 'string' && parsed.optimizedQuery.trim().length >= 2
          ? deduplicateQueryWords(parsed.optimizedQuery.trim()).slice(0, 120)
          : baseAnalysis.optimizedQuery;

      const resolvedSubject =
        baseAnalysis.subject !== 'General Computer Science & Technology'
          ? baseAnalysis.subject
          : typeof parsed.subject === 'string' && parsed.subject.trim().length > 0
            ? parsed.subject.trim()
            : baseAnalysis.subject;

      const resolvedSubtopic =
        typeof parsed.subtopic === 'string' && parsed.subtopic.trim().length > 0
          ? parsed.subtopic.trim()
          : baseAnalysis.subtopic;

      return {
        originalQuery: rawInput,
        cleanedQuery: baseAnalysis.cleanedQuery,
        subject: resolvedSubject,
        subtopic: resolvedSubtopic,
        learningLevel: validLevel,
        keywords: safeKeywords.length > 0 ? safeKeywords : baseAnalysis.keywords,
        optimizedQuery: safeOptimized,
        aiEnhanced: true,
        preferPriorityChannel: Boolean(parsed.preferPriorityChannel) || Boolean(baseAnalysis.preferPriorityChannel),
      };
    } finally {
      clearTimeout(timeoutId);
    }
  } catch {
    return baseAnalysis;
  }
}
