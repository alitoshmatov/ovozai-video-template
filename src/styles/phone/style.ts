import * as Onest from '@remotion/google-fonts/Onest';
import { font, type Style } from '../../engine/style';

export const phone = (): Style => {
  const onest = font(Onest, ['500', '700', '900']);
  return {
    id: 'phone',
    colors: { paper: '#5b3df5', ink: '#ffffff', soft: '#cfc6ff', accent: '#ffe14a', second: '#ff3b4e', third: '#1fc77e' },
    title: onest,
    text: onest,
    titleWeight: 900,
    textWeight: 500,
    captions: { weight: 900, size: 0.064, spoken: '#ffe14a' },
  };
};
