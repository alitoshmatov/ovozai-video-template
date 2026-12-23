import { Composition } from 'remotion';
import { FPS, SIZES, loadVideo, slugs } from './engine/load';
import { Looks, looksSize } from './engine/LookSheet';
import { PER_SHEET, Sheet, sheetMoments, sheetSize, type SheetProps } from './engine/Sheet';
import { Video } from './engine/Video';

const safe = (slug: string) => slug.replace(/[^a-zA-Z0-9-]/g, '-');

export const Root = () => (
  <>
    {slugs.map((slug) => {
      const { spec, timeline } = loadVideo(slug);
      const [width, height] = SIZES[spec.format ?? 'vertical'];
      return <Composition key={slug} id={safe(slug)} component={Video} width={width} height={height} fps={FPS} durationInFrames={Math.round(timeline.seconds * FPS)} defaultProps={{ slug }} />;
    })}
    {/* What `npm run sheet` draws, on its first frame. (As long as the video, or Remotion hides the later scenes.) */}
    {slugs.flatMap((slug) =>
      Array.from({ length: Math.ceil(sheetMoments(slug).length / PER_SHEET) }, (_, page) => {
        const { width, height } = sheetSize(slug, page);
        return <Composition key={`${slug}-${page}`} id={`${safe(slug)}--sheet-${page + 1}`} component={Sheet} width={width} height={height} fps={FPS} durationInFrames={Math.round(loadVideo(slug).timeline.seconds * FPS)} defaultProps={{ slug, page }} />;
      }),
    )}
    {/* What `npm run sheet <name> 4-8` draws: a few seconds of it. */}
    {slugs.length > 0 && (
      <Composition
        id="moments"
        component={Sheet}
        calculateMetadata={({ props }: { props: SheetProps }) => {
          const { width, height } = sheetSize(props.slug, 0, props.span);
          return { width, height, durationInFrames: Math.round(loadVideo(props.slug).timeline.seconds * FPS) };
        }}
        width={700}
        height={1250}
        fps={FPS}
        durationInFrames={1}
        defaultProps={{ slug: slugs[0], page: 0, span: [0, 4] } as SheetProps}
      />
    )}
    {/* What `npm run looks` draws. */}
    <Composition
      id="looks"
      component={Looks}
      calculateMetadata={looksSize}
      width={700}
      height={1250}
      fps={FPS}
      durationInFrames={1}
      defaultProps={{ names: ['paper', 'night', 'clean'], picture: 'paper.jpg', lang: 'uz', title: "Choy nega soviydi?", say: "Issiq choy tez soviydi", steps: ["Issiq bug' chiqadi", 'Piyola isiydi', 'Havo aylanadi'] }}
    />
  </>
);
