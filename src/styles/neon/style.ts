import * as Comfortaa from '@remotion/google-fonts/Comfortaa';
import * as Onest from '@remotion/google-fonts/Onest';
import * as TiltNeon from '@remotion/google-fonts/TiltNeon';
import { font, type Style } from '../../engine/style';

export const neon = (): Style => ({
  id: 'neon',
  colors: { paper: '#120a24', ink: '#fff4fb', soft: '#9c86c9', accent: '#ff3fa4', second: '#25e0ff', third: '#ffb52e' },
  title: `${font(TiltNeon, ['400'])}, ${font(Comfortaa, ['700'])}`, // Tilt Neon has no Russian letters
  text: font(Onest, ['700']),
  titleWeight: 400,
  textWeight: 700,
  captions: { weight: 700, size: 0.066, spoken: '#ffd76b', outline: 'rgba(10,4,24,0.95)' },
});
