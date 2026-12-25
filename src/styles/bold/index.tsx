import type { CSSProperties, FC, ReactNode } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { useColors, useScene, useShown, useStyle, useVideo } from '../../engine/context';
import { useTextWidth } from '../../engine/measure';
import { arrive, mix, travel } from '../../engine/motion';
import type { Colors } from '../../engine/style';

/* Bold type: the words are the picture. One flat colour, letters as large as the frame takes, and a hit on every word. */

type Ink = keyof Colors;

/** A flat colour that can change at a moment: the new one shuts over the old like a door. */
export const Ground: FC<{ color?: Ink; then?: { color: Ink; at: number; from?: 'bottom' | 'top' | 'left' | 'right' }[]; children?: ReactNode }> = ({ color = 'paper', then = [], children }) => {
  const colors = useColors();
  const { now } = useScene();
  return (
    <AbsoluteFill style={{ background: colors[color], overflow: 'hidden' }}>
      {then.map(({ color: next, at, from = 'bottom' }, i) => {
        const left = (1 - arrive(now, at, 0.32)) * 100;
        const inset = { bottom: `${left}% 0 0 0`, top: `0 0 ${left}% 0`, left: `0 ${left}% 0 0`, right: `0 0 0 ${left}%` }[from];
        return now >= at && <AbsoluteFill key={i} style={{ background: colors[next], clipPath: `inset(${inset})` }} />;
      })}
      {children}
    </AbsoluteFill>
  );
};

/** A line of type set to an exact width: short words get huge. `tall` stretches it upwards, up to that many times.
 *  `like`: the text to size it by, for one that changes. */
export const Fit: FC<{ text: string; like?: string; width?: number; y: number; x?: number; color?: Ink; at?: number; until?: number; how?: 'slam' | 'rise' | 'left' | 'right' | 'none'; font?: 'title' | 'text'; tall?: number; max?: number; turn?: number; style?: CSSProperties }> = ({ text, like, width, y, x, color = 'ink', at, until, how = 'slam', font = 'title', tall = 1, max = 2000, turn = 0, style: more }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const frame = useVideoConfig();
  const words = show(text);
  const weight = font === 'title' ? style.titleWeight : 900;
  const wide = width ?? frame.width * 0.88;
  const size = Math.min(max, wide / useTextWidth(like ?? words, style[font], weight));
  const amount = at === undefined || how === 'none' ? 1 : arrive(now, at, 0.28);
  const gone = until === undefined ? 0 : arrive(now, until, 0.2);
  if ((at !== undefined && now < at) || gone >= 1) return null;
  const away = 1 - amount;
  const move = how === 'slam' ? `scale(${1 + away * 0.7})` : how === 'rise' ? `translateY(${away * size}px)` : how === 'left' ? `translateX(${-away * frame.width}px)` : how === 'right' ? `translateX(${away * frame.width}px)` : '';
  return (
    <div style={{ position: 'absolute', left: x ?? frame.width / 2, top: y, width: 0, height: size * tall, display: 'flex', justifyContent: 'center', opacity: (how === 'slam' ? Math.min(1, amount * 3) : 1) * (1 - gone) }}>
      <div style={{ transform: `${move} rotate(${turn}deg) scaleY(${tall})`, transformOrigin: '50% 0', fontFamily: style[font], fontWeight: weight, fontSize: size, lineHeight: 1, letterSpacing: '-0.01em', whiteSpace: 'nowrap', color: colors[color], ...more }}>{words}</div>
    </div>
  );
};

/** A counter in the same huge type: it runs to its number. */
export const Count: FC<{ to: number; from?: number; at: number; length?: number; after?: string } & Omit<Parameters<typeof Fit>[0], 'text' | 'like' | 'at'>> = ({ to, from = 0, at, length = 0.9, after = '', ...rest }) => {
  const { now } = useScene();
  const { spec } = useVideo();
  const value = Math.round(mix(from, to, travel(now, at, at + length)));
  const written = (amount: number) => `${new Intl.NumberFormat(spec.lang === 'en' ? 'en' : 'ru').format(amount)}${after}`;
  return <Fit {...rest} how="none" text={written(value)} like={written(to)} />;
};

/** A block of colour with words in it, a little askew. */
export const Slab: FC<{ text: string; x?: number; y: number; size?: number; color?: Ink; ink?: Ink; at?: number; turn?: number }> = ({ text, x, y, size = 64, color = 'ink', ink = 'accent', at, turn = -2 }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const { width } = useVideoConfig();
  const amount = at === undefined ? 1 : arrive(now, at, 0.3);
  if (amount <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x ?? width / 2, top: y, transform: `translateX(-50%) rotate(${turn}deg)`, clipPath: `inset(-5% ${(1 - amount) * 100}% -5% 0)`, background: colors[color], color: colors[ink], fontFamily: style.text, fontWeight: 900, fontSize: size, lineHeight: 1.1, padding: `${size * 0.3}px ${size * 0.5}px ${size * 0.34}px`, whiteSpace: 'nowrap' }}>
      {show(text)}
    </div>
  );
};

/** A field of squares, `on` of them in another colour: how much of a whole something is. */
export const Squares: FC<{ count: number; on: number; columns: number; x: number; y: number; width: number; at?: number; length?: number; color?: Ink; onColor?: Ink; gap?: number }> = ({ count, on, columns, x, y, width, at, length = 1, color = 'soft', onColor = 'accent', gap = 0.22 }) => {
  const colors = useColors();
  const { now } = useScene();
  const step = width / columns;
  const lit = at === undefined ? on : Math.round(on * travel(now, at, at + length));
  return (
    <svg style={{ position: 'absolute', left: x, top: y }} width={width} height={step * Math.ceil(count / columns)}>
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} x={(i % columns) * step} y={Math.floor(i / columns) * step} width={step * (1 - gap)} height={step * (1 - gap)} fill={i < lit ? colors[onColor] : colors[color]} />
      ))}
    </svg>
  );
};
