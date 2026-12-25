import type { FC } from 'react';
import { useColors, useCue, useScene } from '../../src/engine/context';
import { arrive, scatter } from '../../src/engine/motion';
import { Blast, Dots, Fire, Panel, Plate, Rush, Sheet, Sound } from '../../src/styles/comic';

const Pan: FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} stroke="#14110f" strokeWidth={12} strokeLinejoin="round">
    <path d="M252 26L600 -34Q640 -38 640 -6Q640 24 604 26L262 74Z" fill="#7a3b1e" />
    <path d="M430 -2L590 -28" stroke="#c9764a" strokeWidth={10} strokeLinecap="round" />
    <path d="M-290 0H290Q282 128 190 144H-190Q-282 128 -290 0Z" fill="#3a4250" />
    <path d="M-248 34Q-236 104 -170 116" fill="none" stroke="#8d9bb0" strokeWidth={14} strokeLinecap="round" />
    <path d="M-310 -16H310V16H-310Z" fill="#5a6577" />
  </g>
);

const Stove: FC<{ y: number; lit: boolean }> = ({ y, lit }) => {
  const { now } = useScene();
  return (
    <g stroke="#14110f" strokeWidth={10} strokeLinejoin="round">
      <rect x={-20} y={y} width={1120} height={600} fill="#c8d0dc" />
      <rect x={-20} y={y} width={1120} height={40} fill="#eef2f7" />
      {[210, 400, 680, 870].map((x, i) => (
        <g key={x} transform={`translate(${x} ${y + 206}) rotate(${lit && i === 1 ? 90 : 0})`}>
          <circle r={52} fill="#3a4250" />
          <path d="M0 -44V-8" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
        </g>
      ))}
      <path d={`M300 ${y}V${y - 30}H760V${y}`} fill="none" strokeWidth={18} />
      {lit &&
        Array.from({ length: 9 }, (_, i) => {
          const [a, h] = [350 + i * 45, 34 + scatter(`g${i}${Math.floor(now * 10)}`) * 8];
          return <path key={i} d={`M${a - 14} ${y - 2}Q${a - 12} ${y - h * 0.6} ${a} ${y - h}Q${a + 12} ${y - h * 0.6} ${a + 14} ${y - 2}Z`} fill="#38b6ff" strokeWidth={5} />;
        })}
    </g>
  );
};

/** A glass tipped over, and the water falling out of it down to `floor`. */
const Pour: FC<{ x: number; y: number; floor: number }> = ({ x, y, floor }) => {
  const { now } = useScene();
  const sway = Math.sin(now * 14) * 7;
  return (
    <g stroke="#14110f" strokeWidth={11} strokeLinejoin="round">
      <path d={`M${x - 96} ${y + 60}C${x - 190} ${y + 90} ${x - 214 + sway} ${y + 210} ${x - 206} ${floor}H${x - 122}C${x - 128 + sway} ${y + 240} ${x - 110} ${y + 160} ${x - 34} ${y + 112}Z`} fill="#38b6ff" />
      <path d={`M${x - 172} ${y + 170}C${x - 186 + sway} ${y + 230} ${x - 182} ${y + 300} ${x - 180} ${floor - 30}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
      <g transform={`translate(${x} ${y}) rotate(-118)`}>
        <path d="M-84 -130H84L62 130H-62Z" fill="#dff3ff" />
        <path d="M-84 -130L84 -130L74 -14L-60 -128Z" fill="#38b6ff" strokeWidth={8} />
        <path d="M44 -70L30 90" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
      </g>
    </g>
  );
};

export const Boom: FC = () => {
  const colors = useColors();
  const { now } = useScene();
  const boom = 1.7;
  const jolt = now > boom && now < boom + 0.4 ? Math.sin(now * 90) * 14 * (1 - (now - boom) / 0.4) : 0;
  return (
    <Sheet>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${jolt}px, ${-jolt * 0.6}px)` }}>
        <Panel corners={[[44, 170], [1036, 130], [1036, 1780], [44, 1820]]} color="#1b8fe0">
          <Dots x={0} y={100} w={1080} h={1000} color="#0f63ab" to="top" gap={34} />
          <Rush x={500} y={960} clear={470} color="#ffffff" count={40} />
          <Stove y={1440} lit />
          <Blast x={470} y={900} wide={560} high={470} at={boom} />
          <Fire x={450} y={1246} wide={500} high={now > boom ? 600 : 420} />
          <Pan x={450} y={1250} size={0.98} />
          <Pour x={900} y={700} floor={now > boom ? 1010 : 1180} />
          <Sound text="BUMM!" x={440} y={905} width={690} at={boom} color="#ffffff" turn={-9} />
        </Panel>
      </div>
      <Plate text="YONAYOTGAN YOG'GA" y={236} width={880} turn={-2} />
      <Plate text="SUV QUYMANG!" y={382} x={600} width={760} turn={1.5} color={colors.second} ink="#ffffff" />
    </Sheet>
  );
};

export const Why: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const { now } = useScene();
  const steam = cue("@bug'ga");
  const second = cue('L2');
  const lid = cue('@qopqoq');
  const puff = arrive(now, steam, 0.5);
  const down = arrive(now, lid, 0.4);
  const safe = now >= second;
  return (
    <Sheet>
      <Panel corners={[[44, 170], [1036, 130], [1036, 800], [44, 880]]} color="#ff8a00">
        <Dots x={0} y={120} w={1080} h={800} color="#e8252b" gap={34} />
        <Rush x={620} y={540} clear={330} color="#ffe14a" count={36} />
        <path d="M210 420C210 420 130 540 130 610A80 80 0 0 0 290 610C290 540 210 420 210 420Z" fill="#38b6ff" stroke={colors.ink} strokeWidth={12} />
        <path d="M172 610A40 40 0 0 0 206 652" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" />
        <path d="M330 580H420M392 546L428 580L392 614" fill="none" stroke={colors.ink} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(700 560) scale(${0.12 + puff * 0.88})`} stroke={colors.ink} strokeWidth={12}>
          {[0, 1].map((layer) => (
            <g key={layer} stroke={layer ? 'none' : colors.ink} strokeWidth={24} fill={layer ? '#ffffff' : colors.ink}>
              {[[-160, 40, 100], [-90, -80, 115], [40, -120, 125], [160, -40, 112], [150, 80, 100], [20, 100, 118], [-60, 30, 130], [60, 0, 130]].map(([x, y, r], i) => (
                <circle key={i} cx={x + Math.sin(now * 3 + i) * 8} cy={y} r={r} />
              ))}
            </g>
          ))}
        </g>
        <Sound text="×1 700" x={700} y={560} width={340} at={steam + 0.35} turn={-5} />
      </Panel>
      <Panel corners={[[44, 940], [1036, 860], [1036, 1780], [44, 1820]]} color={safe ? '#2fb673' : '#1b8fe0'}>
        <Dots x={0} y={860} w={1080} h={700} color={safe ? '#1c8a53' : '#0f63ab'} to="top" gap={34} />
        <Stove y={1446} lit={now < second + 0.7} />
        {down < 0.9 && <Fire x={450} y={1246} wide={430} high={(250 + puff * 90) * (1 - down * 0.8)} />}
        <Pan x={450} y={1262} size={0.9} />
        <g transform={`translate(450 ${1248 - (1 - down) * 900}) rotate(${(1 - down) * -14})`} stroke={colors.ink} strokeWidth={12} strokeLinejoin="round">
          <path d="M-270 0Q-240 -120 0 -124Q240 -120 270 0Z" fill="#dfe6ef" />
          <path d="M-190 -40Q-150 -88 -50 -96" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" />
          <path d="M-46 -124V-160H46V-124" fill="#3a4250" />
        </g>
      </Panel>
      <Plate text="QOPQOQ YOPING!" y={965} width={700} turn={-3} at={cue('@yoping')} color="#ffffff" />
      <Plate text="SUV → BUG'" y={236} width={520} turn={-2} x={330} />
    </Sheet>
  );
};
