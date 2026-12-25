import * as PixelifySans from '@remotion/google-fonts/PixelifySans';
import * as PressStart2P from '@remotion/google-fonts/PressStart2P';
import { font, type Style } from '../../engine/style';

export const pixel = (): Style => ({
  id: 'pixel',
  colors: { paper: '#0b1033', ink: '#ffffff', soft: '#8f9be0', accent: '#ffd83d', second: '#ff4d6d', third: '#3ddcff' },
  title: font(PressStart2P, ['400']),
  text: font(PixelifySans, ['500', '700']),
  titleWeight: 400,
  textWeight: 500,
  captions: { weight: 700, size: 0.078, spoken: '#ffd83d', outline: '#070a22' },
});
