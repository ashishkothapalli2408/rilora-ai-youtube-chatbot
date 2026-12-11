import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateUserQuery,
  processNaturalLanguageQuery,
  detectLearningLevel,
  detectSubject,
  extractKeywords,
} from './nlpProcessor';

test('validateUserQuery rejects empty, too-short, and symbol-only inputs', () => {
  assert.equal(validateUserQuery('').valid, false);
  assert.equal(validateUserQuery('   ').valid, false);
  assert.equal(validateUserQuery('a').valid, false);
  assert.equal(validateUserQuery('???!!!').valid, false);
  assert.equal(validateUserQuery(123).valid, false);
  assert.equal(validateUserQuery('a'.repeat(251)).valid, false);
});

test('validateUserQuery cleans control chars and collapses whitespace', () => {
  const res = validateUserQuery('  Find   Python\n\tprogramming   tutorials  ');
  assert.equal(res.valid, true);
  if (res.valid) {
    assert.equal(res.cleaned, 'Find Python programming tutorials');
  }
});

test('detectLearningLevel identifies beginner, intermediate, advanced, and all levels', () => {
  assert.equal(detectLearningLevel('Python tutorials for beginners'), 'beginner');
  assert.equal(detectLearningLevel('Intermediate Java projects'), 'intermediate');
  assert.equal(detectLearningLevel('Advanced OS kernel deep dive'), 'advanced');
  assert.equal(detectLearningLevel('DBMS normalization classes'), 'all levels');
});

test('detectSubject identifies major computer science subjects accurately', () => {
  assert.equal(detectSubject('Show me DBMS normalization classes'), 'Database Management Systems (DBMS)');
  assert.equal(detectSubject('I want to learn Machine Learning'), 'Machine Learning');
  assert.equal(detectSubject('Find Operating Systems videos'), 'Operating Systems');
  assert.equal(detectSubject('Python programming tutorials for beginners'), 'Python Programming');
  assert.equal(detectSubject('Show me Java programming tutorials'), 'Java Programming');
  assert.equal(detectSubject('Data Structures and algorithms'), 'Data Structures & Algorithms');
});

test('extractKeywords removes conversational filler while keeping normalized technical terms', () => {
  const keywords = extractKeywords('Please find Python programming tutorials for beginners');
  assert.ok(keywords.includes('python'));
  assert.ok(keywords.includes('programming'));
  assert.ok(keywords.includes('beginner'));
  assert.ok(!keywords.includes('please'));
  assert.ok(!keywords.includes('find'));
});

test('processNaturalLanguageQuery builds optimized YouTube search query without duplicate plural/singular stems', () => {
  const result = processNaturalLanguageQuery('Show me DBMS normalization classes');
  assert.equal(result.subject, 'Database Management Systems (DBMS)');
  assert.equal(result.learningLevel, 'all levels');
  assert.ok(result.optimizedQuery.includes('dbms'));
  assert.ok(result.optimizedQuery.includes('normalization'));
  assert.ok(result.optimizedQuery.includes('tutorial'));

  const pyResult = processNaturalLanguageQuery('Python programming tutorials for beginners');
  assert.equal(pyResult.learningLevel, 'beginner');
  assert.equal(pyResult.optimizedQuery, 'python programming beginner tutorial');

  const mixedLevel = processNaturalLanguageQuery('Beginner Python tutorials for beginners');
  assert.equal(mixedLevel.optimizedQuery, 'beginner python tutorial');
});

test('processNaturalLanguageQuery corrects typos and expands technical acronyms (OS, OOP, DSA, CN)', () => {
  const typoResult = processNaturalLanguageQuery('pythn tutorails for beginers');
  assert.equal(typoResult.subject, 'Python Programming');
  assert.equal(typoResult.learningLevel, 'beginner');
  assert.ok(typoResult.keywords.includes('python'));
  assert.ok(!typoResult.optimizedQuery.includes('pythn'));

  const osResult = processNaturalLanguageQuery('OS CPU scheduling');
  assert.equal(osResult.subject, 'Operating Systems');
  assert.ok(osResult.optimizedQuery.includes('operating'));
  assert.ok(osResult.optimizedQuery.includes('systems'));

  const oopResult = processNaturalLanguageQuery('Python OOP concepts');
  assert.equal(oopResult.subject, 'Python Programming');
  assert.equal(oopResult.subtopic, 'Object Oriented Programming');
  assert.ok(oopResult.optimizedQuery.includes('object'));
  assert.ok(oopResult.optimizedQuery.includes('oriented'));
});

test('processNaturalLanguageQuery handles follow-up refinements with previous context', () => {
  const initial = processNaturalLanguageQuery('DBMS normalization');
  const followUp = processNaturalLanguageQuery('only beginner tutorials', {
    subject: initial.subject,
    subtopic: initial.subtopic,
    learningLevel: initial.learningLevel,
    optimizedQuery: initial.optimizedQuery,
    keywords: initial.keywords,
  });

  assert.equal(followUp.subject, 'Database Management Systems (DBMS)');
  assert.equal(followUp.learningLevel, 'beginner');
  assert.ok(followUp.optimizedQuery.includes('dbms'));
  assert.ok(followUp.optimizedQuery.includes('normalization'));
  assert.ok(followUp.optimizedQuery.includes('beginner'));

  const channelFollowUp = processNaturalLanguageQuery('show more from CHAITHUTECHS247', {
    subject: initial.subject,
    subtopic: initial.subtopic,
    learningLevel: initial.learningLevel,
    optimizedQuery: initial.optimizedQuery,
    keywords: initial.keywords,
  });
  assert.equal(channelFollowUp.subject, 'Database Management Systems (DBMS)');
  assert.equal(channelFollowUp.preferPriorityChannel, true);
});
