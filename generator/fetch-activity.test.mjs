import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { refreshActivity } from './fetch-activity.mjs';

const OLD = '[{"old":true}]';
const tmpFile = (content = OLD) => { const f = join(mkdtempSync(join(tmpdir(), 'activity-')), 'events.json'); if (content !== null) writeFileSync(f, content); return f; };
const push = (repo, day) => ({ type: 'PushEvent', repo: { name: `Dirnei/${repo}` }, created_at: `2026-12-${day}T10:00:00Z`, payload: {} });
const respond = (body, { ok = true, status = 200 } = {}) => async () => ({ ok, status, json: async () => body });

test('writes when there are two or more entries', async () => {
  const file = tmpFile();
  const r = await refreshActivity({ user: 'Dirnei', file, fetchImpl: respond([push('a', '02'), push('b', '01')]) });
  assert.equal(r.written, true);
  assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')).map((e) => e.repo), ['a', 'b']);
});

test('creates the file and its folder when missing', async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'activity-')), 'nested', 'events.json');
  const r = await refreshActivity({ user: 'Dirnei', file, fetchImpl: respond([push('a', '02'), push('b', '01')]) });
  assert.equal(r.written, true);
  assert.ok(existsSync(file));
});

for (const [name, fetchImpl, cause] of [
  ['on HTTP 403', respond({ message: 'rate limit' }, { ok: false, status: 403 }), /403/],
  ['on a non-array body', respond({ message: 'weird' }), /not a list/],
  ['when fetch throws', async () => { throw new Error('offline'); }, /offline/],
  ['when only one entry results', respond([push('a', '02')]), /1 entr/],
  ['when the body is not JSON', async () => ({ ok: true, status: 200, json: async () => { throw new Error('bad json'); } }), /bad json/],
]) {
  test(`keeps the old file ${name}`, async () => {
    const file = tmpFile();
    const r = await refreshActivity({ user: 'Dirnei', file, fetchImpl });
    assert.equal(r.written, false);
    assert.match(r.reason, cause);
    assert.equal(readFileSync(file, 'utf8'), OLD);
  });
}

test('reports a write failure instead of throwing', async () => {
  const blocker = tmpFile('not a folder');
  const r = await refreshActivity({ user: 'Dirnei', file: join(blocker, 'events.json'), fetchImpl: respond([push('a', '02'), push('b', '01')]) });
  assert.equal(r.written, false);
  assert.match(r.reason, /kept the old data/);
});

test('gives up on a stalled request', async () => {
  let signal;
  await refreshActivity({ user: 'Dirnei', file: tmpFile(), fetchImpl: async (url, init) => { signal = init.signal; return { ok: true, status: 200, json: async () => [] }; } });
  assert.ok(signal instanceof AbortSignal);
});

test('sends no Authorization header without a token, and one with it', async () => {
  const seen = [];
  const fetchImpl = async (url, init) => { seen.push({ url, headers: init.headers }); return { ok: true, status: 200, json: async () => [] }; };
  await refreshActivity({ user: 'Dirnei', file: tmpFile(), fetchImpl });
  await refreshActivity({ user: 'Dirnei', token: 'abc', file: tmpFile(), fetchImpl });
  assert.equal('Authorization' in seen[0].headers, false);
  assert.equal(seen[1].headers.Authorization, 'Bearer abc');
  assert.equal(seen[0].url, 'https://api.github.com/users/Dirnei/events/public?per_page=100');
});
