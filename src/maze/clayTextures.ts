import * as THREE from 'three';

// Every surface is drawn from a grayscale "height-ish" image; the clay shader
// maps brightness onto the palette. Real photos of sculpted plasticine go in
// public/clay/<name>.jpg (see public/clay/README.md). Until a photo exists, a
// procedurally drawn placeholder with the same role is used.

export type ClayTextureName = 'brick' | 'relief' | 'floor' | 'ceiling' | 'gate';

const SIZE = 512;

// Small deterministic value noise so placeholders look identical on every load.
function makeNoise(seed: number) {
  const perm = new Uint8Array(512);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const grad = (h: number) => (h & 255) / 255;
  const fade = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x) & 255, yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x), yf = y - Math.floor(y);
    const a = grad(perm[perm[xi] + yi]), b = grad(perm[perm[xi + 1] + yi]);
    const c = grad(perm[perm[xi] + yi + 1]), d = grad(perm[perm[xi + 1] + yi + 1]);
    const u = fade(xf), v = fade(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

function canvas() {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  return [c, c.getContext('2d')!] as const;
}

// Fingerprint-like mottling over the whole texture, like hand-pressed clay.
function mottle(ctx: CanvasRenderingContext2D, seed: number, amount: number) {
  const n = makeNoise(seed);
  const img = ctx.getImageData(0, 0, SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const v = (n(x / 9, y / 9) - 0.5) * 0.6 + (n(x / 37, y / 37) - 0.5);
      const i = (y * SIZE + x) * 4;
      const d = v * amount;
      img.data[i] += d; img.data[i + 1] += d; img.data[i + 2] += d;
    }
  }
  ctx.putImageData(img, 0, 0);
}

// A lumpy rounded slab lit from the top-left: the basic unit of clay brickwork.
function slab(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, jitter: () => number) {
  const path = new Path2D();
  const j = () => jitter() * 3;
  path.moveTo(x + r + j(), y + j());
  path.lineTo(x + w - r + j(), y + j());
  path.quadraticCurveTo(x + w + j(), y + j(), x + w + j(), y + r + j());
  path.lineTo(x + w + j(), y + h - r + j());
  path.quadraticCurveTo(x + w + j(), y + h + j(), x + w - r + j(), y + h + j());
  path.lineTo(x + r + j(), y + h + j());
  path.quadraticCurveTo(x + j(), y + h + j(), x + j(), y + h - r + j());
  path.lineTo(x + j(), y + r + j());
  path.quadraticCurveTo(x + j(), y + j(), x + r + j(), y + j());
  const g = ctx.createLinearGradient(x, y, x + w * 0.4, y + h);
  g.addColorStop(0, '#f4f4f4');
  g.addColorStop(0.45, '#bdbdbd');
  g.addColorStop(1, '#5a5a5a');
  ctx.fillStyle = g;
  ctx.fill(path);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2a2a2a';
  ctx.stroke(path);
}

function drawBrick() {
  const [c, ctx] = canvas();
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(0, 0, SIZE, SIZE);
  let seed = 7;
  const jitter = () => (((seed = (seed * 9301 + 49297) % 233280) / 233280) - 0.5);
  const rows = 7, bh = SIZE / rows;
  for (let r = 0; r < rows; r++) {
    const bw = SIZE / 3;
    const off = (r % 2) * bw * 0.5;
    for (let k = -1; k < 4; k++) {
      const x = k * bw + off;
      slab(ctx, x + 4, r * bh + 4, bw - 8, bh - 8, 14, jitter);
    }
  }
  mottle(ctx, 3, 38);
  return c;
}

function drawRelief() {
  const [c, ctx] = canvas();
  ctx.fillStyle = '#9a9a9a';
  ctx.fillRect(0, 0, SIZE, SIZE);
  // Carved spirals: a shadow pass offset down-right, then a highlight pass.
  const spiral = (cx: number, cy: number, rad: number, turns: number) => {
    const p = new Path2D();
    for (let a = 0; a < turns * Math.PI * 2; a += 0.08) {
      const rr = rad * (a / (turns * Math.PI * 2));
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (a === 0) p.moveTo(px, py); else p.lineTo(px, py);
    }
    return p;
  };
  const shapes: Path2D[] = [];
  for (let gy = 0; gy < 2; gy++) {
    for (let gx = 0; gx < 2; gx++) {
      shapes.push(spiral(128 + gx * 256, 128 + gy * 256, 104, 3.2));
    }
  }
  ctx.lineCap = 'round';
  ctx.lineWidth = 22;
  ctx.save(); ctx.translate(6, 7); ctx.strokeStyle = '#2b2b2b'; shapes.forEach(s => ctx.stroke(s)); ctx.restore();
  ctx.strokeStyle = '#f2f2f2'; shapes.forEach(s => ctx.stroke(s));
  ctx.lineWidth = 8;
  ctx.save(); ctx.translate(2, 2); ctx.strokeStyle = '#c4c4c4'; shapes.forEach(s => ctx.stroke(s)); ctx.restore();
  // Panel border.
  ctx.lineWidth = 18;
  ctx.strokeStyle = '#3a3a3a';
  ctx.strokeRect(9, 9, SIZE - 18, SIZE - 18);
  mottle(ctx, 11, 50);
  return c;
}

function drawFloor() {
  const [c, ctx] = canvas();
  ctx.fillStyle = '#202020';
  ctx.fillRect(0, 0, SIZE, SIZE);
  let seed = 19;
  const jitter = () => (((seed = (seed * 9301 + 49297) % 233280) / 233280) - 0.5);
  const n = 6, w = SIZE / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) slab(ctx, x * w + 3, y * w + 3, w - 6, w - 6, 8, jitter);
  mottle(ctx, 5, 42);
  return c;
}

function drawCeiling() {
  const [c, ctx] = canvas();
  ctx.fillStyle = '#5c5c5c';
  ctx.fillRect(0, 0, SIZE, SIZE);
  mottle(ctx, 23, 60);
  return c;
}

function drawGate() {
  const [c, ctx] = canvas();
  ctx.fillStyle = '#151515';
  ctx.fillRect(0, 0, SIZE, SIZE);
  let seed = 31;
  const jitter = () => (((seed = (seed * 9301 + 49297) % 233280) / 233280) - 0.5);
  // Arch of slabs around a dark doorway.
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    const x = 256 + Math.cos(a) * 190 - 34, y = 300 + Math.sin(a) * 210 - 30;
    slab(ctx, x, y, 68, 60, 12, jitter);
  }
  slab(ctx, 28, 300, 68, 200, 12, jitter);
  slab(ctx, SIZE - 96, 300, 68, 200, 12, jitter);
  mottle(ctx, 29, 40);
  return c;
}

const PLACEHOLDERS: Record<ClayTextureName, () => HTMLCanvasElement> = {
  brick: drawBrick,
  relief: drawRelief,
  floor: drawFloor,
  ceiling: drawCeiling,
  gate: drawGate,
};

const cache = new Map<string, THREE.Texture>();

function setup(t: THREE.Texture) {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace; // treated as raw brightness, not color
  t.anisotropy = 4;
  return t;
}

// Returns a texture immediately (placeholder) and swaps in the photo if one exists.
export function clayTexture(name: ClayTextureName): THREE.Texture {
  const hit = cache.get(name);
  if (hit) return hit;
  const tex = setup(new THREE.CanvasTexture(PLACEHOLDERS[name]()));
  cache.set(name, tex);
  const url = `${import.meta.env.BASE_URL}clay/${name}.jpg`;
  new THREE.ImageLoader().load(url, img => {
    tex.image = img;
    tex.needsUpdate = true;
  }, undefined, () => { /* no photo yet: keep the placeholder */ });
  return tex;
}

// Creature billboard for an encounter: public/clay/creatures/<slug>.png with
// alpha, otherwise a lumpy procedural blob with eyes.
export function creatureTexture(slug: string): THREE.Texture {
  const id = `creature:${slug}`;
  const hit = cache.get(id);
  if (hit) return hit;
  const [c, ctx] = canvas();
  const n = makeNoise(slug.length * 31 + slug.charCodeAt(0));
  const path = new Path2D();
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const r = 150 + (n(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + 5) - 0.5) * 140;
    const x = 256 + Math.cos(a) * r * 0.8, y = 290 + Math.sin(a) * r;
    if (i === 0) path.moveTo(x, y); else path.lineTo(x, y);
  }
  const g = ctx.createRadialGradient(200, 200, 20, 256, 300, 260);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.5, '#a8a8a8');
  g.addColorStop(1, '#303030');
  ctx.fillStyle = g;
  ctx.fill(path);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#151515';
  ctx.stroke(path);
  for (const ex of [205, 300]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(ex, 250, 26, 32, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111111';
    ctx.beginPath(); ctx.arc(ex + 6, 258, 12, 0, Math.PI * 2); ctx.fill();
  }
  mottle(ctx, slug.length, 40);
  // Mottling touched the transparent area too; restore the silhouette.
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fill(path);
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  cache.set(id, tex);
  new THREE.ImageLoader().load(`${import.meta.env.BASE_URL}clay/creatures/${slug}.png`, img => {
    tex.image = img;
    tex.needsUpdate = true;
  }, undefined, () => {});
  return tex;
}

// Project screenshot hung as a framed painting in the corridor.
export function imageTexture(url: string): THREE.Texture {
  const hit = cache.get(url);
  if (hit) return hit;
  const tex = new THREE.TextureLoader().load(url);
  tex.colorSpace = THREE.NoColorSpace;
  cache.set(url, tex);
  return tex;
}
