import type { FC } from 'react';
import { useCue, useScene } from '../../src/engine/context';
import { travel } from '../../src/engine/motion';
import { Count, Fit, Ground, Slab, Squares } from '../../src/styles/bold';

export const SixtyDays: FC = () => {
  const cue = useCue();
  const { now, seconds } = useScene();
  const sixty = cue('@oltmish');
  const push = 1 + 0.05 * travel(now, sixty, seconds);
  return (
    <Ground>
      <Fit text="KUNIGA 4 SOAT TELEFON" y={236} width={960} />
      <Fit text="YILIGA" y={372} width={960} tall={0.62} color="accent" />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 45%' }}>
        <Count to={60} at={0} length={sixty + 0.1} y={640} width={960} tall={0.76} style={{ letterSpacing: '-0.05em' }} />
        <Slab text="KUN" x={770} y={1205} size={132} color="second" ink="ink" at={sixty + 0.3} turn={-6} />
      </div>
      <Squares count={365} on={61} columns={41} x={60} y={1610} width={960} at={0} length={sixty + 0.1} />
    </Ground>
  );
};

export const Half: FC = () => {
  const cue = useCue();
  const thirty = cue('@o\'ttiz');
  return (
    <Ground color="ink" then={[{ color: 'second', at: thirty, from: 'bottom' }]}>
      <Fit text="YARMINI" y={300} color="accent" until={thirty} />
      <Fit text="QISQARTIRING" y={690} color="paper" at={0.35} how="left" until={thirty} />
      <Fit text="4 → 2 SOAT" y={930} color="accent" at={0.8} how="right" until={thirty} />
      <Fit text="+30" y={300} width={1000} tall={1.35} at={thirty + 0.05} />
      <Fit text="KUN SIZNIKI" y={1190} at={thirty + 0.4} how="rise" color="paper" />
    </Ground>
  );
};
