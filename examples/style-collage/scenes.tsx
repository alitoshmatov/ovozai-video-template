import type { FC } from 'react';
import { useColors, useCue, useScene } from '../../src/engine/context';
import { Drawing, Stroke } from '../../src/engine/draw';
import { travel } from '../../src/engine/motion';
import { straight, type P } from '../../src/engine/shapes';
import { Shape, Snip, Stamp, Strip, Table } from '../../src/styles/collage';

export const Weigh: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const house = cue('@uy');
  return (
    <Table print="rays">
      <Shape y={930} width={860} color={colors.second} />
      <Shape kind="sheet" x={560} y={1620} width={1300} height={420} color="#cfb98c" turn={-2} />
      <Snip image="scale" y={1015} width={940} edge={0} />
      <Snip image="tulip" x={196} y={888} height={640} at={0.15} turn={-3} />
      <Snip image="house" x={884} y={930} height={540} at={house} turn={2} />
      <Strip text="1 TA LOLA =" y={312} fit={760} turn={-2} color={colors.accent} ink="#fff6e4" x={450} />
      <Strip text="1 TA UY?" y={476} fit={610} turn={1.5} x={650} />
      <Stamp text="1637" x={540} y={1610} size={130} at={house + 0.5} color="#a3200f" />
    </Table>
  );
};

export const Fall: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const { now } = useScene();
  const fall = cue('@qulab');
  const points: P[] = [[110, 1180], [270, 1090], [420, 1120], [560, 900], [690, 690], [760, 620]];
  const drop = travel(now, fall - 0.1, fall + 0.5);
  return (
    <Table color="#dfcda6" print="dots">
      <Shape kind="sheet" y={960} width={960} height={920} color="#f7efda" turn={1} />
      <Drawing>
        {[640, 780, 920, 1060, 1200, 1340].map((y) => (
          <line key={y} x1={100} x2={980} y1={y} y2={y} stroke={colors.soft} strokeWidth={3} opacity={0.45} />
        ))}
        <Stroke d={straight(points)} at={0.1} length={1.2} color={colors.second} width={20} />
        <Stroke d={straight([[760, 620], [830, 1000], [900, 1350]])} at={fall - 0.1} length={0.5} color={colors.accent} width={24} />
      </Drawing>
      <Snip image="tulip" x={760 + 130 * drop} y={650 + 560 * drop} height={420} turn={8 + 95 * drop} />
      <Strip text="XARIDOR YO'Q" y={330} fit={860} turn={-1.5} color={colors.ink} ink="#fff6e4" />
      <Stamp text="QULADI" x={420} y={1290} size={150} at={fall + 0.4} />
    </Table>
  );
};
