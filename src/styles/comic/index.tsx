import { useId, type FC, type ReactNode } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { useColors, useScene, useShown, useStyle } from '../../engine/context';
import { useTextWidth } from '../../engine/measure';
import { arrive, scatter } from '../../engine/motion';
import { smooth, straight, type P } from '../../engine/shapes';

/* Comic: panels with thick frames, printed dots, speed lines, sound words. The outlines are black and heavy; inside
 * them only flat colour, one darker shade and dots. */

/** The page under the panels. */
export const Sheet: FC<{ children?: ReactNode; color?: string }> = ({ children, color }) => {
  const colors = useColors();
  return <AbsoluteFill style={{ background: color ?? colors.paper, overflow: 'hidden' }}>{children}</AbsoluteFill>;
};

/** One frame of the page: four corners, so its sides may lean. Everything inside is drawn in the page's own numbers. */
export const Panel: FC<{ corners: [P, P, P, P]; color?: string; at?: number; from?: 'left' | 'right' | 'top' | 'bottom'; children?: ReactNode; border?: number }> = ({ corners, color, at, from = 'left', children, border = 14 }) => {
  const colors = useColors();
  const { width, height } = useVideoConfig();
  const { now } = useScene();
  const id = useId();
  const amount = at === undefined ? 1 : arrive(now, at, 0.35);
  if (amount <= 0) return null;
  const away = (1 - amount) * (from === 'left' || from === 'top' ? -1 : 1);
  const move = from === 'left' || from === 'right' ? `translate(${away * width} 0)` : `translate(0 ${away * height})`;
  return (
    <svg width={width} height={height} style={{ position: 'absolute', overflow: 'visible' }}>
      <clipPath id={id}>
        <path d={`${straight(corners)}Z`} />
      </clipPath>
      <g transform={move}>
        <g clipPath={`url(#${id})`}>
          <rect width={width} height={height} fill={color ?? colors.third} />
          {children}
        </g>
        <path d={`${straight(corners)}Z`} fill="none" stroke={colors.ink} strokeWidth={border} strokeLinejoin="miter" />
      </g>
    </svg>
  );
};

/** Printed dots that grow towards one side: the comic's way to shade. */
export const Dots: FC<{ x: number; y: number; w: number; h: number; color: string; gap?: number; to?: 'top' | 'bottom' | 'left' | 'right'; most?: number }> = ({ x, y, w, h, color, gap = 30, to = 'bottom', most = 0.62 }) => {
  const rows = Math.ceil(h / (gap / 2)) + 1;
  const cols = Math.ceil(w / gap) + 1;
  return (
    <g fill={color}>
      {Array.from({ length: rows }, (_, j) =>
        Array.from({ length: cols }, (_, i) => {
          const [a, b] = [(i + (j % 2) / 2) * gap, (j * gap) / 2];
          const share = to === 'bottom' ? b / h : to === 'top' ? 1 - b / h : to === 'right' ? a / w : 1 - a / w;
          const r = Math.max(0, Math.min(1, share)) * gap * most;
          return r > 1.2 ? <circle key={`${i}-${j}`} cx={x + a} cy={y + b} r={r} /> : null;
        }),
      )}
    </g>
  );
};

/** Lines that rush at one point from every side. */
export const Rush: FC<{ x: number; y: number; clear?: number; count?: number; color?: string; far?: number }> = ({ x, y, clear = 380, count = 46, color, far = 1900 }) => {
  const colors = useColors();
  const { now } = useScene();
  const beat = Math.floor(now * 10);
  return (
    <g fill={color ?? colors.ink}>
      {Array.from({ length: count }, (_, i) => {
        const turn = ((i + scatter(`r${i}`) * 0.4) / count) * Math.PI * 2;
        const start = clear * (1.05 + (scatter(`s${i}${beat}`) + 1) * 0.24);
        const wide = 0.012 + (scatter(`w${i}`) + 1) * 0.011;
        const at = (angle: number, r: number) => `${x + Math.cos(angle) * r} ${y + Math.sin(angle) * r}`;
        return <path key={i} d={`M${at(turn, start)}L${at(turn - wide, far)}L${at(turn + wide, far)}Z`} />;
      })}
    </g>
  );
};

/** The jagged outline of an explosion or a shout. */
export const blast = (x: number, y: number, wide: number, high: number, rays = 15, seed = 'b', deep = 0.62) =>
  `${straight(
    Array.from({ length: rays * 2 }, (_, i): P => {
      const turn = ((i + scatter(`${seed}t${i}`) * 0.22) / (rays * 2)) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? deep * (1 + scatter(`${seed}i${i}`) * 0.1) : 0.86 + (scatter(`${seed}o${i}`) + 1) * 0.12;
      return [x + Math.cos(turn) * wide * r, y + Math.sin(turn) * high * r];
    }),
  )}Z`;

/** An explosion in three layers. */
export const Blast: FC<{ x: number; y: number; wide: number; high: number; at?: number; colors?: [string, string, string]; seed?: string }> = ({ x, y, wide, high, at, colors: layers = ['#e8252b', '#ff8a00', '#ffe14a'], seed = 'b' }) => {
  const colors = useColors();
  const { now } = useScene();
  const amount = at === undefined ? 1 : arrive(now, at, 0.28);
  if (amount <= 0) return null;
  const beat = `${seed}${Math.floor(now * 8) % 3}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${amount}) translate(${-x} ${-y})`}>
      {[1, 0.8, 0.56].map((share, i) => (
        <path key={share} d={blast(x, y, wide * share, high * share, 17, beat, 0.68)} fill={layers[i]} stroke={i ? 'none' : colors.ink} strokeWidth={12} strokeLinejoin="round" />
      ))}
    </g>
  );
};

/** A sound: slanted letters with a black edge and a hard side, e.g. BUMM! */
export const Sound: FC<{ text: string; x: number; y: number; width: number; turn?: number; color?: string; at?: number; side?: string }> = ({ text, x, y, width, turn = -8, color, at, side }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const size = width / useTextWidth(show(text), style.title, 400);
  const amount = at === undefined ? 1 : arrive(now, at, 0.25);
  if (amount <= 0) return null;
  const depth = Math.round(size * 0.085);
  const layer = (fill: string, stroke: string, thick: number, off = 0) => (
    <text x={off} y={off} textAnchor="middle" dominantBaseline="central" fontFamily={style.title} fontSize={size} fill={fill} stroke={stroke} strokeWidth={thick} strokeLinejoin="round" paintOrder="stroke">
      {show(text)}
    </text>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${amount}) skewX(-6)`}>
      {layer(colors.ink, colors.ink, size * 0.2, depth)}
      {layer(side ?? colors.second, side ?? colors.second, size * 0.03, depth * 0.55)}
      {layer(color ?? colors.accent, colors.ink, size * 0.12)}
    </g>
  );
};

/** The narrator's box: heavy words on a coloured plate, set to a width. */
export const Plate: FC<{ text: string; y: number; x?: number; width: number; color?: string; ink?: string; turn?: number; at?: number }> = ({ text, y, x, width, color, ink, turn = 0, at }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const frame = useVideoConfig();
  const { now } = useScene();
  const size = width / (useTextWidth(show(text), style.title, 400) + 0.5);
  const amount = at === undefined ? 1 : arrive(now, at, 0.28);
  if (amount <= 0) return null;
  return <div style={{ position: 'absolute', left: x ?? frame.width / 2, top: y, transform: `translate(-50%, 0) rotate(${turn}deg) scale(${amount})`, background: color ?? colors.accent, color: ink ?? colors.ink, border: `10px solid ${colors.ink}`, boxShadow: `12px 12px 0 ${colors.ink}`, fontFamily: style.title, fontSize: size, lineHeight: 1, padding: `${size * 0.1}px ${size * 0.25}px ${size * 0.08}px`, whiteSpace: 'nowrap', letterSpacing: 0 }}>{show(text)}</div>;
};

/** A speech balloon whose tail ends at `to`. */
export const Balloon: FC<{ lines: string[]; x: number; y: number; to: P; size?: number; at?: number; shout?: boolean }> = ({ lines, x, y, to, size = 60, at, shout }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const amount = at === undefined ? 1 : arrive(now, at, 0.25);
  if (amount <= 0) return null;
  const wide = Math.max(...lines.map((line) => line.length)) * size * 0.29 + size * 0.9;
  const high = lines.length * size * 0.62 + size * 0.75;
  const turn = Math.atan2(to[1] - y, to[0] - x);
  const root = (off: number): P => [x + Math.cos(turn + off) * wide * 0.8, y + Math.sin(turn + off) * high * 0.8];
  const body = shout ? blast(x, y, wide * 1.32, high * 1.5, 14, lines[0], 0.76) : `M${x - wide} ${y}a${wide} ${high} 0 1 0 ${wide * 2} 0a${wide} ${high} 0 1 0 ${-wide * 2} 0Z`;
  const tail = `${straight([root(-0.22), to, root(0.22)])}Z`;
  return (
    <g transform={`translate(${to[0]} ${to[1]}) scale(${amount}) translate(${-to[0]} ${-to[1]})`} strokeLinejoin="round">
      <path d={body} fill="#fff" stroke={colors.ink} strokeWidth={18} />
      <path d={tail} fill="#fff" stroke={colors.ink} strokeWidth={18} />
      <path d={body} fill="#fff" />
      <path d={tail} fill="#fff" />
      {lines.map((line, i) => (
        <text key={line} x={x} y={y + (i - (lines.length - 1) / 2) * size * 1.08} textAnchor="middle" dominantBaseline="central" fontFamily={style.title} fontSize={size} fill={colors.ink}>
          {show(line)}
        </text>
      ))}
    </g>
  );
};

/** Fire, `wide` across at its foot and `high` tall, alive at 10 pictures a second. */
export const Fire: FC<{ x: number; y: number; wide: number; high: number; seed?: string }> = ({ x, y, wide, high, seed = 'f' }) => {
  const colors = useColors();
  const { now } = useScene();
  const beat = Math.floor(now * 10);
  const flame = (share: number, tag: string) => {
    const tongues = 5;
    const points: P[] = [[x - (wide * share) / 2, y]];
    for (let i = 0; i < tongues; i++) {
      const middle = 1 - Math.abs(i - 2) / 2.7;
      const across = (i + 0.5) / tongues - 0.5;
      const tip = high * share * middle * (0.88 + scatter(`${seed}${tag}${i}${beat}`) * 0.13);
      points.push([x + (across - 0.09) * wide * share * 1.12, y - tip * 0.5]);
      points.push([x + across * wide * share + scatter(`${seed}x${i}${beat}`) * wide * 0.035, y - tip]);
      points.push([x + (across + 0.085) * wide * share * 1.12, y - tip * 0.42]);
    }
    points.push([x + (wide * share) / 2, y]);
    return `${smooth(points)}Q${x} ${y + wide * 0.12 * share} ${x - (wide * share) / 2} ${y}Z`;
  };
  return (
    <g strokeLinejoin="round">
      <path d={flame(1, 'a')} fill="#e8252b" stroke={colors.ink} strokeWidth={12} />
      <path d={flame(0.76, 'b')} fill="#ff8a00" />
      <path d={flame(0.5, 'c')} fill="#ffe14a" />
    </g>
  );
};
