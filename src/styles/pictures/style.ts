import * as Montserrat from '@remotion/google-fonts/Montserrat';
import * as Onest from '@remotion/google-fonts/Onest';
import { font, type Style } from '../../engine/style';

export const pictures = (): Style => ({
  id: 'pictures',
  colors: { paper: '#0d1426', ink: '#f3f5fb', soft: '#93a0bf', accent: '#ffc53d', second: '#5aa9ff', third: '#ff7d5c' },
  title: font(Montserrat, ['900']),
  text: font(Onest, ['500', '800']),
  titleWeight: 900,
  grain: 0.2,
});
