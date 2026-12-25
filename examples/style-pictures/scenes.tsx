import { AbsoluteFill } from 'remotion';
import { useColors, useCue, useScene, useShown } from '../../src/engine/context';
import { arrive, mix, scatter, travel } from '../../src/engine/motion';
import { Cutout } from '../../src/scenes';
import { Paper, Words } from '../../src/scenes/parts';

/* This video's own scenes: light, drawn in code, so that it moves exactly with the words. The frame is 1080×1920. */

const RAINBOW = ['#ff4d4d', '#ff9a3d', '#ffe14d', '#4fd66b', '#3fa2ff', '#4b5cff', '#a45bff'];
const RED = '#ff5a4d';
const BLUE = '#4aa8ff';

const Drawing = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    {children}
  </svg>
);

const Sun = ({ x, y, size }: { x: number; y: number; size: number }) => {
  const { now } = useScene();
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, transform: `rotate(${now * 4}deg)` }}>
      <Cutout id="sun" />
    </div>
  );
};

/** A white ray meets a prism and opens into its colours. */
export const Colours = () => {
  const cue = useCue();
  const { now } = useScene();
  const ray = travel(now, 0.3, cue('@oq', 1) + 0.3);
  const open = travel(now, cue('@ichida', 2) - 0.1, cue('@hamma', 2.5) + 0.5);
  const [from, prism] = [{ x: 330, y: 420 }, { x: 560, y: 800 }];
  return (
    <AbsoluteFill>
      <Paper />
      <Drawing>
        <line x1={from.x} y1={from.y} x2={mix(from.x, prism.x, ray)} y2={mix(from.y, prism.y, ray)} stroke="#fff" strokeWidth={26} strokeLinecap="round" />
        {RAINBOW.map((color, i) => {
          const x = mix(170, 910, i / (RAINBOW.length - 1));
          const width = 740 / (RAINBOW.length - 1) / 2;
          return (
            <path
              key={color}
              d={`M ${prism.x} ${prism.y + 20} L ${mix(prism.x, x - width, open)} ${mix(prism.y + 20, 1370, open)} L ${mix(prism.x, x + width, open)} ${mix(prism.y + 20, 1370, open)} Z`}
              fill={color}
              opacity={open > 0 ? 0.92 : 0}
            />
          );
        })}
        <path d="M 560 660 L 700 910 L 420 910 Z" fill="#dfe9ff" fillOpacity={0.28} stroke="#fff" strokeWidth={8} strokeLinejoin="round" />
      </Drawing>
      <Sun x={280} y={340} size={380} />
    </AbsoluteFill>
  );
};

const DOTS = Array.from({ length: 46 }, (_, i) => ({ x: 70 + scatter(`x${i}`) * 940, y: 560 + scatter(`y${i}`) * 780, r: 7 + scatter(`r${i}`) * 8 }));

/** Red goes straight through the air; blue bounces off it in every direction. */
export const Scatter = () => {
  const cue = useCue();
  const { now } = useScene();
  const white = travel(now, 0.2, cue('@uriladi'));
  const red = travel(now, cue('@qizil'), cue("@o'tib") + 0.4);
  const blue = arrive(now, cue("@ko'k"), 0.6);
  const calm = 1 - 0.75 * blue;
  return (
    <AbsoluteFill>
      <Paper />
      <Drawing>
        {DOTS.map((dot, i) => (
          <circle key={i} cx={dot.x + Math.sin(now * 1.3 + i) * 7} cy={dot.y + Math.cos(now * 1.1 + i * 2) * 7} r={dot.r} fill="#c9d6f2" opacity={0.55} />
        ))}
        <line x1={540} y1={-20} x2={540} y2={mix(-20, 560, white)} stroke="#fff" strokeWidth={30} strokeLinecap="round" />
        <line x1={540} y1={560} x2={mix(540, 566, red)} y2={mix(560, 1960, red)} stroke={RED} strokeWidth={22} strokeLinecap="round" opacity={red > 0 ? calm : 0} />
        {blue > 0 &&
          DOTS.slice(0, 26).flatMap((dot, i) =>
            Array.from({ length: 6 }, (_, n) => {
              const angle = (n / 6) * Math.PI * 2 + scatter(`a${i}`) * 6;
              const phase = (now * 0.75 + scatter(`p${i}-${n}`)) % 1;
              const [near, far] = [20 + phase * 330, 20 + phase * 330 + 70];
              return (
                <line
                  key={`${i}-${n}`}
                  x1={dot.x + Math.cos(angle) * near}
                  y1={dot.y + Math.sin(angle) * near}
                  x2={dot.x + Math.cos(angle) * far}
                  y2={dot.y + Math.sin(angle) * far}
                  stroke={BLUE}
                  strokeWidth={10}
                  strokeLinecap="round"
                  opacity={blue * Math.sin(phase * Math.PI)}
                />
              );
            }),
          )}
      </Drawing>
    </AbsoluteFill>
  );
};

/** The same air is a short way through at noon and a long one in the evening. */
export const LongWay = () => {
  const colors = useColors();
  const show = useShown();
  const cue = useCue();
  const { now } = useScene();
  const noon = travel(now, 0.1, 0.8);
  const evening = travel(now, cue('@nur') - 0.1, cue('@bosadi') + 0.3);
  const sun = travel(now, cue('@quyosh') + 0.5, cue('@nur') + 0.2);
  // The planet, the air around it, and a person standing at its top.
  const [earth, air] = [700, 830];
  const top = 1230;
  const angle = mix(-Math.PI / 2, -Math.PI, sun); // the sun goes down, from overhead to the horizon
  const place = { x: 540 + Math.cos(angle) * 430, y: top - 20 + Math.sin(angle) * 760 };
  const enters = 540 - Math.sqrt(air ** 2 - earth ** 2);
  return (
    <AbsoluteFill>
      <Paper />
      <Drawing>
        <circle cx={540} cy={top + earth} r={air} fill={BLUE} opacity={0.32} />
        <circle cx={540} cy={top + earth} r={earth} fill="#23395c" />
        <line x1={540} y1={top - (air - earth)} x2={540} y2={mix(top - (air - earth), top - 4, noon)} stroke={colors.accent} strokeWidth={18} strokeLinecap="round" />
        <line x1={Math.max(0, enters)} y1={top - 6} x2={mix(Math.max(0, enters), 536, evening)} y2={top - 6} stroke={RED} strokeWidth={18} strokeLinecap="round" opacity={evening > 0 ? 1 : 0} />
        {Array.from({ length: 26 }, (_, i) => {
          const along = i / 25;
          const phase = (now * 0.8 + scatter(`s${i}`)) % 1;
          const x = mix(Math.max(0, enters), 520, along);
          const lean = (scatter(`l${i}`) - 0.5) * 90;
          return evening > along ? <line key={i} x1={x + lean * phase} y1={top - 26 - phase * 150} x2={x + lean * (phase + 0.25)} y2={top - 26 - (phase + 0.25) * 150} stroke={BLUE} strokeWidth={8} strokeLinecap="round" opacity={Math.sin(phase * Math.PI)} /> : null;
        })}
        <circle cx={540} cy={top - 8} r={17} fill="#fff" />
      </Drawing>
      <Sun x={place.x} y={place.y} size={300} />
      <Words size={58} color={colors.accent} style={{ position: 'absolute', left: 590, top: 1040, opacity: noon }}>
        {show('tushda')}
      </Words>
      <Words size={58} color={RED} style={{ position: 'absolute', left: 290, top: 1290, opacity: evening }}>
        {show('kechqurun')}
      </Words>
    </AbsoluteFill>
  );
};
