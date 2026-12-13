import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, fit } from './iso.mjs';
import { seeded, pickStack } from './random.mjs';
import { shortDate } from './timeline.mjs';
import { build, readEvents } from './build.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(readFileSync(join(here, '..', 'profile.config.json'), 'utf8'));
const entry = (repo, extra = {}) => ({ date: '2026-12-09', repo, kind: 'push', count: 1, what: 'pushed commits', ...extra });
const five = ['a', 'b', 'c', 'd', 'e'].map((r) => entry(r));
const tmp = () => mkdtempSync(join(tmpdir(), 'build-'));
const read = (dir, name) => readFileSync(join(dir, name), 'utf8');
const NAMES = ['scene.svg', 'scene-phone.svg', 'events.svg', 'events-phone.svg'];

test('esc and fit', () => {
  assert.equal(esc('a&b<c>"d"'), 'a&amp;b&lt;c&gt;&quot;d&quot;');
  const cut = fit('minecraft-ftb-docker-extra', 20);
  assert.equal(cut.length, 20);
  assert.ok(cut.endsWith('…'));
  assert.equal(fit('short', 20), 'short');
});

test('shortDate', () => {
  assert.equal(shortDate('2026-12-09'), '9 Dec');
  assert.equal(shortDate('2026-01-31'), '31 Jan');
});

test('pickStack is repeatable per seed and differs between days', () => {
  const a = pickStack(config.stack, '2026-12-13'), b = pickStack(config.stack, '2026-12-13'), c = pickStack(config.stack, '2026-12-14');
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  assert.equal(a.length, 18);
  assert.equal(new Set(a).size, 18);
  assert.ok(a.every((n) => config.stack.includes(n)));
  const rnd = seeded('x');
  for (let i = 0; i < 100; i++) { const v = rnd(); assert.ok(v >= 0 && v < 1); }
});

test('build writes four pictures, and the same inputs give the same bytes', () => {
  const d1 = tmp(), d2 = tmp();
  const paths = build({ config, events: five, date: '2026-12-13', outDir: d1 });
  build({ config, events: five, date: '2026-12-13', outDir: d2 });
  assert.equal(paths.length, 4);
  for (const name of NAMES) {
    const svg = read(d1, name);
    assert.ok(svg.startsWith('<svg'), name);
    assert.ok(svg.trimEnd().endsWith('</svg>'), name);
    assert.equal(svg, read(d2, name), name);
    assert.ok(!svg.includes('undefined') && !svg.includes('NaN'), `${name} contains undefined or NaN`);
  }
});

test('a different day changes the scanned names but not the timeline', () => {
  const d1 = tmp(), d2 = tmp();
  build({ config, events: five, date: '2026-12-13', outDir: d1 });
  build({ config, events: five, date: '2026-12-14', outDir: d2 });
  assert.notEqual(read(d1, 'scene.svg'), read(d2, 'scene.svg'));
  assert.equal(read(d1, 'events.svg'), read(d2, 'events.svg'));
});

test('hostile text is escaped', () => {
  const dir = tmp();
  const evil = { ...config, name: 'Dir"nei', core: { title: 'A <b> & C', sub: 'x' }, stack: ['R&D', '<svg>'] };
  build({ config: evil, events: [entry('a&b<c'), entry('ok')], date: '2026-12-13', outDir: dir });
  for (const name of NAMES) {
    const svg = read(dir, name);
    assert.ok(!/&(?!amp;|lt;|gt;|quot;)/.test(svg), `${name} has a raw ampersand`);
    assert.ok(!svg.includes('<b>') && !svg.includes('b<c'), `${name} has raw markup from text`);
  }
  assert.ok(read(dir, 'events.svg').includes('a&amp;b&lt;c'));
  assert.ok(read(dir, 'scene.svg').includes('Dir&quot;nei'));
  for (const name of ['scene.svg', 'scene-phone.svg']) {
    assert.ok(read(dir, name).includes('>R&amp;D<'), `${name} lacks the escaped stack name`);
    assert.ok(read(dir, name).includes('>&lt;svg&gt;<'), `${name} lacks the escaped stack name`);
  }
});

test('long repo names are shortened', () => {
  const dir = tmp();
  build({ config, events: [entry('an-extremely-long-repository-name-indeed'), entry('b')], date: '2026-12-13', outDir: dir });
  const svg = read(dir, 'events.svg');
  assert.ok(svg.includes('>an-extremely-long-r…<'));
  assert.ok(!svg.includes('>an-extremely-long-repository-name-indeed<'));
});

test('two entries still build, centred', () => {
  const dir = tmp();
  build({ config, events: [entry('left'), entry('right')], date: '2026-12-13', outDir: dir });
  const svg = read(dir, 'events.svg');
  const xs = [...svg.matchAll(/<text class="title" x="([\d.]+)"[^>]*>(left|right)</g)].map((m) => +m[1]);
  assert.equal(xs.length, 2);
  assert.equal((xs[0] + xs[1]) / 2, 420);
  assert.ok(read(dir, 'events-phone.svg').includes('>right<'));
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} entries give a clean timeline`, () => {
    const dir = tmp();
    build({ config, events: five.slice(0, n), date: '2026-12-13', outDir: dir });
    for (const name of ['events.svg', 'events-phone.svg']) {
      const svg = read(dir, name);
      assert.equal([...svg.matchAll(/>pushed commits</g)].length, n, name);
      assert.ok(!svg.includes('NaN') && !svg.includes('undefined'), name);
    }
  });
}

test('broken entries are left out instead of drawn', () => {
  const dir = tmp();
  build({ config, events: [null, { repo: 'no-date' }, 'text', entry('good'), { date: '2026-12-01', repo: 'no-what' }], date: '2026-12-13', outDir: dir });
  const svg = read(dir, 'events.svg');
  assert.ok(svg.includes('>good<'));
  assert.ok(!svg.includes('undefined') && !svg.includes('no-date') && !svg.includes('no-what'));
});

test('readEvents survives a missing or broken file', () => {
  const dir = tmp();
  assert.deepEqual(readEvents(join(dir, 'missing.json')), []);
  writeFileSync(join(dir, 'broken.json'), '<<<<<<< HEAD\n[');
  assert.deepEqual(readEvents(join(dir, 'broken.json')), []);
  writeFileSync(join(dir, 'object.json'), '{"a":1}');
  assert.deepEqual(readEvents(join(dir, 'object.json')), []);
  writeFileSync(join(dir, 'ok.json'), JSON.stringify([entry('x')]));
  assert.equal(readEvents(join(dir, 'ok.json')).length, 1);
});

test('more than five entries show only the first five', () => {
  const dir = tmp();
  build({ config, events: [...five, entry('sixth')], date: '2026-12-13', outDir: dir });
  assert.ok(!read(dir, 'events.svg').includes('sixth'));
});

test('zero entries builds the scene and leaves the timeline pictures alone', () => {
  const dir = tmp();
  writeFileSync(join(dir, 'events.svg'), 'last good');
  const paths = build({ config, events: [], date: '2026-12-13', outDir: dir });
  assert.equal(paths.length, 2);
  assert.equal(read(dir, 'events.svg'), 'last good');
  assert.ok(existsSync(join(dir, 'scene.svg')));
});

test('a missing area or an empty stack is reported clearly', () => {
  assert.throws(() => build({ config: { ...config, stack: [] }, events: five, date: 'd', outDir: tmp() }), /stack/);
  assert.throws(() => build({ config: { ...config, areas: config.areas.slice(1) }, events: five, date: 'd', outDir: tmp() }), /home/);
});

test('a short stack list is reused instead of failing', () => {
  const dir = tmp();
  build({ config: { ...config, stack: ['Only', 'Two'] }, events: five, date: '2026-12-13', outDir: dir });
  assert.ok(read(dir, 'scene.svg').includes('>Only<'));
});

test('the core is untouched', () => {
  const dir = tmp();
  build({ config, events: five, date: '2026-12-13', outDir: dir });
  const approved = read(join(here, 'fixtures'), 'core-wide.txt');
  assert.ok(read(dir, 'scene.svg').includes(`<g id="core">${approved}</g>`));
});
