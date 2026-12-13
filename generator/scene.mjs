// The main picture: the core cluster, the areas around it and the production line, in a wide and a phone layout.
import { C, FONT, P, r1, poly, box, wallL, wallR, routeD, view, setView, esc } from './iso.mjs';
import { linePart, scanTimes, tripSeconds } from './line.mjs';

const pad = (cx, cy) => box(cx - 1.6, cy - 1.6, 0, 3.2, 3.2, 0.3, C.pad);

// ---------- the things around the core, each drawn on its own pad ----------
const things = {
  house(cx, cy) {
    const z = 0.36, zw = z + 1.3, zr = zw + 0.95, ze = zw - 0.1;      // lawn top, wall top, ridge, eave
    const wall = '#F3EAD8', wallLc = '#E4D7BE', wallRc = '#C5B594', roof = '#C9482F', roofD = '#8F2E1D';
    const L = (x0, x1, z0, z1, fill, extra) => wallL(cx + x0, cx + x1, cy + 0.9, z + z0, z + z1, fill, extra);
    const Rw = (y0, y1, z0, z1, fill) => wallR(cx + 1, cy + y0, cy + y1, z + z0, z + z1, fill);
    let s = pad(cx, cy) + box(cx - 1.5, cy - 1.5, 0.3, 3, 3, 0.06, '#3F9150');
    // path to the door
    s += poly([P(cx + 0.28, cy + 0.9, z), P(cx + 0.72, cy + 0.9, z), P(cx + 0.72, cy + 1.5, z), P(cx + 0.28, cy + 1.5, z)], '#D9CDB4');
    // the hedge's side run stands beside the house, so it is drawn before the walls
    s += box(cx - 1.4, cy + 0.1, z, 0.36, 0.9, 0.32, '#2F7A3C');
    // walls and gable
    s += wallL(cx - 1, cx + 1, cy + 0.9, z, zw, wallLc) + poly([P(cx + 1, cy - 0.9, zw), P(cx + 1, cy + 0.9, zw), P(cx + 1, cy + 0.9, z), P(cx + 1, cy - 0.9, z)], wallRc);
    s += poly([P(cx + 1, cy - 0.9, zw), P(cx + 1, cy + 0.9, zw), P(cx + 1, cy, zr - 0.12)], wallRc);
    // far roof slope, chimney, near roof slope with tile rows, fascia and gable edge
    s += poly([P(cx - 1.18, cy - 1.08, ze), P(cx + 1.18, cy - 1.08, ze), P(cx + 1.18, cy, zr), P(cx - 1.18, cy, zr)], roofD);
    s += box(cx - 0.7, cy - 0.75, zw + 0.25, 0.36, 0.36, 1.0, '#B9A58C') + box(cx - 0.74, cy - 0.79, zw + 1.25, 0.44, 0.44, 0.1, '#8E7D66');
    s += poly([P(cx - 1.18, cy + 1.08, ze), P(cx + 1.18, cy + 1.08, ze), P(cx + 1.18, cy, zr), P(cx - 1.18, cy, zr)], roof);
    for (const k of [0.25, 0.5, 0.75]) s += `<path d="M${P(cx - 1.18, cy + 1.08 * (1 - k), ze + (zr - ze) * k)} L${P(cx + 1.18, cy + 1.08 * (1 - k), ze + (zr - ze) * k)}" stroke="${roofD}" stroke-opacity=".55" stroke-width="1"/>`;
    s += poly([P(cx - 1.18, cy + 1.08, ze), P(cx + 1.18, cy + 1.08, ze), P(cx + 1.18, cy + 1.08, ze - 0.1), P(cx - 1.18, cy + 1.08, ze - 0.1)], '#F3EAD8');
    s += poly([P(cx + 1.18, cy + 1.08, ze), P(cx + 1.18, cy, zr), P(cx + 1.18, cy - 1.08, ze), P(cx + 1.18, cy - 1.08, ze - 0.1), P(cx + 1.18, cy, zr - 0.1), P(cx + 1.18, cy + 1.08, ze - 0.1)], '#F3EAD8');
    // front: lit window with frame and bars, door with step and knob
    s += L(-0.8, -0.1, 0.42, 1.02, wall) + L(-0.74, -0.16, 0.48, 0.96, '#FFD55A', 'class="lamp"');
    s += `<path d="M${P(cx - 0.45, cy + 0.9, z + 0.48)} L${P(cx - 0.45, cy + 0.9, z + 0.96)} M${P(cx - 0.74, cy + 0.9, z + 0.72)} L${P(cx - 0.16, cy + 0.9, z + 0.72)}" stroke="${wall}" stroke-width="1.5"/>`;
    s += L(-0.84, -0.06, 0.36, 0.42, '#B9A58C');
    s += L(0.24, 0.76, 0, 1.0, wall) + L(0.3, 0.7, 0, 0.94, '#7A4B2A') + L(0.36, 0.64, 0.5, 0.86, '#9A6238');
    const [kx, ky] = P(cx + 0.62, cy + 0.9, z + 0.45);
    s += `<circle cx="${kx}" cy="${ky}" r="1.3" fill="#F7BC31"/>`;
    s += box(cx + 0.24, cy + 0.9, z, 0.52, 0.16, 0.07, '#B9A58C');
    // side: window, attic window
    s += Rw(-0.42, 0.42, 0.42, 1.02, wall) + Rw(-0.36, 0.36, 0.48, 0.96, '#8FC7EE');
    s += `<path d="M${P(cx + 1, cy, z + 0.48)} L${P(cx + 1, cy, z + 0.96)}" stroke="${wall}" stroke-width="1.5"/>`;
    s += Rw(-0.16, 0.16, 1.42, 1.72, wall) + Rw(-0.11, 0.11, 1.47, 1.67, '#8FC7EE');
    // hedge, and smoke from the chimney
    s += box(cx - 1.4, cy + 1.0, z, 0.9, 0.36, 0.32, '#2F7A3C');
    const [sx, sy] = P(cx - 0.52, cy - 0.57, zw + 1.45);
    s += [0, 1, 2].map((i) => `<circle class="smoke" cx="${sx}" cy="${sy}" r="4" fill="#DDE6F0" style="animation-delay:-${i * 1.6}s"/>`).join('');
    return s;
  },
  cubes(cx, cy) {
    const z = 0.3;
    return pad(cx, cy)
      + box(cx - 1.1, cy - 0.5, z, 1, 1, 1, '#B36BE8')
      + box(cx - 0.05, cy - 0.5, z, 1, 1, 1, '#3FD0A4')
      + box(cx - 0.5, cy + 0.4, z, 1, 1, 1, '#F0689A')
      + box(cx - 0.55, cy - 0.5, z + 1, 1, 1, 1, '#F7BC31');
  },
  containers(cx, cy) {
    const z = 0.3;
    return pad(cx, cy)
      + box(cx - 1.3, cy - 1.05, z, 2.6, 0.95, 0.8, '#E8743B')
      + box(cx - 1.3, cy + 0.1, z, 2.6, 0.95, 0.8, '#2FB5A8')
      + box(cx - 1.3, cy - 0.5, z + 0.8, 2.6, 0.95, 0.8, '#3BA7EE');
  },
  rack(cx, cy) {
    const z = 0.3;
    let s = pad(cx, cy) + box(cx - 0.8, cy - 0.8, z, 1.6, 1.6, 2.7, '#44546E');
    for (let i = 0; i < 6; i++) {
      const zz = z + 0.3 + i * 0.4;
      s += wallL(cx - 0.6, cx + 0.6, cy + 0.8, zz, zz + 0.22, '#1A2436');
      s += wallL(cx - 0.5, cx - 0.3, cy + 0.8, zz + 0.05, zz + 0.17, i % 3 === 1 ? C.accent : '#4BE08A', `class="led" style="animation-delay:-${i * 0.7}s"`);
    }
    return s;
  },
  router(cx, cy) {
    const z = 0.3;
    const tip = P(cx + 0.78, cy - 0.38, z + 1.9);
    const rings = [0, 1, 2].map((i) => `<circle cx="${tip[0]}" cy="${tip[1]}" r="3" fill="none" stroke="${C.link}" stroke-width="1.5" class="ring" style="animation-delay:-${i}s"/>`).join('');
    return pad(cx, cy)
      + box(cx - 0.85, cy - 0.45, z + 0.45, 0.14, 0.14, 1.4, '#C9D6E4')
      + box(cx + 0.7, cy - 0.45, z + 0.45, 0.14, 0.14, 1.4, '#C9D6E4')
      + box(cx - 1.1, cy - 0.75, z, 2.2, 1.5, 0.45, '#E6EEF6')
      + [0, 1, 2, 3].map((i) => wallL(cx - 0.8 + i * 0.4, cx - 0.62 + i * 0.4, cy + 0.75, z + 0.15, z + 0.3, '#4BE08A', `class="led" style="animation-delay:-${i * 0.45}s"`)).join('')
      + rings;
  },
};

// Where each area sits in the wide layout. The texts come from the config, matched by key.
const PLACES = [
  { key: 'home', draw: 'house', at: [-13, 0], label: 'above', route: [[-3.7, 0], [-11.4, 0]] },
  { key: 'devops', draw: 'containers', at: [0, -13], label: 'above', route: [[0, -3.7], [0, -11.4]] },
  { key: 'games', draw: 'cubes', at: [-8, 8], label: 'below', route: [[-3.7, 2], [-8, 2], [-8, 6.4]] },
  { key: 'homelab', draw: 'rack', at: [8, -8], label: 'below', route: [[3.7, -2], [8, -2], [8, -6.4]] },
  { key: 'networking', draw: 'router', at: [14, 0], label: 'below', route: [[3.7, 0], [12.4, 0]] },
];
export const AREA_KEYS = PLACES.map((p) => p.key);

function areasFrom(config) {
  return PLACES.map((place) => {
    const text = (config.areas || []).find((a) => a.key === place.key);
    if (!text) throw new Error(`profile.config.json has no area with key "${place.key}"`);
    return { ...place, ...text };
  });
}

// ---------- core cluster: approved as it is, do not change ----------
export function buildCore() {
  let core = box(-3.7, -3.7, 0, 7.4, 7.4, 0.35, C.platform);
  const heights = [[4.2, 3.1, 2.2], [3.1, 2.4, 1.6], [2.2, 1.6, 1.1]];
  const cells = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cells.push([i, j]);
  cells.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
  cells.forEach(([i, j], k) => {
    const x = -3.2 + i * 2.25, y = -3.2 + j * 2.25, h = heights[i][j], z = 0.35;
    const blue = (i + j) % 2 === 0;
    core += box(x, y, z, 1.9, 1.9, h, blue ? C.blue : C.white);
    core += poly([P(x, y, z + h), P(x + 1.9, y, z + h), P(x + 1.9, y + 1.9, z + h), P(x, y + 1.9, z + h)], '#FFFFFF', `class="pulse" style="animation-delay:-${(k * 0.8).toFixed(1)}s"`);
    core += wallL(x + 0.25, x + 1.65, y + 1.9, z + h - 0.5, z + h - 0.32, blue ? '#BFE4FF' : C.blue, `class="led" style="animation-delay:-${(k * 0.55).toFixed(2)}s"`);
  });
  return core;
}

const linkPath = (d, join = true) => `<path d="${d}" stroke="${C.link}" stroke-opacity=".16" stroke-width="9" fill="none" stroke-linecap="round"${join ? ' stroke-linejoin="round"' : ''}/><path d="${d}" stroke="${C.link}" stroke-opacity=".8" stroke-width="1.5" fill="none"${join ? ' stroke-linejoin="round"' : ''}/>`;
const pill = (cx, cy, w, label) => `<rect x="${r1(cx - w / 2)}" y="${cy - 10}" width="${r1(w)}" height="20" rx="10" fill="${C.bg}" stroke="${C.link}" stroke-opacity=".6"/><text class="proto" x="${cx}" y="${cy + 4.3}" text-anchor="middle">${esc(label)}</text>`;
const pillWidth = (label) => String(label).length * 6.6 + 18;

const defsAndStyle = (W, H, extraCss) => `  <defs>
    <radialGradient id="halo" cx="50%" cy="58%" r="55%">
      <stop offset="0" stop-color="#1F5CA8" stop-opacity=".55"/>
      <stop offset="1" stop-color="#1F5CA8" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="fade" cx="50%" cy="60%" r="52%">
      <stop offset=".35" stop-color="#fff"/>
      <stop offset="1" stop-color="#000"/>
    </radialGradient>
    <mask id="floorMask"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
    <filter id="glow" x="-200%" y="-200%" width="500%" height="500%">
      <feGaussianBlur stdDeviation="3.5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  </defs>
  <style>
    text { font-family: ${FONT}; fill: ${C.text}; }
    .name { font-size: 50px; font-weight: 700; }
    .role { font-size: 18px; fill: ${C.muted}; }
    .title { font-size: 19px; font-weight: 600; }
    .sub { font-size: 13.5px; fill: ${C.muted}; }
    .proto { font-size: 12px; fill: ${C.text}; }
    .msg { fill: ${C.accent}; offset-rotate: 0deg; animation: travel 4s linear infinite; }
    .pulse { opacity: 0; animation: pulse 7.2s ease-in-out infinite; }
    .led { animation: blink 2.6s steps(1) infinite; }
    .lamp { animation: lamp 9s steps(1) infinite; }
    .ring { transform-box: fill-box; transform-origin: center; animation: ring 3s ease-out infinite; }
    .smoke { opacity: 0; animation: smoke 4.8s linear infinite; }
    @keyframes smoke { 0% { opacity: 0; transform: translate(0, 0) scale(.6); } 15% { opacity: .55; } 100% { opacity: 0; transform: translate(9px, -26px) scale(1.5); } }
    @keyframes travel { 0% { offset-distance: 0%; opacity: 0; } 10%, 90% { opacity: 1; } 100% { offset-distance: 100%; opacity: 0; } }
    @keyframes pulse { 0%, 70%, 100% { opacity: 0; } 82% { opacity: .55; } }
    @keyframes blink { 0%, 100% { opacity: 1; } 55% { opacity: .25; } 75% { opacity: 1; } 85% { opacity: .25; } }
    @keyframes lamp { 0%, 100% { fill: #FFD55A; } 60% { fill: #4A4130; } }
    @keyframes ring { 0% { transform: scale(1); opacity: .9; } 100% { transform: scale(7); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .msg, .pulse { animation: none; opacity: 0; }
      .led, .lamp, .ring, .smoke { animation: none; }
    }
    ${extraCss}
  </style>`;

const describe = (config, areas) => `${config.name}, ${config.role}: a core cluster for ${config.core.title.toLowerCase()}, connected to ${[...areas.map((a) => a.title), config.automation.title].join(', ').toLowerCase()}. In the automation area, packages are scanned, loaded on a truck by a robot and driven off.`;

// ---------- wide layout ----------
const WIDE = { W: 840, H: 860, ox: 420, oy: 390 };
// the production line: its origin in grid units, the row where its link from the core runs, and where the three branches end
const LINE = { dx: 12.8, dy: 19, bus: 13, taps: [[2.7, 17.6], [8.3, 17.8], [11.3, 17.5]] };
const SIGNAL_SECONDS = 2.4;   // how long a scan signal needs from the scanner to the core

export function wideScene({ config, names }) {
  const { W, H, ox, oy } = WIDE;
  const areas = areasFrom(config);
  // the line sets its own view, so it is built first; everything below uses the scene's view
  setView({ ox, oy });
  const line = linePart({ names, ox: ox + (LINE.dx - LINE.dy) * view.ux, oy: oy + (LINE.dx + LINE.dy) * view.uy, drive: 19, list: { x: 560, y: 736 } });
  setView({ ox, oy });

  let grid = '';
  for (let i = -18; i <= 18; i++) grid += `<path d="M${P(i, -18)} L${P(i, 18)} M${P(-18, i)} L${P(18, i)}"/>`;

  const links = areas.map((a) => linkPath(routeD(a.route))).join('\n');
  const packets = areas.map((a, i) => [0, 1].map((k) => {
    const dur = 3.2 + (i % 3) * 0.7;
    return `<circle class="msg" r="4" filter="url(#glow)" style="offset-path:path('${routeD(a.route)}');animation-duration:${dur}s;animation-delay:-${(k * dur / 2 + i * 0.4).toFixed(2)}s;animation-direction:${(i + k) % 2 ? 'reverse' : 'normal'}"/>`;
  }).join('')).join('\n');
  const pills = areas.map((a) => {
    const [p, q] = a.route;
    const [mx, my] = P((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    return pill(mx, my, pillWidth(a.proto), a.proto);
  }).join('\n');

  // Automation: one link from the core that splits to the warehouse, the scanner and the robot
  const { bus, taps } = LINE;
  const autoD = `M${P(2, 3.7)} L${P(2, bus)} L${P(taps[2][0], bus)} ` + taps.map(([x, y]) => `M${P(x, bus)} L${P(x, y)}`).join(' ');
  const autoDots = [[2, bus], ...taps.map(([x]) => [x, bus])].map(([x, y]) => { const [cx, cy] = P(x, y); return `<ellipse cx="${cx}" cy="${cy}" rx="6" ry="3.5" fill="${C.bg}" stroke="${C.link}" stroke-width="1.5"/>`; }).join('');
  // commands travel out to the warehouse and the robot; every scan sends a signal back to the core
  const autoPackets = taps.map(([x, y], i) => {
    if (i === 1) return '';
    const d = routeD([[2, 3.7], [2, bus], [x, bus], [x, y]]);
    return `<circle class="msg" r="4" filter="url(#glow)" style="offset-path:path('${d}');animation-duration:${4.5 + i * 0.6}s;animation-delay:-${i * 1.4}s"/>`;
  }).join('') + scanTimes.map((_, i) => `<circle class="sig sig${i}" r="5" filter="url(#glow)" style="offset-path:path('${routeD([taps[1], [taps[1][0], bus], [2, bus], [2, 3.7]])}')"/>`).join('');
  const sigPc = (t) => `${(t / tripSeconds * 100).toFixed(2)}%`;
  const sigCss = scanTimes.map((t, i) => `@keyframes sig${i} { 0%, ${sigPc(t)} { offset-distance: 0%; opacity: 0; } ${sigPc(t + 0.05)} { offset-distance: 0%; opacity: 1; } ${sigPc(t + SIGNAL_SECONDS)} { offset-distance: 100%; opacity: 1; } ${sigPc(t + SIGNAL_SECONDS + 0.15)}, 100% { offset-distance: 100%; opacity: 0; } }\n    .sig${i} { animation: sig${i} ${tripSeconds}s linear infinite; }`).join('\n    ')
    + `\n    .sig { fill: #5BE0FF; opacity: 0; offset-rotate: 0deg; }\n    @media (prefers-reduced-motion: reduce) { .sig { animation: none !important; } }`;
  const [apx, apy] = P(2, 8.1);
  const autoPill = pill(apx, apy, Math.max(60, pillWidth(config.automation.proto)), config.automation.proto);
  const autoLabel = `<text class="title" x="126" y="810" text-anchor="middle">${esc(config.automation.title)}</text><text class="sub" x="126" y="830" text-anchor="middle">${esc(config.automation.sub)}</text>`;

  const labels = areas.map((a) => {
    const [px, py] = P(a.at[0], a.at[1]);
    const y = a.label === 'above' ? py - 104 : py + 62;
    return `<text class="title" x="${px}" y="${y}" text-anchor="middle">${esc(a.title)}</text><text class="sub" x="${px}" y="${y + 20}" text-anchor="middle">${esc(a.sub)}</text>`;
  }).join('\n');

  const depth = (a) => a.at[0] + a.at[1];
  const drawAreas = (test) => areas.filter((a) => test(depth(a))).map((a) => things[a.draw](...a.at)).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(describe(config, areas))}">
${defsAndStyle(W, H, line.css + '\n    ' + sigCss)}
  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="${C.bg}"/>
    <rect width="${W}" height="${H}" fill="url(#halo)"/>
    <g mask="url(#floorMask)" stroke="${C.grid}" stroke-opacity=".5" stroke-width="1" fill="none">${grid}</g>
    ${links}
    ${linkPath(autoD)}
    ${autoDots}
    ${packets}
    ${autoPackets}
    ${pills}
    ${autoPill}
    ${drawAreas((d) => d < 0)}
    ${drawAreas((d) => d === 0)}
    <g id="core">${buildCore()}</g>
    ${drawAreas((d) => d > 0)}
    ${line.body}
    ${autoLabel}
    ${labels}
    <text class="title" x="${ox}" y="186" text-anchor="middle" style="font-size:22px">${esc(config.core.title)}</text>
    <text class="sub" x="${ox}" y="208" text-anchor="middle" style="font-size:14.5px">${esc(config.core.sub)}</text>
    <text class="name" x="${W / 2}" y="66" text-anchor="middle">${esc(config.name)}</text>
    <text class="role" x="${W / 2}" y="94" text-anchor="middle">${esc(config.role)}</text>
  </g>
</svg>
`;
}

// ---------- phone layout: core on top, the areas in a two-column grid, the production line at the bottom ----------
const PHONE = { W: 420, H: 1530 };

export function phoneScene({ config, names }) {
  const { W, H } = PHONE;
  const areas = areasFrom(config);
  const line = linePart({ names, ox: 250, oy: 1320, drive: 15, list: { x: 36, y: 1420 } });

  setView({ ox: 210, oy: 350 });
  let grid = '';
  for (let i = -12; i <= 12; i++) grid += `<path d="M${P(i, -12)} L${P(i, 12)} M${P(-12, i)} L${P(12, i)}"/>`;
  const stubs = [[[-3.7, 0], [-7.5, 0]], [[0, -3.7], [0, -7.5]], [[3.7, 0], [7.5, 0]], [[0, 3.7], [0, 7.5]]];
  const links = stubs.map((r) => linkPath(routeD(r), false)).join('');
  const packets = stubs.map((r, i) => `<circle class="msg" r="4" filter="url(#glow)" style="offset-path:path('${routeD(r)}');animation-duration:${2.2 + i * 0.3}s;animation-delay:-${i * 0.6}s;animation-direction:${i % 2 ? 'reverse' : 'normal'}"/>`).join('');
  const core = buildCore();

  let items = '';
  areas.forEach((a, i) => {
    const lastAlone = i === areas.length - 1 && i % 2 === 0;
    const x = lastAlone ? 210 : (i % 2 ? 315 : 105), y = 555 + Math.floor(i / 2) * 185;
    setView({ ox: x, oy: y });
    items += things[a.draw](0, 0);
    items += `<text class="title" x="${x}" y="${y + 64}" text-anchor="middle" style="font-size:21px">${esc(a.title)}</text><text class="sub" x="${x}" y="${y + 85}" text-anchor="middle" style="font-size:14.5px">${esc(a.subPhone || a.sub)}</text>`;
  });
  const auto = config.automation;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(describe(config, areas))}">
${defsAndStyle(W, H, line.css)}
  <defs><radialGradient id="mFade"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="mMask"><rect y="30" width="${W}" height="640" fill="url(#mFade)"/></mask></defs>
  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="${C.bg}"/>
    <g mask="url(#mMask)"><rect y="30" width="${W}" height="640" fill="#1F5CA8" fill-opacity=".4"/><g stroke="${C.grid}" stroke-opacity=".5" stroke-width="1" fill="none">${grid}</g></g>
    ${links}
    ${packets}
    <g id="core">${core}</g>
    ${items}
    ${line.body}
    <text class="title" x="210" y="1082" text-anchor="middle" style="font-size:21px">${esc(auto.title)}</text>
    <text class="sub" x="210" y="1103" text-anchor="middle" style="font-size:14.5px">${esc(auto.subPhone || auto.sub)}</text>
    <text class="name" x="${W / 2}" y="62" text-anchor="middle">${esc(config.name)}</text>
    <text class="role" x="${W / 2}" y="90" text-anchor="middle">${esc(config.role)}</text>
    <text class="title" x="${W / 2}" y="134" text-anchor="middle" style="font-size:22px">${esc(config.core.title)}</text>
    <text class="sub" x="${W / 2}" y="157" text-anchor="middle" style="font-size:15px">${esc(config.core.sub)}</text>
  </g>
</svg>
`;
}
