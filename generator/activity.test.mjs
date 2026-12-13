import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from './activity.mjs';

const ev = (type, repo, at, payload = {}) => ({ type, repo: { name: repo }, created_at: at, payload });

test('collapses a burst', () => {
  const feed = Array.from({ length: 9 }, (_, i) => ev('PullRequestEvent', 'Dirnei/kini', `2026-06-15T21:5${i}:00Z`, { action: 'closed' }));
  assert.deepEqual(summarize(feed), [{ date: '2026-06-15', repo: 'kini', kind: 'pr', count: 9, what: '9 pull requests finished' }]);
});

test('drops noise', () => {
  const feed = [
    ev('DeleteEvent', 'Dirnei/kini', '2026-12-08T07:35:24Z', { ref_type: 'branch' }),
    ev('WatchEvent', 'a/b', '2026-12-08T07:35:24Z', { action: 'started' }),
    ev('ForkEvent', 'a/b', '2026-12-08T07:35:24Z'),
    ev('IssueCommentEvent', 'a/b', '2026-12-08T07:35:24Z', { action: 'created' }),
    ev('CreateEvent', 'Dirnei/brim', '2026-12-06T21:47:21Z', { ref_type: 'branch' }),
    ev('PullRequestEvent', 'a/b', '2026-12-06T21:47:21Z', { action: 'labeled' }),
  ];
  assert.deepEqual(summarize(feed), []);
});

test('strips the owner and uses UTC dates', () => {
  const [e] = summarize([ev('PullRequestReviewEvent', 'Leberkas-org/minecraft-ftb-docker', '2026-12-09T23:30:00Z', { action: 'created' })]);
  assert.equal(e.repo, 'minecraft-ftb-docker');
  assert.equal(e.date, '2026-12-09');
  assert.equal(e.what, 'reviewed a pull request');
});

test('newest first, limited', () => {
  const feed = [1, 2, 3, 4, 5, 6, 7].map((d) => ev('PushEvent', `Dirnei/r${d}`, `2026-12-0${d}T10:00:00Z`));
  assert.deepEqual(summarize(feed).map((e) => e.repo), ['r7', 'r6', 'r5', 'r4', 'r3']);
  assert.equal(summarize(feed, { limit: 2 }).length, 2);
});

test('same repo, different days stay separate', () => {
  const feed = [ev('PushEvent', 'Dirnei/x', '2026-12-02T10:00:00Z'), ev('PushEvent', 'Dirnei/x', '2026-12-01T10:00:00Z'), ev('PushEvent', 'Dirnei/x', '2026-12-01T09:00:00Z')];
  assert.deepEqual(summarize(feed).map((e) => [e.date, e.count, e.what]), [['2026-12-02', 1, 'pushed commits'], ['2026-12-01', 2, 'pushed commits']]);
});

test('wording per kind', () => {
  const what = (type, payload, n = 1) => summarize(Array.from({ length: n }, () => ev(type, 'a/b', '2026-12-01T10:00:00Z', payload)))[0].what;
  assert.equal(what('PullRequestEvent', { action: 'opened' }), 'opened a pull request');
  assert.equal(what('PullRequestEvent', { action: 'merged' }, 3), '3 pull requests finished');
  assert.equal(what('PullRequestEvent', { action: 'closed' }), 'finished a pull request');
  assert.equal(what('PullRequestReviewEvent', {}, 2), 'reviewed 2 pull requests');
  assert.equal(what('ReleaseEvent', { action: 'published' }), 'published a release');
  assert.equal(what('CreateEvent', { ref_type: 'repository' }), 'created the repository');
});

test('closed and merged pull requests count together, since the feed cannot tell them apart', () => {
  const feed = [ev('PullRequestEvent', 'a/b', '2026-12-01T11:00:00Z', { action: 'closed' }), ev('PullRequestEvent', 'a/b', '2026-12-01T10:00:00Z', { action: 'merged' })];
  assert.deepEqual(summarize(feed).map((e) => [e.count, e.what]), [[2, '2 pull requests finished']]);
});

test('opened and closed pull requests on one day are separate entries', () => {
  const feed = [ev('PullRequestEvent', 'a/b', '2026-12-01T11:00:00Z', { action: 'closed' }), ev('PullRequestEvent', 'a/b', '2026-12-01T10:00:00Z', { action: 'opened' })];
  assert.equal(summarize(feed).length, 2);
});

test('tolerates bad input', () => {
  assert.deepEqual(summarize(null), []);
  assert.deepEqual(summarize({ message: 'rate limited' }), []);
  const feed = [null, { type: 'PushEvent' }, { type: 'PushEvent', repo: { name: 'a/b' }, created_at: 'not a date' }, ev('PushEvent', 'a/ok', '2026-12-01T10:00:00Z')];
  assert.deepEqual(summarize(feed).map((e) => e.repo), ['ok']);
});
