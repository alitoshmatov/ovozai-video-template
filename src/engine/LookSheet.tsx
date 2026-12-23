import type { CalculateMetadataFunction } from 'remotion';
import type { FC } from 'react';
import { AbsoluteFill } from 'remotion';
import { SCENES } from '../scenes';
import { Captions } from './Captions';
import { SceneProvider, VideoProvider } from './context';
import { buildTimeline } from './timeline';
import type { VideoSpec } from './types';

/* Looks side by side on the same two moments, so that a person can choose colours and letters by eye: a picture with a
 * headline, and a page of text. `npm run looks <look> <look>…` draws it. */

export type LooksProps = { names: string[]; picture: string; lang: string; title: string; say: string; steps: string[] };

const SCALE = 0.3;
const [W, H] = [1080, 1920];
const cell = [W * SCALE, H * SCALE];

export const looksSize: CalculateMetadataFunction<LooksProps> = ({ props }) => ({
  width: props.names.length * (cell[0] + 24) + 24,
  height: 2 * (cell[1] + 24) + 60,
});

const Moment: FC<{ look: string; scene: string; props: object } & Pick<LooksProps, 'picture' | 'lang' | 'say'>> = ({ look, scene, props, picture, lang, say }) => {
  const spec: VideoSpec = { title: look, lang, look, scenes: [{ scene, say: [say] }] };
  // The caption is drawn on the first frame, so its first phrase is there from the start.
  const guess = buildTimeline(spec, undefined);
  const first = guess.lines[0].start;
  const timeline = { ...guess, lines: guess.lines.map((line) => ({ ...line, start: 0, words: line.words.map((word) => ({ ...word, start: word.start - first, end: word.end - first })) })) };
  const Scene = SCENES[scene];
  return (
    <VideoProvider slug="styles" spec={spec} files={{ sample: { file: picture } }} timeline={timeline}>
      {/* Long past its start, everything that arrives has arrived. */}
      <SceneProvider value={{ start: 0, end: 4, lines: timeline.lines }}>
        <Scene {...props} />
      </SceneProvider>
      <Captions />
    </VideoProvider>
  );
};

export const Looks: FC<LooksProps> = ({ names, picture, lang, title, say, steps }) => (
  <AbsoluteFill style={{ background: '#2a2d33', color: '#fff', fontFamily: 'sans-serif', fontSize: 26 }}>
    {names.map((look, i) => (
      <div key={look} style={{ position: 'absolute', left: 24 + i * (cell[0] + 24), top: 16 }}>
        <b>
          {i + 1} · {look}
        </b>
        {[
          { scene: 'Picture', props: { image: 'sample', headline: title } },
          { scene: 'Steps', props: { title, items: steps.map((text) => ({ text, at: -5 })) } },
        ].map((moment) => (
          <div key={moment.scene} style={{ width: cell[0], height: cell[1], overflow: 'hidden', position: 'relative', marginTop: 12 }}>
            <div style={{ width: W, height: H, transform: `scale(${SCALE})`, transformOrigin: '0 0', position: 'absolute' }}>
              <Moment look={look} {...moment} picture={picture} lang={lang} say={say} />
            </div>
          </div>
        ))}
      </div>
    ))}
  </AbsoluteFill>
);
