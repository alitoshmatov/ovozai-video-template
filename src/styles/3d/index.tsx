import { useMemo, type FC, type ReactNode } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { useFrame } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { useColors, useScene, useShown, useStyle } from '../../engine/context';
import { useTextWidth } from '../../engine/measure';
import { arrive, travel } from '../../engine/motion';
import { Glass, Ink, Lamp, Press } from './print';

export { Glass, Ink } from './print';

/* 3D: a model built from code, printed on paper like a cut-out, with its insides moving. Model a cut-away as an object
 * that ends at the cut (a wall with half a hole in it, a striped plate on the cut face); never slice one open with a
 * clipping plane, that leaves hollow shells. x goes right, y up, z towards you. */

export type V3 = [number, number, number];

/** Where the camera stands: turned `turn` degrees round `look`, `lift` degrees above it, `far` away. */
export type View = { turn?: number; lift?: number; far?: number; look?: V3; lens?: number };

function place(camera: THREE.PerspectiveCamera, { turn = 25, lift = 14, far = 30, look = [0, 0, 0], lens = 30 }: View, ratio: number) {
  const [a, b] = [THREE.MathUtils.degToRad(turn), THREE.MathUtils.degToRad(lift)];
  camera.fov = lens;
  camera.aspect = ratio;
  camera.near = 0.5;
  camera.far = 300;
  camera.position.set(look[0] + Math.sin(a) * Math.cos(b) * far, look[1] + Math.sin(b) * far, look[2] + Math.cos(a) * Math.cos(b) * far);
  camera.lookAt(...look);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

const Eye: FC<{ view: View }> = ({ view }) => {
  useFrame(({ camera, size }) => place(camera as THREE.PerspectiveCamera, view, size.width / size.height));
  return null;
};

/** Where points of the model are on the frame: `spot([x, y, z])` gives `[x, y]` in pixels. For flat things laid over or
 *  under the model: a label, a ring, drops, dots of air, a glint on glass. */
export function useSpot(view: View) {
  const { width, height } = useVideoConfig();
  const camera = useMemo(() => new THREE.PerspectiveCamera(), []);
  place(camera, view, width / height);
  return (spot: V3): [number, number] => {
    const seen = new THREE.Vector3(...spot).project(camera);
    return [((seen.x + 1) / 2) * width, ((1 - seen.y) / 2) * height];
  };
}

/** The model's stage: everything inside is 3D. Lay words over it with `Pin`, outside it. The light comes from the upper
 *  left of the usual view; for a model seen from its side, `light` turns it along: give it the view's own `turn`. */
export const Stage: FC<{ view: View; children: ReactNode; line?: number; edge?: number; shadow?: boolean; light?: number }> = ({ view, children, line, edge, shadow = true, light = 0 }) => {
  const { width, height } = useVideoConfig();
  const colors = useColors();
  return (
    <AbsoluteFill style={{ filter: shadow ? 'drop-shadow(12px 18px 0 rgba(60,34,8,0.32))' : undefined }}>
      <ThreeCanvas width={width} height={height} flat gl={{ antialias: false, alpha: true, preserveDrawingBuffer: true }}>
        <Eye view={view} />
        <Lamp.Provider value={light}>{children}</Lamp.Provider>
        <Press ink={colors.ink} line={line} edge={edge} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** `glass` makes a part see-through: how much of its colour covers what is behind it, 0 to 1. */
type Part = { color: string; at?: V3; turn?: V3; cut?: boolean; glow?: boolean; glass?: number; children?: ReactNode };

const Skin: FC<Pick<Part, 'color' | 'cut' | 'glow' | 'glass'>> = ({ color, cut, glow, glass }) => (glass === undefined ? <Ink color={color} cut={cut} glow={glow} /> : <Glass color={color} strength={glass} />);

export const Box: FC<Part & { size: V3 }> = ({ size, at, turn, color, cut, glow, glass }) => (
  <mesh position={at} rotation={turn}>
    <boxGeometry args={size} />
    <Skin color={color} cut={cut} glow={glow} glass={glass} />
  </mesh>
);

/** A cylinder along x, y or z. `top` makes it a cone; `from` and `sweep` (in turns) make it a part of one. */
export const Rod: FC<Part & { r: number; top?: number; long: number; along?: 'x' | 'y' | 'z'; from?: number; sweep?: number; sides?: number }> = ({ r, top = r, long, along = 'y', at, turn, color, cut, glow, glass, from = 0, sweep = 1, sides = 40 }) => (
  <group position={at} rotation={turn}>
    <mesh rotation={along === 'x' ? [0, 0, -Math.PI / 2] : along === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>
      <cylinderGeometry args={[top, r, long, sides, 1, false, from * Math.PI * 2, sweep * Math.PI * 2]} />
      <Skin color={color} cut={cut} glow={glow} glass={glass} />
    </mesh>
  </group>
);

/** `stretch` makes it an egg or a disc: a plane's nose, a stone, a drop. */
export const Ball: FC<Part & { r: number; stretch?: V3 }> = ({ r, at, turn, stretch, color, glow, glass }) => (
  <mesh position={at} rotation={turn} scale={stretch}>
    <sphereGeometry args={[r, 32, 20]} />
    <Skin color={color} glow={glow} glass={glass} />
  </mesh>
);

/** A flat outline given thickness: gears, brackets, walls with holes. It lies in x and y and is `thick` along z. */
export const Plate: FC<Part & { outline: [number, number][] | THREE.Shape; thick: number; bevel?: number }> = ({ outline, thick, at, turn, color, cut, glow, glass, bevel = 0 }) => {
  const shape = useMemo(() => (outline instanceof THREE.Shape ? outline : new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)))), [outline]);
  return (
    <mesh position={at} rotation={turn}>
      <extrudeGeometry args={[shape, { depth: thick, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 24 }]} />
      <Skin color={color} cut={cut} glow={glow} glass={glass} />
    </mesh>
  );
};

/** The outline of a gear, for `Plate`. */
export function gear(teeth: number, r: number, deep: number): [number, number][] {
  return Array.from({ length: teeth * 4 }, (_, i) => {
    const turn = ((i + 0.5) / (teeth * 4)) * Math.PI * 2;
    const far = i % 4 === 1 || i % 4 === 2 ? r : r - deep;
    return [Math.cos(turn) * far, Math.sin(turn) * far];
  });
}

/** The outline of a starburst, for `Plate`: a spark, a flash. */
export function spark(rays: number, r: number, inner: number, seed = 0): [number, number][] {
  return Array.from({ length: rays * 2 }, (_, i) => {
    const turn = (i / (rays * 2)) * Math.PI * 2;
    const far = i % 2 ? inner : r * (0.72 + 0.28 * Math.abs(Math.sin(i * 2.3 + seed)));
    return [Math.cos(turn) * far, Math.sin(turn) * far];
  });
}

/** The paper behind the model: a big sun with rays and a printed edge. */
export const Ground: FC<{ children?: ReactNode; sun?: string; y?: number }> = ({ children, sun, y = 0.5 }) => {
  const colors = useColors();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: colors.paper, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from 3deg at 50% ${y * 100}%, rgba(255,255,255,0.34) 0 7.5deg, transparent 7.5deg 15deg)` }} />
      <div style={{ position: 'absolute', left: width * 0.5 - width * 0.44, top: height * y - width * 0.44, width: width * 0.88, height: width * 0.88, borderRadius: '50%', background: sun ?? colors.third }} />
      <div style={{ position: 'absolute', left: width * 0.5 - width * 0.44, top: height * y - width * 0.44, width: width * 0.88, height: width * 0.88, borderRadius: '50%', background: `radial-gradient(circle, ${colors.accent}66 26%, transparent 29%) 0 0 / 22px 22px`, maskImage: 'linear-gradient(20deg, #000 10%, transparent 62%)' }} />
      {children}
    </AbsoluteFill>
  );
};

/** Heavy letters with a paper edge and a hard shadow, set to a width. One line in each. */
export const Title: FC<{ text: string; y: number; width?: number; color?: string; at?: number }> = ({ text, y, width = 940, color, at }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const frame = useVideoConfig();
  const { now } = useScene();
  const size = width / useTextWidth(show(text), style.title, 900);
  const amount = at === undefined ? 1 : arrive(now, at, 0.35);
  if (amount <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: frame.width, top: y, textAlign: 'center', transform: `scale(${0.6 + amount * 0.4})`, opacity: Math.min(1, amount * 2), fontFamily: style.title, fontWeight: 900, fontSize: size, lineHeight: 1.05, whiteSpace: 'nowrap', color: color ?? colors.ink, WebkitTextStroke: `${Math.max(14, size * 0.17)}px #fffdf5`, paintOrder: 'stroke', filter: 'drop-shadow(6px 9px 0 rgba(60,34,8,0.32))' }}>{show(text)}</div>
  );
};

/** A paper tag on a line that ends at a point of the model. `spot` is in the model's own numbers. */
export const Pin: FC<{ view: View; spot: V3; to: [number, number]; text: string; at?: number; until?: number; color?: string; size?: number }> = ({ view, spot, to, text, at, until, color, size = 46 }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { width, height } = useVideoConfig();
  const { now } = useScene();
  const find = useSpot(view);
  if ((at !== undefined && now < at) || (until !== undefined && now >= until)) return null;
  const [x, y] = find(spot);
  const grown = at === undefined ? 1 : travel(now, at, at + 0.25);
  return (
    <>
      <svg width={width} height={height} style={{ position: 'absolute' }}>
        {['#fffdf5', colors.ink].map((ink, i) => (
          <line key={ink} x1={to[0]} y1={to[1]} x2={to[0] + (x - to[0]) * grown} y2={to[1] + (y - to[1]) * grown} stroke={ink} strokeWidth={i ? 6 : 16} strokeLinecap="round" />
        ))}
        {grown >= 1 && <circle cx={x} cy={y} r={14} fill={color ?? colors.accent} stroke="#fffdf5" strokeWidth={6} />}
      </svg>
      <div style={{ position: 'absolute', left: to[0], top: to[1], transform: `translate(-50%, -50%) scale(${at === undefined ? 1 : arrive(now, at, 0.3)})`, background: color ?? colors.accent, color: '#fffdf5', border: '7px solid #fffdf5', borderRadius: 14, boxShadow: '6px 9px 0 rgba(60,34,8,0.32)', fontFamily: style.text, fontWeight: 900, fontSize: size, lineHeight: 1, padding: `${size * 0.26}px ${size * 0.42}px ${size * 0.32}px`, whiteSpace: 'nowrap' }}>{show(text)}</div>
    </>
  );
};
