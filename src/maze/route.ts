// The maze is generated from the walking route, so the camera path and the
// carved corridors can never disagree. Scroll progress is measured in "units":
// every move or turn costs one unit, every stop costs its dwell.

export type Dir = 0 | 1 | 2 | 3; // 0 = north (-z), 1 = east (+x), 2 = south (+z), 3 = west (-x)

export type StopKind = 'entrance' | 'about' | 'encounter' | 'exit';

export type Token =
  | 'F'
  | 'L'
  | 'R'
  | { stop: string; kind: StopKind; dwell: number; slug?: string }
  | { branch: 'L' | 'R'; len: number };

export interface Stop {
  id: string;
  kind: StopKind;
  slug?: string;
  start: number; // unit where the stop begins
  end: number;   // unit where the stop ends
  cell: [number, number];
  dir: Dir;
}

export interface Segment {
  type: 'move' | 'turn' | 'wait';
  start: number;
  from: [number, number];
  to: [number, number];
  dirFrom: Dir;
  dirTo: Dir;
}

export interface Decoration {
  kind: 'relief' | 'gate' | 'frame';
  cell: [number, number];
  face: Dir; // which wall of the cell the decoration sits on
  slug?: string;
}

export interface Maze {
  floor: Set<string>;
  stops: Stop[];
  segments: Segment[];
  decorations: Decoration[];
  creatures: { slug: string; cell: [number, number]; stop: Stop }[];
  total: number;
}

export const DX = [0, 1, 0, -1];
export const DZ = [-1, 0, 1, 0];
export const key = (x: number, z: number) => `${x},${z}`;

const left = (d: Dir) => ((d + 3) % 4) as Dir;
const right = (d: Dir) => ((d + 1) % 4) as Dir;

export const ROUTE: Token[] = [
  { stop: 'entrance', kind: 'entrance', dwell: 2.5 },
  'F', 'F',
  { branch: 'R', len: 2 },
  'F',
  { stop: 'about', kind: 'about', dwell: 3 },
  'F', 'F', 'R', 'F', 'F',
  { branch: 'L', len: 2 },
  'F',
  { stop: 'enc-claws', kind: 'encounter', slug: 'claws-cue-balls', dwell: 5.5 },
  'F', 'F', 'L', 'F', 'F', 'F',
  { branch: 'L', len: 2 },
  'F',
  { stop: 'enc-goblin', kind: 'encounter', slug: 'rock-goblin', dwell: 5.5 },
  'F', 'F', 'R', 'F', 'F', 'F',
  { stop: 'enc-bit', kind: 'encounter', slug: 'bit-heroes-quest', dwell: 5.5 },
  'F', 'F', 'L', 'F',
  { branch: 'R', len: 2 },
  'F', 'F',
  { stop: 'enc-eye', kind: 'encounter', slug: 'eye-search', dwell: 5.5 },
  'F', 'F', 'R', 'F', 'F',
  { stop: 'enc-kana', kind: 'encounter', slug: 'kanamura', dwell: 5.5 },
  'F', 'F', 'L', 'F', 'F',
  { stop: 'exit', kind: 'exit', dwell: 3 },
];

export function buildMaze(route: Token[] = ROUTE): Maze {
  const floor = new Set<string>();
  const stops: Stop[] = [];
  const segments: Segment[] = [];
  const decorations: Decoration[] = [];
  const creatures: Maze['creatures'] = [];

  let x = 0, z = 0;
  let dir: Dir = 0;
  let t = 0;
  floor.add(key(x, z));
  // Entrance: a gate behind the starting position.
  decorations.push({ kind: 'gate', cell: [0, 0], face: 2 });

  for (const tok of route) {
    if (tok === 'F') {
      const nx = x + DX[dir], nz = z + DZ[dir];
      floor.add(key(nx, nz));
      segments.push({ type: 'move', start: t, from: [x, z], to: [nx, nz], dirFrom: dir, dirTo: dir });
      x = nx; z = nz; t += 1;
    } else if (tok === 'L' || tok === 'R') {
      const nd: Dir = tok === 'L' ? left(dir) : right(dir);
      segments.push({ type: 'turn', start: t, from: [x, z], to: [x, z], dirFrom: dir, dirTo: nd });
      dir = nd; t += 1;
    } else if ('branch' in tok) {
      // Dead-end side passage: carved, never walked. Makes it read as a maze.
      const bd = tok.branch === 'L' ? left(dir) : right(dir);
      for (let i = 1; i <= tok.len; i++) floor.add(key(x + DX[bd] * i, z + DZ[bd] * i));
    } else {
      const stop: Stop = { id: tok.stop, kind: tok.kind, slug: tok.slug, start: t, end: t + tok.dwell, cell: [x, z], dir };
      stops.push(stop);
      segments.push({ type: 'wait', start: t, from: [x, z], to: [x, z], dirFrom: dir, dirTo: dir });
      if (tok.kind === 'encounter' && tok.slug) {
        // The creature waits one tile ahead; carved spiral reliefs flank the stop.
        creatures.push({ slug: tok.slug, cell: [x + DX[dir], z + DZ[dir]], stop });
        decorations.push({ kind: 'frame', cell: [x, z], face: left(dir), slug: tok.slug });
        decorations.push({ kind: 'relief', cell: [x, z], face: right(dir) });
      } else if (tok.kind === 'about') {
        decorations.push({ kind: 'relief', cell: [x, z], face: left(dir) });
        decorations.push({ kind: 'relief', cell: [x, z], face: right(dir) });
      } else if (tok.kind === 'exit') {
        decorations.push({ kind: 'gate', cell: [x, z], face: dir });
      }
      t += tok.dwell;
    }
  }

  return { floor, stops, segments, decorations, creatures, total: t };
}

export interface Pose {
  x: number;
  z: number;
  yaw: number; // radians, 0 = looking north (-z)
  bob: number; // 0..1 walking phase, for head bob
}

// Steps feel discrete like a dungeon crawler: short holds at each end of a unit.
function stepEase(t: number) {
  const u = Math.min(1, Math.max(0, (t - 0.12) / 0.76));
  return u * u * (3 - 2 * u);
}

const yawOf = (d: Dir) => -d * (Math.PI / 2);

export function poseAt(maze: Maze, s: number): Pose {
  const segs = maze.segments;
  let i = segs.length - 1;
  for (let k = 0; k < segs.length; k++) {
    const next = segs[k + 1];
    if (!next || s < next.start) { i = k; break; }
  }
  const seg = segs[i];
  const len = (segs[i + 1]?.start ?? maze.total) - seg.start;
  const raw = Math.min(1, Math.max(0, (s - seg.start) / (len || 1)));

  if (seg.type === 'move') {
    const e = stepEase(raw);
    return {
      x: seg.from[0] + (seg.to[0] - seg.from[0]) * e,
      z: seg.from[1] + (seg.to[1] - seg.from[1]) * e,
      yaw: yawOf(seg.dirFrom),
      bob: e,
    };
  }
  if (seg.type === 'turn') {
    const e = stepEase(raw);
    let a = yawOf(seg.dirFrom), b = yawOf(seg.dirTo);
    if (b - a > Math.PI) b -= Math.PI * 2;
    if (a - b > Math.PI) b += Math.PI * 2;
    return { x: seg.from[0], z: seg.from[1], yaw: a + (b - a) * e, bob: 0 };
  }
  return { x: seg.from[0], z: seg.from[1], yaw: yawOf(seg.dirFrom), bob: 0 };
}

// 0 outside the stop, ramps to 1 inside it. Used to fade overlays.
export function stopWeight(stop: Stop, s: number, fade = 0.45) {
  if (s < stop.start - 0.05 || s > stop.end) return 0;
  // The first stop is already on screen when the page loads: no fade-in.
  const a = stop.start === 0 ? 1 : Math.min(1, (s - stop.start + 0.05) / fade);
  const b = Math.min(1, (stop.end - s) / fade);
  return Math.max(0, Math.min(a, b));
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// Remaps t so that [a, b] becomes [0, 1]: used to stagger transition stages.
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

export const easeOut = (t: number) => 1 - (1 - t) ** 3;

// Encounter timeline, in scroll units from the stop start (dwell 5.5):
//   0 – 1      open: swirl, then banner, game and panels arrive
//   1.15 – 3.6 fight: the project's HP drains as the visitor scrolls
//   3.6 – 4.5  victory: the project perishes, loot is shown
//   4.5 – 5.5  close
export const ENCOUNTER_EDGE = 1;
export const FIGHT_START = 1.15;
export const FIGHT_END = 3.6;

export function encounterT(stop: Stop, s: number) {
  if (s <= stop.start || s >= stop.end) return 0;
  return Math.min(clamp01((s - stop.start) / ENCOUNTER_EDGE), clamp01((stop.end - s) / ENCOUNTER_EDGE));
}

// Warning shown while walking up to an encounter, before the screen changes.
export function approachT(stop: Stop, s: number) {
  return Math.min(seg(s, stop.start - 1.2, stop.start - 0.6), 1 - seg(s, stop.start + 0.05, stop.start + 0.3));
}

// Scroll position where a stop is fully on screen (used by jumps and deep links).
export function restingPoint(stop: Stop) {
  return stop.kind === 'encounter' ? stop.start + FIGHT_START : stop.start + 0.6;
}
