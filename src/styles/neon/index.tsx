import { useId, type FC, type ReactNode } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { useColors, useScene, useShown, useStyle } from '../../engine/context';
import { useTextWidth } from '../../engine/measure';
import { scatter } from '../../engine/motion';

/* Neon: signs of bent glass on a brick wall at night. A tube is a white-hot core, its colour round it, and wide faint
 * strokes for the glow; no blur filters, they are slow. A sign flickers when it's switched on. */

/** The wall. `lamps` are the signs' lights on it: where, how far, which colour, and how bright (0–1). */
export const Wall: FC<{ children?: ReactNode; lamps?: { x: number; y: number; r: number; color: string; on?: number }[] }> = ({ children, lamps = [] }) => {
  const colors = useColors();
  const { width, height } = useVideoConfig();
  const id = useId();
  const [w, h] = [148, 58];
  const rows = Math.ceil(height / h);
  return (
    <AbsoluteFill style={{ background: '#0a0516', overflow: 'hidden' }}>
      <svg width={width} height={height} style={{ position: 'absolute' }}>
        {Array.from({ length: rows }, (_, j) =>
          Array.from({ length: Math.ceil(width / w) + 1 }, (_, i) => {
            const tone = scatter(`b${i}-${j}`);
            return <rect key={`${i}-${j}`} x={(i - (j % 2) / 2) * w + 3} y={j * h + 3} width={w - 6} height={h - 6} rx={4} fill={tone > 0.45 ? '#3a2450' : tone < -0.5 ? '#251438' : '#2f1c45'} />;
          }),
        )}
        {lamps.map((lamp, i) => (
          <g key={i} style={{ mixBlendMode: 'screen' }}>
            <radialGradient id={`${id}${i}`}>
              <stop offset="0" stopColor={lamp.color} stopOpacity={0.62 * (lamp.on ?? 1)} />
              <stop offset="0.45" stopColor={lamp.color} stopOpacity={0.24 * (lamp.on ?? 1)} />
              <stop offset="1" stopColor={lamp.color} stopOpacity={0} />
            </radialGradient>
            <circle cx={lamp.x} cy={lamp.y} r={lamp.r} fill={`url(#${id}${i})`} />
          </g>
        ))}
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 66% at 50% 46%, transparent 40%, ${colors.paper}e6)` }} />
      {children}
    </AbsoluteFill>
  );
};

/** How bright a sign is: dark, two or three blinks as it's switched on, then steady with a slight hum. */
export function glow(now: number, at?: number, seed = 'n') {
  if (at === undefined) return 0.96 + Math.sin(now * 31) * 0.02;
  const age = now - at;
  if (age < 0) return 0;
  if (age < 0.5) return scatter(`${seed}${Math.floor(age * 18)}`) > 0.1 - age ? 1 : 0.12;
  return 0.96 + Math.sin(now * 31) * 0.02;
}

const LAYERS: [number, number][] = [[7.5, 0.07], [4.6, 0.12], [2.7, 0.24]]; // how wide next to the tube, how strong

/** A bent tube: any path. Dark glass until `at`. */
export const Tube: FC<{ d: string; color?: string; width?: number; at?: number; seed?: string; opacity?: number }> = ({ d, color, width = 13, at, seed = d.slice(0, 8), opacity = 1 }) => {
  const colors = useColors();
  const { now } = useScene();
  const on = glow(now, at, seed);
  const ink = color ?? colors.accent;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={opacity}>
      <path d={d} transform="translate(8 13)" stroke="#05020d" strokeWidth={width} opacity={0.55} />
      <path d={d} stroke="#5a4775" strokeWidth={width * 0.8} opacity={1 - on * 0.9} />
      {on > 0 && (
        <g opacity={on}>
          {LAYERS.map(([wide, strong]) => (
            <path key={wide} d={d} stroke={ink} strokeWidth={width * wide} opacity={strong} />
          ))}
          <path d={d} stroke={ink} strokeWidth={width * 1.15} />
          <path d={d} stroke="#fff" strokeWidth={width * 0.44} opacity={0.94} />
        </g>
      )}
    </g>
  );
};

/** The metal clips that hold a sign on the wall. */
export const Clips: FC<{ at: [number, number][] }> = ({ at }) => (
  <g>
    {at.map(([x, y]) => (
      <g key={`${x}-${y}`}>
        <rect x={x - 9} y={y - 15} width={18} height={30} rx={5} fill="#0b0616" stroke="#6e5b8c" strokeWidth={3} />
      </g>
    ))}
  </g>
);

/** A word in neon, set to a width. One line in each. */
export const Sign: FC<{ text: string; y: number; width: number; x?: number; color?: string; at?: number }> = ({ text, y, width, x, color, at }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const frame = useVideoConfig();
  const size = width / useTextWidth(show(text), style.title, 400);
  const on = glow(now, at, text);
  const ink = color ?? colors.accent;
  const word = (fill: string, stroke: string, thick: number, opacity = 1) => (
    <text textAnchor="middle" fontFamily={style.title} fontWeight={400} fontSize={size} fill={fill} stroke={stroke} strokeWidth={thick} strokeLinejoin="round" opacity={opacity}>
      {show(text)}
    </text>
  );
  return (
    <g transform={`translate(${x ?? frame.width / 2} ${y})`}>
      <g transform="translate(8 14)">{word('#05020d', '#05020d', 2, 0.6)}</g>
      {word('#5a4775', '#5a4775', 1, 1 - on * 0.9)}
      {on > 0 && (
        <g opacity={on}>
          {word('none', ink, size * 0.62, 0.07)}
          {word('none', ink, size * 0.36, 0.13)}
          {word('none', ink, size * 0.19, 0.27)}
          {word(ink, ink, size * 0.05)}
          {word('#fff', 'none', 0, 0.93)}
        </g>
      )}
    </g>
  );
};

/** A whole-frame drawing for tubes and signs. */
export const Board: FC<{ children: ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (
    <svg width={width} height={height} style={{ position: 'absolute', overflow: 'visible' }}>
      {children}
    </svg>
  );
};
