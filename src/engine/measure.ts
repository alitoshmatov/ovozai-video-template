import { useEffect, useState } from 'react';
import { useDelayRender } from 'remotion';
import { fontsReady } from './style';

let canvas: CanvasRenderingContext2D | null = null;
const measure = (text: string, family: string, weight: number) => {
  canvas ??= document.createElement('canvas').getContext('2d')!;
  canvas.font = `${weight} 200px ${family}`;
  return canvas.measureText(text).width / 200;
};

let settled = false;

/** How wide the widest line is for each pixel of font size, measured once the style's fonts are really there. */
export function useTextWidth(text: string, family: string, weight: number) {
  const { delayRender, continueRender } = useDelayRender();
  const [, setReady] = useState(settled);
  useEffect(() => {
    if (settled) return;
    const handle = delayRender('Loading the fonts');
    fontsReady().then(() => {
      settled = true;
      setReady(true);
      requestAnimationFrame(() => continueRender(handle));
    });
    return () => continueRender(handle);
  }, [delayRender, continueRender]);
  return Math.max(...text.split('\n').map((line) => measure(line, family, weight)));
}
