'use strict';
/* =====================================================================
   DUNIA: kampung kabin musim sejuk (map)
   Paksi: x = timur, z = selatan. Kabin utama di tengah.
   ===================================================================== */

const BOUNDS = { minX: -31, maxX: 31, minZ: -31, maxZ: 29 };

const HOUSES = [
  { id: 'main', name: ['Kabin Utama', 'Main Cabin'], x0: -9, x1: 9, z0: -14, z1: 0, wall: 4.4, ridge: 8.4, floor: 0x3b4a3c,
    doors: { s: [-1.7, 1.7], n: [3.2, 6.2], e: [-9.4, -6.4], w: [-9.4, -6.4] } },
  { id: 'red', name: ['Kabin Tetamu', 'Guest Cabin'], x0: 16, x1: 26, z0: -12, z1: -2, wall: 3.7, ridge: 6.5, floor: 0x5a4130,
    doors: { w: [-8.5, -5.5], n: [19.5, 22.5] } },
  { id: 'shed', name: ['Bangsal Kayu', 'Wood Shed'], x0: -27, x1: -19, z0: -10, z1: -2, wall: 3.5, ridge: 5.9, floor: 0x4d3a2a,
    doors: { e: [-7.5, -4.5], s: [-24.5, -21.5] } },
  { id: 'blue', name: ['Bengkel Hadiah', 'Gift Workshop'], x0: -22, x1: -12, z0: -27, z1: -19, wall: 3.7, ridge: 6.3, floor: 0x39445a,
    doors: { s: [-18.5, -15.5], e: [-24.5, -21.5] } }
];

/* Taman ais: kawasan terbuka berdinding ais, ditimbus salji */
const GARDEN = { x0: 14, x1: 24, z0: -27, z1: -19, doors: { s: [17.5, 20.5], w: [-24.5, -21.5] } };

const BELL_POS = [20, 0, 17];
const TREE_POS = [0, 0, -8];

const PATROL_POINTS = [
  [0, 6], [0, 21], [-11, 9], [-17, 3], [-23, 20], [10, 17], [23, 9], [28, -4], [11, -12], [1, -20],
  [-9, -17], [-28, -15], [27, -15], [-27, 6], [26, 24], [0, -3], [5.5, -9], [-6, -6],
  [21, -7], [-23, -6], [-17, -23], [19, -23]
];

/* y = ketinggian item; zone = kawasan yang perlu dibuka */
const ITEM_SPOTS = {
  open: [[-5.5, 0.45, 15], [12, 0.45, 25], [-26, 0.45, 15], [26.5, 0.45, 21], [5, 0.45, -18], [-6, 0.45, -20],
    [28, 0.45, -17], [-28.5, 0.45, -14], [-12, 0.45, 26], [11, 0.45, 3], [29, 0.45, 8], [-9, 0.45, -26],
    [7.6, 0.45, -1.6], [-7.6, 0.45, -3], [6.6, 1.25, -12.2]],
  red: [[23.8, 1.3, -10.6], [24.6, 0.45, -3.4], [17.6, 0.45, -10.4], [18, 0.45, -3.4]],
  shed: [[-25.6, 0.45, -8.6], [-25.6, 0.45, -3.4], [-20.6, 0.45, -8.7]],
  blue: [[-20.4, 1.35, -25.8], [-13.5, 0.45, -25.7], [-20.6, 0.45, -20.4]],
  garden: [[22.5, 0.45, -25.4], [15.6, 0.45, -25.4], [22.6, 0.45, -20.6]]
};

const SNOW_MOUNDS = [[-6.5, 5.5], [11.5, -17], [-15.5, -13], [24, 12], [-24, 23]];

function seeded(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function buildWorld(R) {
  const rnd = seeded(2026);
  const b = new MeshBuilder();              // semua objek statik
  const lightGroups = [new MeshBuilder(), new MeshBuilder(), new MeshBuilder()]; // lampu berkelip
  const W = { boxes: [], lights: [], doors: [], chimneys: [], fires: [], houses: HOUSES };

  const solid = (minX, maxX, minZ, maxZ, low = false) => {
    const box = { minX, maxX, minZ, maxZ, low, off: false };
    W.boxes.push(box);
    return box;
  };
  const solidAt = (x, z, w, d, low) => solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, low);
  const light = (x, y, z, color, r, inside = false, flicker = 0) => {
    const c = rgb(color);
    W.lights.push({ p: [x, y, z], base: c, c: c.slice(), r, inside, flicker });
  };
  const BULBS = [0xff4444, 0x4dff70, 0x55a8ff, 0xffd34d];
  const stringLights = (a, c, n, sag = 0.25) => {
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = a[1] + (c[1] - a[1]) * t - Math.sin(t * Math.PI * 4) ** 2 * sag;
      lightGroups[i % 3].ball([a[0] + (c[0] - a[0]) * t, y, a[2] + (c[2] - a[2]) * t], 0.075, BULBS[i % 4], { seg: 5, rings: 3, e: 1 });
    }
  };

  /* ---------- tanah & laluan ---------- */
  const step = 4;
  for (let x = -52; x < 52; x += step) {
    for (let z = -52; z < 50; z += step) {
      const k = 0.965 + rnd() * 0.035;
      const hill = (px, pz) => {
        const out = Math.max(BOUNDS.minX - 1.5 - px, px - BOUNDS.maxX - 1.5, BOUNDS.minZ - 1.5 - pz, pz - BOUNDS.maxZ - 1.5, 0);
        return Math.min(out * 0.42, 4);
      };
      b.quad([x, hill(x, z), z], [x, hill(x, z + step), z + step], [x + step, hill(x + step, z + step), z + step], [x + step, hill(x + step, z), z],
        [0.88 * k, 0.915 * k, 0.97 * k]);
    }
  }
  const path = (x0, x1, z0, z1) => {
    b.box((x0 + x1) / 2, 0.015, (z0 + z1) / 2, x1 - x0, 0.02, z1 - z0, 0xb4b1ae);
    const alongZ = z1 - z0 > x1 - x0, len = alongZ ? z1 - z0 : x1 - x0;
    for (let i = 0.7; i < len; i += 1.3) {
      b.box(alongZ ? (x0 + x1) / 2 : x0 + i, 0.03, alongZ ? z0 + i : (z0 + z1) / 2, alongZ ? (x1 - x0) * 0.8 : 0.06, 0.012, alongZ ? 0.06 : (z1 - z0) * 0.8, 0x979493);
    }
  };
  path(-1.4, 1.4, 3.6, 24);
  path(1.4, 21, 15.8, 18.2);
  path(10.4, 15.9, -8.2, -5.8);
  path(-18.9, -10.4, -7.2, -4.8);

  /* ---------- dinding balak ---------- */
  const LOG = [0x9c5b2c, 0x8b4e24, 0xa5632f];
  const ROW = 0.44;
  function logRun(axis, fixed, from, to, y) {
    const a = axis === 'x' ? [from, y, fixed] : [fixed, y, from];
    const c = axis === 'x' ? [to, y, fixed] : [fixed, y, to];
    b.cyl(a, c, 0.255, LOG[Math.floor(rnd() * 3)], { cap: 0xd7a066, seg: 7 });
  }
  function logWall(axis, fixed, from, to, height, gap) {
    const ext = 0.42, parts = gap ? [[from, gap[0]], [gap[1], to]] : [[from, to]];
    for (let y = 0.23, i = 0; y < height; y += ROW, i++) {
      const off = axis === 'z' ? 0.12 : 0;
      parts.forEach(([p, q]) => logRun(axis, fixed, p === from ? p - ext : p, q === to ? q + ext : q, y + off));
      if (gap && y > 3.1) logRun(axis, fixed, gap[0], gap[1], y + off);
    }
    parts.forEach(([p, q]) => {
      if (q - p < 0.05) return;
      if (axis === 'x') solid(p - (p === from ? 0.25 : 0), q + (q === to ? 0.25 : 0), fixed - 0.27, fixed + 0.27);
      else solid(fixed - 0.27, fixed + 0.27, p, q);
    });
    if (gap) {
      [gap[0], gap[1]].forEach((g) => {
        const p = axis === 'x' ? [g, 0, fixed] : [fixed, 0, g];
        b.box(p[0], 1.55, p[2], axis === 'x' ? 0.22 : 0.66, 3.1, axis === 'x' ? 0.66 : 0.22, 0x5d3118);
      });
      const m = (gap[0] + gap[1]) / 2, len = gap[1] - gap[0] + 0.22;
      b.box(axis === 'x' ? m : fixed, 3.17, axis === 'x' ? fixed : m, axis === 'x' ? len : 0.66, 0.2, axis === 'x' ? 0.66 : len, 0x5d3118);
    }
  }
  function windowPane(axis, fixed, at, y, w, h) {
    const bx = (len, hh, th, dy, da, col, e) => b.box(axis === 'x' ? at + da : fixed, y + dy, axis === 'x' ? fixed : at + da,
      axis === 'x' ? len : th, hh, axis === 'x' ? th : len, col, { e });
    bx(w, h, 0.58, 0, 0, 0xf6d9a2, 0.75);
    bx(w + 0.18, 0.12, 0.66, h / 2, 0, 0x4a2713); bx(w + 0.18, 0.12, 0.66, -h / 2, 0, 0x4a2713);
    bx(0.1, h, 0.66, 0, -w / 2, 0x4a2713); bx(0.1, h, 0.66, 0, w / 2, 0x4a2713); bx(0.07, h, 0.64, 0, 0, 0x4a2713);
  }

  /* Bumbung gable (rabung selari paksi z) */
  function roof(cx, half, z0, z1, eave, ridge, over) {
    const slope = (ridge - eave) / half;
    for (const s of [-1, 1]) {
      const ex = cx + s * (half + over), ey = ridge - slope * (half + over);
      const slab = (lo, hi, col, za, zb) => b.hexa([
        [ex, ey + lo, za], [cx, ridge + lo, za], [cx, ridge + lo, zb], [ex, ey + lo, zb],
        [ex, ey + hi, za], [cx, ridge + hi, za], [cx, ridge + hi, zb], [ex, ey + hi, zb]], col);
      slab(0.18, 0.34, 0x6a4128, z0, z1);
      slab(0.34, 0.56, 0xeef3fb, z0 + 0.12, z1 - 0.12);
      for (const z of [z0 + 0.08, z1 - 0.08]) b.cyl([ex, ey + 0.14, z], [cx, ridge + 0.14, z], 0.17, 0x6e3a1b, { seg: 6 });
    }
    b.cyl([cx, ridge + 0.5, z0 - 0.05], [cx, ridge + 0.5, z1 + 0.05], 0.18, 0xf4f8ff, { seg: 6 });
  }

  HOUSES.forEach((h) => {
    const cx = (h.x0 + h.x1) / 2, half = (h.x1 - h.x0) / 2;
    b.box(cx, 0.02, (h.z0 + h.z1) / 2, h.x1 - h.x0, 0.05, h.z1 - h.z0, h.floor);
    for (let x = h.x0 + 1; x < h.x1; x += 1) b.box(x, 0.05, (h.z0 + h.z1) / 2, 0.035, 0.01, h.z1 - h.z0 - 0.4, 0x2a1e16);
    logWall('x', h.z0, h.x0, h.x1, h.wall, h.doors.n);
    logWall('x', h.z1, h.x0, h.x1, h.wall, h.doors.s);
    logWall('z', h.x0, h.z0, h.z1, h.wall, h.doors.w);
    logWall('z', h.x1, h.z0, h.z1, h.wall, h.doors.e);
    for (const z of [h.z0, h.z1]) {
      for (let y = h.wall + 0.1; y < h.ridge; y += ROW) {
        const w = (h.ridge - y) / (h.ridge - h.wall) * half;
        if (w > 0.2) logRun('x', z, cx - w, cx + w, y);
      }
      const gh = h.ridge - h.wall;
      for (const s of [-1, 1]) {
        for (const o of [-0.29, 0.29]) {
          const p = [[cx + s * 0.5, h.wall + 0.45, z + o], [cx + s * half * 0.64, h.wall + 0.45, z + o], [cx + s * 0.5, h.wall + 0.45 + gh * 0.5, z + o]];
          b.tri(p[0], p[1], p[2], 0xa9b7bf, 0.45);
          for (let i = 0; i < 3; i++) b.cyl(p[i], p[(i + 1) % 3], 0.065, 0x4a2713, { seg: 5 });
        }
      }
      b.box(cx, h.wall + gh * 0.45, z, 0.34, gh * 0.9, 0.7, 0x6e3a1b);
    }
    roof(cx, half, h.z0 - 0.8, h.z1 + 0.8, h.wall, h.ridge, 0.9);
    for (let z = h.z0 + 3; z < h.z1 - 1; z += 3.4) b.cyl([h.x0, h.wall - 0.05, z], [h.x1, h.wall - 0.05, z], 0.14, 0x6e3a1b, { seg: 6 });
    stringLights([h.x0 - 0.1, 3.35, h.z1 + 0.36], [h.x1 + 0.1, 3.35, h.z1 + 0.36], Math.round((h.x1 - h.x0) * 2.2));
  });

  /* tingkap */
  [['x', 0, -5.4], ['x', 0, 5.4], ['x', -14, -0.8], ['z', -9, -3], ['z', 9, -3], ['z', 9, -12]].forEach(([a, f, p]) => windowPane(a, f, p, 1.9, 2.1, 1.5));
  windowPane('x', -2, 18.5, 1.8, 1.6, 1.3); windowPane('x', -2, 23.5, 1.8, 1.6, 1.3); windowPane('z', 26, -7, 1.8, 2, 1.3);
  windowPane('x', -10, -23, 1.8, 1.8, 1.2); windowPane('z', -27, -6, 1.8, 1.8, 1.2);
  windowPane('x', -19, -20.5, 1.8, 1.4, 1.3); windowPane('z', -22, -23, 1.8, 2, 1.3); windowPane('x', -27, -17, 1.8, 2, 1.3);

  /* ---------- anjung depan (macam gambar) ---------- */
  b.box(0, 0.05, 1.95, 10.4, 0.1, 3.4, 0xcfc6b8);
  for (const s of [-1, 1]) {
    b.cyl([s * 4.5, 0, 3.4], [s * 4.5, 3.9, 3.4], 0.26, 0xa5632f, { cap: 0xd7a066, seg: 9 });
    b.cyl([s * 4.5, 2.9, 3.4], [s * 3.4, 3.85, 3.4], 0.13, 0x8b4e24);
    solidAt(s * 4.5, 3.4, 0.5, 0.5);
    /* daun pintu utama yang terbuka */
    b.box(s * 2.6, 1.52, 0.38, 1.55, 3.0, 0.1, 0x6b6f74);
    b.box(s * 2.6, 1.75, 0.38, 1.15, 2.2, 0.13, 0xcfe0e6, { e: 0.35 });
    b.box(s * 2.05, 1.4, 0.47, 0.08, 0.5, 0.08, 0xd9c28a);
  }
  b.cyl([-5.3, 3.9, 3.45], [5.3, 3.9, 3.45], 0.22, 0xa5632f, { cap: 0xd7a066, seg: 9 });
  roof(0, 4.8, 0.15, 3.75, 3.9, 6.9, 0.8);
  b.cyl([0, 3.9, 3.5], [0, 6.9, 3.5], 0.17, 0x8b4e24);
  for (const s of [-1, 1]) b.cyl([0, 4.2, 3.5], [s * 2.5, 5.45, 3.5], 0.13, 0x8b4e24);
  stringLights([-5.1, 3.68, 3.72], [5.1, 3.68, 3.72], 28);
  b.cyl([4.85, 2.95, 3.55], [4.85, 3.3, 3.55], 0.14, 0xffd98a, { e: 1, r2: 0.1 });
  b.cyl([4.85, 3.3, 3.55], [4.85, 3.5, 3.55], 0.2, 0x222222, { r2: 0.02 });
  light(4.6, 3.0, 3.9, 0xd99a45, 8);

  /* ---------- hiasan dalam kabin utama (macam gambar ruang tamu) ---------- */
  b.cyl([0, 0.05, -8], [0, 0.07, -8], 2.35, 0xb22a2a, { seg: 20 });
  b.cyl([0, 0.07, -8], [0, 0.08, -8], 2.05, 0xe8e0d2, { seg: 20 });
  b.cyl([0, 0.08, -8], [0, 0.09, -8], 1.95, 0x9b2226, { seg: 20 });
  /* pendiangan */
  const STONE = [0x6f6a66, 0x5d5955, 0x7c7671];
  for (let y = 0; y < 8; y++) {
    for (let x = -3; x <= 3; x++) {
      if (y < 3 && Math.abs(x) < 2) continue;
      if (y > 4 && Math.abs(x) > 1) continue;
      b.box(-4.6 + x * 0.52 + (y % 2) * 0.06, 0.2 + y * 0.4, -13.2, 0.5, 0.38, 0.95 - (y > 4 ? 0.2 : 0), STONE[Math.floor(rnd() * 3)]);
    }
  }
  b.box(-4.6, 0.65, -13.55, 1.7, 1.2, 0.15, 0x120a06);
  b.box(-4.6, 2.05, -13.05, 3.9, 0.18, 1.3, 0x3a2114);
  for (let i = 0; i < 3; i++) b.cyl([-5.2, 0.14 + i * 0.07, -13.1 - i * 0.1], [-4.0, 0.2 + i * 0.07, -13.2 + i * 0.1], 0.1, 0x3b2212);
  [[-5.8, 0xc0392b], [-4.9, 0x2e8b57], [-3.9, 0xc0392b]].forEach(([x, c]) => { b.box(x, 1.65, -12.38, 0.22, 0.5, 0.08, c); b.box(x + 0.09, 1.38, -12.38, 0.36, 0.18, 0.08, c); b.box(x, 1.93, -12.38, 0.28, 0.1, 0.1, 0xffffff); });
  b.box(-4.6, 5.8, -13.55, 1.3, 5.2, 0.8, 0x66615d);
  solid(-6.5, -2.7, -14, -12.6, true);
  W.fires.push([-4.6, 0.35, -13.1]);
  light(-4.6, 1.2, -12.0, 0xff8a2a, 11, true, 0.35);

  function sofa(x, z, w, ry) {
    const c = Math.cos(ry), s = Math.sin(ry);
    const part = (lx, y, lz, ww, h, dd, col) => b.box(x + lx * c + lz * s, y, z - lx * s + lz * c, ww, h, dd, col, { ry });
    part(0, 0.32, 0, w, 0.4, 1.05, 0x8e1f24); part(0, 0.85, -0.4, w, 0.75, 0.28, 0x9d252b);
    part(-w / 2 + 0.14, 0.65, 0, 0.28, 0.35, 1.05, 0x76181d); part(w / 2 - 0.14, 0.65, 0, 0.28, 0.35, 1.05, 0x76181d);
    for (let i = 0; i < Math.round(w / 1.1); i++) part(-w / 2 + 0.65 + i * ((w - 1.3) / Math.max(1, Math.round(w / 1.1) - 1) || 0), 0.57, 0.08, 0.95, 0.13, 0.8, 0xa92b31);
    const sw = Math.abs(c) * w + Math.abs(s) * 1.05, sd = Math.abs(s) * w + Math.abs(c) * 1.05;
    solidAt(x, z, sw, sd, true);
  }
  sofa(-8.1, -12.0, 3.0, Math.PI / 2);
  sofa(-5.6, -1.0, 3.0, Math.PI);
  sofa(-3.7, -5.1, 1.5, 2.2);
  sofa(3.7, -5.1, 1.5, -2.2);

  /* meja lilin */
  b.box(6.6, 0.85, -12.5, 2.8, 0.14, 1.2, 0x4a2c18);
  for (const dx of [-1.25, 1.25]) for (const dz of [-0.45, 0.45]) b.box(6.6 + dx, 0.42, -12.5 + dz, 0.12, 0.84, 0.12, 0x38210f);
  [0xd33, 0x3c9, 0xfc3, 0x39f].forEach((_, i) => {
    const x = 5.7 + i * 0.45;
    b.cyl([x, 0.92, -12.9], [x, 1.25, -12.9], 0.07, [0xc0392b, 0x2e8b57, 0xe0b030, 0x2f6fb5][i]);
    b.ball([x, 1.36, -12.9], 0.06, 0xffc24d, { ry: 0.11, e: 1 });
  });
  solid(5.2, 8.0, -13.2, -11.9, true);
  /* rak buku tinggi (tempat berlindung) */
  function shelf(x, z, w, d, col = 0x4a2a16) {
    b.box(x, 1.3, z, w, 2.6, d, col);
    for (let y = 0.35; y < 2.4; y += 0.62) {
      for (let i = 0; i < 7; i++) {
        const t = -0.42 + i * 0.14;
        b.box(x + (w > d ? t * w : 0), y + 0.2, z + (w > d ? 0 : t * d), w > d ? w * 0.1 : d > 0 ? w + 0.05 : w, 0.36 + rnd() * 0.08,
          w > d ? d + 0.05 : d * 0.1, [0x8e2c2c, 0x2c5f8e, 0x2f7d4a, 0xc79a3a, 0x6b4a8e][Math.floor(rnd() * 5)]);
      }
      b.box(x, y - 0.02, z, w + 0.1, 0.07, d + 0.1, 0x2d180b);
    }
    solidAt(x, z, w, d);
  }
  shelf(5.7, -3.3, 2.0, 0.6);
  /* lampu dinding */
  [[-8.55, -3.2], [8.55, -3.8], [8.55, -11.0], [-8.55, -6.0 + 3.8]].forEach(([x, z]) => {
    b.box(x, 2.9, z, 0.24, 0.46, 0.34, 0xffdf9a, { e: 1 });
    b.box(x, 3.18, z, 0.34, 0.1, 0.44, 0x222222);
  });
  light(-6.6, 3.2, -3.2, 0xc98a3c, 9, true);
  light(6.4, 3.2, -4.0, 0xc98a3c, 9, true);
  light(5.8, 3.2, -11.0, 0xb87b36, 8, true);
  light(0, 3.6, -5.6, 0x7a8a50, 7, true);
  stringLights([-8.6, 4.1, -13.6], [8.6, 4.1, -13.6], 34, 0.3);
  stringLights([8.6, 4.1, -13.6], [8.6, 4.1, -0.4], 26, 0.3);
  stringLights([-8.6, 4.1, -13.6], [-8.6, 4.1, -0.4], 26, 0.3);
  solidAt(TREE_POS[0], TREE_POS[2], 2.3, 2.3);

  /* ---------- kabin tetamu ---------- */
  b.box(24.2, 0.35, -10.4, 2.4, 0.5, 2.0, 0x5b3a22); b.box(24.2, 0.68, -10.4, 2.2, 0.2, 1.85, 0xd8d4cc); b.box(24.9, 0.78, -10.4, 0.6, 0.2, 1.4, 0xffffff); b.box(23.7, 0.8, -10.4, 1.4, 0.1, 1.9, 0x2f6b46);
  solid(23.0, 25.4, -11.4, -9.4, true);
  shelf(21, -3.0, 2.2, 0.6);
  b.cyl([19.5, 0.05, -7], [19.5, 0.07, -7], 1.5, 0x7d2b3a, { seg: 14 });
  light(21, 3.0, -7, 0xd09048, 9, true);
  /* bangsal */
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4 - (i % 2); j++) b.cyl([-23.9, 0.2 + j * 0.34, -8.9 + i * 0.36], [-22.3, 0.2 + j * 0.34, -8.9 + i * 0.36], 0.18, 0x7a4a28, { cap: 0xd7a066 });
  solid(-24.0, -22.2, -9.2, -7.2, true);
  light(-23, 2.9, -6, 0xb07a40, 8, true);
  /* bengkel */
  b.box(-19.4, 1.0, -26.0, 3.6, 0.16, 1.1, 0x6b4426); b.box(-19.4, 0.5, -26.0, 3.4, 0.9, 0.2, 0x4a2c18);
  solid(-21.2, -17.6, -26.6, -25.4, true);
  b.box(-14.2, 0.5, -20.6, 1.2, 1.0, 1.2, 0x2f5f8a); b.box(-14.2, 1.3, -20.6, 0.8, 0.6, 0.8, 0xb83b3b);
  solidAt(-14.2, -20.6, 1.3, 1.3, true);
  shelf(-18.5, -22.8, 0.6, 2.2);
  light(-17, 3.1, -23, 0x7d9ad0, 9, true);

  /* ---------- taman ais ---------- */
  function iceWall(axis, fixed, from, to, gap) {
    const parts = [[from, gap ? gap[0] : to]];
    if (gap) parts.push([gap[1], to]);
    parts.forEach(([p, q]) => {
      for (let y = 0; y < 5; y++) {
        let s = p;
        while (s < q - 0.01) {
          const e = Math.min(q, s + (y % 2 && s === p ? 0.55 : 1.1));
          const m = (s + e) / 2;
          b.box(axis === 'x' ? m : fixed, 0.27 + y * 0.52, axis === 'x' ? fixed : m, axis === 'x' ? e - s - 0.05 : 0.7, 0.49, axis === 'x' ? 0.7 : e - s - 0.05,
            [0xb8dcee, 0xcbe8f5, 0xa9d0e8][Math.floor(rnd() * 3)], { e: 0.12 });
          s = e;
        }
      }
      if (axis === 'x') solid(p - 0.35, q + 0.35 - (gap && q === gap[0] ? 0.35 : 0), fixed - 0.35, fixed + 0.35);
      else solid(fixed - 0.35, fixed + 0.35, p, q);
    });
    if (gap && axis === 'x') { const last = W.boxes[W.boxes.length - 1]; last.minX = gap[1]; }
  }
  iceWall('x', GARDEN.z0, GARDEN.x0, GARDEN.x1);
  iceWall('x', GARDEN.z1, GARDEN.x0, GARDEN.x1, GARDEN.doors.s);
  iceWall('z', GARDEN.x0, GARDEN.z0, GARDEN.z1, GARDEN.doors.w);
  iceWall('z', GARDEN.x1, GARDEN.z0, GARDEN.z1);
  light(19, 2.6, -23, 0x4fa7d8, 10);

  /* ---------- pokok pain, orang salji, perlindungan ---------- */
  function pine(x, z, s, collide) {
    b.cyl([x, 0, z], [x, 1.1 * s, z], 0.24 * s, 0x5a3b22);
    const green = [0x23503a, 0x1d4433, 0x2b5c43][Math.floor(rnd() * 3)];
    for (let i = 0; i < 4; i++) {
      const y = (0.75 + i * 0.95) * s, r = (1.75 - i * 0.36) * s, tw = rnd() * 3;
      b.cyl([x, y, z], [x, y + 1.55 * s, z], r, green, { r2: 0, seg: 8, twist: tw });
      b.cyl([x, y + 0.97 * s, z], [x, y + 1.57 * s, z], r * 0.39, 0xe6eef6, { r2: 0, seg: 8, twist: tw, noBase: true });
    }
    if (collide) solidAt(x, z, 1.4 * s, 1.4 * s);
  }
  [[-8, 9], [8.5, 8], [-12.5, 1.5], [12.8, 1.2], [-6, 19.5], [7, 22.5], [-26, 9], [27.5, 3], [-27.5, 25], [3, -23.5], [-4.5, -25.5],
    [8.5, -23.5], [-28, -20], [-8.5, -13.5 - 6], [14, 11], [-17, -13.5], [-14, 21], [27.5, -26.5], [-27.5, -27], [17, 25], [29, 15], [-29, -2], [11.5, -27.5]]
    .forEach(([x, z]) => pine(x, z, 0.95 + rnd() * 0.35, true));
  for (let i = BOUNDS.minX - 2; i <= BOUNDS.maxX + 2; i += 3.1) { pine(i + rnd(), BOUNDS.minZ - 2.2 - rnd() * 2, 1.4 + rnd() * 0.7); pine(i + rnd(), BOUNDS.maxZ + 2.2 + rnd() * 2, 1.2 + rnd() * 0.6); }
  for (let i = BOUNDS.minZ; i <= BOUNDS.maxZ; i += 3.1) { pine(BOUNDS.minX - 2.2 - rnd() * 2, i + rnd(), 1.3 + rnd() * 0.7); pine(BOUNDS.maxX + 2.2 + rnd() * 2, i + rnd(), 1.3 + rnd() * 0.7); }
  for (let i = 0; i < 110; i++) {
    const side = i % 4, t = rnd() * 78 - 39, d = 8 + rnd() * 11;
    const x = side === 0 ? t : side === 1 ? t : side === 2 ? -31 - d : 31 + d;
    const z = side === 0 ? -31 - d : side === 1 ? 29 + d : t;
    pine(x, z, 1.8 + rnd());
  }
  /* pagar kayu di sempadan */
  for (let x = BOUNDS.minX; x <= BOUNDS.maxX; x += 2) for (const z of [BOUNDS.minZ, BOUNDS.maxZ]) { b.box(x, 0.55, z, 0.18, 1.1, 0.18, 0x6e4426); b.box(x + 1, 0.8, z, 2, 0.12, 0.08, 0x8a5a33); b.box(x, 1.14, z, 0.24, 0.12, 0.24, 0xf2f6fc); }
  for (let z = BOUNDS.minZ; z <= BOUNDS.maxZ; z += 2) for (const x of [BOUNDS.minX, BOUNDS.maxX]) { b.box(x, 0.55, z, 0.18, 1.1, 0.18, 0x6e4426); b.box(x, 0.8, z + 1, 0.08, 0.12, 2, 0x8a5a33); b.box(x, 1.14, z, 0.24, 0.12, 0.24, 0xf2f6fc); }

  function snowman(x, z, ry) {
    b.ball([x, 0.5, z], 0.6, 0xf3f7ff); b.ball([x, 1.25, z], 0.42, 0xf3f7ff); b.ball([x, 1.82, z], 0.3, 0xf3f7ff);
    const fx = Math.sin(ry), fz = Math.cos(ry);
    b.cyl([x + fx * 0.28, 1.82, z + fz * 0.28], [x + fx * 0.68, 1.8, z + fz * 0.68], 0.07, 0xf08020, { r2: 0 });
    for (const s of [-1, 1]) b.ball([x + fx * 0.27 + fz * s * 0.1, 1.92, z + fz * 0.27 - fx * s * 0.1], 0.04, 0x111111);
    b.cyl([x, 1.55, z], [x, 1.66, z], 0.34, 0xc0392b);
    b.cyl([x, 2.05, z], [x, 2.1, z], 0.36, 0x1b1b1b); b.cyl([x, 2.1, z], [x, 2.45, z], 0.22, 0x1b1b1b);
    for (const s of [-1, 1]) b.cyl([x + fz * s * 0.35, 1.3, z - fx * s * 0.35], [x + fz * s * 0.95, 1.65, z - fx * s * 0.95], 0.035, 0x4a2c18);
    solidAt(x, z, 1.0, 1.0, true);
  }
  snowman(-3.8, 11, 0.4); snowman(14.5, 22.5, -2.3); snowman(-22, 12, 1.2);

  /* timbunan balak & kotak (tinggi: boleh putuskan pandangan) */
  function woodpile(x, z, w, d) {
    const alongX = w > d, len = alongX ? w : d, th = alongX ? d : w;
    for (let j = 0; j < 6; j++) {
      for (let i = 0; i < Math.floor(th / 0.4) + 1; i++) {
        const o = -th / 2 + 0.2 + i * 0.36;
        if (o > th / 2) continue;
        b.cyl(alongX ? [x - len / 2, 0.2 + j * 0.37, z + o] : [x + o, 0.2 + j * 0.37, z - len / 2],
          alongX ? [x + len / 2, 0.2 + j * 0.37, z + o] : [x + o, 0.2 + j * 0.37, z + len / 2], 0.2, LOG[(i + j) % 3], { cap: 0xd7a066 });
      }
    }
    b.box(x, 2.32, z, w + 0.1, 0.18, d + 0.1, 0xeef3fb);
    solidAt(x, z, w, d);
  }
  woodpile(-10.5, 15, 3.6, 1.1); woodpile(8.5, -17, 1.1, 3.4); woodpile(-24, 3.5, 3.2, 1.1); woodpile(23.5, 3.5, 1.1, 3.4);
  woodpile(5, 11.5, 1.1, 3.0); woodpile(-15, -1, 1.1, 2.8); woodpile(-1.5, -17.8, 3.0, 1.1);
  [[13.5, -14.5], [-9.5, 3], [-22, 18]].forEach(([x, z]) => {
    b.box(x, 0.65, z, 1.3, 1.3, 1.3, 0x8a5a30); b.box(x + 0.1, 1.75, z, 0.95, 0.9, 0.95, 0xa06c3a, { ry: 0.4 }); b.box(x + 0.1, 2.27, z, 1.0, 0.14, 1.0, 0xf2f6fc, { ry: 0.4 });
    for (const y of [0.1, 1.2]) b.box(x, y, z, 1.36, 0.12, 1.36, 0x5d3a1d);
    solidAt(x, z, 1.35, 1.35);
  });

  /* tasik beku */
  b.cyl([-18, 0.01, 12.5], [-18, 0.035, 12.5], 5.6, 0x9fd2ea, { seg: 22, e: 0.15 });
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * Math.PI * 2;
    if (i % 5 === 0) continue;
    b.ball([-18 + Math.cos(a) * 6.0, 0.15, 12.5 + Math.sin(a) * 6.0], 0.35 + rnd() * 0.25, 0x8d96a3, { ry: 0.25, seg: 6, rings: 3 });
  }

  /* gazebo loceng */
  const [bx, , bz] = BELL_POS;
  b.cyl([bx, 0, bz], [bx, 0.12, bz], 2.7, 0xb9a184, { seg: 8 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.cyl([bx + sx * 1.55, 0, bz + sz * 1.55], [bx + sx * 1.55, 3.5, bz + sz * 1.55], 0.17, 0xa5632f);
    solidAt(bx + sx * 1.55, bz + sz * 1.55, 0.36, 0.36);
  }
  b.cyl([bx, 3.5, bz], [bx, 3.65, bz], 2.75, 0x6a4128, { seg: 8 });
  b.cyl([bx, 3.65, bz], [bx, 5.4, bz], 2.7, 0x8e2c2c, { seg: 8, r2: 0 });
  b.cyl([bx, 4.5, bz], [bx, 5.45, bz], 1.45, 0xeef3fb, { seg: 8, r2: 0, noBase: true });
  b.cyl([bx - 1.5, 3.3, bz], [bx + 1.5, 3.3, bz], 0.1, 0x5d3118);
  stringLights([bx - 1.9, 3.42, bz + 1.9], [bx + 1.9, 3.42, bz + 1.9], 14);
  stringLights([bx - 1.9, 3.42, bz - 1.9], [bx + 1.9, 3.42, bz - 1.9], 14);

  /* lampu jalan */
  [[-2.6, 8], [2.6, 13.5], [-2.6, 21], [12.5, -4], [-15.5, -8.8], [-11, -17], [17, -16], [11, 19.8], [-24, 15], [4, -16.2]].forEach(([x, z]) => {
    b.cyl([x, 0, z], [x, 2.7, z], 0.09, 0x2a2d33);
    b.box(x, 2.9, z, 0.34, 0.42, 0.34, 0xffd98a, { e: 1 });
    b.cyl([x, 3.12, z], [x, 3.35, z], 0.34, 0x22252a, { r2: 0.04 });
    solidAt(x, z, 0.3, 0.3, true);
    light(x, 2.8, z, 0xd9963f, 9.5);
  });

  /* asap cerobong */
  b.box(22.8, 6.4, -9, 0.8, 2.2, 0.8, 0x66615d);
  b.box(-4.6, 9.2, -13.55, 1.5, 0.25, 1.0, 0xeef3fb);
  W.chimneys.push([-4.6, 9.4, -13.55], [22.8, 7.6, -9]);

  /* sempadan tidak boleh ditembusi */
  const { minX, maxX, minZ, maxZ } = BOUNDS;
  solid(minX - 3, minX, minZ - 3, maxZ + 3); solid(maxX, maxX + 3, minZ - 3, maxZ + 3);
  solid(minX - 3, maxX + 3, minZ - 3, minZ); solid(minX - 3, maxX + 3, maxZ, maxZ + 3);

  W.staticMesh = R.mesh(b);
  W.lightMeshes = lightGroups.map((g) => R.mesh(g));

  /* ================= PINTU BERKUNCI (dinamik) ================= */
  const leafMesh = (w) => {
    const m = new MeshBuilder();
    m.box(w / 2, 1.52, 0, w - 0.06, 3.0, 0.14, 0x7a4522);
    for (const y of [0.35, 1.5, 2.7]) m.box(w / 2, y, 0, w - 0.1, 0.16, 0.2, 0x4a2713);
    m.box(w - 0.4, 1.45, 0, 0.14, 0.14, 0.34, 0xd9c28a);
    return m;
  };
  const gapInfo = (h, side) => {
    const gap = h.doors[side], horiz = side === 'n' || side === 's';
    const fixed = side === 'n' ? h.z0 : side === 's' ? h.z1 : side === 'w' ? h.x0 : h.x1;
    const mid = (gap[0] + gap[1]) / 2;
    return { gap, horiz, fixed, side, w: gap[1] - gap[0], x: horiz ? mid : fixed, z: horiz ? fixed : mid };
  };
  const addDoor = (zone, type, item, color, house, sides) => {
    const door = { zone, type, item, open: false, anim: 0, parts: [] };
    sides.forEach((side) => {
      const g = gapInfo(house, side);
      const box = g.horiz ? solid(g.gap[0], g.gap[1], g.fixed - 0.24, g.fixed + 0.24) : solid(g.fixed - 0.24, g.fixed + 0.24, g.gap[0], g.gap[1]);
      const part = { g, box, meshes: [] };
      if (type === 'key') {
        const m = leafMesh(g.w);
        for (const z of [-0.12, 0.12]) { m.box(g.w / 2, 2.1, z, 0.75, 0.55, 0.06, color, { e: 0.55 }); m.box(g.w / 2, 1.97, z * 1.3, 0.12, 0.2, 0.04, 0x111111); }
        part.meshes.push(R.mesh(m));
        part.base = g.horiz ? 0 : -Math.PI / 2;
        part.swing = side === 's' || side === 'w' ? -1 : 1;
        part.hinge = g.horiz ? [g.gap[0], g.fixed] : [g.fixed, g.gap[0]];
      } else if (type === 'planks') {
        [[0.45, 0.12], [1.15, -0.2], [1.85, 0.16], [2.5, -0.08]].forEach(([y, rz]) => {
          const m = new MeshBuilder();
          m.box(0, 0, 0, g.w + 0.5, 0.34, 0.66, 0xb07d48);
          for (const s of [-1, 1]) for (const z of [-0.35, 0.35]) m.box(s * g.w * 0.47, 0, z, 0.09, 0.09, 0.05, 0x2b2b2b);
          part.meshes.push({ mesh: R.mesh(m), y, rz });
        });
      } else {
        const m = new MeshBuilder();
        for (let i = 0; i < 26; i++) {
          const t = rnd() - 0.5, y = rnd() * 1.9;
          m.ball([t * g.w * (1 - y * 0.18), y, (rnd() - 0.5) * 0.6], 0.5 + rnd() * 0.35 - y * 0.08, [0.9 + rnd() * 0.08, 0.94, 1], { seg: 7, rings: 4 });
        }
        m.cyl([0.2, 1.6, 0], [0.55, 2.5, 0.05], 0.05, 0x6e4426);
        m.box(0.62, 2.68, 0.05, 0.5, 0.36, 0.08, 0x4aa3c7, { e: 0.4 });
        part.meshes.push(R.mesh(m));
      }
      door.parts.push(part);
    });
    W.doors.push(door);
  };
  addDoor('red', 'key', 'key_red', 0xd62f2f, HOUSES[1], ['w', 'n']);
  addDoor('shed', 'planks', 'hammer', 0xb07d48, HOUSES[2], ['e', 's']);
  addDoor('blue', 'key', 'key_blue', 0x2f7fe0, HOUSES[3], ['s', 'e']);
  addDoor('garden', 'snow', 'shovel', 0xffffff, GARDEN, ['s', 'w']);

  /* ================= MESH DINAMIK ================= */
  const make = (fn) => { const m = new MeshBuilder(); fn(m); return R.mesh(m); };

  W.treeMesh = make((m) => {
    m.cyl([0, 0, 0], [0, 0.9, 0], 0.32, 0x5a3b22);
    [[0.6, 1.9], [1.45, 1.62], [2.3, 1.32], [3.15, 1.02], [3.95, 0.72]].forEach(([y, r], i) => {
      m.cyl([0, y, 0], [0, y + 1.35, 0], r, i % 2 ? 0x1f6b3a : 0x1a5c33, { r2: 0, seg: 11, twist: i * 0.4, e: 0.08 });
    });
  });
  /* 6 kumpulan hiasan: satu menyala bagi setiap hadiah diletakkan */
  W.treeDecor = [0, 1, 2, 3, 4, 5].map((g) => make((m) => {
    const colors = [0xff3b3b, 0x3bff6a, 0x3b9bff, 0xffd83b, 0xff6ad5, 0x6affff];
    for (let i = 0; i < 9; i++) {
      const y = 0.75 + (i / 9) * 4.0 + g * 0.06, r = 1.92 * (1 - (y - 0.6) / 4.9) * 0.95 + 0.05;
      const a = g * 1.05 + i * 2.4;
      m.ball([Math.cos(a) * r, y + 0.12, Math.sin(a) * r], 0.11, colors[g], { seg: 6, rings: 4, e: 1 });
    }
  }));
  W.starMesh = make((m) => {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.17 : 0.42; pts.push([Math.cos(a) * r, Math.sin(a) * r, 0]); }
    for (let i = 0; i < 10; i++) for (const z of [-0.1, 0.1]) m.tri([0, 0, z], pts[i], pts[(i + 1) % 10], 0xffe14d, 1);
  });
  W.bellMesh = make((m) => {
    m.cyl([0, -0.15, 0], [0, 0, 0], 0.08, 0x5d3118);
    m.cyl([0, -0.35, 0], [0, -0.15, 0], 0.34, 0xe0b030, { r2: 0.14, seg: 12, e: 0.25 });
    m.cyl([0, -0.9, 0], [0, -0.35, 0], 0.55, 0xf0c038, { r2: 0.34, seg: 12, e: 0.25 });
    m.cyl([0, -1.0, 0], [0, -0.9, 0], 0.66, 0xd09a20, { r2: 0.55, seg: 12, e: 0.25 });
    m.ball([0, -1.1, 0], 0.13, 0x6b5010);
    m.cyl([0, -1.9, 0], [0, -1.1, 0], 0.03, 0xc0392b);
  });
  W.moundMesh = make((m) => {
    m.ball([0, 0.05, 0], 0.85, 0xf5f9ff, { ry: 0.5 });
    [[-0.25, 0.5, 0.1], [0.22, 0.52, -0.12], [0.05, 0.68, 0.08]].forEach((p) => m.ball(p, 0.17, 0xffffff, { e: 0.2 }));
  });
  W.shadowMesh = make((m) => {
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, c = (i + 1) / 16 * 6.2832; m.tri([0, 0, 0], [Math.cos(a), 0, Math.sin(a)], [Math.cos(c), 0, Math.sin(c)], 0x101828); }
  });
  W.ringMesh = make((m) => {
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * 6.2832, c = (i + 1) / 24 * 6.2832;
      m.quad([Math.cos(a), 0, Math.sin(a)], [Math.cos(c), 0, Math.sin(c)], [Math.cos(c) * 0.82, 0, Math.sin(c) * 0.82], [Math.cos(a) * 0.82, 0, Math.sin(a) * 0.82], 0xffe27a, 1);
    }
  });
  W.ballMesh = make((m) => m.ball([0, 0, 0], 0.16, 0xffffff, { e: 0.4 }));

  /* item */
  const key = (col) => make((m) => {
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832; m.box(-0.22 + Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0, 0.13, 0.09, 0.09, col, { rz: a + Math.PI / 2, e: 0.55 }); }
    m.box(0.17, 0, 0, 0.5, 0.09, 0.08, col, { e: 0.55 });
    m.box(0.29, -0.11, 0, 0.08, 0.15, 0.08, col, { e: 0.55 }); m.box(0.4, -0.09, 0, 0.07, 0.11, 0.08, col, { e: 0.55 });
  });
  W.itemMeshes = {
    key_red: key(0xff3b3b), key_blue: key(0x3b8bff),
    hammer: make((m) => { m.box(0, -0.08, 0, 0.1, 0.78, 0.1, 0x9a5b2c, { e: 0.25 }); m.box(0, 0.33, 0, 0.52, 0.22, 0.22, 0x9aa3ad, { e: 0.3 }); m.box(0.28, 0.33, 0, 0.07, 0.25, 0.25, 0x5b636d, { e: 0.3 }); }),
    shovel: make((m) => { m.box(0, 0.08, 0, 0.08, 0.85, 0.08, 0x9a5b2c, { e: 0.25 }); m.box(0, 0.54, 0, 0.3, 0.08, 0.1, 0x333a44, { e: 0.2 }); m.box(0, -0.44, 0.02, 0.42, 0.4, 0.06, 0xe8742c, { e: 0.35 }); m.box(0, -0.67, 0.02, 0.3, 0.08, 0.05, 0xb85318, { e: 0.35 }); })
  };
  const PRESENT_COLORS = [[0xd62f35, 0xffd75e], [0x2f6fd6, 0xffffff], [0x2e9e52, 0xff5964], [0x8e44c9, 0xffe66d], [0xf0a020, 0x2a6f5a], [0xf06aa8, 0x7ff0ff]];
  W.presents = PRESENT_COLORS.map(([c, r]) => ({
    color: c,
    body: make((m) => { m.box(0, -0.04, 0, 0.62, 0.46, 0.62, c, { e: 0.28 }); m.box(0, -0.04, 0, 0.13, 0.47, 0.64, r, { e: 0.45 }); m.box(0, -0.04, 0, 0.64, 0.47, 0.13, r, { e: 0.45 }); }),
    lid: make((m) => {
      m.box(0, 0.24, 0, 0.7, 0.13, 0.7, c, { e: 0.34 }); m.box(0, 0.24, 0, 0.14, 0.14, 0.72, r, { e: 0.45 }); m.box(0, 0.24, 0, 0.72, 0.14, 0.14, r, { e: 0.45 });
      for (const s of [-1, 1]) m.box(s * 0.13, 0.39, 0, 0.27, 0.13, 0.15, r, { rz: s * 0.5, e: 0.45 });
      m.box(0, 0.35, 0, 0.12, 0.12, 0.17, r, { e: 0.45 });
    })
  }));
  return W;
}
