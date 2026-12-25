import * as Oswald from '@remotion/google-fonts/Oswald';
import * as PlayfairDisplay from '@remotion/google-fonts/PlayfairDisplay';
import * as SpecialElite from '@remotion/google-fonts/SpecialElite';
import * as Underdog from '@remotion/google-fonts/Underdog';
import { font, type Style } from '../../engine/style';

export const collage = (): Style => ({
  id: 'collage',
  colors: { paper: '#e8d9b8', ink: '#1d1712', soft: '#7c6a52', accent: '#c9321f', second: '#1f5c63', third: '#e0a526' },
  title: font(Oswald, ['700']),
  text: font(PlayfairDisplay, ['700', '900']),
  extra: `${font(SpecialElite, ['400'])}, ${font(Underdog, ['400'])}`, // a typewriter; Underdog has its Russian letters
  titleWeight: 700,
  textWeight: 700,
  captions: { weight: 900, size: 0.07, spoken: '#ffcf4a', outline: 'rgba(29,20,12,0.92)' },
});
