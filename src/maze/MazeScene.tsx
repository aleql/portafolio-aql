import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { DX, DZ, easeOut, encounterT, key, poseAt, seg, type Dir, type Maze } from './route';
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
function Creatures({ maze, progress, still }: { maze: Maze; progress: MutableRefObject<Progress>; still: MutableRefObject<boolean> }) {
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
      // Gone once the battle screen fully covers it: the encounter "consumed" it.
      m.visible = s < c.stop.start + 0.4;
      m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z);
      // Idle squash-and-stretch, like a stop-motion puppet breathing.
      const breathe = still.current ? 0 : Math.sin(clock.elapsedTime * 2.2 + i) * 0.03;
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
  // Muted, close-valued bands (relative luminance <= 0.08) so the swirl reads
  // as calm texture behind the panels rather than flicker. Each game keeps a hue.
  'claws-cue-balls': ['#1c1729', '#2b2242', '#3e2f5a', '#5c3c58'],
  'rock-goblin': ['#151d19', '#1f2d26', '#2c4034', '#4e4831'],
  'bit-heroes-quest': ['#151a28', '#1f2a40', '#2c3c58', '#4d4a36'],
  'eye-search': ['#1c1627', '#2b2140', '#3c2e57', '#2f4a4e'],
  'kanamura': ['#1d1620', '#2e1f2c', '#46293d', '#2f4a3c'],
};

function BattleSwirl({ maze, progress, still }: { maze: Maze; progress: MutableRefObject<Progress>; still: MutableRefObject<boolean> }) {
  const { size } = useThree();
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      amount: { value: 0 },
      fade: { value: 0 },
      aspect: { value: 1 },
      edge: { value: new THREE.Color('#c8a96e') },
      pal: { value: BATTLE_PALETTES['claws-cue-balls'].map(c => new THREE.Color(c)) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float time;
      uniform float amount;
      uniform float fade;     // 1 = plain fade instead of the iris (reduced motion)
      uniform float aspect;
      uniform vec3 pal[4];
      uniform vec3 edge;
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
        vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
        float r = length(p);
        // Iris transition: a circle opens from the creature at screen centre,
        // with a cream rim so the edge reads clearly.
        float maxR = length(vec2(aspect, 1.0)) * 0.5 + 0.06;
        float R = amount * maxR;
        if (fade < 0.5 && r > R) discard;
        float a = atan(p.y, p.x) + 1.6 / (r + 0.35) + time * 0.25;
        vec2 q = vec2(cos(a), sin(a)) * r * 3.0;
        float f = fbm(q * 2.0 + vec2(time * 0.2, -time * 0.15));
        f = fract(f * 3.0 + r * 1.5 - time * 0.1);
        float d = (bayer4(gl_FragCoord.xy) - 0.5) * 0.18;
        int i = int(clamp(f + d, 0.0, 0.999) * 4.0);
        vec3 col = pal[i];
        if (fade < 0.5 && amount < 0.999 && r > R - 0.018) col = edge;
        // Motion off: a plain cross-fade instead of the opening circle.
        gl_FragColor = vec4(col, fade > 0.5 ? amount : 1.0);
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
      // The swirl owns the first 40% of the transition; panels follow after.
      const sw = seg(encounterT(stop, s), 0, 0.4);
      if (sw > w) { w = sw; slug = stop.slug ?? ''; }
    }
    material.uniforms.amount.value = still.current ? w : easeOut(w);
    material.uniforms.fade.value = still.current ? 1 : 0;
    // Slow drift; frozen entirely when motion is off.
    if (!still.current) material.uniforms.time.value = clock.elapsedTime * 0.5;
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

// Easter egg: on the last stretch of scroll the contact panel fades away,
// and a pair of eyes opens in the dark doorway of the exit gate.
function eyesTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  for (const cx of [78, 178]) {
    const glow = ctx.createRadialGradient(cx, 48, 4, cx, 48, 46);
    glow.addColorStop(0, 'rgba(228, 195, 124, 0.55)');
    glow.addColorStop(1, 'rgba(228, 195, 124, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 50, 0, 100, 96);
    // Almond eye with a slit pupil.
    ctx.beginPath();
    ctx.moveTo(cx - 30, 48);
    ctx.quadraticCurveTo(cx, 22, cx + 30, 48);
    ctx.quadraticCurveTo(cx, 74, cx - 30, 48);
    ctx.fillStyle = '#f3dfa2';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, 48, 4.5, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#15141f';
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function ExitEyes({ maze, progress, still }: { maze: Maze; progress: MutableRefObject<Progress>; still: MutableRefObject<boolean> }) {
  const mesh = useRef<THREE.Mesh>(null);
  const exit = maze.stops.find(s => s.kind === 'exit');
  const material = useMemo(() => new THREE.MeshBasicMaterial({
    map: eyesTexture(), transparent: true, opacity: 0, depthWrite: false, toneMapped: false,
  }), []);
  useEffect(() => () => { material.map?.dispose(); material.dispose(); }, [material]);

  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const k = easeOut(seg(progress.current.current, maze.total - 0.3, maze.total - 0.02));
    material.opacity = k;
    m.visible = k > 0.001;
    // A slow blink every few seconds.
    const t = clock.elapsedTime % 4.2;
    const blink = still.current || t > 0.16 ? 1 : Math.abs(Math.cos((t / 0.16) * Math.PI));
    m.scale.set(1, Math.max(0.08, blink), 1);
  });

  if (!exit) return null;
  const d = exit.dir;
  const pos: V3 = [exit.cell[0] + DX[d] * 0.49, 0.33, exit.cell[1] + DZ[d] * 0.49];
  return (
    <mesh ref={mesh} position={pos} rotation={[0, Math.atan2(-DX[d], -DZ[d]), 0]} material={material} renderOrder={5} visible={false}>
      <planeGeometry args={[0.26, 0.1]} />
    </mesh>
  );
}

// Drives the first-person camera from scroll progress.
function CameraRig({ maze, progress, still, onProgress }: { maze: Maze; progress: MutableRefObject<Progress>; still: MutableRefObject<boolean>; onProgress: (s: number) => void }) {
  const last = useRef(-1);
  useFrame(({ camera }, dt) => {
    const p = progress.current;
    p.current = THREE.MathUtils.damp(p.current, p.target, 7, Math.min(dt, 0.1));
    if (Math.abs(p.current - p.target) < 0.0005) p.current = p.target;
    const pose = poseAt(maze, p.current);
    const fx = -Math.sin(pose.yaw), fz = -Math.cos(pose.yaw);
    const bob = still.current ? 0 : Math.sin(pose.bob * Math.PI) * 0.025;
    // Lean in toward the creature as the encounter opens.
    let push = 0;
    if (!still.current) {
      for (const stop of maze.stops) {
        if (stop.kind === 'encounter') push = Math.max(push, easeOut(seg(encounterT(stop, p.current), 0, 0.4)));
      }
    }
    const back = 0.3 - push * 0.45;
    camera.position.set(pose.x - fx * back, 0.5 + bob, pose.z - fz * back);
    camera.rotation.set(0, pose.yaw, 0);
    if (Math.abs(p.current - last.current) > 0.001) {
      last.current = p.current;
      onProgress(p.current);
    }
  });
  return null;
}

export default function MazeScene({ maze, progress, still, onProgress }: { maze: Maze; progress: MutableRefObject<Progress>; still: MutableRefObject<boolean>; onProgress: (s: number) => void }) {
  return (
    <>
      <color attach="background" args={['#15141f']} />
      <CameraRig maze={maze} progress={progress} still={still} onProgress={onProgress} />
      <MazeGeometry maze={maze} />
      <Frames maze={maze} />
      <Creatures maze={maze} progress={progress} still={still} />
      <ExitEyes maze={maze} progress={progress} still={still} />
      <BattleSwirl maze={maze} progress={progress} still={still} />
    </>
  );
}
