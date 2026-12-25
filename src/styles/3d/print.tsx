import { createContext, useContext, useEffect, useMemo, type FC } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/* How a 3D model is printed: flat colours in three steps of light, dots where the shade begins, ink lines where a shape
 * ends or folds, and a white paper edge round the whole model, as if it had been cut out. */

const rgb = (hex: string) => {
  const value = parseInt(hex.slice(1), 16);
  return new THREE.Vector3((value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255);
};

const LIGHT = new THREE.Vector3(-0.45, 0.75, 0.62).normalize();

/** How far the light is turned round the model, in degrees. */
export const Lamp = createContext(0);

const isGlass = (thing: THREE.Object3D) => ((thing as THREE.Mesh).material as THREE.Material | undefined)?.userData?.glass === true;

/** See-through: `strength` is how much of its colour covers what is behind it. Its rims show more than its faces. */
export const Glass: FC<{ color: string; strength?: number }> = ({ color, strength = 0.3 }) => {
  const material = useMemo(() => {
    const made = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { color: { value: new THREE.Vector3() }, strength: { value: 0.3 } },
      vertexShader: `
        varying vec3 vNormal2; varying vec3 vSeen;
        void main() {
          vec4 place = modelViewMatrix * vec4(position, 1.0);
          vNormal2 = normalMatrix * normal; vSeen = place.xyz;
          gl_Position = projectionMatrix * place;
        }`,
      fragmentShader: `
        uniform vec3 color; uniform float strength;
        varying vec3 vNormal2; varying vec3 vSeen;
        void main() {
          float rim = smoothstep(0.35, 0.95, 1.0 - abs(dot(normalize(vNormal2), normalize(vSeen))));
          gl_FragColor = vec4(mix(color, color * 0.72, rim), mix(strength, 0.85, rim));
        }`,
    });
    made.userData.glass = true;
    return made;
  }, []);
  material.uniforms.color.value.copy(rgb(color));
  material.uniforms.strength.value = strength;
  return <primitive object={material} attach="material" />;
};

/** The colour of a part. `cut` stripes it: use it on faces that are cut through. `glow` ignores the light (fire, lamps,
 *  arrows and other signs). */
export const Ink: FC<{ color: string; cut?: boolean; glow?: boolean; shade?: string }> = ({ color, cut = false, glow = false, shade = '#1b2350' }) => {
  const size = useThree(({ gl, size: { width } }) => gl.getDrawingBufferSize(new THREE.Vector2()).x / width);
  const lamp = useContext(Lamp);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        uniforms: { color: { value: new THREE.Vector3() }, shade: { value: new THREE.Vector3() }, cut: { value: 0 }, glow: { value: 0 }, unit: { value: 1 }, light: { value: new THREE.Vector3() } },
        vertexShader: `
          varying vec3 vNormal2; varying vec3 vPlace;
          void main() {
            vec4 world = modelMatrix * vec4(position, 1.0);
            vPlace = world.xyz;
            vNormal2 = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * world;
          }`,
        fragmentShader: `
          uniform vec3 color; uniform vec3 shade; uniform vec3 light; uniform float cut; uniform float glow; uniform float unit;
          varying vec3 vNormal2; varying vec3 vPlace;
          void main() {
            vec3 n = normalize(vNormal2) * (gl_FrontFacing ? 1.0 : -1.0);
            float lit = dot(n, light);
            vec3 dark = mix(color * 0.62, shade, 0.22);
            vec3 bright = mix(color, vec3(1.0), 0.28);
            vec2 turned = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / (unit * 11.0);
            float dots = length(fract(turned) - 0.5);
            float half_ = 1.0 - smoothstep(0.02, 0.44, lit);
            float edge = 0.09 / unit;
            float shadeDots = 1.0 - smoothstep(half_ * 0.72 - edge, half_ * 0.72 + edge, dots);
            vec3 result = mix(color, dark, lit < 0.02 ? 1.0 : shadeDots);
            result = mix(result, bright, step(0.86, lit));
            if (cut > 0.5) result = mix(color, color * 0.72, step(0.5, fract((vPlace.x + vPlace.y) * 2.6)));
            if (glow > 0.5) result = color;
            gl_FragColor = vec4(result, 1.0);
          }`,
      }),
    [],
  );
  material.uniforms.color.value.copy(rgb(color));
  material.uniforms.shade.value.copy(rgb(shade));
  material.uniforms.cut.value = cut ? 1 : 0;
  material.uniforms.glow.value = glow ? 1 : 0;
  material.uniforms.unit.value = size;
  material.uniforms.light.value.copy(LIGHT).applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(lamp));
  return <primitive object={material} attach="material" />;
};

const SHAPE = `
  varying vec3 vNormal2; varying float vFar;
  void main() {
    vec4 place = modelViewMatrix * vec4(position, 1.0);
    vNormal2 = normalMatrix * normal; vFar = -place.z;
    gl_Position = projectionMatrix * place;
  }`;

/** Draws the picture in passes: the colours, the shapes (which way each point faces and how far it is) of the solid parts
 *  and then of the glass, and the print made from them. `line` and `edge` are in pixels of the frame. */
export const Press: FC<{ line?: number; edge?: number; ink: string }> = ({ line = 5, edge = 13, ink }) => {
  const tools = useMemo(() => {
    const target = (type: THREE.TextureDataType, samples: number) => new THREE.WebGLRenderTarget(1, 1, { type, samples, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const shapes = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      vertexShader: SHAPE,
      fragmentShader: 'varying vec3 vNormal2; varying float vFar; void main() { gl_FragColor = vec4(normalize(vNormal2) * (gl_FrontFacing ? 1.0 : -1.0), vFar); }',
    });
    const print = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.NoBlending,
      uniforms: { colors: { value: null }, shapes: { value: null }, panes: { value: null }, size: { value: new THREE.Vector2() }, unit: { value: 1 }, line: { value: 5 }, edge: { value: 13 }, ink: { value: new THREE.Vector3() } },
      vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `
        uniform sampler2D colors; uniform sampler2D shapes; uniform sampler2D panes; uniform vec2 size; uniform float unit; uniform float line; uniform float edge; uniform vec3 ink;
        varying vec2 at;
        vec4 shape(sampler2D from, vec2 off) { vec4 s = texture2D(from, at + off / size); return s.a > 0.0 ? s : vec4(0.0, 0.0, 0.0, 400.0); }
        float fold(sampler2D from, vec2 way) {
          vec4 here = shape(from, vec2(0.0)); vec4 a = shape(from, way); vec4 b = shape(from, -way);
          float depth = abs(a.a + b.a - 2.0 * here.a);
          float turn = (a.a < 399.0 && b.a < 399.0) ? 1.0 - dot(a.xyz, b.xyz) : 0.0;
          return max(smoothstep(0.10, 0.22, depth), smoothstep(0.35, 0.62, turn));
        }
        float lines(sampler2D from, float reach) {
          return max(max(fold(from, vec2(reach, 0.0)), fold(from, vec2(0.0, reach))), max(fold(from, vec2(reach, reach) * 0.7), fold(from, vec2(reach, -reach) * 0.7)));
        }
        float near(sampler2D from, float reach) {
          return min(min(shape(from, vec2(reach, 0.0)).a, shape(from, vec2(-reach, 0.0)).a), min(min(shape(from, vec2(0.0, reach)).a, shape(from, vec2(0.0, -reach)).a), shape(from, vec2(0.0)).a));
        }
        void main() {
          vec4 color = texture2D(colors, at);
          float solid = color.a;
          float reach = line * unit * 0.5;
          float drawn = max(lines(shapes, reach), lines(panes, reach) * step(near(panes, reach), shape(shapes, vec2(0.0)).a));
          float paper = 0.0;
          for (int ring = 1; ring <= 2; ring++) for (int i = 0; i < 20; i++) {
            float turn = float(i) * 0.31415926;
            paper = max(paper, step(0.001, texture2D(shapes, at + vec2(cos(turn), sin(turn)) * edge * unit * float(ring) * 0.5 / size).a));
          }
          vec3 base = mix(vec3(1.0, 0.992, 0.96), solid > 0.0 ? color.rgb / max(solid, 0.001) : vec3(1.0), solid);
          float cover = max(solid, max(paper, drawn));
          gl_FragColor = vec4(mix(base, ink, drawn) * cover, cover);
        }`,
    });
    const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), print));
    return { colors: target(THREE.UnsignedByteType, 4), depths: target(THREE.HalfFloatType, 0), panes: target(THREE.HalfFloatType, 0), shapes, print, scene, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }, []);
  const drawing = useThree(({ gl }) => gl);
  useEffect(() => () => drawing.dispose(), [drawing]); // or three.js reports a lost drawing at the end of every scene
  useFrame(({ gl, scene, camera, size }) => {
    const buffer = gl.getDrawingBufferSize(new THREE.Vector2());
    const { uniforms } = tools.print;
    tools.colors.setSize(buffer.x, buffer.y);
    tools.depths.setSize(buffer.x, buffer.y);
    tools.panes.setSize(buffer.x, buffer.y);
    uniforms.size.value.copy(buffer);
    uniforms.unit.value = buffer.x / size.width;
    uniforms.line.value = line;
    uniforms.edge.value = edge;
    uniforms.ink.value.copy(rgb(ink));
    uniforms.colors.value = tools.colors.texture;
    uniforms.shapes.value = tools.depths.texture;
    uniforms.panes.value = tools.panes.texture;
    gl.setClearColor(0x000000, 0);
    gl.setRenderTarget(tools.colors);
    gl.clear();
    gl.render(scene, camera);
    const shown: THREE.Object3D[] = [];
    scene.traverseVisible((thing) => {
      if ((thing as THREE.Mesh).isMesh) shown.push(thing);
    });
    scene.overrideMaterial = tools.shapes;
    for (const [into, glass] of [[tools.depths, false], [tools.panes, true]] as const) {
      for (const thing of shown) thing.visible = isGlass(thing) === glass;
      gl.setRenderTarget(into);
      gl.clear();
      gl.render(scene, camera);
    }
    for (const thing of shown) thing.visible = true;
    scene.overrideMaterial = null;
    gl.setRenderTarget(null);
    gl.clear();
    gl.render(tools.scene, tools.camera);
  }, 1);
  return null;
};
