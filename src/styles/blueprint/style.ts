import * as IBMPlexMono from '@remotion/google-fonts/IBMPlexMono';
import * as Oswald from '@remotion/google-fonts/Oswald';
import { font, type Style } from '../../engine/style';

export const blueprint = (): Style => ({
  id: 'blueprint',
  colors: { paper: '#0f3f8f', ink: '#eaf3ff', soft: '#8fb6ec', accent: '#ffd23f', second: '#ff7a59', third: '#63e0c8' },
  title: font(Oswald, ['600', '700']),
  text: font(IBMPlexMono, ['500', '600']),
  titleWeight: 700,
  captions: { font: undefined, weight: 600, size: 0.062, spoken: '#ffd23f', outline: 'rgba(5,22,58,0.94)' },
});
