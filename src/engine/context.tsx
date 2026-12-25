import { createContext, useContext, type ReactNode } from 'react';
import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { styleNamed } from '../styles';
import type { Colors, Style } from './style';
import { shown, wordKey } from './text';
import type { Cue, FileInfo, Files, Line, Timeline, VideoSpec } from './types';

/* What a scene can ask for: the video's style and files, and when its own words are said. */

type VideoValue = { slug: string; spec: VideoSpec; files: Files; timeline: Timeline; style: Style };
const VideoContext = createContext<VideoValue | null>(null);

export const VideoProvider = ({ children, ...value }: Omit<VideoValue, 'style'> & { children: ReactNode }) => {
  const named = styleNamed(value.spec.style);
  const style = { ...named, colors: { ...named.colors, ...value.spec.colors } };
  return <VideoContext.Provider value={{ ...value, style }}>{children}</VideoContext.Provider>;
};

export function useVideo() {
  const value = useContext(VideoContext);
  if (!value) throw new Error('Only inside a video');
  return value;
}

/** The style's fonts and settings, and its colours. */
export const useStyle = () => useVideo().style;
export const useColors = (): Colors => useVideo().style.colors;

/** Text as this video's language writes it. */
export function useShown() {
  const { lang } = useVideo().spec;
  return (text: string) => shown(text, lang);
}

export type Asset = FileInfo & { src: string };

/** A file from `assets` by its id; null while it isn't made yet. */
export function useAsset(id: string | undefined): Asset | null {
  const { files, slug } = useVideo();
  const info = id ? files[id] : undefined;
  return info ? { ...info, src: staticFile(`${slug}/${info.file}`) } : null;
}

type SceneValue = { start: number; end: number; lines: Line[] };
const SceneContext = createContext<SceneValue | null>(null);
export const SceneProvider = SceneContext.Provider;

function useSceneValue() {
  const value = useContext(SceneContext);
  if (!value) throw new Error('Only inside a scene');
  return value;
}

/** Seconds since the scene started, and its length. */
export function useScene() {
  const { start, end, lines } = useSceneValue();
  const { fps } = useVideoConfig();
  return { now: useCurrentFrame() / fps, seconds: end - start, lines };
}

export function cueSeconds(cue: Cue | undefined, scene: SceneValue): number | null {
  if (cue === undefined) return null;
  if (typeof cue === 'number') return cue;
  const [, name, offset] = cue.match(/^(.*?)([+-]\d+(?:\.\d+)?)?$/)!;
  const shift = offset ? Number(offset) : 0;
  if (name === 'end') return scene.end - scene.start + shift;
  const line = name.match(/^L(\d+)(e?)$/);
  if (line) {
    const found = scene.lines[Number(line[1]) - 1];
    return found ? (line[2] ? found.end : found.start) - scene.start + shift : null;
  }
  if (name.startsWith('@')) {
    const [word, nth] = name.slice(1).split('#');
    const said = scene.lines.flatMap((one) => one.words).filter((one) => wordKey(one.text).startsWith(wordKey(word)));
    const found = said[nth ? Number(nth) - 1 : 0];
    return found ? found.start - scene.start + shift : null;
  }
  return null;
}

/** A cue in seconds from the scene's start. One that names a word nobody says stops the render: better than a silent mistake. */
export function useCue() {
  const scene = useSceneValue();
  return (cue: Cue | undefined, otherwise = 0) => {
    if (cue === undefined) return otherwise;
    const seconds = cueSeconds(cue, scene);
    if (seconds === null) throw new Error(`Nothing in this scene matches the cue "${cue}": ${scene.lines.map((line) => line.text).join(' ')}`);
    return seconds;
  };
}
