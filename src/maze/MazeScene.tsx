import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { DX, DZ, key, poseAt, stopWeight, type Dir, type Maze } from './route';
import { clayTexture, creatureTexture, imageTexture, type ClayTextureName } from './clayTextures';
import { createClayMaterial, DITHER_GLSL } from './clayMaterial';
import { projects } from '../data/portfolio';

export interface Progress {
  target: number;  // where the scrollbar says we are, in route units
  current: number; // smoothed value the camera actually uses
}

type V3 = [number, number, number];

// Quads are emitted so that cross(right, up) is the face normal (front face).
function pushQuad(out: { pos: number[]; nrm: number[]; uv: number[]; idx: number[] }, c: V3, r: V3, u: V3, n: V3) {
  const base = out.pos.length / 3;
  const corners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [a, b] of corners) {
    out.pos.push(c[0] + r[0] * a * 0.5 + u[0] * b * 0.5, c[1] + r[1] * a * 0.5 + u[1] * b * 0.5, c[2] + r[2] * a * 0.5 + u[2] * b * 0.5);
    out.nrm.push(...n);
    out.uv.push((a + 1) / 2, (b + 1) / 2);
  }
  out.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

function toGeometry(q: { pos: number[]; nrm: number[]; uv: number[]; idx: number[] }) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(q.nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2));
  g.setIndex(q.idx);
  return g;
}

const wallNormal = (d: Dir): V3 => [-DX[d], 0, -DZ[d]];
const wallRight = (d: Dir): V3 => [-DZ[d], 0, DX[d]];

function MazeGeometry({ maze }: { maze: Maze }) {
  const meshes = useMemo(() => {
    const decoAt = new Map<string, ClayTextureName>();
    for (const d of maze.decorations) {
      if (d.kind === 'relief' || d.kind === 'gate') decoAt.set(`${key(...d.cell)}:${d.face}`, d.kind);
    }
    const groups: Record<string, { pos: number[]; nrm: number[]; uv: number[]; idx: number[] }> = {};
    const group = (name: string) => (groups[name] ??= { pos: [], nrm: [], uv: [], idx: [] });

    for (const k of maze.floor) {
      const [x, z] = k.split(',').map(Number);
      pushQuad(group('floor'), [x, 0, z], [1, 0, 0], [0, 0, -1], [0, 1, 0]);
      pushQuad(group('ceiling'), [x, 1, z], [1, 0, 0], [0, 0, 1], [0, -1, 0]);
      for (let d = 0 as Dir; d < 4; d = (d + 1) as Dir) {
        if (maze.floor.has(key(x + DX[d], z + DZ[d]))) continue;
        const tex = decoAt.get(`${k}:${d}`) ?? 'brick';
        pushQuad(group(tex), [x + DX[d] * 0.5, 0.5, z + DZ[d] * 0.5], wallRight(d), [0, 1, 0], wallNormal(d));
      }
    }
    return Object.entries(groups).map(([name, q]) => ({
      name,
      geometry: toGeometry(q),
      material: createClayMaterial({ map: clayTexture(name as ClayTextureName), contrast: name === 'ceiling' ? 0.8 : 1.15 }),
    }));
  }, [maze]);

  useEffect(() => () => meshes.forEach(m => { m.geometry.dispose(); m.material.dispose(); }), [meshes]);

  return <>{meshes.map(m => <mesh key={m.name} geometry={m.geometry} material={m.material} />)}</>;
}

// Project screenshots hung as framed paintings next to each encounter.
function Frames({ maze }: { maze: Maze }) {
  const items = useMemo(() => maze.decorations.filter(d => d.kind === 'frame').map(d => {
    const project = projects.find(p => p.slug === d.slug);
    const n = wallNormal(d.face);
    const pos: V3 = [d.cell[0] + DX[d.face] * 0.5 + n[0] * 0.015, 0.54, d.cell[1] + DZ[d.face] * 0.5 + n[2] * 0.015];
    return {
      id: d.slug!,
      pos,
      rotY: Math.atan2(n[0], n[2]),
      picture: createClayMaterial({ map: imageTexture(project?.images[0] ?? ''), keepColor: 0.8, contrast: 1 }),
      frame: createClayMaterial({ map: clayTexture('floor') }),
    };
  }), [maze]);

  return (
    <>
      {items.map(f => (
        <group key={f.id} position={f.pos} rotation={[0, f.rotY, 0]}>
          <mesh material={f.frame}><planeGeometry args={[0.76, 0.52]} /></mesh>
          <mesh material={f.picture} position={[0, 0, 0.006]}><planeGeometry args={[0.62, 0.38]} /></mesh>
        </group>
      ))}
    </>
  );
}

// Clay creatures standing one tile past each encounter. They turn to face the
// player and vanish once the encounter has been scrolled past.
function Creatures({ maze, progress }: { maze: Maze; progress: MutableRefObject<Progress> }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const items = useMemo(() => maze.creatures.map(c => ({
    ...c,
    material: createClayMaterial({ map: creatureTexture(c.slug), transparent: true }),
  })), [maze]);

  useFrame(({ camera, clock }) => {
    const s = progress.current.current;
    items.forEach((c, i) => {
      const m = refs.current[i];
      if (!m) return;
      m.visible = s < c.stop.end - 0.2;
      m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z);
      // Idle squash-and-stretch, like a stop-motion puppet breathing.
      const breathe = Math.sin(clock.elapsedTime * 2.2 + i) * 0.03;
      m.scale.set(1 - breathe, 1 + breathe, 1);
    });
  });

  return (
    <>
      {items.map((c, i) => (
        <mesh key={c.slug} ref={el => { refs.current[i] = el; }} position={[c.cell[0], 0.4, c.cell[1]]} material={c.material}>
          <planeGeometry args={[0.66, 0.78]} />
        </mesh>
      ))}
    </>
  );
}

// Full-screen psychedelic swirl shown during encounters. The vertex shader
// writes clip-space directly, so the quad ignores the camera entirely.
const BATTLE_PALETTES: Record<string, string[]> = {
  'claws-cue-balls': ['#22185e', '#6a46c8', '#f08a3c', '#f6e6c4'],
  'rock-goblin': ['#1d2a1a', '#4f7a3a', '#d9a441', '#f3ead0'],
  'bit-heroes-quest': ['#1b2a5a', '#3f8fd0', '#f2c14e', '#fff3d6'],
  'eye-search': ['#2a1440', '#b04a8f', '#7fd1c1', '#f5ead0'],
};

function BattleSwirl({ maze, progress }: { maze: Maze; progress: MutableRefObject<Progress> }) {
  const { size } = useThree();
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      amount: { value: 0 },
      aspect: { value: 1 },
      pal: { value: BATTLE_PALETTES['claws-cue-balls'].map(c => new THREE.Color(c)) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float time;
      uniform float amount;
      uniform float aspect;
      uniform vec3 pal[4];
      varying vec2 vUv;
      ${DITHER_GLSL}
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }
      float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
      void main() {
        // Pixel-dissolve transition: pixels appear in Bayer order as amount rises.
        if (bayer4(floor(gl_FragCoord.xy / 2.0)) > amount) discard;
        vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
        float r = length(p);
        float a = atan(p.y, p.x) + 1.6 / (r + 0.35) + time * 0.25;
        vec2 q = vec2(cos(a), sin(a)) * r * 3.0;
        float f = fbm(q * 2.0 + vec2(time * 0.2, -time * 0.15));
        f = fract(f * 3.0 + r * 1.5 - time * 0.1);
        float d = (bayer4(gl_FragCoord.xy) - 0.5) * 0.18;
        int i = int(clamp(f + d, 0.0, 0.999) * 4.0);
        gl_FragColor = vec4(pal[i], 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  }), []);

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ clock }) => {
    const s = progress.current.current;
    let w = 0;
    let slug = '';
    for (const stop of maze.stops) {
      if (stop.kind !== 'encounter') continue;
      const sw = stopWeight(stop, s, 0.6);
      if (sw > w) { w = sw; slug = stop.slug ?? ''; }
    }
    material.uniforms.amount.value = w;
    material.uniforms.time.value = clock.elapsedTime;
    material.uniforms.aspect.value = size.width / size.height;
    if (slug && BATTLE_PALETTES[slug]) {
      BATTLE_PALETTES[slug].forEach((c, i) => material.uniforms.pal.value[i].set(c));
    }
  });

  return (
    <mesh material={material} frustumCulled={false} renderOrder={999}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

// Drives the first-person camera from scroll progress.
function CameraRig({ maze, progress, onProgress }: { maze: Maze; progress: MutableRefObject<Progress>; onProgress: (s: number) => void }) {
  const last = useRef(-1);
  useFrame(({ camera }, dt) => {
    const p = progress.current;
    p.current = THREE.MathUtils.damp(p.current, p.target, 7, Math.min(dt, 0.1));
    if (Math.abs(p.current - p.target) < 0.0005) p.current = p.target;
    const pose = poseAt(maze, p.current);
    const fx = -Math.sin(pose.yaw), fz = -Math.cos(pose.yaw);
    const bob = Math.sin(pose.bob * Math.PI) * 0.025;
    camera.position.set(pose.x - fx * 0.3, 0.5 + bob, pose.z - fz * 0.3);
    camera.rotation.set(0, pose.yaw, 0);
    if (Math.abs(p.current - last.current) > 0.001) {
      last.current = p.current;
      onProgress(p.current);
    }
  });
  return null;
}

export default function MazeScene({ maze, progress, onProgress }: { maze: Maze; progress: MutableRefObject<Progress>; onProgress: (s: number) => void }) {
  return (
    <>
      <color attach="background" args={['#121232']} />
      <CameraRig maze={maze} progress={progress} onProgress={onProgress} />
      <MazeGeometry maze={maze} />
      <Frames maze={maze} />
      <Creatures maze={maze} progress={progress} />
      <BattleSwirl maze={maze} progress={progress} />
    </>
  );
}
