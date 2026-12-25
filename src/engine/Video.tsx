import type { FC, ReactNode } from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SCENES } from '../scenes';
import { Captions } from './Captions';
import { SceneProvider, VideoProvider, cueSeconds, useStyle, useVideo } from './context';
import { loadVideo } from './load';
import { arrive } from './motion';
import type { SceneSpec, VideoProps } from './types';

/* A whole video: its scenes one after another, captions over them, then the voice, the sounds and the background. */

const ENTER = 0.4; // seconds a scene takes to come in over the one before it
const SOUND = 0.4; // a sound effect's level next to the voice's 1
const AROUND = 0.2; // background sound between lines, and
const UNDER = 0.1; // while the voice speaks

const Entering: FC<{ how: SceneSpec['enter']; children: ReactNode }> = ({ how = 'cut', children }) => {
  const { fps, width, height } = useVideoConfig();
  const amount = arrive(useCurrentFrame() / fps, 0, ENTER);
  if (how === 'cut' || amount >= 1) return <>{children}</>;
  if (how === 'fade') return <AbsoluteFill style={{ opacity: amount }}>{children}</AbsoluteFill>;
  const move = how === 'slide' ? `translateX(${(1 - amount) * width}px)` : `translateY(${(1 - amount) * height}px)`;
  return <AbsoluteFill style={{ transform: move, boxShadow: '0 0 60px rgba(0,0,0,0.35)' }}>{children}</AbsoluteFill>;
};

const grain = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 1.4 -0.35"/></filter><rect width="320" height="320" filter="url(#g)"/></svg>',
)}")`;

const Handle = () => {
  const { spec } = useVideo();
  const style = useStyle();
  const { width, height } = useVideoConfig();
  if (!spec.handle) return null;
  // Under the apps' own buttons at the top, above the headlines.
  return (
    <div style={{ position: 'absolute', right: '6%', top: height > width ? '8.2%' : '5%', fontFamily: style.text, fontWeight: 800, fontSize: Math.min(width, height) * 0.028, color: '#fff', opacity: 0.8, WebkitTextStroke: '5px rgba(12,12,16,0.55)', paintOrder: 'stroke fill' }}>
      {spec.handle}
    </div>
  );
};

const Pictures: FC<{ cover?: boolean }> = ({ cover }) => {
  const { slug, spec, timeline, style } = useVideo();
  const { fps } = useVideoConfig();
  const own = loadVideo(slug).scenes;
  return (
    <>
      {spec.scenes.map((scene, i) => {
        const { start, end } = timeline.scenes[i];
        const Scene = scene.scene.startsWith('custom:') ? own[scene.scene.slice(7)] : SCENES[scene.scene];
        if (!Scene) throw new Error(`Scene ${i + 1}: there is no "${scene.scene}". Ready-made: ${Object.keys(SCENES).join(', ')}; from scenes.tsx: ${Object.keys(own).map((name) => `custom:${name}`).join(', ') || 'none'}`);
        // It stays under the next scene while that one comes in.
        const next = spec.scenes[i + 1];
        const tail = next?.enter && next.enter !== 'cut' ? ENTER : 0;
        const from = Math.round(start * fps);
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, Math.round((end + tail) * fps) - from)} name={`${i + 1}. ${scene.scene}`}>
            <SceneProvider value={{ start, end, lines: timeline.lines.filter((line) => line.scene === i) }}>
              <Entering how={i === 0 ? 'cut' : scene.enter}>
                <Scene {...scene.props} />
              </Entering>
            </SceneProvider>
          </Sequence>
        );
      })}
      {!!style.grain && <AbsoluteFill style={{ backgroundImage: grain, opacity: style.grain * 0.28, mixBlendMode: 'overlay' }} />}
      <Handle />
      {!cover && <Captions />}
    </>
  );
};

const Sounds = () => {
  const { slug, spec, files, timeline } = useVideo();
  const { fps, durationInFrames } = useVideoConfig();
  const frame = (seconds: number) => Math.round(seconds * fps);

  /** How much of the voice is heard at a moment: 0 in silence, 1 while a line is said, easing over a third of a second. */
  const speaking = (now: number) => {
    let away = Infinity;
    for (const line of timeline.lines) {
      if (now >= line.start && now <= line.end) return 1;
      away = Math.min(away, now < line.start ? line.start - now : now - line.end);
    }
    return interpolate(away, [0, 0.35], [1, 0], { extrapolateRight: 'clamp' });
  };

  // Scenes in a row with the same background share one stretch of it.
  const beds: { name: string; start: number; end: number }[] = [];
  spec.scenes.forEach((scene, i) => {
    const name = scene.ambience === undefined ? spec.ambience : scene.ambience;
    if (!name) return;
    const { start, end } = timeline.scenes[i];
    const last = beds[beds.length - 1];
    if (last?.name === name && Math.abs(last.end - start) < 0.01) last.end = end;
    else beds.push({ name, start, end });
  });

  return (
    <>
      {files.voice &&
        timeline.voice.map((part, i) => {
          const length = frame(part.to - part.from);
          return (
            <Sequence key={`voice${i}`} from={frame(part.at)} durationInFrames={Math.max(1, length)} name="voice">
              <Audio src={staticFile(`${slug}/${files.voice.file}`)} trimBefore={frame(part.from)} volume={(f) => Math.min(1, (f + 1) / 2, Math.max(0, length - f) / 2)} />
            </Sequence>
          );
        })}
      {spec.scenes.flatMap((scene, i) =>
        (scene.sounds ?? []).map((sound, n) => {
          const { start, end } = timeline.scenes[i];
          const at = cueSeconds(sound.at ?? 0, { start, end, lines: timeline.lines.filter((line) => line.scene === i) });
          if (at === null) throw new Error(`Scene ${i + 1}: nothing matches the sound's cue "${sound.at}"`);
          const src = files[sound.name] ? `${slug}/${files[sound.name].file}` : `sounds/${sound.name}.mp3`;
          return (
            <Sequence key={`sound${i}-${n}`} from={Math.max(0, frame(start + at))} name={sound.name}>
              <Audio src={staticFile(src)} volume={sound.volume ?? SOUND} />
            </Sequence>
          );
        }),
      )}
      {beds.map((bed, i) => {
        const from = frame(bed.start);
        const length = Math.max(1, frame(bed.end) - from);
        return (
          <Sequence key={`bed${i}`} from={from} durationInFrames={length} name={`background: ${bed.name}`}>
            <Audio
              loop
              src={staticFile(files[bed.name] ? `${slug}/${files[bed.name].file}` : `sounds/background-${bed.name}.mp3`)}
              volume={(f) => {
                const edge = Math.min(1, f / 12, (length - f) / (from + length >= durationInFrames ? 24 : 12));
                return Math.max(0, edge) * interpolate(speaking((from + f) / fps), [0, 1], [AROUND, UNDER]);
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};

export const Video: FC<VideoProps & { silent?: boolean }> = ({ slug, silent, cover }) => {
  const { spec, files, timeline } = loadVideo(slug);
  return (
    <VideoProvider slug={slug} spec={spec} files={files} timeline={timeline}>
      <AbsoluteFill style={{ background: '#000' }}>
        <Pictures cover={cover} />
        {!silent && <Sounds />}
      </AbsoluteFill>
    </VideoProvider>
  );
};
