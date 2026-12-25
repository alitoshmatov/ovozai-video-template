import { useId, type CSSProperties, type FC, type ReactNode } from 'react';
import { useVideoConfig } from 'remotion';
import { useScene } from './context';
import { arrive, travel } from './motion';

/* Drawing in code: an SVG as large as the frame, and lines that draw themselves. */

/** An SVG over the whole frame, in the frame's own pixels. */
export const Drawing: FC<{ children: ReactNode; style?: CSSProperties }> = ({ children, style }) => {
  const { width, height } = useVideoConfig();
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style }}>
      {children}
    </svg>
  );
};

export type StrokeProps = {
  d: string;
  at?: number; // when it starts to be drawn; left out: it's there from the start
  length?: number; // seconds it takes
  until?: number; // when it's gone
  color?: string;
  width?: number;
  dash?: string; // "20 14": a dashed line
  fill?: string; // appears as the line closes
  opacity?: number;
  cap?: 'round' | 'butt' | 'square';
};

/** A line that draws itself. */
export const Stroke: FC<StrokeProps> = ({ d, at, length = 0.6, until, color = '#fff', width = 8, dash, fill, opacity = 1, cap = 'round' }) => {
  const { now } = useScene();
  const id = useId();
  const drawn = at === undefined ? 1 : travel(now, at, at + length);
  const gone = until === undefined ? 0 : arrive(now, until, 0.25);
  if (drawn <= 0 || gone >= 1) return null;
  const line = { d, stroke: color, strokeWidth: width, strokeLinecap: cap, strokeLinejoin: 'round' as const, fill: 'none' };
  const partly = drawn < 1 ? { pathLength: 1, strokeDasharray: '1 1.1', strokeDashoffset: 1 - drawn } : {};
  return (
    <g opacity={opacity * (1 - gone)}>
      {fill && <path d={d} fill={fill} opacity={at === undefined ? 1 : travel(now, at + length * 0.55, at + length)} />}
      {dash && drawn < 1 ? (
        <>
          <mask id={id} maskUnits="userSpaceOnUse" x={-200} y={-200} width={4000} height={4000}>
            <path {...line} {...partly} stroke="#fff" strokeWidth={width * 2.5} />
          </mask>
          <path {...line} strokeDasharray={dash} mask={`url(#${id})`} />
        </>
      ) : (
        <path {...line} strokeDasharray={dash} {...(dash ? {} : partly)} />
      )}
    </g>
  );
};

/** Shows what's inside only from one moment to another: one headline, then a different one. Works round anything. */
export const During: FC<{ from?: number; until?: number; children: ReactNode }> = ({ from = -Infinity, until = Infinity, children }) => {
  const { now } = useScene();
  return now >= from && now < until ? <>{children}</> : null;
};

/** Moves what's inside: in from somewhere, or popping up, at its moment. */
export const Enter: FC<{ at?: number; from?: 'pop' | 'left' | 'right' | 'top' | 'bottom' | 'fade' | 'drop'; far?: number; length?: number; x?: number; y?: number; children: ReactNode }> = ({ at, from = 'pop', far = 300, length = 0.45, x = 0, y = 0, children }) => {
  const { now } = useScene();
  const amount = at === undefined ? 1 : arrive(now, at, length);
  if (amount <= 0) return null;
  const away = (1 - amount) * far;
  const spring = from === 'pop' && amount < 1 ? 1 + Math.sin(amount * Math.PI) * 0.12 : 1;
  const move = from === 'left' ? `translate(${-away} 0)` : from === 'right' ? `translate(${away} 0)` : from === 'top' ? `translate(0 ${-away})` : from === 'bottom' ? `translate(0 ${away})` : '';
  const scale = from === 'pop' ? amount * spring : from === 'drop' ? 1 + (1 - amount) * 0.9 : 1;
  return (
    <g transform={`translate(${x} ${y}) ${move} scale(${scale})`} opacity={from === 'pop' ? 1 : Math.min(1, amount * 2.5)}>
      {children}
    </g>
  );
};
