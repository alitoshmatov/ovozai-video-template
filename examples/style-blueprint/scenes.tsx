import type { FC } from 'react';
import { useColors, useCue, useScene } from '../../src/engine/context';
import { Drawing } from '../../src/engine/draw';
import { arrive, mix, travel } from '../../src/engine/motion';
import { rounded, straight, type P } from '../../src/engine/shapes';
import { Cut, Draft, Heading, Name, Sheet } from '../../src/styles/blueprint';

/* A pin tumbler lock from the side. The key pins ride on the key's teeth; with the right key every joint between a key
 * pin and the pin above it lies on the shear line, and the core is free to turn. */

const SHEAR = 1010; // the line between the body and the core
const FLOOR = 1196; // where the key's channel ends
const PINS = [452, 556, 660, 764, 868];
const CUTS = [1098, 1062, 1118, 1078, 1104]; // the key's height under each pin
const WIDE = 60;

/** The key's upper edge, from its shoulder to its tip, when it's all the way in. */
const TEETH: P[] = [[326, 1050], [404, 1050], ...PINS.flatMap((x, i): P[] => [[x - 17, CUTS[i]], [x + 17, CUTS[i]], ...(i < 4 ? [[x + 52, Math.min(CUTS[i], CUTS[i + 1]) - 30] as P] : [])]), [902, 1104], [924, 1160]];

function heightAt(x: number) {
  if (x <= TEETH[0][0]) return TEETH[0][1];
  for (let i = 1; i < TEETH.length; i++) {
    const [a, b] = [TEETH[i - 1], TEETH[i]];
    if (x <= b[0]) return mix(a[1], b[1], (x - a[0]) / Math.max(1, b[0] - a[0]));
  }
  return FLOOR;
}

const Spring: FC<{ x: number; top: number; bottom: number }> = ({ x, top, bottom }) => {
  const turns = 7;
  const points = Array.from({ length: turns * 2 + 1 }, (_, i): P => [x + (i % 2 ? 1 : -1) * 21, mix(top, bottom, i / (turns * 2))]);
  return <Draft d={straight(points)} width={5} />;
};

export const Lock: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const { now } = useScene();
  const enter = cue('L2');
  const line = cue('@chiziqqa');
  const inside = travel(now, enter, enter + 1.9);
  const shift = mix(-640, 0, inside); // how far the key still has to go
  const free = arrive(now, line, 0.4);
  const key = `M${326 + shift} 1050${TEETH.slice(1).map(([x, y]) => `L${x + shift} ${y}`).join('')}L${924 + shift} 1180L${326 + shift} 1180Z`;
  const body = `${rounded(330, 560, 650, 830, 34)}M330 ${SHEAR}H940V1262H330Z${PINS.map((x) => `M${x - WIDE / 2} 640H${x + WIDE / 2}V${SHEAR}H${x - WIDE / 2}Z`).join('')}`;
  const core = `M330 ${SHEAR}H940V1262H330ZM330 1040H930V${FLOOR}H330Z${PINS.map((x) => `M${x - WIDE / 2} ${SHEAR}H${x + WIDE / 2}V1040H${x - WIDE / 2}Z`).join('')}`;
  return (
    <Sheet title="Silindr qulf" number="05">
      <Drawing>
        <Cut d={body} gap={22} />
        <Draft d={rounded(330, 560, 650, 830, 34)} width={8} />
        <Cut d={core} gap={14} turn={-45} color={colors.third} opacity={0.6} fill={`color-mix(in srgb, ${colors.third} ${10 + free * 26}%, ${colors.paper})`} />
        <Draft d={`M330 ${SHEAR}H940V1262H330`} width={7} color={colors.third} />
        <Draft d={`M330 1040H${PINS[0] - WIDE / 2}M330 ${FLOOR}H930V1040H${PINS[4] + WIDE / 2}`} thin />
        {PINS.map((x, i) => {
          const foot = Math.min(FLOOR - 14, heightAt(x - shift));
          const joint = foot - (CUTS[i] - SHEAR); // the key pin's top
          return (
            <g key={x}>
              <Draft d={`M${x - WIDE / 2} ${SHEAR}V640H${x + WIDE / 2}V${SHEAR}`} width={5} />
              <Spring x={x} top={644} bottom={joint - 124} />
              <path d={rounded(x - 24, joint - 122, 48, 119, 7)} fill="#ff7a59" stroke={colors.ink} strokeWidth={5} />
              <path d={`M${x - 24} ${joint + 2}H${x + 24}V${foot - 22}L${x + 9} ${foot}H${x - 9}L${x - 24} ${foot - 22}Z`} fill={colors.accent} stroke={colors.ink} strokeWidth={5} strokeLinejoin="round" />
            </g>
          );
        })}
        <path d={key} fill="#dbe9ff" stroke={colors.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M${340 + shift} 1150H${900 + shift}`} stroke="#8fa9cf" strokeWidth={7} />
        <g transform={`translate(${shift} 0)`}>
          <path d={`${rounded(76, 966, 256, 298, 112)}M130 1115a46 46 0 1 0 92 0a46 46 0 1 0 -92 0Z`} fillRule="evenodd" fill="#dbe9ff" stroke={colors.ink} strokeWidth={7} />
        </g>
        <Draft d={`M286 ${SHEAR}H1010`} dash="34 12 8 12" color={colors.accent} width={6 + free * 5} at={line - 0.1} length={0.4} />
        <Draft d="M104 912a112 60 0 0 1 200 0" color={colors.accent} width={9} at={line + 0.35} length={0.4} />
        {now > line + 0.7 && <path d="M318 936L276 918L314 888Z" fill={colors.accent} />}
        <Name part={[PINS[0], 700]} to={[312, 640]} text="prujina" at={cue('@ustuncha') + 0.5} until={line} color={colors.ink} size={40} />
        <Name part={[PINS[0], 930]} to={[312, 770]} text="ustuncha" at={cue('@ustuncha')} until={line} color="#ffa78f" size={40} />
        <Name part={[372, 1236]} to={[306, 1352]} text="o'zak" at={cue("@o'zakni")} color={colors.third} />
      </Drawing>
      <Heading over="SXEMA · KESIM A–A" lines={['KALIT QULFNI', 'QANDAY OCHADI?']} width={760} />
    </Sheet>
  );
};
