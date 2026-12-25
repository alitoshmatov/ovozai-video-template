import type { FC } from 'react';
import { useColors, useCue, useScene } from '../../src/engine/context';
import { mix, travel } from '../../src/engine/motion';
import { Ground, Pin, Stage, Title, type View } from '../../src/styles/3d';
import { Engine, pistonAt } from './engine';

/* A real one at 3 000 turns a minute fires 100 times a second; here it's slowed down enough to see. */

export const Whole: FC = () => {
  const colors = useColors();
  const { now } = useScene();
  const view: View = { turn: 31 - now * 1.6, lift: 15, far: 36.8 - now * 0.35, look: [0.2, 0.95, -0.3] };
  return (
    <Ground>
      <Stage view={view}>
        <Engine turn={0.05 + now * 0.95} />
      </Stage>
      <Title text="KAPOT OSTIDA" y={236} width={800} />
      <Title text="SONIYASIGA 100 OLOV" y={352} width={950} color={colors.accent} />
    </Ground>
  );
};

export const Close: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const { now, seconds } = useScene();
  const back = travel(now, cue('L2') - 0.2, cue('L2') + 1);
  const view: View = { turn: mix(20, 33, now / seconds), lift: mix(9, 13, back), far: mix(19, 26, back), look: [mix(1.15, 1.5, back), mix(1.35, -0.1, back), 0] };
  const turn = 0.42 + now * 0.42;
  return (
    <Ground sun="#8fd0c8" y={0.48}>
      <Stage view={view} line={6}>
        <Engine turn={turn} />
      </Stage>
      <Pin view={view} spot={[1.15, 4.3, 0.2]} to={[300, 330]} text="svecha" at={cue('@Svecha')} until={cue('L2') + 0.4} color={colors.second} />
      <Pin view={view} spot={pistonAt(turn, 2)} to={[800, 330]} text="porshen" at={cue('@porshenni')} until={cue('L2') + 0.4} />
      <Pin view={view} spot={[2.3, -1.75, 0.36]} to={[330, 1330]} text="kolenval" at={cue('@valni')} color={colors.second} />
    </Ground>
  );
};
