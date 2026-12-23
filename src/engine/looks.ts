import * as NotoSerif from '@remotion/google-fonts/NotoSerif';
import * as Onest from '@remotion/google-fonts/Onest';
import * as Montserrat from '@remotion/google-fonts/Montserrat';

/* A look is a video's colours and type. Give a video the one that fits its subject, or add your own here: a channel
 * looks like itself because its videos share something, and different because each one has its own. */

export type Look = {
  paper: string; // behind everything
  ink: string; // text and lines
  soft: string; // quieter text
  accent: string; // the one thing to look at
  second: string; // a partner for the accent
  title: string; // font families
  text: string;
  titleWeight: number;
  grain: number; // 0–1, a paper or film texture over the picture
  spoken?: string; // captions: the word being said (default: yellow). Bright, since the captions are white on dark
};

// Latin with Uzbek's letters, and Cyrillic with ў қ ғ ҳ.
const letters = { subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'] as ('latin' | 'latin-ext' | 'cyrillic' | 'cyrillic-ext')[], ignoreTooManyRequestsWarning: true };
const onest = () => Onest.loadFont('normal', { ...letters, weights: ['500', '800'] }).fontFamily;
const notoSerif = () => NotoSerif.loadFont('normal', { ...letters, weights: ['800'] }).fontFamily;
const montserrat = () => Montserrat.loadFont('normal', { ...letters, weights: ['900'] }).fontFamily;

const LOOKS: Record<string, () => Look> = {
  paper: () => ({
    paper: '#f1e7d3',
    ink: '#241d17',
    soft: '#75685a',
    accent: '#c8402b',
    second: '#2f6f73',
    title: notoSerif(),
    text: onest(),
    titleWeight: 800,
    grain: 0.35,
  }),
  night: () => ({
    paper: '#0d1426',
    ink: '#f3f5fb',
    soft: '#93a0bf',
    accent: '#ffc53d',
    second: '#5aa9ff',
    title: montserrat(),
    text: onest(),
    titleWeight: 900,
    grain: 0.2,
  }),
  clean: () => ({
    paper: '#ffffff',
    ink: '#14161a',
    soft: '#6a717d',
    accent: '#1f6bff',
    second: '#ff6a3d',
    title: onest(),
    text: onest(),
    titleWeight: 800,
    grain: 0,
  }),
};

const made = new Map<string, Look>();

export function lookNamed(name = 'paper'): Look {
  const make = LOOKS[name];
  if (!make) throw new Error(`No look called "${name}". There are: ${Object.keys(LOOKS).join(', ')} (src/engine/looks.ts)`);
  if (!made.has(name)) made.set(name, make());
  return made.get(name)!;
}
