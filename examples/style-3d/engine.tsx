import { useMemo, type FC } from 'react';
import * as THREE from 'three';
import { Box, gear, Plate, Rod, spark } from '../../src/styles/3d';

/* A four-cylinder engine, cut open along the middle of its cylinders. `turn` is the crankshaft's angle in turns; the
 * rest follows from it, the way it does in a real one: the rod's length never changes, each cylinder fires on every
 * second turn, and they fire in the order 1-3-4-2. */

const X = [-3.45, -1.15, 1.15, 3.45];
const FIRES = [0, 1.5, 0.5, 1]; // the turn (of two) on which each cylinder fires
const SHAFT = -1.75; // the height of the crankshaft
const THROW = 0.8;
const ROD = 2.9;
const DECK = 2.92; // the top of the cylinders
const HALF = 4.75; // half the engine's length

const C = { block: '#2b8790', cut: '#ef5a3c', head: '#3aa0a6', cover: '#23303f', piston: '#f3ead6', rod: '#c9d3dc', shaft: '#f5b52e', dark: '#4a5563', oil: '#c97a1c' };

/** The block's wall from above: a slab with half of every cylinder missing from its front. */
const wall = () => {
  const shape = new THREE.Shape();
  shape.moveTo(-HALF, 1.5);
  shape.lineTo(-HALF, 0);
  for (const x of X) {
    shape.lineTo(x - 0.95, 0);
    shape.absarc(x, 0, 0.95, Math.PI, 0, true);
  }
  shape.lineTo(HALF, 0);
  shape.lineTo(HALF, 1.5);
  return shape;
};

const web = () => {
  const shape = new THREE.Shape();
  shape.moveTo(-0.4, 0.8);
  shape.absarc(0, THROW, 0.42, Math.PI, 0, true);
  shape.lineTo(0.62, -0.1);
  shape.absarc(0, -0.1, 0.98, 0, Math.PI, true);
  return shape;
};

export const Engine: FC<{ turn: number }> = ({ turn }) => {
  const shapes = useMemo(() => ({ wall: wall(), web: web(), teeth: gear(44, 1.62, 0.16), flash: spark(11, 1.05, 0.5) }), []);
  const strips = [-HALF, ...X.flatMap((x) => [x - 0.95, x + 0.95]), HALF];
  return (
    <group>
      {/* the block, the crankcase and the head: only their back halves */}
      <Plate outline={shapes.wall} thick={DECK + 0.1} turn={[-Math.PI / 2, 0, 0]} at={[0, -0.1, 0]} color={C.block} />
      {Array.from({ length: 5 }, (_, i) => (
        <Box key={i} size={[strips[i * 2 + 1] - strips[i * 2], DECK + 0.1, 0.05]} at={[(strips[i * 2 + 1] + strips[i * 2]) / 2, (DECK - 0.1) / 2, 0.026]} color={C.cut} cut />
      ))}
      <Box size={[HALF * 2, 3.3, 0.2]} at={[0, -1.76, -1.4]} color={C.block} />
      <Box size={[HALF * 2, 0.24, 1.5]} at={[0, -3.42, -0.75]} color={C.dark} />
      <Box size={[HALF * 2 - 0.5, 0.42, 1.2]} at={[0, -3.09, -0.68]} color={C.oil} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box size={[0.24, 3.42, 1.5]} at={[side * (HALF - 0.12), -1.82, -0.76]} color={C.block} />
          <Box size={[0.24, 3.42, 0.05]} at={[side * (HALF - 0.12), -1.82, 0.026]} color={C.cut} cut />
        </group>
      ))}
      <Box size={[HALF * 2, 1.1, 1.5]} at={[0, DECK + 0.57, -0.76]} color={C.head} />
      <Box size={[HALF * 2, 1.1, 0.05]} at={[0, DECK + 0.57, 0.026]} color={C.cut} cut />
      <Box size={[HALF * 2 - 0.5, 0.62, 1.3]} at={[0, DECK + 1.44, -0.8]} color={C.cover} />

      {/* the crankshaft */}
      <group position={[0, SHAFT, 0]} rotation={[turn * Math.PI * 2, 0, 0]}>
        <Rod along="x" r={0.3} long={2.2} at={[-5.1, 0, 0]} color={C.shaft} />
        <Rod along="x" r={0.3} long={2.2} at={[5.1, 0, 0]} color={C.shaft} />
        {[0, 1, 2].map((i) => (
          <Rod key={i} along="x" r={0.34} long={1.3} at={[(X[i] + X[i + 1]) / 2, 0, 0]} color={C.shaft} />
        ))}
        {X.map((x, i) => (
          <group key={x} rotation={[i === 1 || i === 2 ? Math.PI : 0, 0, 0]}>
            {[-0.56, 0.32].map((side) => (
              <Plate key={side} outline={shapes.web} thick={0.24} at={[x + side, 0, 0]} turn={[Math.PI / 2, Math.PI / 2, 0]} color={C.shaft} />
            ))}
            <Rod along="x" r={0.3} long={0.7} at={[x, 0, THROW]} color={C.shaft} />
          </group>
        ))}
        <Plate outline={shapes.teeth} thick={0.4} at={[5.15, 0, 0]} turn={[0, Math.PI / 2, 0]} color={C.dark} />
        <Rod along="x" r={0.95} long={0.16} at={[5.62, 0, 0]} color={C.shaft} />
        <Rod along="x" r={0.95} long={0.42} at={[-5.35, 0, 0]} color={C.dark} />
      </group>

      {X.map((x, i) => {
        const angle = (turn + (i === 1 || i === 2 ? 0.5 : 0)) * Math.PI * 2;
        const up = THROW * Math.cos(angle);
        const out = THROW * Math.sin(angle);
        const reach = Math.sqrt(ROD ** 2 - out ** 2);
        const pin = SHAFT + up + reach; // the piston's pin
        const crown = pin + 0.78;
        const phase = (((turn - FIRES[i]) % 2) + 2) % 2; // turns since this cylinder fired
        const fire = Math.max(0, 1 - phase / 0.42);
        const [open, shut] = [phase > 1 && phase < 1.5, phase > 0.5 && phase < 1];
        return (
          <group key={x}>
            <group position={[x, SHAFT + up, out]} rotation={[-Math.asin(out / ROD), 0, 0]}>
              <Rod along="x" r={0.5} long={0.36} color={C.rod} />
              <Box size={[0.24, ROD - 0.6, 0.42]} at={[0, ROD / 2, 0]} color={C.rod} />
              <Rod along="x" r={0.32} long={0.34} at={[0, ROD, 0]} color={C.rod} />
            </group>
            <Rod r={0.9} long={1.34} at={[x, pin + 0.11, 0]} color={C.piston} />
            {[0.62, 0.42, 0.22].map((ring) => (
              <Rod key={ring} r={0.925} long={0.07} at={[x, pin + ring, 0]} color={C.dark} />
            ))}
            {fire > 0 && <Rod r={0.88} long={Math.max(0.05, DECK - crown)} at={[x, (DECK + crown) / 2, 0]} color={fire > 0.55 ? '#ffd23f' : '#ff8a2a'} glow />}
            {fire > 0.25 && (
              <group position={[x, DECK - 0.22, 0.95]} scale={0.7 + fire * 0.95}>
                <Plate outline={shapes.flash} thick={0.06} color="#ff5a1f" glow />
                <group scale={0.62}>
                  <Plate outline={shapes.flash} thick={0.06} at={[0, 0, 0.16]} color="#fff3b0" glow />
                </group>
              </group>
            )}
            {([[-0.52, open], [0.52, shut]] as const).map(([side, down]) => (
              <group key={side} position={[x + side, down ? -0.24 : 0, 0]}>
                <Rod r={0.07} long={1.5} at={[0, DECK + 0.86, 0.06]} color={C.rod} />
                <Rod r={0.34} top={0.1} long={0.2} at={[0, DECK + 0.1, 0.06]} color={C.rod} />
              </group>
            ))}
            <Rod r={0.15} long={0.6} at={[x, DECK + 0.3, 0.06]} color={C.rod} />
            <Rod r={0.27} long={0.3} at={[x, DECK + 0.72, 0.06]} color={C.dark} sides={6} />
            <Rod r={0.17} long={1.1} at={[x, DECK + 1.4, 0.06]} color="#ffffff" />
            <Rod r={0.24} long={0.36} at={[x, DECK + 2.02, 0.06]} color={C.cut} />
          </group>
        );
      })}
    </group>
  );
};

/** Where a cylinder's piston is, for a label that follows it. */
export const pistonAt = (turn: number, i: number): [number, number, number] => {
  const angle = (turn + (i === 1 || i === 2 ? 0.5 : 0)) * Math.PI * 2;
  return [X[i], SHAFT + THROW * Math.cos(angle) + Math.sqrt(ROD ** 2 - (THROW * Math.sin(angle)) ** 2) + 0.1, 0.9];
};
