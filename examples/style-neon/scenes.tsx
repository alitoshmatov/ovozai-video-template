import type { FC } from 'react';
import { useColors, useCue, useScene } from '../../src/engine/context';
import { mix, travel } from '../../src/engine/motion';
import { ring, smooth, straight, type P } from '../../src/engine/shapes';
import { Board, Clips, Sign, Tube, Wall } from '../../src/styles/neon';

/* Caffeine's half-life is about five hours (4–6 in most adults), so half of a five o'clock coffee is still there at ten. */

const cup = (x: number, y: number, s: number) => ({
  body: `M${x - 200 * s} ${y}H${x + 200 * s}Q${x + 196 * s} ${y + 240 * s} ${x + 80 * s} ${y + 270 * s}H${x - 80 * s}Q${x - 196 * s} ${y + 240 * s} ${x - 200 * s} ${y}Z`,
  ear: `M${x + 196 * s} ${y + 44 * s}C${x + 330 * s} ${y + 20 * s} ${x + 320 * s} ${y + 190 * s} ${x + 160 * s} ${y + 186 * s}`,
  dish: `M${x - 280 * s} ${y + 322 * s}Q${x} ${y + 372 * s} ${x + 280 * s} ${y + 322 * s}`,
});

const steam = (x: number, y: number, high: number, now: number, beat: number) => smooth(Array.from({ length: 9 }, (_, i): P => [x + Math.sin(i * 1.05 + beat - now * 2.4) * (12 + i * 3.4), y - (i / 8) * high]));

const hand = (x: number, y: number, turn: number, long: number) => straight([[x, y], [x + Math.sin(turn * Math.PI * 2) * long, y - Math.cos(turn * Math.PI * 2) * long]]);

const clockFace = (x: number, y: number, r: number) => `${smooth(ring(x, y, r, r, 0, 1, 48))}Z`;

const Ticks: FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) => (
  <Tube
    color={color}
    width={8}
    d={Array.from({ length: 12 }, (_, i) => {
      const [a, long] = [(i / 12) * Math.PI * 2, i % 3 ? 14 : 30];
      return `M${x + Math.sin(a) * r} ${y - Math.cos(a) * r}L${x + Math.sin(a) * (r - long)} ${y - Math.cos(a) * (r - long)}`;
    }).join('')}
  />
);

export const Five: FC = () => {
  const colors = useColors();
  const { now } = useScene();
  const { body, ear, dish } = cup(500, 1050, 1);
  return (
    <Wall lamps={[{ x: 540, y: 330, r: 620, color: colors.accent }, { x: 500, y: 1150, r: 640, color: colors.second }, { x: 540, y: 760, r: 420, color: colors.third, on: 0.8 }]}>
      <Board>
        <Sign text="KOFE" y={352} width={430} color={colors.third} />
        <Sign text="UYQUNGIZNI O'G'IRLAYDI" y={492} width={920} color={colors.accent} />
        <Tube d={clockFace(500, 760, 176)} color={colors.third} />
        <Ticks x={500} y={760} r={146} color={colors.third} />
        <Tube d={hand(500, 760, 5 / 12 + now * 0.002, 78)} color={colors.accent} width={15} />
        <Tube d={hand(500, 760, now * 0.024, 118)} color={colors.accent} width={11} />
        <Tube d={steam(330, 1010, 150, now, 0)} color={colors.ink} width={8} opacity={0.75} />
        <Tube d={steam(670, 1010, 150, now, 2)} color={colors.ink} width={8} opacity={0.75} />
        <Tube d={ear} color={colors.second} />
        <Tube d={body} color={colors.second} width={16} />
        <Tube d={dish} color={colors.second} />
        <Tube d="M420 1168l44 -54l-14 44h40l-52 64l16 -54Z" color={colors.third} width={9} />
        <Clips at={[[500, 584], [500, 1320]]} />
      </Board>
    </Wall>
  );
};

export const Ten: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const { now } = useScene();
  const later = cue('@besh');
  const noon = cue('@tushgacha');
  const [left, right] = [cup(290, 860, 0.78), cup(780, 860, 0.78)];
  const drained = travel(now, later + 0.3, later + 1.4);
  const level = (x: number, share: number) => {
    const y = mix(1040, 892, share);
    const wide = mix(92, 146, share);
    return `M${x - wide} ${y}q${wide / 4} -14 ${wide / 2} 0t${wide / 2} 0t${wide / 2} 0t${wide / 2} 0`;
  };
  return (
    <Wall lamps={[{ x: 290, y: 940, r: 480, color: colors.second }, { x: 780, y: 940, r: 480, color: colors.second, on: now > later ? 1 : 0.1 }, { x: 540, y: 340, r: 520, color: colors.accent, on: now > noon ? 1 : 0.35 }]}>
      <Board>
        <Sign text="TUSHGACHA ICHING" y={400} width={880} color={colors.accent} at={noon} />
        <Sign text="17:00" x={270} y={760} width={330} color={colors.third} />
        <Sign text="22:00" x={770} y={760} width={330} color={colors.third} at={later} />
        <Tube d={left.body} color={colors.second} />
        <Tube d={left.ear} color={colors.second} width={11} />
        <Tube d={level(290, 1)} color={colors.third} width={10} />
        <Tube d={level(290, 0.55)} color={colors.third} width={10} />
        <Tube d={level(290, 0.1)} color={colors.third} width={10} />
        <Tube d={right.body} color={colors.second} at={later} />
        <Tube d={right.ear} color={colors.second} width={11} at={later} />
        <Tube d={level(780, mix(1, 0.52, drained))} color={colors.third} width={10} at={later} />
        <Tube d={level(780, 0.1)} color={colors.third} width={10} at={later} />
        <Sign text="100%" x={270} y={1270} width={260} color={colors.ink} />
        <Sign text="50%" x={770} y={1270} width={230} color={colors.accent} at={later + 1} />
        <Clips at={[[290, 1071], [780, 1071]]} />
      </Board>
    </Wall>
  );
};
