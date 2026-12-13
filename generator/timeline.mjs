// The second picture: "Latest on the event bus", a timeline of recent public activity.
import { C, FONT, P, poly, box, setView, esc, fit } from './iso.mjs';

const KIND_COLOR = { push: C.blue, pr: '#3DF08A', review: C.white, release: C.accent, repo: C.accent };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MAX_CUBES = 3, MAX_ENTRIES = 5, REPO_CHARS = 20;

// '2026-12-09' -> '9 Dec'
export const shortDate = (iso) => { const [, m, d] = String(iso).split('-').map(Number); return MONTHS[m - 1] ? `${d} ${MONTHS[m - 1]}` : String(iso); };

// one entry: a small pad on the bus with one cube per unit of activity (up to three)
function mark(entry, i) {
  let s = box(-1.05, -1.05, 0, 2.1, 2.1, 0.22, C.pad);
  const n = Math.max(1, Math.min(entry.count || 1, MAX_CUBES));
  for (let k = 0; k < n; k++) {
    const z = 0.22 + k * 0.85;
    s += box(-0.5, -0.5, z, 1, 1, 0.8, KIND_COLOR[entry.kind] || C.blue);
    if (k === n - 1) s += poly([P(-0.5, -0.5, z + 0.8), P(0.5, -0.5, z + 0.8), P(0.5, 0.5, z + 0.8), P(-0.5, 0.5, z + 0.8)], '#FFFFFF', `class="pulse" style="animation-delay:-${(i * 1.4).toFixed(1)}s"`);
  }
  return s;
}

// entries: [{ date, repo, kind, count, what }], newest first. vertical = the phone layout.
export function timeline({ entries, vertical = false }) {
  const list = entries.slice(0, MAX_ENTRIES);
  const W = vertical ? 420 : 840;
  const STEP_Y = 112, TOP = 82;
  const H = vertical ? TOP + 62 + (list.length - 1) * STEP_Y + 84 : 284;
  let body = '', busD;
  if (!vertical) {
    const y = 158, step = 162, first = (W - (list.length - 1) * step) / 2;
    busD = `M28,${y} L${W - 28},${y}`;
    list.forEach((e, i) => {
      const x = first + i * step;
      setView({ ox: x, oy: y });
      body += mark(e, i);
      body += `<text class="sub" x="${x}" y="${y + 56}" text-anchor="middle" style="font-size:14px">${esc(shortDate(e.date))}</text><text class="title" x="${x}" y="${y + 78}" text-anchor="middle" style="font-size:16.5px">${esc(fit(e.repo, REPO_CHARS))}</text><text class="sub" x="${x}" y="${y + 97}" text-anchor="middle" style="font-size:14px">${esc(e.what)}</text>`;
    });
  } else {
    const x = 70;
    busD = `M${x},${TOP} L${x},${H - 26}`;
    list.forEach((e, i) => {
      const y = TOP + 62 + i * STEP_Y;
      setView({ ox: x, oy: y });
      body += mark(e, i);
      body += `<text class="sub" x="${x + 62}" y="${y - 18}" style="font-size:14.5px">${esc(shortDate(e.date))}</text><text class="title" x="${x + 62}" y="${y + 4}" style="font-size:19px">${esc(fit(e.repo, REPO_CHARS + 4))}</text><text class="sub" x="${x + 62}" y="${y + 24}" style="font-size:14.5px">${esc(e.what)}</text>`;
    });
  }
  setView({ ox: W / 2, oy: H * 0.62 });
  let grid = '';
  for (let i = -24; i <= 24; i++) grid += `<path d="M${P(i, -24)} L${P(i, 24)} M${P(-24, i)} L${P(24, i)}"/>`;
  const packets = [0, 1, 2].map((k) => `<circle class="msg" r="4" filter="url(#glow)" style="offset-path:path('${busD}');animation-duration:9s;animation-delay:-${k * 3}s"/>`).join('');
  const label = `Recent public activity: ${list.map((e) => `${shortDate(e.date)}, ${e.repo}, ${e.what}`).join('; ')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">
  <defs>
    <radialGradient id="fade"><stop offset=".25" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <mask id="floorMask"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
    <filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  </defs>
  <style>
    text { font-family: ${FONT}; fill: ${C.text}; }
    .title { font-size: 19px; font-weight: 600; }
    .sub { fill: ${C.muted}; }
    .msg { fill: ${C.accent}; offset-rotate: 0deg; animation: travel 9s linear infinite; }
    .pulse { opacity: 0; animation: pulse 7s ease-in-out infinite; }
    @keyframes travel { 0% { offset-distance: 0%; opacity: 0; } 6%, 94% { opacity: 1; } 100% { offset-distance: 100%; opacity: 0; } }
    @keyframes pulse { 0%, 70%, 100% { opacity: 0; } 82% { opacity: .55; } }
    @media (prefers-reduced-motion: reduce) { .msg, .pulse { animation: none; opacity: 0; } }
  </style>
  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="${C.bg}"/>
    <g mask="url(#floorMask)"><rect width="${W}" height="${H}" fill="#1F5CA8" fill-opacity=".28"/><g stroke="${C.grid}" stroke-opacity=".45" fill="none">${grid}</g></g>
    <path d="${busD}" stroke="${C.link}" stroke-opacity=".16" stroke-width="9" fill="none" stroke-linecap="round"/><path d="${busD}" stroke="${C.link}" stroke-opacity=".8" stroke-width="1.5" fill="none"/>
    ${packets}
    ${body}
    <text class="title" x="${vertical ? 24 : 28}" y="42" style="font-size:20px">Latest on the event bus</text>
  </g>
</svg>
`;
}
