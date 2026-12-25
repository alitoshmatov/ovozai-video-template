import * as CabinSketch from '@remotion/google-fonts/CabinSketch';
import * as Neucha from '@remotion/google-fonts/Neucha';
import { font, type Style } from '../../engine/style';

export const chalk = (): Style => {
  const hand = font(Neucha, ['400']);
  return {
    id: 'chalk',
    colors: { paper: '#1f3b33', ink: '#f4f3ea', soft: '#a9bdb2', accent: '#ffd85e', second: '#ff8f7a', third: '#8fd3f0' },
    title: `${font(CabinSketch, ['700'])}, ${hand}`, // Cabin Sketch has no Russian letters: Neucha takes those
    text: hand,
    titleWeight: 700,
    textWeight: 400,
    captions: { weight: 400, size: 0.074, spoken: '#ffd85e', outline: 'rgba(10,24,20,0.9)' },
  };
};
