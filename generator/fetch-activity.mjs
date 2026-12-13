// Fetches the user's public activity and stores its summary. Keeps the last good file when anything goes wrong.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { summarize } from './activity.mjs';

const MIN_ENTRIES = 2;
const TIMEOUT_MS = 20000;

export async function refreshActivity({ user, token, file, fetchImpl = fetch }) {
  let entries;
  try {
    const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'profile-generator' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetchImpl(`https://api.github.com/users/${encodeURIComponent(user)}/events/public?per_page=100`, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) return { written: false, reason: `kept the old data: GitHub answered ${res.status}` };
    const body = await res.json();
    if (!Array.isArray(body)) return { written: false, reason: 'kept the old data: the answer was not a list of events' };
    entries = summarize(body);
  } catch (err) {
    return { written: false, reason: `kept the old data: ${err.message}` };
  }
  if (entries.length < MIN_ENTRIES) return { written: false, reason: `kept the old data: only ${entries.length} entries to show` };
  try {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(entries, null, 2) + '\n');
  } catch (err) {
    return { written: false, reason: `kept the old data: could not write ${file}: ${err.message}` };
  }
  return { written: true, reason: `wrote ${entries.length} entries` };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const config = JSON.parse(readFileSync(join(root, 'profile.config.json'), 'utf8'));
  const result = await refreshActivity({ user: config.github, token: process.env.GITHUB_TOKEN, file: join(root, 'assets', 'events.json') });
  console.log(result.reason);
}
