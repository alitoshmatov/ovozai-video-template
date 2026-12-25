import type { FC } from 'react';
import { useColors, useCue } from '../../src/engine/context';
import { Drawing } from '../../src/engine/draw';
import { scatter } from '../../src/engine/motion';
import { ring, smooth } from '../../src/engine/shapes';
import { Board, Chalk, Circle, Hatch, Line, Tick, Write } from '../../src/styles/chalk';

/** A pizza from above: crust, cheese, slices, and what lies on it. */
const Pizza: FC<{ x: number; y: number; r: number; at?: number; slices?: number; bits?: number }> = ({ x, y, r, at, slices = 8, bits = 9 }) => {
  const colors = useColors();
  const when = (extra: number) => (at === undefined ? undefined : at + extra);
  const inner = r * 0.86;
  return (
    <>
      <Hatch id={`cheese${x}${y}`} inside={smooth(ring(x, y, inner), true)} x={x - r} y={y - r} width={r * 2} height={r * 2} gap={r * 0.082} line={r * 0.075} color="#f3c65a" opacity={0.85} at={when(0.35)} length={0.8} />
      <Circle x={x} y={y} r={r} width={13} color="#e9b27a" at={at} length={0.5} />
      <Circle x={x} y={y} r={inner} width={7} color="#e9b27a" at={when(0.25)} length={0.45} seed="in" />
      {Array.from({ length: slices / 2 }, (_, i) => {
        const turn = (i / slices) * Math.PI * 2 + 0.2;
        const [dx, dy] = [Math.cos(turn) * inner, Math.sin(turn) * inner];
        return <Line key={i} points={[[x - dx, y - dy], [x + dx, y + dy]]} width={6} at={when(0.7 + i * 0.08)} length={0.2} seed={`s${i}`} />;
      })}
      {Array.from({ length: bits }, (_, i) => {
        const turn = i * 2.399 + scatter(`b${x}${i}`) * 0.4;
        const far = inner * Math.sqrt((i + 0.7) / bits) * 0.82;
        const [bx, by, br] = [x + Math.cos(turn) * far, y + Math.sin(turn) * far, Math.min(30, r * 0.125)];
        return i % 4 === 3 ? (
          <Chalk key={i} d={smooth([[bx - br, by + br * 0.5], [bx, by - br * 0.6], [bx + br, by - br * 0.2], [bx + br * 0.2, by + br * 0.6], [bx - br, by + br * 0.5]])} color="#2f7d3c" fill="#58b45c" width={6} at={when(1 + i * 0.04)} length={0.15} />
        ) : (
          <Circle key={i} x={bx} y={by} r={br} width={8} color="#ff9c86" fill="#d9503f" at={when(1 + i * 0.04)} length={0.15} seed={`p${i}`} />
        );
      })}
    </>
  );
};

/** A length with its two ends: how wide something is. */
const Width: FC<{ x: number; y: number; r: number; at: number }> = ({ x, y, r, at }) => {
  const colors = useColors();
  return (
    <>
      <Line points={[[x - r, y], [x + r, y]]} width={6} color={colors.third} at={at} length={0.3} />
      {[x - r, x + r].map((end) => (
        <Line key={end} points={[[end, y - 20], [end, y + 20]]} width={6} color={colors.third} at={at} length={0.1} />
      ))}
    </>
  );
};

export const Pizzas: FC = () => {
  const colors = useColors();
  const cue = useCue();
  return (
    <Board>
      <Drawing>
        <Pizza x={352} y={890} r={278} />
        <Pizza x={856} y={740} r={174} slices={6} bits={6} />
        <Pizza x={856} y={1128} r={174} slices={6} bits={6} />
        <Width x={352} y={1212} r={278} at={cue('@qirq')} />
        <Width x={856} y={1340} r={174} at={cue('@yigirma')} />
        <Line points={[[626, 600], [622, 1330]]} dash="26 24" width={6} color={colors.soft} />
        <Line points={[[190, 522], [890, 514]]} width={9} color={colors.accent} at={0.1} length={0.5} />
      </Drawing>
      <Write title text={"QAYSI BIRIDA\nPITSA KO'P?"} y={244} size={128} />
      <Write text="40 sm" x={352} y={1240} size={96} color={colors.third} at={cue('@qirq')} />
      <Write text="25 sm dan" x={856} y={1364} size={80} color={colors.third} at={cue('@yigirma')} />
    </Board>
  );
};

export const Sums: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const sum = cue('@radius');
  const answer = cue('@katta');
  return (
    <Board>
      <Drawing>
        <Pizza x={250} y={560} r={150} />
        <Pizza x={160} y={1000} r={94} slices={6} bits={4} />
        <Pizza x={345} y={1120} r={94} slices={6} bits={4} />
        <Line points={[[250, 560], [390, 520]]} width={10} color={colors.third} at={sum} length={0.3} />
        <Circle x={735} y={690} r={250} ry={88} width={10} color={colors.accent} at={answer} length={0.45} />
        <Tick x={945} y={520} size={130} at={answer + 0.4} />
      </Drawing>
      <Write title text="S = π × r²" y={250} size={120} color={colors.third} at={0.1} />
      <Write text="π × 20²" x={735} y={500} size={92} at={sum} />
      <Write title text="1 257 sm²" x={735} y={632} size={100} at={sum + 0.7} />
      <Write text="2 × π × 12,5²" x={735} y={960} size={92} at={sum + 1.3} />
      <Write title text="982 sm²" x={735} y={1092} size={112} at={sum + 2} color={colors.soft} />
      <Write title text="+28 %" y={1230} size={180} color={colors.accent} at={answer + 0.5} />
    </Board>
  );
};
