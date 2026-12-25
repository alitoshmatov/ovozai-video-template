import type { CSSProperties, FC, ReactNode } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { useColors, useScene, useShown, useStyle } from '../../engine/context';
import { Stroke } from '../../engine/draw';
import { useTextWidth } from '../../engine/measure';
import { arrive, steady } from '../../engine/motion';
import { between, shaky, smooth, straight, type P } from '../../engine/shapes';

/* Doodle: a thick marker in a school notebook. Lines tremble a little, and colour never quite stays inside them. */

/** A notebook page: blue lines, a red margin, holes along the edge. */
export const Page: FC<{ children?: ReactNode; lines?: number; holes?: boolean }> = ({ children, lines = 74, holes = true }) => {
  const colors = useColors();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: colors.paper }}>
      <svg width={width} height={height} style={{ position: 'absolute' }}>
        {Array.from({ length: Math.ceil(height / lines) }, (_, i) => (
          <line key={i} x1={0} x2={width} y1={(i + 1) * lines} y2={(i + 1) * lines} stroke="#9fc3ea" strokeWidth={2.5} opacity={0.6} />
        ))}
        <line x1={112} x2={112} y1={0} y2={height} stroke="#ff8f8f" strokeWidth={3.5} opacity={0.8} />
        {holes && [0.12, 0.5, 0.88].map((y) => <circle key={y} cx={50} cy={height * y} r={24} fill="#d9d5c8" stroke="#c4bfae" strokeWidth={3} />)}
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** Which of three slightly different drawings to show: hand-drawn films tremble like this, a few times a second. */
export const useTremble = (perSecond = 5) => Math.floor(useScene().now * perSecond) % 3;

/** A shape by marker. `points` are its corners (or many points of a curve, with `curved`); the colour sits a little off. */
export const Marker: FC<{ points: P[]; curved?: boolean; closed?: boolean; fill?: string; color?: string; width?: number; at?: number; length?: number; until?: number; seed?: string; shake?: number; off?: P; dash?: string }> = ({ points, curved = false, closed = false, fill, color, width = 11, at, length = 0.4, until, seed = 'm', shake = 3, off = [9, 9], dash }) => {
  const colors = useColors();
  const tremble = useTremble();
  const { now } = useScene();
  const corners = closed ? [...points, points[0]] : points;
  const line = shaky(curved ? corners : between(corners, 110), shake, `${seed}${tremble}`);
  if (closed) line[line.length - 1] = line[0];
  const draw = curved ? smooth : straight;
  const d = draw(line);
  const filled = at === undefined ? 1 : arrive(now, at + length * 0.7, 0.25);
  const gone = until !== undefined && now >= until;
  if (gone) return null;
  return (
    <>
      {fill && filled > 0 && <path d={draw(shaky(curved ? corners : between(corners, 110), shake, `${seed}f`))} fill={fill} transform={`translate(${off[0]} ${off[1]})`} opacity={filled} />}
      <Stroke d={d} at={at} length={length} color={color ?? colors.ink} width={width} dash={dash} />
    </>
  );
};

/** Handwriting, letter by letter if it has a moment. `fit` sets it to a width instead of a size. */
export const Hand: FC<{ text: string; x?: number; y: number; size?: number; fit?: number; color?: string; at?: number; length?: number; turn?: number; align?: 'left' | 'center' | 'right'; under?: string; style?: CSSProperties }> = ({ text, x, y, size: given = 90, fit, color, at, length, turn = 0, align = 'center', under, style: more }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const { width } = useVideoConfig();
  const wide = useTextWidth(show(text), style.title, 800);
  const size = fit ? fit / wide : given;
  const letters = [...show(text)];
  const said = at === undefined ? letters.length : Math.floor(letters.length * steady(now, at, at + (length ?? letters.length * 0.035)) + 0.001);
  if (said <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x ?? width / 2, top: y, transform: `translateX(${align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0'}) rotate(${turn}deg)`, fontFamily: style.title, fontWeight: 800, fontSize: size, lineHeight: 1.06, textAlign: align, whiteSpace: 'pre', color: color ?? colors.ink }}>
      <span style={{ background: under ? `linear-gradient(${under}, ${under}) 0 82% / 100% 34% no-repeat` : undefined, ...more }}>
        {letters.slice(0, said).join('')}
        <span style={{ opacity: 0 }}>{letters.slice(said).join('')}</span>
      </span>
    </div>
  );
};

/** Short lines flying off something: a surprise, a noise. */
export const Pops: FC<{ x: number; y: number; r?: number; rays?: number; at?: number; color?: string; from?: number; to?: number; seed?: string }> = ({ x, y, r = 90, rays = 7, at, color, from = 0, to = 1, seed = 'pop' }) => (
  <>
    {Array.from({ length: rays }, (_, i) => {
      const turn = (from + ((to - from) * i) / Math.max(1, rays - (to - from === 1 ? 0 : 1))) * Math.PI * 2;
      const [cx, cy] = [Math.cos(turn), Math.sin(turn)];
      return <Marker key={i} points={[[x + cx * r, y + cy * r], [x + cx * r * 1.45, y + cy * r * 1.45]]} color={color} at={at} length={0.15} seed={`${seed}${i}`} width={10} />;
    })}
  </>
);

/** An arrow bent by hand, from one point to another. `bend` pushes its middle aside. */
export const Arrow: FC<{ from: P; to: P; bend?: number; at?: number; color?: string; width?: number }> = ({ from, to, bend = 60, at, color, width = 11 }) => {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const far = Math.hypot(dx, dy) || 1;
  const middle: P = [(from[0] + to[0]) / 2 - (dy / far) * bend * 2, (from[1] + to[1]) / 2 + (dx / far) * bend * 2];
  const path = Array.from({ length: 9 }, (_, i): P => {
    const t = i / 8;
    const along = (a: number, b: number, c: number) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c;
    return [along(from[0], middle[0], to[0]), along(from[1], middle[1], to[1])];
  });
  const turn = Math.atan2(to[1] - middle[1], to[0] - middle[0]);
  const wing = (side: number): P => [to[0] - Math.cos(turn + side) * 46, to[1] - Math.sin(turn + side) * 46];
  return (
    <>
      <Marker curved points={path} color={color} at={at} length={0.3} width={width} seed="arrow" />
      <Marker points={[wing(0.55), to, wing(-0.55)]} color={color} at={at === undefined ? undefined : at + 0.25} length={0.15} width={width} seed="head" />
    </>
  );
};
