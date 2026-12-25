import { useLayoutEffect, useRef, type FC, type ReactNode } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { useColors, useScene, useShown, useStyle } from '../../engine/context';
import { useTextWidth } from '../../engine/measure';
import { arrive, scatter } from '../../engine/motion';

/* Pixel art: an old game. The picture is painted on a small canvas, 180 across, and blown up with hard edges, so every
 * pixel is a square of 6. Movement goes in whole pixels and about 12 pictures a second. */

export const PIXEL = 6;

/** What a painter gets: `box` fills a rectangle of whole pixels, `sprite` stamps a drawing made of letters. */
export type Pen = {
  wide: number;
  high: number;
  box: (x: number, y: number, w: number, h: number, color: string) => void;
  dot: (x: number, y: number, color: string) => void;
  /** Rows of letters, a colour for each letter; anything without a colour is left clear. */
  sprite: (rows: string[], x: number, y: number, key: Record<string, string>, size?: number) => void;
  /** Two colours mixed the old way, in a checkerboard: 0 is all `a`, 1 is all `b`. */
  blend: (x: number, y: number, w: number, h: number, a: string, b: string, share: number) => void;
  /** From one colour at the top to another at the bottom, in dithered bands. */
  sky: (y: number, h: number, colors: string[]) => void;
  /** A filled shape: for every row its left and right edge. */
  rows: (y: number, h: number, edges: (row: number) => [number, number] | null, color: string | ((row: number) => string)) => void;
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export const Pixels: FC<{ paint: (pen: Pen, now: number) => void; fps?: number }> = ({ paint, fps = 12 }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { now } = useScene();
  const { width, height } = useVideoConfig();
  const wide = Math.ceil(width / PIXEL);
  const high = Math.ceil(height / PIXEL);
  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, wide, high);
    const box: Pen['box'] = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    const blend: Pen['blend'] = (x, y, w, h, a, b, share) => {
      box(x, y, w, h, a);
      ctx.fillStyle = b;
      const [left, top] = [Math.round(x), Math.round(y)];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (BAYER[(i % 4) + (j % 4) * 4] / 16 < share) ctx.fillRect(left + i, top + j, 1, 1);
    };
    paint(
      {
        wide,
        high,
        box,
        dot: (x, y, color) => box(x, y, 1, 1, color),
        blend,
        sprite: (rows, x, y, key, size = 1) => rows.forEach((row, j) => [...row].forEach((letter, i) => key[letter] && box(Math.round(x) + i * size, Math.round(y) + j * size, size, size, key[letter]))),
        sky: (y, h, colors) => {
          for (let j = 0; j < h; j++) {
            const place = (j / h) * (colors.length - 1);
            const i = Math.min(colors.length - 2, Math.floor(place));
            for (let x = 0; x < wide; x++) box(x, y + j, 1, 1, place - i > (BAYER[(x % 4) + (j % 4) * 4] + 0.5) / 16 ? colors[i + 1] : colors[i]);
          }
        },
        rows: (y, h, edges, color) => {
          for (let j = 0; j < h; j++) {
            const edge = edges(j);
            if (edge && edge[1] > edge[0]) box(edge[0], y + j, edge[1] - edge[0], 1, typeof color === 'string' ? color : color(j));
          }
        },
      },
      Math.floor(now * fps) / fps,
    );
  });
  return <canvas ref={canvas} width={wide} height={high} style={{ position: 'absolute', left: 0, top: 0, width: wide * PIXEL, height: high * PIXEL, imageRendering: 'pixelated' }} />;
};

/** The faint lines of an old screen over everything. */
export const Screen: FC<{ children?: ReactNode }> = ({ children }) => {
  const colors = useColors();
  return (
    <AbsoluteFill style={{ background: colors.paper, overflow: 'hidden' }}>
      {children}
      <AbsoluteFill style={{ background: `repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0 2px, transparent 2px ${PIXEL}px)` }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 82% 74% at 50% 47%, transparent 62%, rgba(0,0,0,0.45))' }} />
    </AbsoluteFill>
  );
};

const hard = (step: number, color: string) => [[step, 0], [-step, 0], [0, step], [0, -step], [step, step], [-step, step], [step, -step], [-step, -step], [0, step * 2], [step, step * 2], [-step, step * 2]].map(([x, y]) => `${x}px ${y}px 0 ${color}`).join(', ');

/** Letters of an arcade machine, set to a width (or a size), with a hard dark edge. */
export const Arcade: FC<{ text: string; y: number; x?: number; width?: number; size?: number; color?: string; at?: number; blink?: boolean; align?: 'left' | 'center' | 'right' }> = ({ text, y, x, width, size: given = 40, color, at, blink, align = 'center' }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const frame = useVideoConfig();
  const wide = useTextWidth(show(text), style.title, 400);
  const size = width ? width / wide : given;
  if (at !== undefined && now < at) return null;
  if (blink && Math.floor(now * 2.5) % 2) return null;
  const left = x ?? (align === 'left' ? 60 : align === 'right' ? frame.width - 60 : frame.width / 2);
  return <div style={{ position: 'absolute', left, top: y, transform: `translateX(${align === 'left' ? 0 : align === 'right' ? -100 : -50}%)`, fontFamily: style.title, fontSize: size, lineHeight: 1.1, color: color ?? colors.ink, textShadow: hard(Math.max(4, Math.round(size / 8)), '#070a22'), whiteSpace: 'nowrap' }}>{show(text)}</div>;
};

/** A window of the game: a dark box with a white border made of pixels. The text types itself in. */
export const Dialog: FC<{ text: string; y: number; width?: number; at?: number; size?: number; color?: string }> = ({ text, y, width = 940, at, size = 62, color }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const frame = useVideoConfig();
  const open = at === undefined ? 1 : arrive(now, at, 0.25);
  if (open <= 0) return null;
  const words = show(text);
  const said = at === undefined ? words.length : Math.floor((now - at - 0.2) * 26);
  const p = PIXEL;
  return (
    <div style={{ position: 'absolute', left: (frame.width - width) / 2, top: y, width, transform: `scaleY(${Math.round(open * 6) / 6})`, background: '#10163f', boxShadow: `0 ${-p}px 0 #fff, 0 ${p}px 0 #fff, ${-p}px 0 0 #fff, ${p}px 0 0 #fff, 0 ${-p * 2}px 0 #070a22, 0 ${p * 2}px 0 #070a22, ${-p * 2}px 0 0 #070a22, ${p * 2}px 0 0 #070a22`, padding: '34px 44px 40px', boxSizing: 'border-box', fontFamily: style.text, fontWeight: 500, fontSize: size, lineHeight: 1.22, color: color ?? colors.ink, whiteSpace: 'pre-wrap' }}>
      {words.slice(0, Math.max(0, said))}
      <span style={{ opacity: 0 }}>{words.slice(Math.max(0, said))}</span>
    </div>
  );
};

/** A row of blocks that fills up or runs out. `share` from 0 to 1. */
export const Bar: FC<{ share: number; x?: number; y: number; blocks?: number; color?: string; block?: number }> = ({ share, x = 60, y, blocks = 10, color, block = 42 }) => {
  const colors = useColors();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: PIXEL, padding: PIXEL, background: '#070a22', boxShadow: `0 0 0 ${PIXEL}px #fff` }}>
      {Array.from({ length: blocks }, (_, i) => (
        <div key={i} style={{ width: block, height: block, background: i < Math.round(share * blocks) ? (color ?? colors.accent) : '#2a3170', boxShadow: i < Math.round(share * blocks) ? 'inset 0 -12px 0 rgba(0,0,0,0.22), inset 0 8px 0 rgba(255,255,255,0.35)' : undefined }} />
      ))}
    </div>
  );
};

/** The same small star field each time. */
export const stars = (count: number, wide: number, high: number) => Array.from({ length: count }, (_, i) => ({ x: Math.floor((scatter(`sx${i}`) + 1) * 0.5 * wide), y: Math.floor((scatter(`sy${i}`) + 1) * 0.5 * high), big: i % 9 === 0, beat: (scatter(`sb${i}`) + 1) * 3 }));
