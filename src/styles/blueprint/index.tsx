import { useId, type FC, type ReactNode } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { useColors, useScene, useShown, useStyle } from '../../engine/context';
import { Stroke, type StrokeProps } from '../../engine/draw';
import { useTextWidth } from '../../engine/measure';
import { arrive, steady } from '../../engine/motion';
import { straight, type P } from '../../engine/shapes';

/* Blueprint: how a thing is built. White lines on blue paper, sections hatched, sizes and names on thin leaders. */

/** The sheet: two grids, a frame with its reference letters, and the box in the corner every drawing has. */
export const Sheet: FC<{ children?: ReactNode; title?: string; number?: string; cell?: number }> = ({ children, title, number = '01', cell = 45 }) => {
  const colors = useColors();
  const style = useStyle();
  const show = useShown();
  const { width, height } = useVideoConfig();
  const line = (size: number, alpha: number, thick: number) => `linear-gradient(rgba(190,220,255,${alpha}) ${thick}px, transparent ${thick}px) 0 0 / ${size}px ${size}px, linear-gradient(90deg, rgba(190,220,255,${alpha}) ${thick}px, transparent ${thick}px) 0 0 / ${size}px ${size}px`;
  const [cols, rows] = [6, Math.round((6 * height) / width)];
  return (
    <AbsoluteFill style={{ background: colors.paper }}>
      <AbsoluteFill style={{ background: `${line(cell, 0.09, 2)}, ${line(cell * 5, 0.17, 3)}, radial-gradient(ellipse 80% 65% at 50% 42%, rgba(120,175,255,0.32), transparent 70%, rgba(2,12,40,0.35))` }} />
      <svg width={width} height={height} style={{ position: 'absolute', fontFamily: style.text, fontWeight: 600 }} fill="none" stroke={colors.ink}>
        <rect x={26} y={26} width={width - 52} height={height - 52} strokeWidth={3} opacity={0.5} />
        <rect x={58} y={58} width={width - 116} height={height - 116} strokeWidth={5} opacity={0.75} />
        {Array.from({ length: cols }, (_, i) => (
          <text key={`c${i}`} x={58 + ((i + 0.5) * (width - 116)) / cols} y={51} fontSize={24} textAnchor="middle" fill={colors.ink} stroke="none" opacity={0.7}>
            {i + 1}
          </text>
        ))}
        {Array.from({ length: rows }, (_, i) => (
          <text key={`r${i}`} x={42} y={58 + ((i + 0.5) * (height - 116)) / rows} fontSize={24} textAnchor="middle" fill={colors.ink} stroke="none" opacity={0.7}>
            {String.fromCharCode(65 + i)}
          </text>
        ))}
        {title && (
          <g transform={`translate(${width - 58 - 430} ${height - 58 - 124})`}>
            <rect width={430} height={124} strokeWidth={4} fill={colors.paper} opacity={0.9} />
            <path d="M0 62H430M290 62V124" strokeWidth={3} opacity={0.8} />
            <g fill={colors.ink} stroke="none" fontSize={30}>
              <text x={20} y={42}>{show(title)}</text>
              <text x={20} y={104} fontSize={26} opacity={0.75}>M 1 : 1</text>
              <text x={310} y={104}>№ {number}</text>
            </g>
          </g>
        )}
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** A drawn line. The thick one is for the part we talk about; `thin` for everything round it. */
export const Draft: FC<StrokeProps & { thin?: boolean }> = ({ color, width, thin, ...rest }) => {
  const colors = useColors();
  return <Stroke cap="butt" {...rest} color={color ?? colors.ink} width={width ?? (thin ? 3.5 : 6.5)} opacity={rest.opacity ?? (thin ? 0.75 : 1)} />;
};

/** The hatching of a part that is cut through. `d` is the part's outline. */
export const Cut: FC<{ d: string; color?: string; gap?: number; turn?: number; fill?: string; opacity?: number }> = ({ d, color, gap = 20, turn = 45, fill, opacity = 0.55 }) => {
  const colors = useColors();
  const id = useId();
  return (
    <>
      <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform={`rotate(${turn})`}>
        <line x1={0} x2={0} y1={0} y2={gap} stroke={color ?? colors.soft} strokeWidth={4} />
      </pattern>
      <path d={d} fill={fill ?? colors.paper} fillRule="evenodd" />
      <path d={d} fill={`url(#${id})`} fillRule="evenodd" opacity={opacity} />
    </>
  );
};

const Arrowhead: FC<{ at: P; turn: number; color: string }> = ({ at, turn, color }) => <path d="M0 0L-24 -8L-24 8Z" transform={`translate(${at[0]} ${at[1]}) rotate(${turn})`} fill={color} />;

/** A size: a line with an arrow at each end and the number in its middle. */
export const Size: FC<{ from: P; to: P; text: string; at?: number; color?: string; size?: number }> = ({ from, to, text, at, color, size = 40 }) => {
  const colors = useColors();
  const style = useStyle();
  const show = useShown();
  const { now } = useScene();
  const amount = at === undefined ? 1 : arrive(now, at, 0.4);
  if (amount <= 0) return null;
  const ink = color ?? colors.accent;
  const [cx, cy] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const end = (point: P): P => [cx + (point[0] - cx) * amount, cy + (point[1] - cy) * amount];
  const turn = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  const upright = Math.abs(Math.abs(turn) - 90) < 1;
  const wide = show(text).length * size * 0.6 + 28;
  return (
    <g>
      <path d={straight([end(from), end(to)])} stroke={ink} strokeWidth={4} />
      <Arrowhead at={end(from)} turn={turn + 180} color={ink} />
      <Arrowhead at={end(to)} turn={turn} color={ink} />
      <g transform={`translate(${cx} ${cy})${upright ? ' rotate(-90)' : ''}`}>
        <rect x={-wide / 2} y={-size * 0.62} width={wide} height={size * 1.24} fill={colors.paper} />
        <text fontFamily={style.text} fontWeight={600} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={ink}>
          {show(text)}
        </text>
      </g>
    </g>
  );
};

/** A part's name, on a leader that starts at the part. The text sits at the leader's other end. */
export const Name: FC<{ part: P; to: P; text: string; at?: number; until?: number; color?: string; size?: number }> = ({ part, to, text, at, until, color, size = 42 }) => {
  const colors = useColors();
  const style = useStyle();
  const show = useShown();
  const { now } = useScene();
  if (at !== undefined && now < at) return null;
  if (until !== undefined && now >= until) return null;
  const ink = color ?? colors.accent;
  const right = to[0] >= part[0];
  const words = show(text);
  const said = at === undefined ? words.length : Math.ceil(words.length * steady(now, at + 0.25, at + 0.6));
  const long = words.length * size * 0.61;
  return (
    <g>
      <Stroke d={straight([part, to, [to[0] + (right ? long : -long), to[1]]])} at={at} length={0.35} color={ink} width={4} />
      <circle cx={part[0]} cy={part[1]} r={9} fill={ink} />
      <text x={to[0] + (right ? 6 : -6)} y={to[1] - 14} textAnchor={right ? 'start' : 'end'} fontFamily={style.text} fontWeight={600} fontSize={size} fill={ink}>
        {words.slice(0, said)}
      </text>
    </g>
  );
};

/** The drawing's heading: condensed capitals, set to a width, with a small line above. */
export const Heading: FC<{ lines: string[]; over?: string; y?: number; width?: number; at?: number }> = ({ lines, over, y = 232, width = 900, at }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const text = lines.map(show).join('\n');
  const size = width / useTextWidth(text, style.title, 700);
  const amount = at === undefined ? 1 : steady(now, at, at + 0.5);
  return (
    <div style={{ position: 'absolute', left: 90, top: y, clipPath: amount < 1 ? `inset(0 ${(1 - amount) * 100}% 0 0)` : undefined, color: colors.ink, whiteSpace: 'pre' }}>
      {over && <div style={{ fontFamily: style.text, fontWeight: 600, fontSize: 34, color: colors.accent, letterSpacing: '0.12em', marginBottom: 8 }}>{show(over)}</div>}
      <div style={{ fontFamily: style.title, fontWeight: 700, fontSize: size, lineHeight: 1.1 }}>{text}</div>
    </div>
  );
};
