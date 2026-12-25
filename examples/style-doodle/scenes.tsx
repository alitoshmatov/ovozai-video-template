import type { FC } from 'react';
import { useColors, useCue, useScene } from '../../src/engine/context';
import { Drawing } from '../../src/engine/draw';
import { mix, travel } from '../../src/engine/motion';
import { box, ring, type P } from '../../src/engine/shapes';
import { Arrow, Hand, Marker, Page, Pops } from '../../src/styles/doodle';

const SOCK: P[] = [[-52, 0], [52, 0], [50, 90], [54, 170], [120, 214], [146, 262], [112, 300], [40, 296], [-34, 262], [-58, 190], [-50, 90]];
const at = (points: P[], x: number, y: number, scale = 1): P[] => points.map(([px, py]) => [x + px * scale, y + py * scale]);

/** A sock hanging by its cuff, with stripes, dots or nothing on it. */
const Sock: FC<{ x: number; y: number; color: string; kind?: 'stripes' | 'dots' | 'plain'; scale?: number; swing?: number }> = ({ x, y, color, kind = 'plain', scale = 1, swing = 0 }) => {
  const colors = useColors();
  const { now } = useScene();
  const s = `sock${x}`;
  return (
    <g transform={`rotate(${Math.sin(now * 2.2 + x) * swing} ${x} ${y})`}>
      <Marker closed curved points={at(SOCK, x, y, scale)} fill={color} seed={s} />
      <Marker points={at([[-50, 42], [50, 42]], x, y, scale)} seed={`${s}c`} width={9} />
      {kind === 'stripes' && [86, 128, 170].map((line) => <Marker key={line} points={at([[-50, line], [50, line]], x, y, scale)} color="#fff" width={17} seed={`${s}${line}`} />)}
      {kind === 'dots' && ([[-18, 90], [22, 122], [-22, 160], [20, 200], [70, 250], [0, 236]] as P[]).map(([dx, dy]) => <Marker key={dy} closed curved points={ring(x + dx * scale, y + dy * scale, 9 * scale, 9 * scale, 0, 0.9, 9)} color="#fff" fill="#fff" off={[0, 0]} shake={0.6} width={6} seed={`${s}${dy}`} />)}
      <Marker closed curved points={at([[52, 178], [120, 214], [146, 262], [112, 300], [70, 299], [84, 250]], x, y, scale)} fill={colors.ink} off={[0, 0]} seed={`${s}t`} width={6} />
    </g>
  );
};

const Peg: FC<{ x: number; y: number }> = ({ x, y }) => <Marker closed points={box(x - 15, y - 46, 30, 84).slice(0, 4)} fill="#e6b06a" off={[0, 0]} width={8} seed={`peg${x}`} shake={2} />;

const Machine: FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const colors = useColors();
  const { now } = useScene();
  const [cx, cy, r] = [x + w / 2, y + w * 0.6, w * 0.31];
  const spin = now * 0.7;
  return (
    <>
      <Marker closed points={box(x, y, w, w * 1.06).slice(0, 4)} fill="#dfe9f5" seed="body" width={13} />
      <Marker points={[[x, y + w * 0.2], [x + w, y + w * 0.2]]} seed="top" />
      <Marker closed curved points={ring(x + w * 0.84, y + w * 0.1, w * 0.055, w * 0.055, 0, 0.93, 10)} fill={colors.accent} off={[0, 0]} seed="knob" width={8} />
      <Marker points={[[x + w * 0.08, y + w * 0.1], [x + w * 0.34, y + w * 0.1]]} seed="slot" width={9} />
      <Marker closed curved points={ring(cx, cy, r, r, 0, 0.97, 22)} fill="#fff" off={[0, 0]} seed="door" width={15} />
      <Marker closed curved points={ring(cx, cy, r * 0.76, r * 0.76, 0, 0.97, 20)} fill="#a9d4ff" off={[0, 0]} seed="glass" width={9} />
      {[0, 0.33, 0.66].map((turn, i) => (
        <Marker key={turn} curved points={ring(cx, cy, r * (0.3 + i * 0.14), r * (0.3 + i * 0.14), spin + turn, spin + turn + 0.3, 8)} color={['#fff', colors.accent, colors.second][i]} width={16} seed={`w${i}`} />
      ))}
    </>
  );
};

export const Line: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const gone = cue("@yo'q");
  const rope: P[] = [[-20, 590], [170, 622], [400, 640], [650, 640], [880, 622], [1100, 590]];
  const hang = (x: number) => (x === 190 || x === 880 ? 622 : 638);
  return (
    <Page>
      <Drawing>
        <Marker curved points={rope} width={9} seed="rope" />
        <Sock x={190} y={hang(190)} color={colors.accent} kind="stripes" swing={4} scale={1.2} />
        <Sock x={420} y={hang(420)} color={colors.third} kind="dots" swing={3} scale={1.2} />
        <Sock x={650} y={hang(650)} color={colors.second} swing={4} scale={1.2} />
        <Marker closed curved points={at(SOCK, 880, hang(880), 1.2)} dash="28 26" color={colors.accent} seed="none" width={13} />
        {[190, 420, 650, 880].map((x) => (
          <Peg key={x} x={x} y={hang(x)} />
        ))}
        <Machine x={150} y={1056} w={470} />
        <Pops x={385} y={1338} r={262} rays={4} from={0.86} to={1.02} at={gone + 1} color={colors.accent} />
        <Arrow from={[936, 1050]} to={[664, 1330]} bend={-130} at={gone + 0.4} color={colors.accent} width={15} />
      </Drawing>
      <Hand text="PAYPOQNING JUFTI" y={236} fit={860} />
      <Hand text="QAYERGA KETADI?" y={352} fit={880} under={colors.second} />
      <Hand text="?" x={890} y={690} size={210} color={colors.accent} />
      <Hand text={'shu\nyerdami?'} x={860} y={1370} size={74} color={colors.accent} at={gone + 0.8} turn={-5} />
    </Page>
  );
};

export const Drum: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const { now } = useScene();
  const slip = cue('@tirqishga');
  const amount = travel(now, slip - 0.4, slip + 0.7);
  const [cx, cy] = [540, 960];
  return (
    <Page>
      <Drawing>
        <Marker closed curved points={ring(cx, cy, 440, 440, 0, 0.98, 34)} fill="#dfe9f5" seed="shell" width={16} />
        <Marker closed curved points={ring(cx, cy, 312, 312, 0, 0.98, 26)} fill="#a9d4ff" off={[0, 0]} seed="drum" width={16} />
        {Array.from({ length: 12 }, (_, i) => {
          const turn = (i / 12 + now * 0.05) * Math.PI * 2;
          return <Marker key={i} closed curved points={ring(cx + Math.cos(turn) * 252, cy + Math.sin(turn) * 252, 18, 18, 0, 0.92, 12)} fill="#fff" off={[0, 0]} shake={1} width={8} seed={`h${i}`} />;
        })}
        <g transform={`translate(${mix(cx - 20, cx + 262, amount)} ${mix(cy - 150, cy + 214, amount)}) rotate(${40 * amount}) scale(${mix(1.05, 0.5, amount)})`}>
          <Sock x={0} y={0} color={colors.accent} kind="stripes" />
        </g>
        <Arrow from={[860, 470]} to={[912, 806]} bend={-60} at={slip} color={colors.accent} width={15} />
        <Pops x={860} y={1240} r={100} rays={5} from={-0.05} to={0.3} at={slip + 0.6} color={colors.accent} />
      </Drawing>
      <Hand text="MANA SHU TIRQISH!" y={300} fit={900} at={slip - 0.3} length={0.5} under={colors.second} />
    </Page>
  );
};
