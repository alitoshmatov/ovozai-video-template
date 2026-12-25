import type { Colors } from './style';

/* What a video is made of. videos/<slug>/video.json is written by you and Claude;
 * files.json and words.json beside it are written by `npm run add`. */

/** When something happens in a scene:
 *   1.5          seconds after the scene starts
 *   "@honey"     when the voice says the first word that starts with "honey" ("@honey#2": the second time)
 *   "L2"         when the scene's 2nd line starts, "L2e" when it ends
 *   "end"        the scene's end
 *  and any of them with an offset: "@honey+0.3", "L1e-0.2", "end-1" */
export type Cue = number | string;

export type SoundSpec = {
  name: string; // a file in public/sounds (npm run sounds lists them), or an id from `assets`
  at?: Cue; // default: the scene's start
  volume?: number; // default 0.4; the voice is 1
};

export type SceneSpec = {
  scene: string; // Picture, Clip, Stage, Number, Steps, or "custom:Name" from this video's scenes.tsx
  say?: string[]; // what the voice says here, one sentence an item
  seconds?: number; // length of a scene without words
  hold?: number; // extra seconds after the last word
  enter?: 'cut' | 'fade' | 'slide' | 'rise'; // how it replaces the scene before (default: cut)
  ambience?: string | null; // background sound here instead of the video's own; null: none
  sounds?: SoundSpec[];
  captions?: false | { y?: number }; // no captions in this scene, or in another place
  props?: Record<string, unknown>;
};

/** A picture, clip or sound to make with OvozAI, or a file of your own. */
export type AssetSpec = {
  make?: 'image' | 'clip' | 'effect'; // left out: your own file, put in with `npm run add`
  prompt?: string;
  size?: '1K' | '2K' | '4K';
  aspect?: string; // its shape, "9:16", "16:9", "1:1"…
  pro?: boolean;
  seconds?: number; // clips and effects
  resolution?: '720p' | '1080p';
  like?: string[]; // ids of pictures to go by, for the same character or style
  from?: string; // clips: the id of the picture it starts on
  cutout?: boolean | 'holes'; // an object on plain white: `npm run add` removes the white; 'holes': also white shut in by it
};

export type VideoSpec = {
  title: string;
  lang: string; // "uz", "ru", "en"…
  format?: 'vertical' | 'wide' | 'square'; // 1080×1920 (default), 1920×1080, 1080×1080
  style?: string; // a folder in src/styles: chalk, bold, pixel…
  colors?: Partial<Colors>; // the style in other colours
  voice?: { name?: string; style?: string };
  pause?: number; // the longest silence between two lines, in seconds (default 0.45)
  captions?: false | { y?: number; size?: number; replace?: Record<string, string> };
  handle?: string; // your account, small in a corner
  ambience?: string; // background sound: wind, rain, sea, city, room, fire
  cover?: number; // the cover's moment, in seconds (default 0: the first frame)
  assets?: Record<string, AssetSpec>;
  scenes: SceneSpec[];
};

export type FileInfo = { file: string; seconds?: number; width?: number; height?: number };
export type Files = Record<string, FileInfo>;
export type SpokenWord = { word: string; start: number; end: number };

export type Word = { text: string; start: number; end: number };
export type Line = { scene: number; text: string; start: number; end: number; words: Word[] };
/** A stretch of the voice's recording and where it plays: silences between lines are shortened this way. */
export type VoicePart = { at: number; from: number; to: number };
export type Timeline = {
  seconds: number;
  scenes: { start: number; end: number }[];
  lines: Line[];
  voice: VoicePart[];
  guessed: boolean; // no voice yet: times are guessed from the text's length
};

export type VideoProps = { slug: string; cover?: boolean }; // cover: without captions
