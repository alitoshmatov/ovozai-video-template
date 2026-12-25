import * as Onest from '@remotion/google-fonts/Onest';
import * as Unbounded from '@remotion/google-fonts/Unbounded';
import { font, type Style } from '../../engine/style';

export const threeD = (): Style => ({
  id: '3d',
  colors: { paper: '#f6dfae', ink: '#1c1a22', soft: '#8a6f45', accent: '#e8432e', second: '#1f7a83', third: '#f5b52e' },
  title: font(Unbounded, ['900']),
  text: font(Onest, ['700', '900']),
  titleWeight: 900,
  textWeight: 700,
  captions: { weight: 900, size: 0.066, spoken: '#ffd23f', outline: 'rgba(28,26,34,0.95)' },
});
