import type { FC } from 'react';
import { AbsoluteFill, Img, useVideoConfig } from 'remotion';
import { useAsset, useCue, useColors, useStyle, useScene, useShown, useVideo } from '../engine/context';
import { arrive, mix, steady, travel } from '../engine/motion';
import type { Cue } from '../engine/types';
import { Headline, Missing, Paper, Shot, Words, type View } from './parts';

/* The ready-made scenes. A video's own scenes live in its scenes.tsx and are named "custom:Name". */

/** One picture filling the frame, with a slow camera. */
const Picture: FC<{ image: string; headline?: string; headlineAt?: Cue; from?: View; to?: View }> = ({ image, headline, headlineAt, from, to }) => {
  const cue = useCue();
  return (
    <AbsoluteFill>
      <Paper />
      <Shot id={image} from={from} to={to ?? { zoom: (from?.zoom ?? 1) + 0.08 }} />
      {headline && <Headline text={headline} at={cue(headlineAt)} />}
    </AbsoluteFill>
  );
};

/** A video clip filling the frame. `volume` lets its own sound be heard under the voice. */
const Clip: FC<{ clip: string; headline?: string; headlineAt?: Cue; volume?: number }> = ({ clip, headline, headlineAt, volume = 0 }) => {
  const cue = useCue();
  return (
    <AbsoluteFill>
      <Paper />
      <Shot id={clip} volume={volume} />
      {headline && <Headline text={headline} at={cue(headlineAt)} />}
    </AbsoluteFill>
  );
};

type Item = {
  image?: string; // an id from assets, best a cutout
  text?: string;
  x?: number; // its centre, 0–1 of the frame
  y?: number;
  width?: number; // 0–1 of the frame's width
  size?: number; // text: its height, 0–1 of the frame's shorter side
  color?: 'ink' | 'soft' | 'accent' | 'second';
  turn?: number; // degrees
  at?: Cue; // when it comes in
  until?: Cue; // when it goes
  enter?: 'pop' | 'left' | 'right' | 'top' | 'bottom' | 'fade' | 'none';
  to?: { x?: number; y?: number; scale?: number; turn?: number; at?: Cue; seconds?: number }; // where it moves later
  drift?: number; // a slow float, in pixels
};

/** Things laid on a background, each arriving on its word: cutouts, labels, headlines. */
const Stage: FC<{ background?: string; items: Item[] }> = ({ background, items }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const cue = useCue();
  const { now } = useScene();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Paper />
      {background && <Shot id={background} to={{ zoom: 1.05 }} />}
      {items.map((item, i) => {
        const at = cue(item.at);
        const enter = item.enter ?? (item.image ? 'pop' : 'bottom');
        const first = item.at === undefined || enter === 'none' ? 1 : arrive(now, at, enter === 'pop' ? 0.35 : 0.55);
        const gone = item.until === undefined ? 0 : arrive(now, cue(item.until), 0.3);
        if (now < at || gone >= 1) return null;
        const move = item.to ? travel(now, cue(item.to.at, at), cue(item.to.at, at) + (item.to.seconds ?? 1)) : 0;
        const x = mix(item.x ?? 0.5, item.to?.x ?? item.x ?? 0.5, move) * width;
        const y = mix(item.y ?? 0.5, item.to?.y ?? item.y ?? 0.5, move) * height;
        const away = 1 - first;
        const dx = enter === 'left' ? -away * width * 0.6 : enter === 'right' ? away * width * 0.6 : 0;
        const dy = enter === 'top' ? -away * height * 0.4 : enter === 'bottom' ? away * (item.text ? 60 : height * 0.4) : 0;
        const scale = mix(1, item.to?.scale ?? 1, move) * (enter === 'pop' ? mix(0.6, 1, first) : 1);
        const float = item.drift ? Math.sin(now * 1.4 + i * 2) * item.drift : 0;
        const turn = mix(item.turn ?? 0, item.to?.turn ?? item.turn ?? 0, move);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: item.image ? (item.width ?? 0.5) * width : (item.width ?? 0.86) * width,
              transform: `translate(-50%, -50%) translate(${dx}px, ${dy + float}px) rotate(${turn}deg) scale(${scale})`,
              opacity: (enter === 'left' || enter === 'right' ? 1 : Math.min(1, first * 2.5)) * (1 - gone),
              textAlign: 'center',
            }}
          >
            {item.image ? (
              <Cutout id={item.image} />
            ) : (
              <Words size={(item.size ?? 0.09) * Math.min(width, height)} color={colors[item.color ?? 'ink']}>
                {show(item.text ?? '')}
              </Words>
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** An object without its background, with a soft shadow on the page. */
export const Cutout: FC<{ id: string }> = ({ id }) => {
  const asset = useAsset(id);
  if (!asset) {
    return (
      <div style={{ position: 'relative', width: '100%', aspectRatio: '1' }}>
        <Missing id={id} small />
      </div>
    );
  }
  return <Img src={asset.src} style={{ width: '100%', display: 'block', filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.28))' }} />;
};

/** One number that counts up to its value as it's said. */
const Number_: FC<{ value: number; from?: number; before?: string; after?: string; label?: string; at?: Cue; decimals?: number; image?: string }> = ({ value, from = 0, before = '', after = '', label, at, decimals = 0, image }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const cue = useCue();
  const { now } = useScene();
  const { width, height } = useVideoConfig();
  const { spec } = useVideo();
  const start = cue(at);
  const amount = arrive(now, start, 1.1);
  const written = new Intl.NumberFormat(spec.lang === 'en' ? 'en' : 'ru', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(mix(from, value, amount));
  const longest = `${before}${written}${after}`.length;
  const size = Math.min(Math.min(width, height) * 0.34, (width * 1.5) / Math.max(3, longest));
  return (
    <AbsoluteFill>
      <Paper />
      {image && <Shot id={image} to={{ zoom: 1.06 }} />}
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 7% 12%', textAlign: 'center', background: image ? `${colors.paper}cc` : undefined }}>
        <Words size={size} color={colors.accent} style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', opacity: now >= start ? 1 : 0.15 }}>
          {show(before)}
          {written}
          {show(after)}
        </Words>
        {label && (
          <Words size={Math.min(width, height) * 0.055} title={false} style={{ marginTop: '0.6em' }}>
            {show(label)}
          </Words>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Steps or facts in a list, each appearing on its own cue. */
const Steps: FC<{ title?: string; items: { text: string; at?: Cue }[]; numbered?: boolean }> = ({ title, items, numbered = true }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const cue = useCue();
  const { now, seconds } = useScene();
  const { width, height } = useVideoConfig();
  const side = Math.min(width, height);
  const starts = items.map((item, i) => (item.at === undefined ? (seconds / (items.length + 1)) * i : cue(item.at)));
  const current = starts.reduce((last, start, i) => (now >= start ? i : last), -1);
  return (
    <AbsoluteFill>
      <Paper />
      <AbsoluteFill style={{ justifyContent: 'center', padding: height > width ? '0 9% 18%' : '0 12% 8%', gap: side * 0.045 }}>
        {title && <Words size={side * 0.085}>{show(title)}</Words>}
        {items.map((item, i) => {
          const amount = arrive(now, starts[i], 0.5);
          return (
            <div key={i} style={{ display: 'flex', gap: side * 0.035, alignItems: 'baseline', opacity: Math.min(1, amount * 2) * (starts[i] === starts[current] ? 1 : 0.55), transform: `translateX(${(1 - amount) * 70}px)` }}>
              {numbered && (
                <Words size={side * 0.075} color={colors.accent} style={{ minWidth: side * 0.07 }}>
                  {i + 1}
                </Words>
              )}
              <Words size={side * 0.058} title={false} style={{ flex: 1 }}>
                {show(item.text)}
              </Words>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** A bar that fills over the scene, for your own scenes. */
export const Progress: FC<{ from?: number; to?: number }> = ({ from = 0, to }) => {
  const style = useStyle();
  const colors = useColors();
  const { now, seconds } = useScene();
  return <div style={{ height: 14, borderRadius: 7, background: colors.accent, width: `${steady(now, from, to ?? seconds) * 100}%` }} />;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SCENES: Record<string, FC<any>> = { Picture, Clip, Stage, Number: Number_, Steps };
