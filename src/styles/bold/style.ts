import * as Oswald from '@remotion/google-fonts/Oswald';
import * as Unbounded from '@remotion/google-fonts/Unbounded';
import { font, type Style } from '../../engine/style';

export const bold = (): Style => ({
  id: 'bold',
  colors: { paper: '#ff4a1c', ink: '#120d0b', soft: '#7d2009', accent: '#fff3e0', second: '#ffd400', third: '#2b3bff' },
  title: font(Oswald, ['700']),
  text: font(Unbounded, ['600', '900']),
  titleWeight: 700,
  textWeight: 600,
  captions: { weight: 900, size: 0.05, plate: '#120d0b', color: '#fff3e0', spoken: '#ffd400' },
});
