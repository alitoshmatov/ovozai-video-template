import type { FC } from 'react';
import { AbsoluteFill, Freeze, Sequence } from 'remotion';
import { FPS, SIZES, loadVideo } from './load';
import { Video } from './Video';

/* Moments of a video side by side in one picture, so that Claude can look at all of it at once: three from every scene,
 * or twelve from a few seconds of it (`span`), to see a movement. */

export const PER_SHEET = 12;
const CELL = 300; // a cell's shorter side

export type SheetProps = { slug: string; page: number; span?: [number, number] };

export function sheetMoments(slug: string, span?: [number, number]) {
  const { spec, timeline } = loadVideo(slug);
  if (span) {
    const [from, to] = [Math.max(0, span[0]), Math.min(timeline.seconds, span[1])];
    return Array.from({ length: PER_SHEET }, (_, i) => {
      const seconds = from + ((to - from) * i) / (PER_SHEET - 1);
      const scene = timeline.scenes.filter(({ start }) => seconds >= start).length - 1;
      return { seconds, name: `${scene + 1}. ${spec.scenes[scene].scene}` };
    });
  }
  return timeline.scenes.flatMap(({ start, end }, i) => {
    const length = end - start;
    const points = length < 1.2 ? [0.6] : [0.12, 0.55, 0.94];
    return points.map((point) => ({ seconds: start + length * point, name: `${i + 1}. ${spec.scenes[i].scene}` }));
  });
}

export function sheetSize(slug: string, page: number, span?: [number, number]) {
  const [width, height] = SIZES[loadVideo(slug).spec.format ?? 'vertical'];
  const scale = CELL / Math.min(width, height);
  const cell = [Math.round(width * scale), Math.round(height * scale)];
  const count = Math.min(PER_SHEET, sheetMoments(slug, span).length - page * PER_SHEET);
  const columns = Math.min(count, width > height ? 3 : 6);
  return { width: columns * (cell[0] + 12) + 12, height: Math.ceil(count / columns) * (cell[1] + 44) + 12, columns, cell, scale };
}

export const Sheet: FC<SheetProps> = ({ slug, page, span }) => {
  const [width, height] = SIZES[loadVideo(slug).spec.format ?? 'vertical'];
  const { columns, cell, scale } = sheetSize(slug, page, span);
  const { seconds: total } = loadVideo(slug).timeline;
  const moments = sheetMoments(slug, span).slice(page * PER_SHEET, (page + 1) * PER_SHEET);
  return (
    <AbsoluteFill style={{ background: '#2a2d33', color: '#fff', fontFamily: 'sans-serif', fontSize: 18 }}>
      {moments.map(({ seconds, name }, i) => (
        <div key={i} style={{ position: 'absolute', left: 12 + (i % columns) * (cell[0] + 12), top: 12 + Math.floor(i / columns) * (cell[1] + 44) }}>
          <div style={{ width: cell[0], height: cell[1], overflow: 'hidden', position: 'relative' }}>
            <div style={{ width, height, transform: `scale(${scale})`, transformOrigin: '0 0', position: 'absolute' }}>
              <Freeze frame={Math.min(Math.round(seconds * FPS), Math.round(total * FPS) - 1)}>
                <Sequence width={width} height={height} layout="none">
                  <Video slug={slug} silent />
                </Sequence>
              </Freeze>
            </div>
          </div>
          <div style={{ paddingTop: 6 }}>
            {seconds.toFixed(1)}s · {name}
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
