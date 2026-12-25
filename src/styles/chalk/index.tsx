import type { CSSProperties, FC, ReactNode } from 'react';
import { AbsoluteFill, staticFile, useVideoConfig } from 'remotion';
import { useColors, useScene, useShown, useStyle } from '../../engine/context';
import { Drawing, Stroke, type StrokeProps } from '../../engine/draw';
import { scatter, steady } from '../../engine/motion';
import { between, ring, shaky, smooth, type P } from '../../engine/shapes';

/* Chalkboard: everything is written or drawn on one board while the voice says it. */

/** The board with its smudges and ledge. The bites of the chalk come from a texture laid over everything inside. */
export const Board: FC<{ children?: ReactNode; ledge?: boolean }> = ({ children, ledge = true }) => {
  const colors = useColors();
  const { width, height } = useVideoConfig();
  const smudges = Array.from({ length: 9 }, (_, i) => {
    const [x, y, w] = [scatter(`sx${i}`) * 100, scatter(`sy${i}`) * 100, 26 + scatter(`sw${i}`) * 40];
    return `radial-gradient(ellipse ${w}% ${w * 0.28}% at ${x}% ${y}%, rgba(255,255,255,${0.035 + scatter(`sa${i}`) * 0.045}), transparent)`;
  }).join(',');
  return (
    <AbsoluteFill style={{ background: colors.paper }}>
      <AbsoluteFill style={{ backgroundImage: `${smudges}, radial-gradient(ellipse 85% 70% at 50% 42%, rgba(255,255,255,0.06), transparent 60%, rgba(0,0,0,0.38))` }} />
      {children}
      <AbsoluteFill style={{ background: colors.paper, maskImage: `url(${staticFile('textures/chalk-bites.png')})`, WebkitMaskImage: `url(${staticFile('textures/chalk-bites.png')})`, maskSize: '512px' }} />
      {ledge && (
        <Drawing>
          <rect x={0} y={height - 118} width={width} height={118} fill="#8a5a34" />
          <rect x={0} y={height - 118} width={width} height={16} fill="#b27a4a" />
          <rect x={0} y={height - 102} width={width} height={10} fill="#5f3b20" />
          {[
            [0.12, 120, '#f4f3ea'],
            [0.27, 84, colors.accent],
            [0.38, 104, colors.second],
          ].map(([x, length, color], i) => (
            <rect key={i} x={width * Number(x)} y={height - 138 + (i % 2) * 4} width={Number(length)} height={24} rx={7} fill={String(color)} />
          ))}
          <rect x={width * 0.72} y={height - 168} width={190} height={34} rx={5} fill="#c9a06b" />
          <rect x={width * 0.72} y={height - 136} width={190} height={24} fill="#2c2f33" />
        </Drawing>
      )}
    </AbsoluteFill>
  );
};

/** A chalk line: a soft dusty edge and the line itself. */
export const Chalk: FC<StrokeProps> = ({ color, width = 9, ...rest }) => {
  const colors = useColors();
  return (
    <>
      <Stroke {...rest} fill={undefined} color={color ?? colors.ink} width={width * 1.9} opacity={0.13} />
      <Stroke {...rest} color={color ?? colors.ink} width={width} opacity={0.94} />
    </>
  );
};

/** A straight chalk line by hand, through as many points as you like. */
export const Line: FC<{ points: P[]; seed?: string } & Omit<StrokeProps, 'd'>> = ({ points, seed = 'line', ...rest }) => <Chalk {...rest} d={smooth(shaky(between(points, 90), 3, `${seed}${points[0]}`))} />;

/** A circle by hand: it closes a little past where it began. */
export const Circle: FC<{ x: number; y: number; r: number; ry?: number; seed?: string } & Omit<StrokeProps, 'd'>> = ({ x, y, r, ry, seed = 'o', ...rest }) => (
  <Chalk {...rest} d={smooth(shaky(ring(x, y, r, ry, -0.27, 0.76), Math.min(5, r * 0.03), `${seed}${x}${y}`))} />
);

/** An area filled with slanted chalk strokes. `inside` is the path that keeps them in. */
export const Hatch: FC<{ id: string; inside: string; x: number; y: number; width: number; height: number; gap?: number; line?: number } & Omit<StrokeProps, 'd' | 'width'>> = ({ id, inside, x, y, width, height, gap = 26, line = 13, ...rest }) => {
  const points: P[] = [];
  for (let i = 0; i * gap < width + height; i++) {
    const [a, b]: P[] = [
      [x + i * gap, y],
      [x + i * gap - height, y + height],
    ];
    points.push(...(i % 2 ? [b, a] : [a, b]));
  }
  return (
    <>
      <clipPath id={id}>
        <path d={inside} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <Stroke {...rest} d={smooth(shaky(points, 5, id))} width={line} opacity={rest.opacity ?? 0.5} />
      </g>
    </>
  );
};

/** Words written on the board from left to right. `x` is their middle, unless `align` says otherwise; `y` is the top. */
export const Write: FC<{ text: string; x?: number; y: number; size?: number; at?: number; length?: number; color?: string; title?: boolean; align?: 'left' | 'center' | 'right'; turn?: number; style?: CSSProperties }> = ({ text, x, y, size = 90, at, length, color, title = false, align = 'center', turn = 0, style: more }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { width } = useVideoConfig();
  const { now } = useScene();
  const amount = at === undefined ? 1 : steady(now, at, at + (length ?? Math.max(0.35, text.length * 0.045)));
  if (amount <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x ?? width / 2,
        top: y,
        transform: `translateX(${align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0'}) rotate(${turn}deg)`,
        clipPath: amount < 1 ? `inset(-20% ${(1 - amount) * 100}% -20% -5%)` : undefined,
        fontFamily: title ? style.title : style.text,
        fontWeight: title ? 700 : 400,
        fontSize: size,
        lineHeight: 1.02,
        whiteSpace: 'pre',
        textAlign: align,
        color: color ?? colors.ink,
        textShadow: `0 0 ${size * 0.12}px ${color ?? colors.ink}44`,
        ...more,
      }}
    >
      {show(text)}
    </div>
  );
};

/** A tick for the right answer. */
export const Tick: FC<{ x: number; y: number; size?: number; at?: number; color?: string }> = ({ x, y, size = 100, at, color }) => {
  const colors = useColors();
  return <Line points={[[x - size * 0.5, y], [x - size * 0.12, y + size * 0.38], [x + size * 0.6, y - size * 0.55]]} at={at} length={0.35} width={size * 0.16} color={color ?? colors.accent} seed="tick" />;
};
