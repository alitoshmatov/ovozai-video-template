import { scatter } from './motion';

/* Points and paths, for things drawn in code. Give the result to <Stroke d={…}> or to an SVG <path>. */

export type P = [number, number];

const n = (value: number) => Math.round(value * 10) / 10;

export const straight = (points: P[], closed = false) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}${closed ? 'Z' : ''}`;

/** A smooth curve through all the points. */
export function smooth(points: P[], closed = false) {
  const at = (i: number) => (closed ? points[(i + points.length) % points.length] : points[Math.max(0, Math.min(points.length - 1, i))]);
  let path = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < points.length - (closed ? 0 : 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    path += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (d[0] - b[0]) / 6)} ${n(c[1] - (d[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return closed ? `${path}Z` : path;
}

/** Points on an ellipse; `from` and `to` in turns (0 is the right, 0.25 the bottom). */
export const ring = (x: number, y: number, rx: number, ry = rx, from = 0, to = 1, count = Math.max(8, Math.round(Math.max(rx, ry) / 14))): P[] =>
  Array.from({ length: count + 1 }, (_, i) => {
    const turn = (from + ((to - from) * i) / count) * Math.PI * 2;
    return [x + Math.cos(turn) * rx, y + Math.sin(turn) * ry];
  });

/** A line cut into points `step` apart, so that a hand's wobble has something to move. */
export const between = (points: P[], step = 60): P[] =>
  points.flatMap((point, i): P[] => {
    const next = points[i + 1];
    if (!next) return [point];
    const parts = Math.max(1, Math.round(Math.hypot(next[0] - point[0], next[1] - point[1]) / step));
    return Array.from({ length: parts }, (_, k): P => [point[0] + ((next[0] - point[0]) * k) / parts, point[1] + ((next[1] - point[1]) * k) / parts]);
  });

/** Moves every point a little, always the same way for the same seed: a line drawn by hand. */
export const shaky = (points: P[], amount: number, seed: string): P[] =>
  points.map(([x, y], i) => [x + (scatter(`${seed}x${i}`) - 0.5) * 2 * amount, y + (scatter(`${seed}y${i}`) - 0.5) * 2 * amount]);

export const box = (x: number, y: number, width: number, height: number): P[] => [
  [x, y],
  [x + width, y],
  [x + width, y + height],
  [x, y + height],
  [x, y],
];

/** A box with round corners, as a path. */
export function rounded(x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  return `M${n(x + r)} ${n(y)}H${n(x + width - r)}a${r} ${r} 0 0 1 ${r} ${r}V${n(y + height - r)}a${r} ${r} 0 0 1 ${-r} ${r}H${n(x + r)}a${r} ${r} 0 0 1 ${-r} ${-r}V${n(y + r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
}

/** A star or a burst with uneven rays, for an explosion or a price. */
export const burst = (x: number, y: number, outer: number, inner: number, rays: number, seed = 'burst', uneven = 0.18, squash = 1): P[] =>
  Array.from({ length: rays * 2 }, (_, i) => {
    const turn = (i / (rays * 2)) * Math.PI * 2 - Math.PI / 2;
    const radius = (i % 2 ? inner : outer) * (1 + (scatter(`${seed}${i}`) - 0.5) * 2 * uneven);
    return [x + Math.cos(turn) * radius, y + Math.sin(turn) * radius * squash];
  });
