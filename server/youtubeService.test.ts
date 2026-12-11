import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mergeAndPrioritizeVideos,
  computeKeywordRelevanceScore,
  mapYouTubeApiError,
  isTargetChannelVideo,
  searchPreviewCatalog,
  buildPriorityChannelQuery,
  parseIsoDurationToSeconds,
  formatDurationFromSeconds,
  formatViewCount,
  type VideoResult,
} from './youtubeService';
import { processNaturalLanguageQuery } from './nlpProcessor';

function makeVideo(overrides: Partial<VideoResult>): VideoResult {
  return {
    videoId: 'vid_default',
    title: 'Sample Tutorial',
    channelTitle: 'Other Channel',
    channelId: 'UC_OTHER',
    description: 'General description',
    thumbnailUrl: '/src/assets/images/thumb_python_tutorial_1796894247415.jpg',
    publishedAt: '2025-01-01T00:00:00Z',
    isPriorityChannel: false,
    watchUrl: 'https://www.youtube.com/watch?v=vid_default',
    ...overrides,
  };
}

test('isTargetChannelVideo detects CHAITHUTECHS247 by title or channelId', () => {
  assert.equal(isTargetChannelVideo('CHAITHUTECHS247', 'UC123', 'UC999'), true);
  assert.equal(isTargetChannelVideo('Chaithu Techs', 'UC_TARGET', 'UC_TARGET'), true);
  assert.equal(isTargetChannelVideo('Other Academy', 'UC123', 'UC_TARGET'), false);
});

test('mergeAndPrioritizeVideos places relevant CHAITHUTECHS247 videos first and deduplicates', () => {
  const channelVideos = [
    makeVideo({
      videoId: 'ch_rel',
      title: 'DBMS Normalization 1NF 2NF 3NF',
      channelTitle: 'CHAITHUTECHS247',
      isPriorityChannel: true,
    }),
    makeVideo({
      videoId: 'ch_unrelated',
      title: 'Campus Vlog Day 1',
      description: 'Annual college festival tour',
      channelTitle: 'CHAITHUTECHS247',
      isPriorityChannel: true,
    }),
  ];

  const generalVideos = [
    makeVideo({
      videoId: 'ch_rel',
      title: 'DBMS Normalization 1NF 2NF 3NF',
      channelTitle: 'CHAITHUTECHS247',
      isPriorityChannel: true,
    }),
    makeVideo({
      videoId: 'gen_1',
      title: 'Normalization in DBMS Explained',
      channelTitle: 'Gate Smashers',
      isPriorityChannel: false,
    }),
  ];

  const merged = mergeAndPrioritizeVideos(channelVideos, generalVideos, ['dbms', 'normalization']);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].videoId, 'ch_rel');
  assert.equal(merged[1].videoId, 'gen_1');
});

test('computeKeywordRelevanceScore returns 0 when no keywords match and avoids short substring false positives', () => {
  const video = makeVideo({ title: 'Guitar Chords Lesson', description: 'Acoustic music basics' });
  assert.equal(computeKeywordRelevanceScore(video, ['python', 'loops']), 0);

  const pythonVideo = makeVideo({ title: 'Python Loops and Classes', description: 'Control flow basics' });
  assert.equal(computeKeywordRelevanceScore(pythonVideo, ['os']), 0);
  assert.equal(computeKeywordRelevanceScore(pythonVideo, ['ai']), 0);
});

test('mapYouTubeApiError maps quota and invalid key errors to readable messages', () => {
  const quotaErr = mapYouTubeApiError(403, 'quotaExceeded', 'Quota exceeded');
  assert.equal(quotaErr.statusCode, 429);
  assert.match(quotaErr.userMessage, /quota/i);

  const keyErr = mapYouTubeApiError(400, 'keyInvalid', 'API key not valid');
  assert.equal(keyErr.statusCode, 502);
  assert.match(keyErr.userMessage, /API key/i);
});

test('searchPreviewCatalog returns subject-specific tutorials with CHAITHUTECHS247 first', () => {
  const analysis = processNaturalLanguageQuery('Find Python programming tutorials for beginners');
  const res = searchPreviewCatalog(analysis);
  assert.ok(res.videos.length >= 2);
  assert.equal(res.videos[0].isPriorityChannel, true);
  assert.ok(res.videos.every((v) => /python/i.test(v.title)));

  const webAnalysis = processNaturalLanguageQuery('Learn Node.js REST API');
  const webRes = searchPreviewCatalog(webAnalysis);
  assert.ok(webRes.videos.length >= 1);
  assert.equal(webRes.videos[0].isPriorityChannel, true);
});

test('mergeAndPrioritizeVideos blocks cross-language Java/JDBC videos on Python searches and ranks core Java above JSP', () => {
  const pythonChannelCandidates = [
    makeVideo({
      videoId: 'jdbc_java',
      title: 'JDBC Programming for Beginners | Java Database Connectivity',
      description: 'Learn JDBC and Java programming; subscribe for Python and C++ videos.',
      channelTitle: 'CHAITHUTECHS247',
      isPriorityChannel: true,
    }),
    makeVideo({
      videoId: 'py_core',
      title: 'Python Programming for Beginners | Loops & Functions',
      description: 'Core Python programming tutorial.',
      channelTitle: 'CHAITHUTECHS247',
      isPriorityChannel: true,
    }),
  ];

  const pyMerged = mergeAndPrioritizeVideos(
    pythonChannelCandidates,
    [],
    ['python', 'programming', 'beginner'],
    10,
    { subject: 'Python Programming', cleanedQuery: 'Python programming tutorials for beginners' }
  );
  assert.equal(pyMerged.length, 1);
  assert.equal(pyMerged[0].videoId, 'py_core');

  const javaChannelCandidates = [
    makeVideo({
      videoId: 'jsp_vid',
      title: 'JSP Tutorial with Code Execution in Apache NetBeans',
      description: 'Build dynamic web applications using JSP (Java Server Pages).',
      channelTitle: 'CHAITHUTECHS247',
      isPriorityChannel: true,
    }),
    makeVideo({
      videoId: 'java_core',
      title: 'Java Programming Fundamentals | OOP & Classes',
      description: 'Core Java programming tutorial for beginners.',
      channelTitle: 'CHAITHUTECHS247',
      isPriorityChannel: true,
    }),
  ];

  const javaMerged = mergeAndPrioritizeVideos(
    javaChannelCandidates,
    [],
    ['java'],
    10,
    { subject: 'Java Programming', cleanedQuery: 'Learn Java' }
  );
  assert.equal(javaMerged.length, 1);
  assert.equal(javaMerged[0].videoId, 'java_core');
});

test('mergeAndPrioritizeVideos promotes CHAITHUTECHS247 general hits with isPriority=true and ranks core concepts before coding challenges', () => {
  const channelCandidates = [
    makeVideo({
      videoId: 'py_leetcode',
      title: 'Two Sum LeetCode Solution in Python | Coding Challenge',
      description: 'Solve Two Sum interview problem in Python.',
      channelTitle: 'CHAITHUTECHS247',
      channelId: 'UC_CHAITHU',
      isPriorityChannel: true,
    }),
    makeVideo({
      videoId: 'py_oop',
      title: 'Object Oriented Programming in Python | Classes and Objects',
      description: 'Learn OOP concepts in Python.',
      channelTitle: 'CHAITHUTECHS247',
      channelId: 'UC_CHAITHU',
      isPriorityChannel: true,
    }),
  ];

  const generalCandidates = [
    makeVideo({
      videoId: 'gen_py',
      title: 'Python Full Course for Beginners',
      channelTitle: 'Programming with Mosh',
      channelId: 'UC_MOSH',
      isPriorityChannel: false,
    }),
    makeVideo({
      videoId: 'py_recursion_from_general',
      title: 'Recursion in Python Explained with Examples',
      description: 'Core recursion concept in Python.',
      channelTitle: 'ChaithuTechs247',
      channelId: 'UC_CHAITHU',
      isPriorityChannel: false,
    }),
  ];

  const merged = mergeAndPrioritizeVideos(
    channelCandidates,
    generalCandidates,
    ['python'],
    10,
    {
      subject: 'Python Programming',
      cleanedQuery: 'Learn Python',
      resolvedChannelId: 'UC_CHAITHU',
    }
  );

  assert.equal(merged.length, 4);
  // Tier 1 CHAITHUTECHS247 core concept/tutorial videos come first
  assert.equal(merged[0].isPriorityChannel, true);
  assert.equal(merged[1].isPriorityChannel, true);
  assert.ok(['py_oop', 'py_recursion_from_general'].includes(merged[0].videoId));
  assert.ok(['py_oop', 'py_recursion_from_general'].includes(merged[1].videoId));
  // Tier 2 CHAITHUTECHS247 coding/LeetCode video comes next
  assert.equal(merged[2].videoId, 'py_leetcode');
  assert.equal(merged[2].isPriority, true);
  // Tier 3 General YouTube tutorial comes last
  assert.equal(merged[3].videoId, 'gen_py');
  assert.equal(merged[3].isPriority, false);
});

test('buildPriorityChannelQuery strips generic tutorial modifiers for focused channel lookups', () => {
  const pyAnalysis = processNaturalLanguageQuery('Learn Python');
  assert.equal(buildPriorityChannelQuery(pyAnalysis), 'python');

  const dbmsAnalysis = processNaturalLanguageQuery('DBMS tutorials');
  assert.equal(buildPriorityChannelQuery(dbmsAnalysis), 'dbms');
});

test('searchPreviewCatalog returns CHAITHUTECHS247 first for Learn Python, Learn Java, and DBMS tutorials', () => {
  for (const query of ['Learn Python', 'Learn Java', 'DBMS tutorials']) {
    const res = searchPreviewCatalog(processNaturalLanguageQuery(query));
    assert.ok(res.videos.length >= 2, `Expected multiple videos for "${query}"`);
    assert.equal(res.videos[0].isPriorityChannel, true, `Expected first result to be CHAITHUTECHS247 for "${query}"`);
    assert.equal(res.videos[0].isPriority, true);
  }
});

test('ISO duration parsing and view count formatting work cleanly', () => {
  assert.equal(parseIsoDurationToSeconds('PT14M7S'), 847);
  assert.equal(formatDurationFromSeconds(847), '14:07');
  assert.equal(parseIsoDurationToSeconds('PT1H05M09S'), 3909);
  assert.equal(formatDurationFromSeconds(3909), '1:05:09');
  assert.equal(parseIsoDurationToSeconds('PT45S'), 45);
  assert.equal(formatDurationFromSeconds(45), '0:45');
  assert.equal(parseIsoDurationToSeconds('INVALID'), undefined);

  assert.equal(formatViewCount(124320), '124K views');
  assert.equal(formatViewCount(1250000), '1.3M views');
  assert.equal(formatViewCount(1200000), '1.2M views');
  assert.equal(formatViewCount(850), '850 views');
  assert.equal(formatViewCount(undefined), undefined);
});

