import * as ShantellSans from '@remotion/google-fonts/ShantellSans';
import { font, type Style } from '../../engine/style';

export const doodle = (): Style => {
  const hand = font(ShantellSans, ['600', '800']);
  return {
    id: 'doodle',
    colors: { paper: '#fdfbf3', ink: '#17171a', soft: '#8d95a5', accent: '#ff4d4d', second: '#ffc928', third: '#3b8cff' },
    title: hand,
    text: hand,
    titleWeight: 800,
    textWeight: 600,
    captions: { weight: 800, size: 0.068, color: '#17171a', outline: '#fdfbf3', spoken: '#ff3b3b' },
  };
};
