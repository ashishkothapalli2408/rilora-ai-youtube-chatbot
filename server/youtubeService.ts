import type { QueryAnalysis } from './nlpProcessor';

export const PRIORITY_CHANNEL_NAME = 'CHAITHUTECHS247';
export const PRIORITY_CHANNEL_HANDLE = 'chaithutechs247';
export const PRIORITY_CHANNEL_URL = 'https://www.youtube.com/@chaithutechs247';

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

export interface SearchResponse {
  source: 'youtube_api' | 'preview_catalog';
  videos: VideoResult[];
  totalResults: number;
  prioritizedCount: number;
  notice: string | null;
}

export class YouTubeServiceError extends Error {
  public readonly statusCode: number;
  public readonly userMessage: string;

  constructor(statusCode: number, userMessage: string, technicalDetail?: string) {
    super(technicalDetail ?? userMessage);
    this.statusCode = statusCode;
    this.userMessage = userMessage;
  }
}

interface CatalogEntry extends VideoResult {
  topics: string[];
}

export function buildDefaultThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
}

// Deterministic fallback catalog used when YOUTUBE_API_KEY is not configured or temporarily rate-limited.
const PREVIEW_CATALOG: CatalogEntry[] = [
  {
    videoId: 'rfscVS0vtbw',
    title: 'Python Programming for Beginners | Variables, Loops & Functions',
    channelTitle: 'CHAITHUTECHS247',
    channelId: 'chaithutechs247',
    description:
      'Step-by-step Python programming class covering syntax, data types, control flow, loops, and functions with practical coding examples.',
    thumbnailUrl: 'https://i.ytimg.com/vi/rfscVS0vtbw/hqdefault.jpg',
    publishedAt: '2025-09-14T10:30:00Z',
    isPriorityChannel: true,
    watchUrl: 'https://www.youtube.com/watch?v=rfscVS0vtbw',
    duration: '18:42',
    durationSeconds: 1122,
    viewCount: 124500,
    formattedViews: '125K views',
    topics: ['python', 'programming', 'beginner', 'beginners', 'basics', 'coding', 'functions', 'loops'],
  },
  {
    videoId: '_uQrJ0TkZlc',
    title: 'Python Full Course for Beginners — Build Real Projects',
    channelTitle: 'Programming with Mosh',
    channelId: 'UCWv7vMbMWH4-V0ZXdmDpPBA',
    description:
      'Complete Python tutorial for absolute beginners covering object-oriented programming, modules, automation, and machine learning foundations.',
    thumbnailUrl: 'https://i.ytimg.com/vi/_uQrJ0TkZlc/hqdefault.jpg',
    publishedAt: '2024-11-20T14:00:00Z',
    isPriorityChannel: false,
    watchUrl: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc',
    duration: '6:14:07',
    durationSeconds: 22447,
    viewCount: 41200000,
    formattedViews: '41.2M views',
    topics: ['python', 'programming', 'beginner', 'beginners', 'oop', 'course', 'full'],
  },
  {
    videoId: 'eIrMbAQSU34',
    title: 'Java Programming & OOP Concepts — Classes, Inheritance & Polymorphism',
    channelTitle: 'CHAITHUTECHS247',
    channelId: 'chaithutechs247',
    description:
      'Comprehensive Java tutorial tailored for CS students and placement prep: JVM architecture, classes, objects, interfaces, and exception handling.',
    thumbnailUrl: 'https://i.ytimg.com/vi/eIrMbAQSU34/hqdefault.jpg',
    publishedAt: '2025-08-22T09:15:00Z',
    isPriorityChannel: true,
    watchUrl: 'https://www.youtube.com/watch?v=eIrMbAQSU34',
    duration: '24:15',
    durationSeconds: 1455,
    viewCount: 86400,
    formattedViews: '86K views',
    topics: ['java', 'programming', 'oop', 'beginner', 'classes', 'inheritance', 'jvm'],
  },
  {
    videoId: 'A74TOX803D0',
    title: 'Java Full Course for Beginners | Collections & Multithreading',
    channelTitle: 'freeCodeCamp.org',
    channelId: 'UC8butISFwT-Wl7EV0hUK0BQ',
    description:
      'Master core Java programming from setup and syntax through Collections Framework, generics, streams, and concurrent execution.',
    thumbnailUrl: 'https://i.ytimg.com/vi/A74TOX803D0/hqdefault.jpg',
    publishedAt: '2024-06-18T16:45:00Z',
    isPriorityChannel: false,
    watchUrl: 'https://www.youtube.com/watch?v=A74TOX803D0',
    duration: '4:12:30',
    durationSeconds: 15150,
    viewCount: 3450000,
    formattedViews: '3.5M views',
    topics: ['java', 'programming', 'beginner', 'collections', 'multithreading', 'course'],
  },
  {
    videoId: 'ztHopE5Wnpc',
    title: 'DBMS Normalization Explained (1NF, 2NF, 3NF, BCNF) with Examples',
    channelTitle: 'CHAITHUTECHS247',
    channelId: 'chaithutechs247',
    description:
      'Clear walkthrough of database normalization rules, functional dependencies, candidate keys, and decomposing tables into 1NF, 2NF, 3NF, and BCNF.',
    thumbnailUrl: 'https://i.ytimg.com/vi/ztHopE5Wnpc/hqdefault.jpg',
    publishedAt: '2025-10-05T11:20:00Z',
    isPriorityChannel: true,
    watchUrl: 'https://www.youtube.com/watch?v=ztHopE5Wnpc',
    duration: '21:18',
    durationSeconds: 1278,
    viewCount: 94200,
    formattedViews: '94K views',
    topics: ['dbms', 'normalization', '1nf', '2nf', '3nf', 'bcnf', 'database', 'sql', 'tables'],
  },
  {
    videoId: 'HXV3zeQKqGY',
    title: 'SQL & MySQL Commands in Oracle SQL Command Line — Lab Class',
    channelTitle: 'CHAITHUTECHS247',
    channelId: 'chaithutechs247',
    description:
      'Practical DBMS lab session covering DDL, DML, joins, constraints, subqueries, and Oracle SQL / MySQL query execution.',
    thumbnailUrl: 'https://i.ytimg.com/vi/HXV3zeQKqGY/hqdefault.jpg',
    publishedAt: '2025-07-11T08:00:00Z',
    isPriorityChannel: true,
    watchUrl: 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
    duration: '36:50',
    durationSeconds: 2210,
    viewCount: 68900,
    formattedViews: '69K views',
    topics: ['dbms', 'sql', 'mysql', 'oracle', 'database', 'ddl', 'dml', 'joins', 'commands'],
  },
  {
    videoId: 'kBdlM6hNDAE',
    title: 'Database Management Systems Complete Course — ER Model to Transactions',
    channelTitle: 'Gate Smashers',
    channelId: 'UCJihyK0A38SZ6SdJirEdIOw',
    description:
      'Full university-level DBMS course covering ER diagrams, relational algebra, normalization, indexing, and ACID transaction control.',
    thumbnailUrl: 'https://i.ytimg.com/vi/kBdlM6hNDAE/hqdefault.jpg',
    publishedAt: '2024-09-02T12:10:00Z',
    isPriorityChannel: false,
    watchUrl: 'https://www.youtube.com/watch?v=kBdlM6hNDAE',
    duration: '2:45:10',
    durationSeconds: 9910,
    viewCount: 2800000,
    formattedViews: '2.8M views',
    topics: ['dbms', 'database', 'normalization', 'transactions', 'er', 'relational', 'sql'],
  },
  {
    videoId: 'i_LwzRVP7bg',
    title: 'Machine Learning Fundamentals — Supervised & Unsupervised Algorithms',
    channelTitle: 'freeCodeCamp.org',
    channelId: 'UC8butISFwT-Wl7EV0hUK0BQ',
    description:
      'Learn Machine Learning step by step: linear regression, logistic regression, decision trees, clustering, evaluation metrics, and scikit-learn.',
    thumbnailUrl: 'https://i.ytimg.com/vi/i_LwzRVP7bg/hqdefault.jpg',
    publishedAt: '2025-03-19T15:00:00Z',
    isPriorityChannel: false,
    watchUrl: 'https://www.youtube.com/watch?v=i_LwzRVP7bg',
    duration: '3:57:20',
    durationSeconds: 14240,
    viewCount: 1950000,
    formattedViews: '2M views',
    topics: ['machine', 'learning', 'ml', 'regression', 'classification', 'neural', 'ai', 'scikit'],
  },
  {
    videoId: 'GwIo3gDZCVQ',
    title: 'Neural Networks & Deep Learning Intuition — Backpropagation Visualized',
    channelTitle: 'StatQuest with Josh Starmer',
    channelId: 'UCtYLUTtgS3k1Fg4y5tAhLbw',
    description:
      'Intuitive mathematical breakdown of artificial neural networks, activation functions, gradient descent, and overfitting prevention.',
    thumbnailUrl: 'https://i.ytimg.com/vi/GwIo3gDZCVQ/hqdefault.jpg',
    publishedAt: '2024-12-08T17:30:00Z',
    isPriorityChannel: false,
    watchUrl: 'https://www.youtube.com/watch?v=GwIo3gDZCVQ',
    duration: '19:45',
    durationSeconds: 1185,
    viewCount: 1340000,
    formattedViews: '1.3M views',
    topics: ['machine', 'learning', 'ml', 'deep', 'neural', 'networks', 'gradient'],
  },
  {
    videoId: 'vBURTt97EkA',
    title: 'Operating Systems — Process Scheduling, Deadlocks & Paging',
    channelTitle: 'Neso Academy',
    channelId: 'UCQYMhOMi_Lyu1o4b63oH-wg',
    description:
      'Core Operating Systems lectures covering FCFS, SJF, Round Robin CPU scheduling, Banker algorithm for deadlocks, and virtual memory paging.',
    thumbnailUrl: 'https://i.ytimg.com/vi/vBURTt97EkA/hqdefault.jpg',
    publishedAt: '2024-10-12T09:40:00Z',
    isPriorityChannel: false,
    watchUrl: 'https://www.youtube.com/watch?v=vBURTt97EkA',
    duration: '1:42:15',
    durationSeconds: 6135,
    viewCount: 1180000,
    formattedViews: '1.2M views',
    topics: ['operating', 'systems', 'os', 'scheduling', 'deadlock', 'paging', 'memory', 'process'],
  },
  {
    videoId: '8hly31xKli0',
    title: 'Data Structures & Algorithms (DSA) — Arrays, Trees, Graphs & DP',
    channelTitle: 'CHAITHUTECHS247',
    channelId: 'chaithutechs247',
    description:
      'Algorithmic problem solving and DAA/DSA preparation covering time complexity, linked lists, stacks, queues, binary trees, and graph traversals.',
    thumbnailUrl: 'https://i.ytimg.com/vi/8hly31xKli0/hqdefault.jpg',
    publishedAt: '2025-11-01T13:15:00Z',
    isPriorityChannel: true,
    watchUrl: 'https://www.youtube.com/watch?v=8hly31xKli0',
    duration: '42:10',
    durationSeconds: 2530,
    viewCount: 73400,
    formattedViews: '73K views',
    topics: ['data', 'structures', 'algorithms', 'dsa', 'daa', 'trees', 'graphs', 'arrays', 'sorting'],
  },
  {
    videoId: 'RBSGKlAvoiM',
    title: 'Data Structures Easy to Advanced Course — Full Tutorial',
    channelTitle: 'freeCodeCamp.org',
    channelId: 'UC8butISFwT-Wl7EV0hUK0BQ',
    description:
      'In-depth data structures walkthrough covering dynamic arrays, linked lists, hash tables, binary search trees, heaps, and Union Find.',
    thumbnailUrl: 'https://i.ytimg.com/vi/RBSGKlAvoiM/hqdefault.jpg',
    publishedAt: '2024-05-25T10:00:00Z',
    isPriorityChannel: false,
    watchUrl: 'https://www.youtube.com/watch?v=RBSGKlAvoiM',
    duration: '8:03:12',
    durationSeconds: 28992,
    viewCount: 5400000,
    formattedViews: '5.4M views',
    topics: ['data', 'structures', 'dsa', 'algorithms', 'trees', 'linked', 'hash'],
  },
  {
    videoId: 'Oe421EPjeBE',
    title: 'Node.js, Express & REST API Full Stack Lab — Practical Tutorial',
    channelTitle: 'CHAITHUTECHS247',
    channelId: 'chaithutechs247',
    description:
      'Hands-on full-stack backend lab covering Node.js HTTP servers, URL/query string parsing, Express routing, and REST API design.',
    thumbnailUrl: 'https://i.ytimg.com/vi/Oe421EPjeBE/hqdefault.jpg',
    publishedAt: '2025-09-28T11:00:00Z',
    isPriorityChannel: true,
    watchUrl: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
    duration: '31:08',
    durationSeconds: 1868,
    viewCount: 51200,
    formattedViews: '51K views',
    topics: ['web', 'html', 'css', 'javascript', 'node', 'nodejs', 'express', 'rest', 'api', 'backend', 'fullstack'],
  },
  {
    videoId: 'IPvYjXCsTg8',
    title: 'Computer Networks Complete Course — OSI Model, TCP/IP & Subnetting',
    channelTitle: 'Kunal Kushwaha',
    channelId: 'UC58SFIyc-CxxA-f6g11vBpw',
    description:
      'Clear explanation of computer networking fundamentals including OSI 7-layer architecture, TCP/IP, DNS, HTTP, and IPv4 subnetting.',
    thumbnailUrl: 'https://i.ytimg.com/vi/IPvYjXCsTg8/hqdefault.jpg',
    publishedAt: '2024-08-14T13:30:00Z',
    isPriorityChannel: false,
    watchUrl: 'https://www.youtube.com/watch?v=IPvYjXCsTg8',
    duration: '4:06:24',
    durationSeconds: 14784,
    viewCount: 2450000,
    formattedViews: '2.5M views',
    topics: ['computer', 'networks', 'networking', 'osi', 'tcp', 'ip', 'http', 'dns', 'subnetting', 'cn'],
  },
  {
    videoId: 'KJgsSFOSQv0',
    title: 'C Programming Tutorial for Beginners — Pointers, Arrays & Structs',
    channelTitle: 'freeCodeCamp.org',
    channelId: 'UC8butISFwT-Wl7EV0hUK0BQ',
    description:
      'Complete C programming foundations covering variables, functions, loops, memory addresses, pointers, and structs.',
    thumbnailUrl: 'https://i.ytimg.com/vi/KJgsSFOSQv0/hqdefault.jpg',
    publishedAt: '2024-07-09T12:00:00Z',
    isPriorityChannel: false,
    watchUrl: 'https://www.youtube.com/watch?v=KJgsSFOSQv0',
    duration: '3:46:13',
    durationSeconds: 13573,
    viewCount: 14800000,
    formattedViews: '14.8M views',
    topics: ['c', 'c++', 'cpp', 'programming', 'pointers', 'arrays', 'struct', 'beginner'],
  },
];

let cachedPriorityChannelId: string | null = null;
let lastFailedChannelLookupAt = 0;
const CHANNEL_LOOKUP_RETRY_MS = 5 * 60 * 1000;
const SEARCH_CACHE_TTL_MS = 10 * 60 * 1000;
const searchResponseCache = new Map<string, { expiresAt: number; data: SearchResponse }>();

export function isTargetChannelVideo(
  channelTitle: string,
  channelId: string,
  resolvedTargetChannelId?: string | null
): boolean {
  const normalizedTitle = channelTitle.toLowerCase().replace(/\s+/g, '');
  if (normalizedTitle.includes(PRIORITY_CHANNEL_HANDLE)) {
    return true;
  }
  if (resolvedTargetChannelId && channelId === resolvedTargetChannelId) {
    return true;
  }
  return false;
}

interface SubjectRelevanceRule {
  coreTerms: string[];
  subtopicTerms: string[];
  conflictingTerms: string[];
  frameworkPenaltyTerms: string[];
}

const SUBJECT_RELEVANCE_RULES: Record<string, SubjectRelevanceRule> = {
  'Python Programming': {
    coreTerms: ['python', 'python3', 'py'],
    subtopicTerms: [
      'oop',
      'object oriented',
      'recursion',
      'exception handling',
      'loops',
      'functions',
      'list',
      'tuple',
      'dictionary',
      'dictionaries',
      'lambda',
      'file handling',
      'django',
      'flask',
      'pandas',
      'numpy',
      'sqlite3',
      'fastapi',
      'tkinter',
    ],
    conflictingTerms: ['java', 'jdbc', 'jsp', 'servlet', 'spring boot', 'c++', 'cpp'],
    frameworkPenaltyTerms: ['django', 'flask', 'fastapi', 'selenium'],
  },
  'Java Programming': {
    coreTerms: ['java', 'core java', 'jdk', 'jvm'],
    subtopicTerms: [
      'oop',
      'object oriented',
      'inheritance',
      'polymorphism',
      'collections',
      'multithreading',
      'spring boot',
      'jdbc',
      'jsp',
      'servlet',
      'hibernate',
    ],
    conflictingTerms: ['python', 'django', 'flask', 'javascript'],
    frameworkPenaltyTerms: ['jsp', 'servlet', 'spring', 'hibernate', 'jdbc', 'struts', 'swing', 'javafx', 'netbeans', 'tomcat'],
  },
  'Database Management Systems (DBMS)': {
    coreTerms: [
      'dbms',
      'database',
      'database management',
      'rdbms',
      'normalization',
      '1nf',
      '2nf',
      '3nf',
      'bcnf',
      'er diagram',
      'relational algebra',
      'acid',
      'sql',
      'mysql',
      'oracle',
    ],
    subtopicTerms: ['transactions', 'indexing', 'functional dependency', 'joins', 'ddl', 'dml'],
    conflictingTerms: [],
    frameworkPenaltyTerms: [],
  },
  'SQL & MySQL': {
    coreTerms: ['sql', 'mysql', 'oracle', 'postgres', 'postgresql', 'pl/sql', 'plsql', 'sqlite', 'sqlite3', 'dbms'],
    subtopicTerms: ['joins', 'ddl', 'dml', 'subquery', 'queries'],
    conflictingTerms: [],
    frameworkPenaltyTerms: [],
  },
  'Machine Learning': {
    coreTerms: ['machine learning', 'ml', 'deep learning', 'neural network', 'neural networks'],
    subtopicTerms: ['supervised', 'unsupervised', 'regression', 'classification', 'scikit', 'sklearn', 'tensorflow', 'pytorch', 'gradient'],
    conflictingTerms: [],
    frameworkPenaltyTerms: [],
  },
  'Operating Systems': {
    coreTerms: [
      'operating system',
      'operating systems',
      'os',
      'cpu scheduling',
      'deadlock',
      'deadlocks',
      'paging',
      'virtual memory',
      'semaphore',
      'process synchronization',
      'round robin',
      'fcfs',
      'sjf',
      'banker',
    ],
    subtopicTerms: ['scheduling', 'threads', 'processes', 'linux'],
    conflictingTerms: [],
    frameworkPenaltyTerms: [],
  },
  'Data Structures & Algorithms': {
    coreTerms: [
      'data structure',
      'data structures',
      'dsa',
      'daa',
      'algorithm',
      'algorithms',
      'binary tree',
      'binary search',
      'linked list',
      'dynamic programming',
      'recursion',
      'sorting',
      'merge sort',
      'quick sort',
      'bubble sort',
      'insertion sort',
      'selection sort',
      'stack',
      'queue',
      'graph',
      'arrays',
      'trees',
      'heap',
      'trie',
      'hash table',
      'bfs',
      'dfs',
      'bst',
    ],
    subtopicTerms: ['leetcode', 'hash', 'complexity', 'time complexity'],
    conflictingTerms: [],
    frameworkPenaltyTerms: [],
  },
  'Web Development': {
    coreTerms: ['html', 'css', 'javascript', 'js', 'react', 'node', 'nodejs', 'node.js', 'express', 'rest api', 'full stack', 'web'],
    subtopicTerms: ['frontend', 'backend', 'api', 'http'],
    conflictingTerms: [],
    frameworkPenaltyTerms: [],
  },
  'Computer Networks': {
    coreTerms: ['computer network', 'computer networks', 'networking', 'osi', 'tcp', 'ip', 'subnetting', 'dns', 'http'],
    subtopicTerms: ['osi model', 'tcp/ip', 'routing', 'protocol'],
    conflictingTerms: [],
    frameworkPenaltyTerms: [],
  },
  'C & C++ Programming': {
    coreTerms: ['c++', 'cpp', 'c programming', 'c language', 'in c', 'c'],
    subtopicTerms: ['pointers', 'struct', 'arrays', 'functions', 'recursion', 'oop'],
    conflictingTerms: ['python', 'java', 'javascript'],
    frameworkPenaltyTerms: [],
  },
};

const CODING_CHALLENGE_PATTERN =
  /\b(leetcode|hackerrank|codechef|codeforces|gfg|geeksforgeeks|tcs\s*nqt|coding\s*target|placement|factorial\s+of|fibonacci|palindrome|armstrong|prime\s+number|two\s+sum|reverse\s+a?\s*string|interview\s*problem)\b/i;

export function isCodingChallengeVideo(video: Pick<VideoResult, 'title' | 'description'>): boolean {
  return CODING_CHALLENGE_PATTERN.test(`${video.title} ${video.description}`);
}

const FUNDAMENTALS_BOOST_TERMS = [
  'fundamental',
  'fundamentals',
  'basic',
  'basics',
  'beginner',
  'beginners',
  'introduction',
  'intro',
  'oop',
  'classes',
  'variables',
  'loops',
  'functions',
  'arrays',
  'syntax',
  'complete',
  'full course',
  'core',
  'fibonacci',
  'factorial',
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function textMatchesKeyword(haystackLower: string, keyword: string): boolean {
  const clean = keyword.toLowerCase().trim();
  if (!clean) return false;
  if (/^[a-z0-9+#./-]+$/.test(clean)) {
    const boundaryPattern = new RegExp(`(?:^|[^a-z0-9+#])${escapeRegExp(clean)}(?:$|[^a-z0-9+#])`, 'i');
    return boundaryPattern.test(haystackLower);
  }
  const phrasePattern = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(clean)}(?:$|[^a-z0-9])`, 'i');
  return phrasePattern.test(haystackLower);
}

export function computeKeywordRelevanceScore(video: Pick<VideoResult, 'title' | 'description'>, keywords: string[]): number {
  if (keywords.length === 0) return 0;
  const haystack = `${video.title} ${video.description}`.toLowerCase();
  let matches = 0;
  for (const kw of keywords) {
    if (textMatchesKeyword(haystack, kw)) {
      matches += 1;
    }
  }
  return matches;
}

export interface PriorityMergeOptions {
  subject?: string;
  cleanedQuery?: string;
  resolvedChannelId?: string | null;
}

export function scorePriorityVideoRelevance(
  video: Pick<VideoResult, 'title' | 'description'>,
  keywords: string[],
  subject?: string,
  cleanedQuery?: string
): { eligible: boolean; score: number; tier: 1 | 2 } {
  const titleLower = video.title.toLowerCase();
  const descLower = video.description.toLowerCase();
  const fullTextLower = `${titleLower} ${descLower}`;
  const queryLower = (cleanedQuery ?? keywords.join(' ')).toLowerCase();

  const rule = subject ? SUBJECT_RELEVANCE_RULES[subject] : undefined;
  const tier: 1 | 2 = isCodingChallengeVideo(video) ? 2 : 1;

  if (rule) {
    const requestedSubtopics = rule.subtopicTerms.filter((term) => textMatchesKeyword(queryLower, term));
    const requiredCoreTerms = [...rule.coreTerms, ...requestedSubtopics];

    const hasCoreInTitle = requiredCoreTerms.some((term) => textMatchesKeyword(titleLower, term));
    const hasCoreInDesc = requiredCoreTerms.some((term) => textMatchesKeyword(descLower, term));

    if (!hasCoreInTitle && !hasCoreInDesc) {
      return { eligible: false, score: 0, tier };
    }

    // Reject cross-language videos (e.g. Java/JDBC video appearing under Python search)
    const unrequestedConflicts = rule.conflictingTerms.filter(
      (term) => !textMatchesKeyword(queryLower, term)
    );
    const hasConflictInTitle = unrequestedConflicts.some((term) => textMatchesKeyword(titleLower, term));
    if (hasConflictInTitle && !hasCoreInTitle) {
      return { eligible: false, score: 0, tier };
    }

    // Reject or penalize unrequested advanced frameworks (e.g. JSP when asking "Learn Java")
    const unrequestedFrameworks = rule.frameworkPenaltyTerms.filter(
      (fw) => !textMatchesKeyword(queryLower, fw)
    );
    const hasUnrequestedFrameworkInTitle = unrequestedFrameworks.some((fw) =>
      textMatchesKeyword(titleLower, fw)
    );
    const hasUnrequestedFrameworkInDesc = unrequestedFrameworks.some((fw) =>
      textMatchesKeyword(descLower, fw)
    );

    if (hasUnrequestedFrameworkInTitle && !hasCoreInTitle) {
      return { eligible: false, score: 0, tier };
    }

    let score = 0;
    if (hasCoreInTitle) score += 15;
    else if (hasCoreInDesc) score += 4;

    const specificKeywords = keywords.filter((kw) => !GENERIC_MODIFIERS.has(kw.toLowerCase()));
    const activeKeywords = specificKeywords.length > 0 ? specificKeywords : keywords;
    for (const kw of activeKeywords) {
      if (textMatchesKeyword(titleLower, kw)) score += 4;
      else if (textMatchesKeyword(descLower, kw)) score += 1;
    }

    for (const sub of rule.subtopicTerms) {
      if (textMatchesKeyword(titleLower, sub)) score += 2;
    }

    if (requestedSubtopics.length === 0) {
      for (const term of FUNDAMENTALS_BOOST_TERMS) {
        if (textMatchesKeyword(titleLower, term)) {
          score += 3;
        }
      }
    }

    if (hasUnrequestedFrameworkInTitle) score -= 12;
    else if (hasUnrequestedFrameworkInDesc && !hasCoreInTitle) score -= 8;

    return { eligible: score > 0, score, tier };
  }

  // Fallback when no canonical subject rule applies
  const specificKeywords = keywords.filter((kw) => !GENERIC_MODIFIERS.has(kw.toLowerCase()));
  const activeKeywords = specificKeywords.length > 0 ? specificKeywords : keywords;
  if (activeKeywords.length === 0) return { eligible: false, score: 0, tier };

  let score = 0;
  for (const kw of activeKeywords) {
    if (textMatchesKeyword(titleLower, kw)) score += 8;
    else if (textMatchesKeyword(descLower, kw)) score += 2;
  }

  const matchedAny = activeKeywords.some((kw) => textMatchesKeyword(fullTextLower, kw));
  return { eligible: matchedAny && score > 0, score, tier };
}

export function mergeAndPrioritizeVideos(
  channelVideos: VideoResult[],
  generalVideos: VideoResult[],
  keywords: string[],
  maxTotal = 10,
  options?: PriorityMergeOptions
): VideoResult[] {
  const seen = new Set<string>();
  const prioritizedCandidates: Array<{ video: VideoResult; score: number; tier: 1 | 2 }> = [];
  const general: VideoResult[] = [];

  const evaluate = (video: VideoResult) =>
    scorePriorityVideoRelevance(video, keywords, options?.subject, options?.cleanedQuery);

  for (const video of channelVideos) {
    if (!video.videoId || seen.has(video.videoId)) continue;
    const { eligible, score, tier } = evaluate(video);
    if (!eligible) continue;
    seen.add(video.videoId);
    prioritizedCandidates.push({
      video: { ...video, isPriorityChannel: true, isPriority: true },
      score,
      tier,
    });
  }

  for (const video of generalVideos) {
    if (!video.videoId || seen.has(video.videoId)) continue;
    const isChannelMatch =
      video.isPriorityChannel ||
      isTargetChannelVideo(video.channelTitle, video.channelId, options?.resolvedChannelId);

    if (isChannelMatch) {
      const { eligible, score, tier } = evaluate(video);
      if (eligible) {
        seen.add(video.videoId);
        prioritizedCandidates.push({
          video: { ...video, isPriorityChannel: true, isPriority: true },
          score,
          tier,
        });
      }
      continue;
    }
    seen.add(video.videoId);
    general.push({ ...video, isPriorityChannel: false, isPriority: false });
  }

  // Tier 1 (core concept/tutorial videos from CHAITHUTECHS247) first,
  // Tier 2 (CHAITHUTECHS247 coding/LeetCode videos) second, then general YouTube tutorials.
  prioritizedCandidates.sort((a, b) => a.tier - b.tier || b.score - a.score);
  const prioritized = prioritizedCandidates.map((item) => item.video);

  return [...prioritized, ...general].slice(0, maxTotal);
}

export function mapYouTubeApiError(status: number, reason?: string, apiMessage?: string): YouTubeServiceError {
  if (status === 403 && (reason === 'quotaExceeded' || reason === 'dailyLimitExceeded' || /quota/i.test(apiMessage ?? ''))) {
    return new YouTubeServiceError(
      429,
      'Daily YouTube search quota has been reached. Please try again later or check your API quota limits in Google Cloud Console.',
      apiMessage
    );
  }

  if (status === 400 || status === 401 || status === 403) {
    if (reason === 'keyInvalid' || /api key/i.test(apiMessage ?? '')) {
      return new YouTubeServiceError(
        502,
        'The configured YouTube Data API key appears invalid or lacks YouTube Data API v3 access.',
        apiMessage
      );
    }
    return new YouTubeServiceError(
      502,
      'YouTube API rejected the search request. Please verify your YouTube Data API v3 configuration.',
      apiMessage
    );
  }

  if (status === 429) {
    return new YouTubeServiceError(
      429,
      'Too many search requests right now. Please wait a moment and try again.',
      apiMessage
    );
  }

  return new YouTubeServiceError(
    502,
    'Unable to reach YouTube search services right now. Please try again shortly.',
    apiMessage
  );
}

async function resolvePriorityChannelId(apiKey: string): Promise<string | null> {
  if (cachedPriorityChannelId) {
    return cachedPriorityChannelId;
  }

  if (lastFailedChannelLookupAt && Date.now() - lastFailedChannelLookupAt < CHANNEL_LOOKUP_RETRY_MS) {
    return null;
  }

  try {
    const url = new URL('https://www.googleapis.com/youtube/v3/channels');
    url.searchParams.set('part', 'id,snippet');
    url.searchParams.set('forHandle', PRIORITY_CHANNEL_HANDLE);
    url.searchParams.set('key', apiKey);

    const res = await fetch(url.toString(), { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = (await res.json()) as { items?: Array<{ id?: string }> };
      const foundId = data.items?.[0]?.id ?? null;
      if (foundId) {
        cachedPriorityChannelId = foundId;
        lastFailedChannelLookupAt = 0;
        return foundId;
      }
    } else if (res.status === 403 || res.status === 429) {
      lastFailedChannelLookupAt = Date.now();
      return null;
    }

    // Fallback: search for channel handle/name only if forHandle 200 OK returned no items
    const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search');
    searchUrl.searchParams.set('part', 'snippet');
    searchUrl.searchParams.set('type', 'channel');
    searchUrl.searchParams.set('q', PRIORITY_CHANNEL_HANDLE);
    searchUrl.searchParams.set('maxResults', '5');
    searchUrl.searchParams.set('key', apiKey);

    const searchRes = await fetch(searchUrl.toString(), { signal: AbortSignal.timeout(5000) });
    if (searchRes.ok) {
      const searchData = (await searchRes.json()) as {
        items?: Array<{ id?: { channelId?: string }; snippet?: { channelTitle?: string; title?: string } }>;
      };
      const matched = (searchData.items ?? []).find((item) => {
        const title = `${item.snippet?.channelTitle ?? ''} ${item.snippet?.title ?? ''}`
          .toLowerCase()
          .replace(/\s+/g, '');
        return title.includes(PRIORITY_CHANNEL_HANDLE);
      });
      const fallbackId = matched?.id?.channelId ?? null;
      if (fallbackId) {
        cachedPriorityChannelId = fallbackId;
        lastFailedChannelLookupAt = 0;
        return fallbackId;
      }
    }

    lastFailedChannelLookupAt = Date.now();
    return null;
  } catch {
    lastFailedChannelLookupAt = Date.now();
    return null;
  }
}

interface YouTubeSearchApiItem {
  id?: { videoId?: string };
  snippet?: {
    title?: string;
    channelTitle?: string;
    channelId?: string;
    description?: string;
    publishedAt?: string;
    thumbnails?: {
      high?: { url?: string };
      medium?: { url?: string };
      default?: { url?: string };
    };
  };
}

interface YouTubeSearchApiResponse {
  items?: YouTubeSearchApiItem[];
  error?: {
    code?: number;
    message?: string;
    errors?: Array<{ reason?: string; message?: string }>;
  };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function mapApiItemsToVideos(items: YouTubeSearchApiItem[], resolvedChannelId: string | null): VideoResult[] {
  const results: VideoResult[] = [];
  for (const item of items) {
    const videoId = item.id?.videoId;
    const snippet = item.snippet;
    if (!videoId || !snippet) continue;

    const channelTitle = decodeHtmlEntities(snippet.channelTitle ?? 'YouTube Creator');
    const channelId = snippet.channelId ?? '';
    const isPriority = isTargetChannelVideo(channelTitle, channelId, resolvedChannelId);
    const thumbnailUrl =
      snippet.thumbnails?.high?.url ??
      snippet.thumbnails?.medium?.url ??
      snippet.thumbnails?.default?.url ??
      buildDefaultThumbnailUrl(videoId);

    results.push({
      videoId,
      title: decodeHtmlEntities(snippet.title ?? 'Untitled Video'),
      channelTitle,
      channelId,
      description: decodeHtmlEntities(snippet.description ?? 'No description provided.'),
      thumbnailUrl,
      publishedAt: snippet.publishedAt ?? '',
      isPriorityChannel: isPriority,
      isPriority,
      watchUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`,
    });
  }
  return results;
}

async function fetchYouTubeSearch(
  apiKey: string,
  query: string,
  channelId?: string | null,
  attempt = 0
): Promise<YouTubeSearchApiItem[]> {
  const url = new URL('https://www.googleapis.com/youtube/v3/search');
  url.searchParams.set('part', 'snippet');
  url.searchParams.set('type', 'video');
  url.searchParams.set('maxResults', '10');
  url.searchParams.set('q', query);
  url.searchParams.set('order', 'relevance');
  url.searchParams.set('videoEmbeddable', 'true');
  if (channelId) {
    url.searchParams.set('channelId', channelId);
  }
  url.searchParams.set('key', apiKey);

  let response: Response;
  try {
    response = await fetch(url.toString(), { signal: AbortSignal.timeout(8000) });
  } catch {
    throw new YouTubeServiceError(
      504,
      'Network error while connecting to YouTube Data API v3. Please check your connection and try again.'
    );
  }

  if (response.status === 429 && attempt < 1) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return fetchYouTubeSearch(apiKey, query, channelId, attempt + 1);
  }

  const payload = (await response.json().catch(() => ({}))) as YouTubeSearchApiResponse;

  if (!response.ok) {
    const reason = payload.error?.errors?.[0]?.reason;
    const message = payload.error?.message;
    throw mapYouTubeApiError(response.status, reason, message);
  }

  return Array.isArray(payload.items) ? payload.items : [];
}

export function parseIsoDurationToSeconds(isoDuration: string): number | undefined {
  if (!isoDuration || typeof isoDuration !== 'string') return undefined;
  const match = isoDuration.trim().match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i);
  if (!match) return undefined;
  const hours = match[1] ? Number(match[1]) : 0;
  const minutes = match[2] ? Number(match[2]) : 0;
  const seconds = match[3] ? Number(match[3]) : 0;
  const total = hours * 3600 + minutes * 60 + seconds;
  return total > 0 ? total : undefined;
}

export function formatDurationFromSeconds(totalSeconds: number | undefined): string | undefined {
  if (typeof totalSeconds !== 'number' || !Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return undefined;
  }
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${minutes}:${pad(seconds)}`;
}

export function formatViewCount(rawCount: number | string | undefined): string | undefined {
  if (rawCount === undefined || rawCount === null) return undefined;
  const count = typeof rawCount === 'number' ? rawCount : Number(rawCount);
  if (!Number.isFinite(count) || count < 0) return undefined;
  if (count >= 1_000_000) {
    const val = (count / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `${val}M views`;
  }
  if (count >= 1_000) {
    const val = count >= 100_000 ? Math.round(count / 1_000).toString() : (count / 1_000).toFixed(1).replace(/\.0$/, '');
    return `${val}K views`;
  }
  return `${Math.round(count)} views`;
}

interface YouTubeVideosListResponse {
  items?: Array<{
    id?: string;
    contentDetails?: { duration?: string };
    statistics?: { viewCount?: string };
  }>;
}

async function enrichVideosWithDetails(apiKey: string, videos: VideoResult[]): Promise<VideoResult[]> {
  const ids = Array.from(new Set(videos.map((v) => v.videoId).filter(Boolean))).slice(0, 50);
  if (ids.length === 0) return videos;

  try {
    const url = new URL('https://www.googleapis.com/youtube/v3/videos');
    url.searchParams.set('part', 'contentDetails,statistics');
    url.searchParams.set('id', ids.join(','));
    url.searchParams.set('key', apiKey);

    const response = await fetch(url.toString(), { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return videos;

    const payload = (await response.json().catch(() => ({}))) as YouTubeVideosListResponse;
    const detailMap = new Map<string, { duration?: string; durationSeconds?: number; viewCount?: number; formattedViews?: string }>();

    for (const item of payload.items ?? []) {
      if (!item.id) continue;
      const durationSeconds = item.contentDetails?.duration
        ? parseIsoDurationToSeconds(item.contentDetails.duration)
        : undefined;
      const duration = formatDurationFromSeconds(durationSeconds);
      const rawView = item.statistics?.viewCount !== undefined ? Number(item.statistics.viewCount) : undefined;
      const viewCount = rawView !== undefined && Number.isFinite(rawView) ? rawView : undefined;
      const formattedViews = formatViewCount(viewCount);

      detailMap.set(item.id, {
        duration,
        durationSeconds,
        viewCount,
        formattedViews,
      });
    }

    return videos.map((video) => {
      const details = detailMap.get(video.videoId);
      if (!details) return video;
      return {
        ...video,
        duration: details.duration ?? video.duration,
        durationSeconds: details.durationSeconds ?? video.durationSeconds,
        viewCount: details.viewCount ?? video.viewCount,
        formattedViews: details.formattedViews ?? video.formattedViews,
      };
    });
  } catch {
    return videos;
  }
}

const GENERIC_MODIFIERS = new Set([
  'programming',
  'beginner',
  'beginners',
  'intermediate',
  'advanced',
  'tutorial',
  'tutorials',
  'course',
  'courses',
  'class',
  'classes',
  'basic',
  'basics',
  'fundamental',
  'fundamentals',
  'language',
  'languages',
  'introduction',
  'intro',
  'concept',
  'concepts',
  'project',
  'projects',
  'coding',
  'full',
  'learn',
  'learning',
]);

export function searchPreviewCatalog(analysis: QueryAnalysis): SearchResponse {
  const keywords = analysis.keywords;
  const specificKeywords = keywords.filter((kw) => !GENERIC_MODIFIERS.has(kw.toLowerCase()));
  const activeKeywords = specificKeywords.length > 0 ? specificKeywords : keywords;

  const scored = PREVIEW_CATALOG.map((entry) => {
    const entryHaystack = `${entry.title} ${entry.description}`.toLowerCase();
    const specificMatches = activeKeywords.reduce((acc, kw) => {
      const clean = kw.toLowerCase().trim();
      const inTopics = entry.topics.some((t) => t === clean || textMatchesKeyword(t, clean));
      const inText = textMatchesKeyword(entryHaystack, clean);
      return acc + (inTopics ? 3 : 0) + (inText ? 2 : 0);
    }, 0);

    // Require at least one specific subject/topic match when specific keywords exist
    if (specificKeywords.length > 0 && specificMatches === 0) {
      return { entry, totalScore: 0 };
    }

    const modifierBonus = keywords
      .filter((kw) => GENERIC_MODIFIERS.has(kw.toLowerCase()))
      .reduce((acc, kw) => {
        const clean = kw.toLowerCase();
        return acc + (entry.topics.includes(clean) || textMatchesKeyword(entry.title.toLowerCase(), clean) ? 1 : 0);
      }, 0);

    return { entry, totalScore: specificMatches + modifierBonus };
  }).filter((item) => item.totalScore > 0);

  scored.sort((a, b) => b.totalScore - a.totalScore);

  const channelMatches = scored
    .filter((item) => item.entry.isPriorityChannel)
    .map((item) => item.entry);
  const generalMatches = scored
    .filter((item) => !item.entry.isPriorityChannel)
    .map((item) => item.entry);

  const videos = mergeAndPrioritizeVideos(channelMatches, generalMatches, activeKeywords, 10, {
    subject: analysis.subject,
    cleanedQuery: analysis.cleanedQuery,
  });
  const prioritizedCount = videos.filter((v) => v.isPriorityChannel).length;

  return {
    source: 'preview_catalog',
    videos,
    totalResults: videos.length,
    prioritizedCount,
    notice:
      'Live YouTube Data API v3 key (YOUTUBE_API_KEY) is not configured in this environment, so curated educational results are shown with CHAITHUTECHS247 prioritization.',
  };
}

const SUBJECT_CHANNEL_FALLBACK_QUERY: Record<string, string> = {
  'Python Programming': 'python',
  'Java Programming': 'java',
  'Database Management Systems (DBMS)': 'dbms',
  'SQL & MySQL': 'sql',
  'Machine Learning': 'machine learning',
  'Operating Systems': 'operating systems',
  'Data Structures & Algorithms': 'data structures',
  'Web Development': 'javascript',
  'Computer Networks': 'computer networks',
  'C & C++ Programming': 'c programming',
};

const SUBJECT_CHANNEL_SECONDARY_QUERY: Record<string, string> = {
  'Database Management Systems (DBMS)': 'sql',
  'Data Structures & Algorithms': 'recursion',
  'Operating Systems': 'scheduling',
  'Web Development': 'html',
  'C & C++ Programming': 'c++',
};

export function buildPriorityChannelQuery(analysis: QueryAnalysis): string {
  const specificTerms = analysis.keywords.filter((kw) => !GENERIC_MODIFIERS.has(kw.toLowerCase()));
  if (specificTerms.length > 0) {
    return specificTerms.slice(0, 4).join(' ');
  }
  return SUBJECT_CHANNEL_FALLBACK_QUERY[analysis.subject] ?? analysis.optimizedQuery;
}

export async function searchYouTubeVideos(analysis: QueryAnalysis): Promise<SearchResponse> {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();

  if (!apiKey || apiKey === 'MY_YOUTUBE_API_KEY') {
    return searchPreviewCatalog(analysis);
  }

  const cacheKey = `${analysis.subject}|${analysis.optimizedQuery}`.toLowerCase();
  const cached = searchResponseCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const resolvedChannelId = await resolvePriorityChannelId(apiKey);
  const channelQuery = buildPriorityChannelQuery(analysis);

  // Execute channel-specific search BEFORE general YouTube search
  let channelItems: YouTubeSearchApiItem[] = [];
  try {
    if (resolvedChannelId) {
      channelItems = await fetchYouTubeSearch(apiKey, channelQuery, resolvedChannelId);
      const fallbackSubjectQuery = SUBJECT_CHANNEL_FALLBACK_QUERY[analysis.subject];
      if (
        channelItems.length === 0 &&
        fallbackSubjectQuery &&
        fallbackSubjectQuery.toLowerCase() !== channelQuery.toLowerCase()
      ) {
        channelItems = await fetchYouTubeSearch(apiKey, fallbackSubjectQuery, resolvedChannelId);
      }
      const secondaryQuery = SUBJECT_CHANNEL_SECONDARY_QUERY[analysis.subject];
      if (
        channelItems.length === 0 &&
        secondaryQuery &&
        secondaryQuery.toLowerCase() !== channelQuery.toLowerCase()
      ) {
        channelItems = await fetchYouTubeSearch(apiKey, secondaryQuery, resolvedChannelId);
      }
    } else {
      channelItems = await fetchYouTubeSearch(apiKey, `${channelQuery} ${PRIORITY_CHANNEL_NAME}`);
    }
  } catch {
    channelItems = [];
  }

  let generalItems: YouTubeSearchApiItem[] = [];
  let quotaNotice: string | null = null;
  try {
    generalItems = await fetchYouTubeSearch(apiKey, analysis.optimizedQuery);
  } catch (err) {
    if (err instanceof YouTubeServiceError && err.statusCode === 429) {
      if (channelItems.length === 0) {
        const fallback = searchPreviewCatalog(analysis);
        return {
          ...fallback,
          notice:
            'YouTube Data API v3 rate limit or daily quota is currently reached in this environment, so curated educational results are shown with CHAITHUTECHS247 prioritized first.',
        };
      }
      quotaNotice =
        'YouTube Data API v3 rate limit was partially reached; showing fetched CHAITHUTECHS247 results with curated educational tutorials.';
    } else {
      throw err;
    }
  }

  const channelVideos = mapApiItemsToVideos(channelItems, resolvedChannelId);
  const generalVideos =
    generalItems.length > 0
      ? mapApiItemsToVideos(generalItems, resolvedChannelId)
      : quotaNotice
        ? searchPreviewCatalog(analysis).videos.filter((v) => !v.isPriorityChannel)
        : [];

  if (!cachedPriorityChannelId) {
    const detected = [...channelVideos, ...generalVideos].find((v) =>
      isTargetChannelVideo(v.channelTitle, v.channelId, resolvedChannelId)
    );
    if (detected?.channelId) {
      cachedPriorityChannelId = detected.channelId;
    }
  }

  const mergedVideos = mergeAndPrioritizeVideos(channelVideos, generalVideos, analysis.keywords, 10, {
    subject: analysis.subject,
    cleanedQuery: analysis.cleanedQuery,
    resolvedChannelId: resolvedChannelId ?? cachedPriorityChannelId,
  });
  const videos = await enrichVideosWithDetails(apiKey, mergedVideos);
  const prioritizedCount = videos.filter((v) => v.isPriorityChannel).length;

  const responsePayload: SearchResponse = {
    source: quotaNotice ? 'preview_catalog' : 'youtube_api',
    videos,
    totalResults: videos.length,
    prioritizedCount,
    notice: quotaNotice,
  };
  if (!quotaNotice) {
    searchResponseCache.set(cacheKey, {
      expiresAt: Date.now() + SEARCH_CACHE_TTL_MS,
      data: responsePayload,
    });
  }

  return responsePayload;
}
