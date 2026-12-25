/* A style is a whole way of making pictures: its colours, its letters, its captions, and the pieces it draws with
 * (src/styles/<name>/index.tsx). A video names one in video.json; `colors` there changes only the colours. */

export type Colors = {
  paper: string; // behind everything
  ink: string; // text and lines
  soft: string; // quieter text
  accent: string; // the one thing to look at
  second: string; // a partner for the accent
  third: string; // for the few things that need one more
};

export type CaptionStyle = {
  font?: string; // default: the style's text font
  weight?: number;
  size?: number; // of the frame's shorter side; default 0.068
  color?: string;
  outline?: string | null; // default: nearly black
  plate?: string; // a plate behind the words, instead of an outline
  spoken?: string; // the word being said
  upper?: boolean;
};

export type Style = {
  id: string;
  colors: Colors;
  title: string; // font families
  text: string;
  extra?: string; // a third font: handwriting, a typewriter, small labels
  titleWeight: number;
  textWeight?: number; // default 500
  grain?: number; // 0–1, a paper or film texture over the whole picture
  captions?: CaptionStyle;
};

type Font = { loadFont: (style: 'normal', options: never) => { fontFamily: string; waitUntilDone: () => Promise<unknown> }; getInfo: () => { unicodeRanges: Record<string, string> } };

const arriving: Promise<unknown>[] = [];

/** Resolves when every font asked for so far is on the page: only then can text be measured. */
export const fontsReady = () => Promise.all(arriving);

/** A Google font in these weights, with the Uzbek and Russian letters it has. */
export function font(from: unknown, weights: string[]) {
  const { loadFont, getInfo } = from as Font;
  const subsets = ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'].filter((one) => one in getInfo().unicodeRanges);
  const { fontFamily, waitUntilDone } = loadFont('normal', { weights, subsets, ignoreTooManyRequestsWarning: true } as never);
  arriving.push(waitUntilDone().catch(() => undefined));
  return fontFamily;
}
