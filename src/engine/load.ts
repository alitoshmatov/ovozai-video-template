import type { FC } from 'react';
import { buildTimeline } from './timeline';
import type { Files, SpokenWord, Timeline, VideoSpec } from './types';

/* Every folder in videos/ is a video. Remotion's bundler (webpack) collects them. */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Scenes = Record<string, FC<any>>;
type Collected = { keys: () => string[]; (key: string): any };
declare const require: { context: (folder: string, deep: boolean, files: RegExp) => Collected };

const data = require.context('../../videos', true, /^\.\/[^/]+\/(video|files|words)\.json$/);
const code = require.context('../../videos', true, /^\.\/[^/]+\/scenes\.tsx$/);

export const SIZES = { vertical: [1080, 1920], wide: [1920, 1080], square: [1080, 1080] } as const;
export const FPS = 30;

export const slugs = data
  .keys()
  .filter((key) => key.endsWith('/video.json'))
  .map((key) => key.split('/')[1]);

const read = <T>(slug: string, name: string): T | undefined => {
  const key = `./${slug}/${name}.json`;
  return data.keys().includes(key) ? (data(key) as T) : undefined;
};

type Loaded = { spec: VideoSpec; files: Files; timeline: Timeline; scenes: Scenes };
const loaded = new Map<string, Loaded>();

export function loadVideo(slug: string): Loaded {
  const known = loaded.get(slug);
  if (known) return known;
  const spec = read<VideoSpec>(slug, 'video');
  if (!spec) throw new Error(`There is no videos/${slug}/video.json. Start one with: npm run new ${slug}`);
  const files = read<Files>(slug, 'files') ?? {};
  const spoken = files.voice ? read<SpokenWord[]>(slug, 'words') : undefined;
  const key = `./${slug}/scenes.tsx`;
  const video = { spec, files, timeline: buildTimeline(spec, spoken), scenes: code.keys().includes(key) ? (code(key) as Scenes) : {} };
  loaded.set(slug, video);
  return video;
}
