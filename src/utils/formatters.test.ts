import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPublishedDate,
  truncateText,
  filterVideosByChannel,
  validateContactInput,
} from './formatters';
import type { VideoResult } from '../types/chat';

test('formatPublishedDate formats ISO strings cleanly and handles invalid dates', () => {
  assert.equal(formatPublishedDate('2025-10-05T11:20:00Z'), 'Oct 5, 2025');
  assert.equal(formatPublishedDate(''), 'Recent');
  assert.equal(formatPublishedDate('invalid-date'), 'Recent');
});

test('truncateText truncates long descriptions with ellipsis', () => {
  assert.equal(truncateText('Short text', 50), 'Short text');
  const long = 'A'.repeat(150);
  const res = truncateText(long, 100);
  assert.equal(res.length, 100);
  assert.ok(res.endsWith('…'));
});

test('filterVideosByChannel returns all, priority, beginner/crash-course, or in-depth videos', () => {
  const sample: VideoResult[] = [
    {
      videoId: '1',
      title: 'Python for Beginners | Crash Course',
      channelTitle: 'CHAITHUTECHS247',
      channelId: 'c1',
      description: 'Learn basics quickly',
      thumbnailUrl: 't1',
      publishedAt: '2025-01-01',
      isPriorityChannel: true,
      duration: '15:20',
      durationSeconds: 920,
      watchUrl: 'https://www.youtube.com/watch?v=1',
    },
    {
      videoId: '2',
      title: 'Database Systems Complete Course',
      channelTitle: 'Other',
      channelId: 'c2',
      description: 'Deep dive lecture series',
      thumbnailUrl: 't2',
      publishedAt: '2025-01-01',
      isPriorityChannel: false,
      duration: '2:15:00',
      durationSeconds: 8100,
      watchUrl: 'https://www.youtube.com/watch?v=2',
    },
  ];

  assert.equal(filterVideosByChannel(sample, 'all').length, 2);
  assert.equal(filterVideosByChannel(sample, 'priority').length, 1);
  assert.equal(filterVideosByChannel(sample, 'priority')[0].videoId, '1');
  assert.equal(filterVideosByChannel(sample, 'beginner').map((v) => v.videoId).join(','), '1');
  assert.equal(filterVideosByChannel(sample, 'indepth').map((v) => v.videoId).join(','), '2');
});

test('validateContactInput validates name, email, and message length', () => {
  assert.equal(
    validateContactInput({ name: 'A', email: 'test@example.com', message: 'Hello world 123' }).valid,
    false
  );
  assert.equal(
    validateContactInput({ name: 'Alex', email: 'not-an-email', message: 'Hello world 123' }).valid,
    false
  );
  assert.equal(
    validateContactInput({ name: 'Alex', email: 'alex@rilora.com', message: 'Short' }).valid,
    false
  );
  assert.equal(
    validateContactInput({
      name: 'Alex',
      email: 'alex@rilora.com',
      message: 'Interested in the AI YouTube Video Search Chatbot internship project.',
    }).valid,
    true
  );
});
