import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, useVideoConfig, Freeze } from 'remotion';
import { useAsset, useColors, useStyle, useScene, useShown, useVideo } from '../engine/context';
import { arrive, mix, travel } from '../engine/motion';

/* Pieces the scenes are built from. Use them in your own scenes.tsx too. */

/** Stands in for a picture that isn't made yet. The person sees it too, so it says so in words. */
export const Missing = ({ id, small = false }: { id: string; small?: boolean }) => {
  const style = useStyle();
  const colors = useColors();
  const { spec } = useVideo();
  return (
    <AbsoluteFill
      style={{
        background: `repeating-linear-gradient(135deg, ${colors.accent}22 0 24px, transparent 24px 48px), ${colors.paper}`,
        color: colors.ink,
        fontFamily: style.text,
        padding: '8%',
        justifyContent: 'center',
        fontSize: 34,
        lineHeight: 1.35,
        overflow: 'hidden',
      }}
    >
      <b style={{ fontSize: 48 }}>{id}</b>
      {!small && <span>{!spec.assets?.[id] ? 'Not in assets' : spec.lang === 'uz' ? 'Rasm hali yaratilmagan' : spec.lang === 'ru' ? 'Картинка ещё не создана' : 'Not made yet'}</span>}
    </AbsoluteFill>
  );
};

/** Where the camera looks: x and y from 0 to 1 are a point of the picture, zoom 1 fits it to the frame. */
export type View = { x?: number; y?: number; zoom?: number };

/** A picture or a clip filling its place, with a camera that goes from one view to another. */
export const Shot = ({ id, from, to, start = 0, end, volume = 0 }: { id: string; from?: View; to?: View; start?: number; end?: number; volume?: number }) => {
  const asset = useAsset(id);
  const { now, seconds } = useScene();
  const { fps } = useVideoConfig();
  if (!asset) return <Missing id={id} />;
  const amount = travel(now, start, end ?? seconds);
  const a = { x: 0.5, y: 0.5, zoom: 1, ...from };
  const b = { ...a, ...to };
  const zoom = mix(a.zoom, b.zoom, amount);
  const x = mix(a.x, b.x, amount);
  const y = mix(a.y, b.y, amount);
  const style: CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    // the looked-at point also picks which part stays when the picture has another shape than the frame
    objectPosition: `${x * 100}% ${y * 100}%`,
    transform: `scale(${zoom})`,
    transformOrigin: `${x * 100}% ${y * 100}%`,
  };
  if (!/\.(mp4|webm|mov)$/.test(asset.file)) return <Img src={asset.src} style={style} />;
  // A clip shorter than its scene stays on its last frame.
  const frames = Math.max(1, Math.floor((asset.seconds ?? seconds) * fps) - 2);
  const video = <OffthreadVideo src={asset.src} volume={volume} muted={!volume} style={style} />;
  return now * fps < frames ? <Sequence layout="none">{video}</Sequence> : <Freeze frame={frames}>{video}</Freeze>;
};

/** Words that must be read on any picture: a soft shadow behind them, and lines that break evenly. */
export const Words = ({ children, size, color, title = true, style: more }: { children: ReactNode; size: number; color?: string; title?: boolean; style?: CSSProperties }) => {
  const style = useStyle();
  const colors = useColors();
  return (
    <div
      style={{
        fontFamily: title ? style.title : style.text,
        fontWeight: title ? style.titleWeight : 500,
        fontSize: size,
        lineHeight: title ? 1.08 : 1.3,
        letterSpacing: title ? '-0.015em' : 0,
        color: color ?? colors.ink,
        textWrap: 'balance',
        ...more,
      }}
    >
      {children}
    </div>
  );
};

/** A headline over a picture, on a plate of the style's paper so it reads on anything. */
export const Headline = ({ text, at = 0, y = 0.13, size }: { text: string; at?: number; y?: number; size?: number }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const { width, height } = useVideoConfig();
  const amount = arrive(now, at, 0.5);
  const fit = size ?? Math.min(width, height) * (text.length > 34 ? 0.066 : text.length > 18 ? 0.084 : 0.104);
  return (
    <div style={{ position: 'absolute', left: '7%', right: '7%', top: `${y * 100}%`, display: 'flex', justifyContent: 'center' }}>
      <Words
        size={fit}
        style={{
          background: colors.paper,
          padding: `${fit * 0.28}px ${fit * 0.42}px ${fit * 0.34}px`,
          borderRadius: fit * 0.12,
          textAlign: 'center',
          opacity: at > 0 ? Math.min(1, amount * 3) : 1,
          transform: at > 0 ? `translateY(${(1 - amount) * 40}px)` : undefined,
        }}
      >
        {show(text)}
      </Words>
    </div>
  );
};

/** The style's plain background. */
export const Paper = ({ color }: { color?: string }) => {
  const style = useStyle();
  const colors = useColors();
  return <AbsoluteFill style={{ background: color ?? colors.paper }} />;
};
