// Shared drawing kit: palette, isometric projection, boxes and wall quads, text helpers.

export const FONT = "Bahnschrift, 'DIN Alternate', 'Franklin Gothic Medium', 'Roboto Condensed', 'Arial Narrow', Arial, sans-serif";

export const C = {
  bg: '#0B1830', text: '#EEF5FC', muted: '#9DB6D2', grid: '#2B5591',
  link: '#4FA8E8', accent: '#F7BC31', blue: '#3BA7EE', white: '#F2F7FC',
  pad: '#254878', platform: '#1E4580',
};

// Where grid point (0, 0, 0) sits on screen and how long one grid unit is. Drawing code sets this before it draws.
export const view = { ox: 0, oy: 0, ux: 19.05, uy: 11, uz: 22 };
export function setView({ ox, oy, scale = 1 }) {
  Object.assign(view, { ox, oy, ux: 19.05 * scale, uy: 11 * scale, uz: 22 * scale });
}

export const r1 = (n) => Math.round(n * 10) / 10;
export const P = (x, y, z = 0) => [r1(view.ox + (x - y) * view.ux), r1(view.oy + (x + y) * view.uy - z * view.uz)];
const pts = (a) => a.map((p) => p.join(',')).join(' ');
export const shade = (hex, f) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - f)).toString(16).padStart(2, '0')).join('');
export const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;

// a box with its three visible faces: left (towards +y), right (towards +x), top
export function box(x, y, z, w, d, h, color) {
  return poly([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)], shade(color, 0.28))
    + poly([P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)], shade(color, 0.48))
    + poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], color);
}
// quads on a left-facing wall (y = const) and on a right-facing wall (x = const)
export const wallL = (x0, x1, y, z0, z1, fill, extra) => poly([P(x0, y, z1), P(x1, y, z1), P(x1, y, z0), P(x0, y, z0)], fill, extra);
export const wallR = (x, y0, y1, z0, z1, fill, extra) => poly([P(x, y0, z1), P(x, y1, z1), P(x, y1, z0), P(x, y0, z0)], fill, extra);
// a path along floor points
export const routeD = (r) => r.map((p, i) => (i ? 'L' : 'M') + P(p[0], p[1])).join(' ');

export const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fit = (text, maxChars) => { const s = String(text); return s.length > maxChars ? s.slice(0, maxChars - 1) + '…' : s; };
