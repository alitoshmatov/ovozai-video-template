import type { CSSProperties, FC, ReactNode } from 'react';
import { AbsoluteFill, Img, staticFile, useVideoConfig } from 'remotion';
import { useAsset, useColors, useScene, useShown, useStyle } from '../../engine/context';
import { useTextWidth } from '../../engine/measure';
import { arrive, scatter } from '../../engine/motion';
import { Missing } from '../../scenes/parts';

/* Paper collage: old prints cut out with scissors, torn strips, tape and stamps on a sheet of paper. The pictures come
 * from OvozAI (an engraving on plain white, "cutout": true), everything else is made here. */

/** The sheet of paper underneath. `print` lays rows of dots or lines over it, like cheap printing. */
export const Table: FC<{ children?: ReactNode; color?: string; print?: 'dots' | 'rays' | 'none' }> = ({ children, color, print = 'none' }) => {
  const colors = useColors();
  return (
    <AbsoluteFill style={{ background: color ?? colors.paper, overflow: 'hidden' }}>
      {print === 'dots' && <AbsoluteFill style={{ background: `radial-gradient(circle, ${colors.ink}30 24%, transparent 27%) 0 0 / 26px 26px`, maskImage: 'linear-gradient(200deg, #000, transparent 58%)' }} />}
      {print === 'rays' && <AbsoluteFill style={{ background: `repeating-conic-gradient(from 0deg at 50% 47%, ${colors.ink}14 0 6deg, transparent 6deg 12deg)` }} />}
      {children}
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile('textures/paper.jpg')})`, backgroundSize: 768, mixBlendMode: 'multiply' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 62% at 50% 45%, transparent 62%, rgba(60,36,12,0.32))' }} />
    </AbsoluteFill>
  );
};

/** A torn edge all round, as a clip-path. The same seed tears the same way. */
export function torn(seed: string, rough = 1, steps = 26) {
  const jag = (i: string, amount: number) => scatter(`${seed}${i}`) * amount * rough;
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) points.push(`${(i / steps) * 100}% ${jag(`t${i}`, 7)}px`);
  for (let i = 1; i < 7; i++) points.push(`calc(100% - ${jag(`r${i}`, 12)}px) ${(i / 7) * 100}%`);
  for (let i = steps; i >= 0; i--) points.push(`${(i / steps) * 100}% calc(100% - ${jag(`b${i}`, 9)}px)`);
  for (let i = 6; i > 0; i--) points.push(`${jag(`l${i}`, 12)}px ${(i / 7) * 100}%`);
  return `polygon(${points.join(',')})`;
}

type Place = { x?: number; y: number; at?: number; from?: 'left' | 'right' | 'top' | 'bottom' | 'drop'; turn?: number; until?: number };

/** Where a piece lies and how it lands: slapped down, or pushed in from a side. */
export const Piece: FC<Place & { children: ReactNode; style?: CSSProperties }> = ({ x, y, at, from = 'drop', turn = 0, until, children, style }) => {
  const { now } = useScene();
  const { width, height } = useVideoConfig();
  const amount = at === undefined ? 1 : arrive(now, at, from === 'drop' ? 0.22 : 0.5);
  if (amount <= 0 || (until !== undefined && now >= until)) return null;
  const away = 1 - amount;
  const move = from === 'left' ? `translateX(${-away * width}px)` : from === 'right' ? `translateX(${away * width}px)` : from === 'top' ? `translateY(${-away * height}px)` : from === 'bottom' ? `translateY(${away * height}px)` : `scale(${1 + away * 0.35})`;
  return <div style={{ position: 'absolute', left: x ?? width / 2, top: y, transform: `translate(-50%, -50%) ${move} rotate(${turn + away * 6}deg)`, opacity: from === 'drop' ? Math.min(1, amount * 3) : 1, ...style }}>{children}</div>;
};

/** Words on a torn strip. `fit` sets the strip's width; the letters fill it. */
export const Strip: FC<Place & { text: string; fit?: number; size?: number; color?: string; ink?: string; font?: 'title' | 'text' | 'extra' }> = ({ text, fit, size: given = 100, color = '#fbf5e6', ink, font = 'title', ...place }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const family = style[font] ?? style.text;
  const weight = font === 'extra' ? 400 : font === 'text' ? 900 : style.titleWeight;
  const wide = useTextWidth(show(text), family, weight);
  const size = fit ? fit / (wide + 0.56) : given;
  return (
    <Piece {...place} style={{ filter: 'drop-shadow(5px 9px 5px rgba(40,22,6,0.45))' }}>
      <div style={{ clipPath: torn(text, size / 80), background: '#fffdf6', padding: size * 0.05 }}>
        <div style={{ clipPath: torn(`${text}2`, size / 80), background: color, color: ink ?? colors.ink, fontFamily: family, fontWeight: weight, fontSize: size, lineHeight: 1, padding: font === 'extra' ? `${size * 0.32}px ${size * 0.26}px ${size * 0.16}px` : `${size * 0.1}px ${size * 0.28}px ${size * 0.2}px`, whiteSpace: 'pre', textAlign: 'center' }}>{show(text)}</div>
      </div>
    </Piece>
  );
};

/** A picture cut out with scissors: a thin paper edge round it, and its shadow. */
export const Snip: FC<Place & { image: string; width?: number; height?: number; edge?: number; flip?: boolean }> = ({ image, width, height, edge = 5, flip, ...place }) => {
  const asset = useAsset(image);
  if (!asset) {
    return (
      <Piece {...place}>
        <div style={{ position: 'relative', width: width ?? 360, height: height ?? 360 }}>
          <Missing id={image} small />
        </div>
      </Piece>
    );
  }
  const round = [[edge, 0], [-edge, 0], [0, edge], [0, -edge]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 #fffaf0)`).join(' ');
  return (
    <Piece {...place}>
      <Img src={asset.src} style={{ display: 'block', width, height, transform: flip ? 'scaleX(-1)' : undefined, filter: `${edge ? round : ''} drop-shadow(8px 14px 7px rgba(40,22,6,0.42))` }} />
    </Piece>
  );
};

/** A photograph or a print in a white border, held by tape. */
export const Photo: FC<Place & { image: string; width: number; ratio?: number; caption?: string; grey?: boolean }> = ({ image, width, ratio = 0.8, caption, grey, ...place }) => {
  const asset = useAsset(image);
  const style = useStyle();
  const show = useShown();
  return (
    <Piece {...place}>
      <div style={{ width, background: '#fffaf0', padding: width * 0.045, boxShadow: '8px 14px 14px rgba(40,22,6,0.4)' }}>
        <div style={{ position: 'relative', width: '100%', aspectRatio: String(ratio), overflow: 'hidden' }}>{asset ? <Img src={asset.src} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: grey ? 'grayscale(1) contrast(1.15) sepia(0.25)' : undefined }} /> : <Missing id={image} small />}</div>
        {caption && <div style={{ fontFamily: style.extra, fontSize: width * 0.07, paddingTop: width * 0.05, textAlign: 'center' }}>{show(caption)}</div>}
      </div>
      <Tape x={width * 0.5} y={-4} turn={-4} />
    </Piece>
  );
};

/** A strip of see-through tape. */
export const Tape: FC<{ x: number; y: number; turn?: number; width?: number }> = ({ x, y, turn = 0, width = 170 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width, height: 50, transform: `translate(-50%, -50%) rotate(${turn}deg)`, background: 'rgba(244,226,160,0.72)', boxShadow: '0 3px 4px rgba(60,40,10,0.25)', clipPath: torn(`tape${x}${y}`, 0.7, 4) }} />
);

/** A plain cut shape behind things: it gathers a picture into one place. */
export const Shape: FC<Place & { kind?: 'circle' | 'sheet'; width: number; height?: number; color?: string }> = ({ kind = 'circle', width, height = width, color, ...place }) => {
  const colors = useColors();
  return (
    <Piece {...place} style={{ filter: 'drop-shadow(5px 8px 5px rgba(40,22,6,0.35))' }}>
      <div style={{ width, height, background: color ?? colors.second, borderRadius: kind === 'circle' ? '50%' : 0, clipPath: kind === 'sheet' ? torn(`sheet${width}`, 1.6, 30) : undefined }} />
    </Piece>
  );
};

/** A rubber stamp, printed unevenly. */
export const Stamp: FC<Place & { text: string; size?: number; color?: string }> = ({ text, size = 90, color, turn = -10, ...place }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const ink = color ?? colors.accent;
  return (
    <Piece {...place} turn={turn}>
      <div style={{ border: `${size * 0.09}px solid ${ink}`, outline: `${size * 0.035}px solid ${ink}`, outlineOffset: size * 0.06, color: ink, fontFamily: style.title, fontWeight: 700, fontSize: size, lineHeight: 1, padding: `${size * 0.12}px ${size * 0.3}px ${size * 0.2}px`, whiteSpace: 'nowrap', opacity: 0.92, maskImage: `linear-gradient(#000,#000), url(${staticFile('textures/chalk-bites.png')})`, maskComposite: 'exclude', maskSize: 'auto, 420px' }}>{show(text)}</div>
    </Piece>
  );
};
