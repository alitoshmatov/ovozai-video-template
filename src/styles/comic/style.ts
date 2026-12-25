import * as Bangers from '@remotion/google-fonts/Bangers';
import * as Onest from '@remotion/google-fonts/Onest';
import * as RussoOne from '@remotion/google-fonts/RussoOne';
import { font, type Style } from '../../engine/style';

export const comic = (): Style => {
  const heavy = `${font(Bangers, ['400'])}, ${font(RussoOne, ['400'])}`; // Bangers has no Russian letters
  return {
    id: 'comic',
    colors: { paper: '#fdf6e3', ink: '#14110f', soft: '#6b625a', accent: '#ffd400', second: '#e8252b', third: '#1b8fe0' },
    title: heavy,
    text: font(Onest, ['700', '900']),
    titleWeight: 400,
    textWeight: 700,
    captions: { font: heavy, weight: 400, size: 0.082, spoken: '#ffd400', outline: '#14110f' },
  };
};
