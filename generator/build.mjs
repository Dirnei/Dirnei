// Builds the profile pictures from profile.config.json and assets/events.json.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pickStack } from './random.mjs';
import { wideScene, phoneScene } from './scene.mjs';
import { timeline } from './timeline.mjs';
import { TRIPS } from './line.mjs';

// The stored activity entries, or an empty list when the file is missing or unreadable (the old pictures then stay).
export function readEvents(file) {
  try {
    const data = JSON.parse(readFileSync(file, 'utf8'));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

const isEntry = (e) => e !== null && typeof e === 'object' && ['date', 'repo', 'what'].every((k) => typeof e[k] === 'string');

// date: 'YYYY-MM-DD', the seed for the day's pick of stack names. Returns the paths it wrote.
export function build({ config, events, date, outDir }) {
  if (!Array.isArray(config.stack) || config.stack.length === 0) throw new Error('profile.config.json needs a non-empty "stack" list');
  const names = pickStack(config.stack, date, TRIPS * 3);
  const files = { 'scene.svg': wideScene({ config, names }), 'scene-phone.svg': phoneScene({ config, names }) };
  // with nothing to show, the timeline pictures from the last good run stay as they are
  const entries = Array.isArray(events) ? events.filter(isEntry) : [];
  if (entries.length > 0) {
    files['events.svg'] = timeline({ entries });
    files['events-phone.svg'] = timeline({ entries, vertical: true });
  }
  mkdirSync(outDir, { recursive: true });
  return Object.entries(files).map(([name, svg]) => { const path = join(outDir, name); writeFileSync(path, svg); return path; });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const config = JSON.parse(readFileSync(join(root, 'profile.config.json'), 'utf8'));
  const events = readEvents(join(root, 'assets', 'events.json'));
  const date = process.env.PROFILE_DATE || new Date().toISOString().slice(0, 10);
  for (const path of build({ config, events, date, outDir: join(root, 'assets') })) console.log('wrote', path);
}
