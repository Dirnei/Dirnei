// The Automation area: a production line. Packages leave a warehouse, get scanned (the display shows a name from
// the stack), a gantry robot loads three per truck, the truck drives off and comes back empty.
import { C, P, r1, poly, box, wallL, wallR, shade, view, setView, esc } from './iso.mjs';

// ---------- what gets shipped ----------
export const TRIPS = 6;                // truckloads per loop, three packages each
const sizes = [0.85, 0.8, 0.9, 0.8, 0.85, 0.9, 0.8], colors = ['#C99A5B', '#B58455', '#D6AE77', '#D6AE77', '#C99A5B'];

// ---------- timing (seconds) ----------
const TRIP = 17, LOOP = TRIPS * TRIP, SPEED = 2.5;
const X0 = -9, XG = -4.5, XE = -1, ZB = 0.8;
const DP = 7.5, LIFT = 1.3;          // where the robot picks a package up, and how high it lifts it
const GATE = XG - X0;                 // belt distance to the scanner
const SLOT = [10.7, 9.7, 8.7];        // distance to each place on the truck bed, farthest first
// the truck is still away when a trip starts: it heads back at BACK, is parked at HOME, leaves at DEPART, is gone at AWAY
const PAUSE = 0.8, BACK = 3.6, HOME = 5.4, DEPART = 13.3, AWAY = 14.6;
const WAIT = 3;                      // the first package of a trip waits this long at the robot for the truck
const pc = (t) => `${(t / LOOP * 100).toFixed(3)}%`;
const tr = (u, z = 0) => `translate(${r1(u * view.ux)}px, ${r1(u * view.uy - z * view.uz)}px)`;
const EASE = 'animation-timing-function: ease-in-out;';

// one entry per package: its name, its place on the truck and every moment of its trip
const planFor = (names) => Array.from({ length: TRIPS * 3 }, (_, p) => {
  const name = names[p % names.length];
  const trip = Math.floor(p / 3), k = p % 3;
  const start = trip * TRIP + k * 2.4 + (k ? WAIT : 0);
  const scan = start + GATE / SPEED;
  const arrive = scan + PAUSE + (DP - GATE) / SPEED;
  const pick = arrive + (k ? 0 : WAIT);
  const land = pick + 1.2;
  return { name, p, k, start, scan, arrive, pick, land, hide: trip * TRIP + AWAY + 0.1, dist: SLOT[k], size: sizes[p % sizes.length], color: colors[p % colors.length] };
});
let plan = planFor(['']);

function keyframes() {
  let css = '';
  for (const q of plan) {
    const pre = q.start > 0 ? `${pc(q.start)} { opacity: 0; transform: ${tr(0)}; } ` : '';
    css += `@keyframes pkg${q.p} { 0% { opacity: 0; transform: ${tr(0)}; } ${pre}${pc(q.start + 0.2)} { opacity: 1; transform: ${tr(0.5)}; } ${pc(q.scan)} { opacity: 1; transform: ${tr(GATE)}; } ${pc(q.scan + PAUSE)} { opacity: 1; transform: ${tr(GATE)}; } ${q.arrive < q.pick ? `${pc(q.arrive)} { opacity: 1; transform: ${tr(DP)}; } ` : ''}${pc(q.pick)} { opacity: 1; transform: ${tr(DP)}; ${EASE} } ${pc(q.pick + 0.3)} { opacity: 1; transform: ${tr(DP, LIFT)}; ${EASE} } ${pc(q.pick + 0.9)} { opacity: 1; transform: ${tr(q.dist, LIFT)}; ${EASE} } ${pc(q.land)} { opacity: 1; transform: ${tr(q.dist)}; } ${pc(q.land + 0.02)}, 100% { opacity: 0; transform: ${tr(q.dist)}; } }\n`;
    css += `@keyframes cargo${q.p} { 0%, ${pc(q.land)} { opacity: 0; } ${pc(q.land + 0.02)}, ${pc(q.hide)} { opacity: 1; } ${pc(q.hide + 0.02)}, 100% { opacity: 0; } }\n`;
    const until = q.scan + 2.3;
    css += `@keyframes name${q.p} { 0%, ${pc(q.scan)} { opacity: 0; } ${pc(q.scan + 0.02)}, ${pc(until)} { opacity: 1; } ${pc(until + 0.02)}, 100% { opacity: 0; } }\n`;
    css += `@keyframes row${q.p} { 0%, ${pc(q.scan)} { opacity: 0; fill: ${C.muted}; } ${pc(q.scan + 0.02)}, ${pc(q.land)} { opacity: 1; fill: ${C.muted}; } ${pc(q.land + 0.02)}, ${pc(q.hide)} { opacity: 1; fill: ${C.text}; } ${pc(q.hide + 0.02)}, 100% { opacity: 0; fill: ${C.text}; } }\n`;
    css += `@keyframes wait${q.p} { 0%, ${pc(q.land)} { fill: ${C.muted}; } ${pc(q.land + 0.02)}, 100% { fill: transparent; } }\n`;
    css += `@keyframes wic${q.p} { 0%, ${pc(q.scan)} { opacity: 0; } ${pc(q.scan + 0.02)}, ${pc(q.land)} { opacity: 1; } ${pc(q.land + 0.02)}, 100% { opacity: 0; } }\n.wic${q.p} { animation: wic${q.p} ${LOOP}s linear infinite; }\n`;
    css += `.row${q.p} { animation: row${q.p} ${LOOP}s linear infinite; } .wait${q.p} { animation: wait${q.p} ${LOOP}s linear infinite; }\n`;
    css += `.pkg${q.p} { animation: pkg${q.p} ${LOOP}s linear infinite; } .cargo${q.p} { animation: cargo${q.p} ${LOOP}s linear infinite; } .name${q.p} { animation: name${q.p} ${LOOP}s linear infinite; }\n`;
  }
  const t = (s) => `${(s / TRIP * 100).toFixed(2)}%`;
  css += `@keyframes truck { 0%, ${t(BACK)} { transform: translate(var(--dx), var(--dy)); } ${t(HOME)}, ${t(DEPART)} { transform: translate(0, 0); } ${t(AWAY)}, 100% { transform: translate(var(--dx), var(--dy)); } }\n`;
  const flashes = plan.slice(0, 3).map((q) => q.scan).map((s) => `${t(s - 0.05)} { opacity: .12; } ${t(s)}, ${t(s + PAUSE)} { opacity: .6; } ${t(s + PAUSE + 0.05)} { opacity: .12; }`).join(' ');
  // the loading robot: the same three picks on every trip
  const steps = [[0, 0, LIFT]];
  for (let k = 0; k < 3; k++) {
    const tp = plan[k].pick, d = SLOT[k] - DP;
    steps.push([tp - 0.3, 0, LIFT], [tp, 0, 0], [tp + 0.3, 0, LIFT], [tp + 0.9, d, LIFT], [tp + 1.2, d, 0], [tp + 1.5, d, LIFT], [tp + 2.0, 0, LIFT]);
  }
  steps.push([TRIP, 0, LIFT]);
  css += `@keyframes head { ${steps.map(([s, u, z]) => `${t(s)} { transform: ${tr(u, z)}; }`).join(' ')} }\n`;
  css += `@keyframes carriage { ${steps.map(([s, u]) => `${t(s)} { transform: ${tr(u)}; }`).join(' ')} }\n`;
  css += `@keyframes stop { 0% { opacity: 1; } ${t(DEPART - 0.5)} { opacity: .15; } ${t(AWAY + 0.3)} { opacity: 1; } }\n@keyframes go { 0% { opacity: .15; } ${t(DEPART - 0.5)} { opacity: 1; } ${t(AWAY + 0.3)} { opacity: .15; } }\n`;
  css += `@keyframes empty { 0%, ${t(plan[0].scan)} { opacity: 1; } ${t(plan[0].scan + 0.02)}, ${t(AWAY + 0.1)} { opacity: 0; } ${t(AWAY + 0.12)}, 100% { opacity: 1; } }\n`;
  css += `@keyframes beam { 0% { opacity: .12; } ${flashes} 100% { opacity: .12; } }\n`;
  return css;
}

function crate(x, size, color) {
  const h = size * 0.5, z0 = ZB + 0.1, top = ZB + size, strap = '#E8543B';
  return box(x - h - 0.04, -h - 0.04, ZB, size + 0.08, size + 0.08, 0.1, '#9A6B38')
    + box(x - h, -h, z0, size, size, size - 0.1, color)
    + poly([P(x - 0.07, -h, top), P(x + 0.07, -h, top), P(x + 0.07, h, top), P(x - 0.07, h, top)], strap)
    + poly([P(x - 0.07, h, top), P(x + 0.07, h, top), P(x + 0.07, h, z0), P(x - 0.07, h, z0)], shade(strap, 0.28))
    + poly([P(x + h - 0.3, h, z0 + 0.12), P(x + h - 0.08, h, z0 + 0.12), P(x + h - 0.08, h, z0 + 0.3), P(x + h - 0.3, h, z0 + 0.3)], '#F3E3C3', 'fill-opacity=".7"');
}

// the line itself: drawing plus the CSS that animates it, so the main scene can embed it
export function linePart({ names, ox, oy, drive, list, scale = 1 }) {
  if (!names || names.length === 0) throw new Error('the production line needs at least one name to scan');
  plan = planFor(names);
  setView({ ox, oy, scale });

  const XT = XE + 0.2;
  let s = '';
  // road
  s += poly([P(XT - 0.3, -1.25), P(XT + 40, -1.25), P(XT + 40, 1.25), P(XT - 0.3, 1.25)], '#070F1F', 'fill-opacity=".6"');
  s += `<path d="M${P(XT + 5.4, 0)} L${P(XT + 40, 0)}" stroke="#F2F7FC" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="9 9" fill="none"/>`;
  // scanner display: a panel lying on the floor in front of the scanner
  const DX0 = XG - 3.6, DX1 = XG + 3.6, DY0 = 1.9, DY1 = 3.5;
  s += poly([P(DX0, DY0), P(DX1, DY0), P(DX1, DY1), P(DX0, DY1)], '#081226', `fill-opacity=".92" stroke="${C.link}" stroke-width="1.5" stroke-linejoin="round"`);
  s += `<path d="M${P(XG, 1.15)} L${P(XG, DY0)}" stroke="${C.link}" stroke-width="1.5"/>`;
  const [dcx, dcy] = P(XG, (DY0 + DY1) / 2);
  for (const q of plan) s += `<text class="scan name${q.p}" transform="matrix(.866 .5 -.866 .5 ${dcx} ${dcy})" x="0" y="6.5" text-anchor="middle">${esc(q.name)}</text>`;
  // warehouse the packages come out of
  s += box(X0 - 2.4, -1.3, 0, 2.6, 2.6, 2.4, '#31558C');
  s += wallR(X0 + 0.2, -0.55, 0.55, ZB, 1.95, '#060D1C');
  s += wallL(X0 - 2.0, X0 - 0.2, 1.3, 1.7, 1.95, C.accent, 'class="led"');
  // belt
  s += box(X0 + 0.2, -0.65, 0, XE - X0 - 0.2, 1.3, ZB, '#2B3F5E');
  for (let x = X0 + 0.6; x < XE; x += 0.5) s += `<path d="M${P(x, -0.65, ZB)} L${P(x, 0.65, ZB)}" stroke="#0B1830" stroke-opacity=".5" stroke-width="1"/>`;
  // scanner: back post
  s += box(XG - 0.15, -1.15, 0, 0.3, 0.3, 2.4, '#DDE6F0');
  // traffic light for the truck: red while loading, green when it may leave
  const LX = XT + 7.1, LY = -1.75;
  s += box(LX - 0.07, LY - 0.07, 0, 0.14, 0.14, 1.9, '#8FA6BF') + box(LX - 0.22, LY - 0.22, 1.9, 0.44, 0.44, 1.0, '#0A1220');
  const lamp = (z, color, cls) => { const [cx, cy] = P(LX, LY + 0.22, z); return `<ellipse class="${cls}" cx="${cx}" cy="${cy}" rx="${r1(0.15 * view.ux)}" ry="${r1(0.17 * view.uz)}" fill="${color}" transform="skewY(30)" style="transform-box:fill-box;transform-origin:center"/>`; };
  s += lamp(2.62, '#FF4D4D', 'stop') + lamp(2.18, '#3DF08A', 'go');
  // loading robot: the two posts on the far side
  const XA = -2.4, XB = 2.42, RZ = 3.3, XP = X0 + DP;
  for (const x of [XA, XB]) s += box(x - 0.13, -1.45, 0, 0.26, 0.26, RZ, '#C9D6E4');
  // truck
  // ---- flatbed truck ----
  const DL = 4.5;                                                      // deck length
  const cabX = XT + DL + 0.02, xf = cabX + 1.45, HW = 0.9;                 // cab start, cab front, half width
  const body = C.blue, bodyL = shade(body, 0.28), bodyR = shade(body, 0.48), glass = '#1A2A45';
  const deck = '#E3E8EE', frame = '#2B3A4F', lip = '#C5CEDA';
  const line = (p, q, color, w = 1, o = 1) => `<path d="M${p} L${q}" stroke="${color}" stroke-width="${w}" stroke-opacity="${o}" fill="none"/>`;
  const topQ = (x0, x1, y0, y1, z, fill) => poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], fill);
  const R = 0.4;
  const disc = (x, y, r, from = 0, to = 24) => Array.from({ length: to - from + 1 }, (_, i) => P(x + r * Math.cos((i + from) * Math.PI / 12), y, R + r * Math.sin((i + from) * Math.PI / 12)));
  const wheel = (wx, y) => poly(disc(wx, y - 0.26, R), '#04080F') + poly(disc(wx, y, R), '#111B2E', 'stroke="#3B4D6B" stroke-width="1"')
    + poly(disc(wx, y, 0.25), '#C9D3DF') + poly(disc(wx, y, 0.18), '#6F8098') + poly(disc(wx, y, 0.08), '#E6EEF6');
  // shadow, chassis, rear wheel, then the deck over it, and the lips on the far side and the tail: all behind the cargo
  let t = poly([P(XT - 0.5, -0.6), P(xf + 0.5, -0.6), P(xf + 0.5, 1.6), P(XT - 0.5, 1.6)], '#02060D', 'fill-opacity=".4"');
  t += box(XT + 0.3, -0.55, 0.3, xf - XT - 0.6, 1.1, 0.26, '#141F33');
  t += wheel(XT + 0.95, HW - 0.12);
  t += box(XT + 1.7, 0.3, 0.26, 1.35, 0.5, 0.34, '#3A4A60') + wallL(XT + 1.8, XT + 2.32, 0.8, 0.32, 0.52, '#AEB9C8') + wallL(XT + 2.42, XT + 2.95, 0.8, 0.32, 0.52, '#AEB9C8');
  t += box(XT, -HW, 0.6, DL, 2 * HW, ZB - 0.6, frame) + topQ(XT, XT + DL, -HW, HW, ZB, deck);
  t += box(XT, -HW, ZB, DL, 0.1, 0.14, lip) + box(XT, -HW, ZB, 0.1, 2 * HW, 0.14, lip);
  let f = '';
  for (const q of [...plan].sort((a, b) => a.dist - b.dist)) f += `<g class="cargo${q.p}">${crate(X0 + q.dist, q.size, q.color)}</g>`;
  // lips at the front and on the near side, light strip along the deck edge
  f += box(XT + DL - 0.12, -HW, ZB, 0.12, 2 * HW, 0.55, '#D5DCE6') + box(XT, HW - 0.1, ZB, DL - 0.12, 0.1, 0.14, lip);
  f += wallL(XT, XT + DL, HW, ZB - 0.07, ZB, '#8FA0B5');
  // under the deck: side box with two light panels, rear light
  f += wallL(XT + 0.03, XT + 0.2, HW, 0.63, 0.75, '#FF5A4D');
  // cab: lower body, upper body with a raked front, dark glass
  f += box(cabX, -HW, 0.45, xf - cabX, 2 * HW, 0.9, body);
  f += box(cabX, -HW, 1.35, xf - cabX - 0.22, 2 * HW, 0.8, body);
  f += poly([P(xf - 0.22, HW, 2.15), P(xf, HW, 1.35), P(xf - 0.22, HW, 1.35)], bodyL);
  f += poly([P(xf, -HW, 1.35), P(xf, HW, 1.35), P(xf - 0.22, HW, 2.15), P(xf - 0.22, -HW, 2.15)], bodyR);
  f += poly([P(xf - 0.02, -0.78, 1.42), P(xf - 0.02, 0.78, 1.42), P(xf - 0.2, 0.78, 2.07), P(xf - 0.2, -0.78, 2.07)], glass);
  f += poly([P(xf - 0.04, 0.2, 1.46), P(xf - 0.04, 0.5, 1.46), P(xf - 0.19, 0.62, 2.03), P(xf - 0.19, 0.32, 2.03)], '#8FB4E0', 'fill-opacity=".35"');
  f += poly([P(cabX + 0.5, HW, 2.03), P(xf - 0.36, HW, 2.03), P(xf - 0.16, HW, 1.45), P(cabX + 0.5, HW, 1.45)], glass);
  // roof fairing, rising towards the back
  const prof = [[xf - 0.3, 2.15], [xf - 0.62, 2.5], [cabX + 0.42, 2.74], [cabX + 0.06, 2.74]];
  f += poly([...prof.map(([x, z]) => P(x, 0.8, z)), P(cabX + 0.06, 0.8, 2.15)], bodyL);
  [0.4, 0.2, 0].forEach((sh, i) => { const [x0, z0] = prof[i], [x1, z1] = prof[i + 1]; f += poly([P(x0, -0.8, z0), P(x0, 0.8, z0), P(x1, 0.8, z1), P(x1, -0.8, z1)], shade(body, sh)); });
  // door, handle, step, mirror
  f += line(P(cabX + 0.38, HW, 0.7), P(cabX + 0.38, HW, 2.08), '#0B1830', 1, 0.5) + line(P(cabX + 0.38, HW, 0.7), P(xf - 0.2, HW, 0.7), '#0B1830', 1, 0.5);
  f += wallL(cabX + 0.5, cabX + 0.72, HW, 1.25, 1.31, '#0B1830');
  f += box(cabX + 0.45, HW, 0.42, 0.6, 0.1, 0.08, '#141F33');
  f += box(xf - 0.4, HW, 1.5, 0.08, 0.2, 0.44, '#0B1830');
  // front: slatted grille, bumper with lights and plate
  for (let z = 0.8; z < 1.28; z += 0.1) f += wallR(xf, -0.62, 0.62, z, z + 0.055, '#0E1A2E');
  f += box(xf, -HW - 0.04, 0.3, 0.14, 2 * HW + 0.08, 0.34, shade(body, 0.6));
  f += wallR(xf + 0.14, -0.86, -0.56, 0.4, 0.56, '#FFF3C4') + wallR(xf + 0.14, 0.56, 0.86, 0.4, 0.56, '#FFF3C4');
  f += wallR(xf + 0.14, -0.2, 0.2, 0.38, 0.5, '#E6EEF6');
  f += poly(disc(cabX + 0.78, HW - 0.02, 0.5, 0, 12), '#0A1220');
  f += poly([...disc(cabX + 0.78, HW + 0.03, 0.58, 0, 12), ...disc(cabX + 0.78, HW + 0.03, 0.5, 0, 12).reverse()], bodyL);
  f += wheel(cabX + 0.78, HW + 0.04);
  const tStyle = `style="--dx:${r1(drive * view.ux)}px;--dy:${r1(drive * view.uy)}px"`;
  s += `<g class="truck" ${tStyle}>${t}</g>`;
  // packages on the belt
  for (const q of plan) s += `<g class="pkg${q.p}">${crate(X0, q.size, q.color)}</g>`;
  // scanner: light, front post, beam, display
  s += wallR(XG, -0.85, 0.85, ZB, 2.4, '#5BE0FF', 'class="beam"');
  s += box(XG - 0.15, 0.85, 0, 0.3, 0.3, 2.4, '#DDE6F0');
  s += box(XG - 0.15, -1.15, 2.4, 0.3, 2.3, 0.3, '#DDE6F0');
  // loading robot, back to front: rail, belt-end beam, carriage, gripper, carriage front, the truck's cargo and cab, near posts, truck-end beam
  s += box(XA, -0.12, RZ + 0.05, XB - XA, 0.24, 0.2, '#8FA6BF');
  s += box(XA - 0.13, -1.45, RZ, 0.26, 2.91, 0.26, '#DDE6F0');
  const zg = ZB + 0.9, cz0 = RZ - 0.2, cz1 = RZ + 0.5;
  s += `<g class="carriage">${box(XP - 0.45, -0.45, cz0, 0.9, 0.9, cz1 - cz0, C.accent)}</g>`;
  s += `<g class="head">${box(XP - 0.08, -0.08, zg + 0.12, 0.16, 0.16, 2.7, '#DDE6F0')}${box(XP - 0.5, -0.5, zg, 1, 1, 0.14, C.accent)}${box(XP - 0.5, -0.5, zg - 0.3, 0.12, 1, 0.3, '#44546E')}${box(XP + 0.38, -0.5, zg - 0.3, 0.12, 1, 0.3, '#44546E')}</g>`;
  s += `<g class="carriage">${wallL(XP - 0.45, XP + 0.45, 0.45, cz0, cz1, shade(C.accent, 0.28))}${wallR(XP + 0.45, -0.45, 0.45, cz0, cz1, shade(C.accent, 0.48))}${wallL(XP - 0.25, XP + 0.25, 0.45, RZ + 0.05, RZ + 0.25, '#0B1830')}${wallL(XP - 0.15, XP + 0.05, 0.45, RZ + 0.09, RZ + 0.21, '#5BE0FF', 'class="led"')}</g>`;
  s += `<g class="truck" ${tStyle}>${f}</g>`;
  // near posts stand in front of everything on the line; the truck-end beam is in front of the carriage
  // the belt-end beam was drawn earlier (it is behind the carriage); its near end rests on this post, so that end is drawn again on top
  s += box(XA - 0.13, 1.2, 0, 0.26, 0.26, RZ, '#DDE6F0') + box(XA - 0.13, 0.75, RZ, 0.26, 0.71, 0.26, '#DDE6F0');
  s += box(XB - 0.13, 1.2, 0, 0.26, 0.26, RZ, '#DDE6F0') + box(XB - 0.13, -1.45, RZ, 0.26, 2.91, 0.26, '#DDE6F0');

  let rows = `<text class="title" x="${list.x}" y="${list.y}">Currently loaded</text><text class="row empty" x="${list.x}" y="${list.y + 34}">nothing yet</text>`;
  plan.forEach((q) => { const iy = list.y + 28.5 + q.k * 28, ix = list.x + 7;
    rows += `<g class="ico wic${q.p}"><circle cx="${ix}" cy="${iy}" r="6.5" fill="none" stroke="${C.muted}" stroke-width="1.5"/><path d="M${ix},${iy - 3.6} L${ix},${iy} L${ix + 2.6},${iy + 1.6}" fill="none" stroke="${C.muted}" stroke-width="1.5" stroke-linecap="round"/></g>`;
    rows += `<g class="cargo${q.p}"><circle cx="${ix}" cy="${iy}" r="7.2" fill="#3DF08A"/><path d="M${ix - 3.4},${iy + 0.2} L${ix - 1},${iy + 2.7} L${ix + 3.6},${iy - 2.6}" fill="none" stroke="#06210A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    rows += `<text class="row lrow row${q.p}" x="${list.x + 22}" y="${list.y + 34 + q.k * 28}">${esc(q.name)}<tspan class="wait wait${q.p}" dx="10">waiting</tspan></text>`; });

  const css = `
    .row { font-size: 17px; fill: ${C.text}; }
    .empty { fill: ${C.muted}; font-style: italic; animation: empty ${TRIP}s linear infinite; }
    [class*="cargo"], .lrow, .ico { opacity: 0; }
    .wait { font-size: 13.5px; font-style: italic; }
    .scan { font-size: 20px; font-weight: 700; fill: ${C.accent}; opacity: 0; }
    .truck { animation: truck ${TRIP}s ease-in-out infinite; }
    .head { animation: head ${TRIP}s ease-in-out infinite; }
    .carriage { animation: carriage ${TRIP}s ease-in-out infinite; }
    .beam { opacity: .12; animation: beam ${TRIP}s linear infinite; }
    .stop { animation: stop ${TRIP}s steps(1) infinite; }
    .go { opacity: .15; animation: go ${TRIP}s steps(1) infinite; }
    ${keyframes()}
    @media (prefers-reduced-motion: reduce) {
      [class^="pkg"] { opacity: 0 !important; }
      .truck, .head, .carriage, .beam, .stop, .go, .empty, [class*="cargo"], [class*="name"] { animation: none !important; }
    }`;
  return { body: s + rows, css };
}
export const tripSeconds = TRIP;
// when the scanner reports a package, within one trip (the same on every trip)
export const scanTimes = planFor(['']).slice(0, 3).map((q) => q.scan + 0.4);
