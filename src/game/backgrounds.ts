import { ECOL } from './data';
import { MME3 } from './mme3';
import { cl, Cp, Cr, cv, E, Fe, Fl, mix, outline, Pg, rp } from './sprites';

function hexToRgba(hex: string, alpha: number) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 255;
  const g = parseInt(full.slice(2, 4), 16) || 255;
  const b = parseInt(full.slice(4, 6), 16) || 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

export const CW = 320;
export const CH = 160;
export const T = 16;

export const LK = (a: number) =>
  a < 3 ? a : a === 3 ? 0 : a === 4 ? 1 : a >= 35 ? 2 : 3 + (((a - 5) % 5) + (a - 4 >= 16 ? 5 : 0));

function rng(s: number) {
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

export interface TileSet {
  f: HTMLCanvasElement[];
  t: HTMLCanvasElement[];
  r: HTMLCanvasElement;
}

export const TS: TileSet[] = [];
export const DS: Record<string, HTMLCanvasElement> = {};
const BGC: Record<number, HTMLCanvasElement> = {};
const LAY: Record<number, { c: HTMLCanvasElement; f: number; m?: number }[]> = {};

const STR: { x: number; y: number; p: number; s: number }[] = [];
{
  const r = rng(5);
  for (let i = 0; i < 95; i++) {
    STR.push({ x: (r() * CW) | 0, y: (r() * 88) | 0, p: r() * 6.28, s: r() > 0.85 ? 1.5 : 1 });
  }
}

const AMB: { x: number; y: number; vx: number; vy: number; p: number; r: number }[] = [];
for (let i = 0; i < 46; i++) {
  AMB.push({
    x: Math.random() * CW,
    y: Math.random() * CH,
    vx: (Math.random() * 2 - 1) * 0.22,
    vy: (Math.random() * 2 - 1) * 0.14 - 0.06,
    p: Math.random() * 6.28,
    r: 0.7 + Math.random() * 1.1,
  });
}

let VIG_CANVAS: HTMLCanvasElement | null = null;
export function getVignette() {
  if (VIG_CANVAS) return VIG_CANVAS;
  const c = cv(CW * 2, CH * 2);
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(CW, CH, CH * 0.88, CW, CH, CW * 1.24);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(0.75, 'rgba(8,4,18,0.22)');
  gr.addColorStop(1, 'rgba(6,3,14,0.72)');
  g.fillStyle = gr;
  g.fillRect(0, 0, CW * 2, CH * 2);
  return (VIG_CANVAS = c);
}

const PALETTES = [
  { d: ['#28180e', '#452c1b', '#664428'], t: ['#215422', '#3c8e33', '#7cd056'] },
  { d: ['#151529', '#252542', '#3b3b5d'], t: ['#245678', '#3c90b4', '#9ff2ff'] },
  { d: ['#261c36', '#3d3056', '#5a487b'], t: ['#66542c', '#a88a42', '#f4d474'] },
  { d: ['#28120e', '#482216', '#6a3822'], t: ['#8a2810', '#e05818', '#ffb242'] },
  { d: ['#123646', '#1e566c', '#2e7890'], t: ['#3698ae', '#68d0e2', '#d2f8ff'] },
  { d: ['#362616', '#584026', '#7a5836'], t: ['#386a22', '#589a34', '#9cd252'] },
  { d: ['#547486', '#7494a6', '#9ab8c8'], t: ['#84bed6', '#bce0f0', '#ffffff'] },
  { d: ['#221838', '#362856', '#4e3a78'], t: ['#68561e', '#c09e30', '#ffe262'] },
  { d: ['#180808', '#320d0d', '#4c1814'], t: ['#6a0a0a', '#c22a10', '#ff7a1a'] },
  { d: ['#051628', '#0b2842', '#133c5c'], t: ['#185878', '#288eb0', '#82e8ff'] },
  { d: ['#22160e', '#3c2818', '#583c24'], t: ['#58381e', '#885828', '#c08e38'] },
  { d: ['#283848', '#3c5064', '#546c82'], t: ['#486880', '#7898ae', '#c0d8e8'] },
  { d: ['#0d071e', '#1a0f36', '#2a1850'], t: ['#482878', '#8848de', '#ffe040'] },
  { d: ['#090512', '#180c2c', '#281848'], t: ['#381868', '#7838ae', '#ff62ff'] },
];

function mkTiles(a: number) {
  const P = PALETTES[a];
  const f: HTMLCanvasElement[] = [];
  const t: HTMLCanvasElement[] = [];
  for (let v = 0; v < 3; v++) {
    const r = rng(a * 50 + v * 7 + 3);
    const F = cv(32, 32);
    const Tp = cv(32, 32);
    const fg = F.getContext('2d')!;
    const tg = Tp.getContext('2d')!;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const n = r();
        let s = n < 0.16 ? 0 : n < 0.72 ? 1 : 2;
        if (a === 2 || a === 7 || a === 12) {
          const bo = ((y / 8) | 0) % 2 * 8;
          if (y % 8 === 0 || (x + bo) % 16 === 0) s = 0;
          else if (y % 8 === 1) s = 2;
        }
        let col = P.d[s];
        if (a === 1 && n > 0.965) col = '#8ff4ff';
        if (a === 13 && n > 0.965) col = '#b070ff';
        fg.fillStyle = col;
        fg.fillRect(x * 2, y * 2, 2, 2);
      }
    }
    // subtle depth gradient on brick rows
    const gr = fg.createLinearGradient(0, 0, 0, 32);
    gr.addColorStop(0, 'rgba(255,255,255,0.06)');
    gr.addColorStop(1, 'rgba(0,0,0,0.28)');
    fg.fillStyle = gr;
    fg.fillRect(0, 0, 32, 32);

    tg.drawImage(F, 0, 0);
    for (let x = 0; x < 16; x++) {
      const L = a === 0 || a === 5 ? 2 + ((r() * 3) | 0) : 3;
      for (let y = 0; y < L; y++) {
        tg.fillStyle = P.t[y === 0 ? 2 : y < 2 ? 1 : 0];
        tg.fillRect(x * 2, y * 2, 2, 2);
      }
      if ((a === 0 || a === 5) && r() > 0.72) {
        tg.fillStyle = P.t[2];
        tg.fillRect(x * 2, -0, 1, 2);
      }
    }
    // crisp top rim highlight
    tg.fillStyle = 'rgba(255,255,255,0.24)';
    tg.fillRect(0, 0, 32, 1.5);
    f.push(F);
    t.push(Tp);
  }

  const R = cv(32, 32);
  const rg = R.getContext('2d')!;
  const r = rng(a + 99);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = r();
      rg.fillStyle = n < 0.2 ? '#4a3422' : n < 0.7 ? '#7a5a3a' : '#9a7a52';
      rg.fillRect(x * 2, y * 2, 2, 2);
    }
  }
  rg.fillStyle = '#24160c';
  [
    [3, 1, 1, 6],
    [4, 6, 5, 1],
    [9, 6, 1, 6],
    [8, 11, 4, 1],
    [11, 2, 1, 4],
  ].forEach(([rx, ry, rw, rh]) => rg.fillRect(rx * 2, ry * 2, rw * 2, rh * 2));
  rg.fillStyle = '#ff9a3a';
  rg.fillRect(8, 12, 6, 2);
  rg.fillRect(18, 14, 2, 8);
  rg.fillStyle = '#d8a050';
  rg.fillRect(2, 2, 28, 2);
  return (TS[a] = { f, t, r: R });
}

function mkDeco() {
  let c = cv(44, 60);
  let g = c.getContext('2d')!;
  Cp(g, 22, 60, 22, 30, 3.6, 2.5, '#5a3a1c');
  E(g, 22, 24, 16, 13, '#2a6a2e');
  E(g, 12, 32, 10, 8, '#235e2a');
  E(g, 32, 32, 10, 8, '#235e2a');
  E(g, 20, 15, 10, 8, '#4fa83a');
  E(g, 28, 20, 6, 5, '#6fcf50');
  outline(g, 0, 0, 44, 60);
  DS.tree = c;

  c = cv(12, 34);
  g = c.getContext('2d')!;
  Cp(g, 6, 34, 6, 8, 1.3, 1.1, '#3a2a1a');
  Pg(g, [[1, 8], [11, 8], [9, 2], [3, 2]], '#5a4a30', { s: 1 });
  E(g, 6, 6, 3, 4, '#ffd070');
  outline(g, 0, 0, 12, 34);
  DS.lamp = c;

  c = cv(30, 34);
  g = c.getContext('2d')!;
  Cr(g, 8, 34, 9, 14, '#4adcf0');
  Cr(g, 16, 34, 11, 26, '#8a78ff');
  Cr(g, 24, 34, 8, 12, '#4adcf0');
  Cr(g, 12, 34, 6, 9, '#c8a0ff');
  outline(g, 0, 0, 30, 34);
  DS.crys = c;

  c = cv(18, 56);
  g = c.getContext('2d')!;
  for (let x = 0; x < 14; x++) {
    const s = cl(Math.round(3.2 - (x / 14) * 3), 0, 4);
    const R = rp('#8a7aa8');
    g.fillStyle = R[s];
    g.fillRect(2 + x, 6, 1, 50);
  }
  g.fillStyle = '#5c4c7e';
  g.fillRect(0, 0, 18, 6);
  g.fillRect(0, 52, 18, 4);
  g.fillStyle = '#f0d070';
  g.fillRect(8, 20, 2, 8);
  g.fillRect(6, 23, 6, 1);
  g.fillStyle = '#2a2038';
  g.fillRect(4, 12, 1, 36);
  g.fillRect(9, 12, 1, 36);
  g.fillRect(13, 12, 1, 36);
  outline(g, 0, 0, 18, 56);
  DS.pillar = c;

  c = cv(20, 50);
  g = c.getContext('2d')!;
  Cp(g, 10, 50, 10, 4, 1.2, 1.2, '#3a2a1a');
  Cp(g, 2, 4, 18, 4, 1, 1, '#c9a24a');
  Pg(g, [[3, 5], [17, 5], [17, 28], [10, 34], [3, 28]], '#9a1f2a', { s: 1 });
  g.fillStyle = '#f0d070';
  g.fillRect(9, 11, 2, 10);
  g.fillRect(6, 15, 8, 2);
  outline(g, 0, 0, 20, 50);
  DS.banner = c;

  c = cv(18, 22);
  g = c.getContext('2d')!;
  Pg(g, [[2, 12], [16, 12], [13, 22], [5, 22]], '#5a4a70', { s: 1 });
  Pg(g, [[1, 8], [17, 8], [16, 13], [2, 13]], '#8a7aa8', { s: 1 });
  outline(g, 0, 0, 18, 22);
  DS.brazier = c;
}

export function whiteBanner(): HTMLCanvasElement {
  if (DS.bannerW) return DS.bannerW;
  const s = DS.banner;
  const c = cv(s.width, s.height);
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(s, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height);
  const d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] > 0 && d[i] > 110 && d[i + 1] < 90 && d[i + 2] < 90) {
      d[i] = 246;
      d[i + 1] = 246;
      d[i + 2] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  return (DS.bannerW = c);
}

function castle(g: CanvasRenderingContext2D, x: number, by: number, s: number, col: string, wc: string) {
  g.fillStyle = col;
  const R = (a: number, b: number, w: number, h: number) => g.fillRect(x + a * s, by - b * s, w * s, h * s);
  R(-20, 22, 40, 22);
  R(-8, 40, 16, 18);
  for (let i = -20; i < 20; i += 6) R(i, 26, 3, 4);
  for (let i = -8; i < 8; i += 5) R(i, 44, 3, 4);
  [-28, 24].forEach((o) => {
    R(o, 36, 10, 36);
    Pg(g, [[x + o * s - 1 * s, by - 36 * s], [x + (o + 5) * s, by - 54 * s], [x + (o + 11) * s, by - 36 * s]], col);
  });
  g.fillStyle = wc;
  [
    [-4, 34, 2, 4],
    [2, 34, 2, 4],
    [-26, 26, 2, 3],
    [26, 26, 2, 3],
    [-26, 14, 2, 3],
    [26, 14, 2, 3],
    [-14, 12, 2, 3],
    [12, 12, 2, 3],
  ].forEach(([a, b, w, h]) => g.fillRect(x + a * s, by - b * s, w * s, h * s));
  g.fillStyle = '#a02030';
  [
    [-23, 54],
    [29, 54],
  ].forEach(([a, b]) => {
    g.fillRect(x + a * s, by - b * s, 1, 12 * s);
    g.fillRect(x + a * s + 1, by - b * s, 5 * s, 3 * s);
  });
}

function drawCottage(g: CanvasRenderingContext2D, x: number, gy: number, w: number, h: number, roofCol: string, wallCol: string) {
  // Stone base & timber walls
  g.fillStyle = '#2d2438';
  g.fillRect(x, gy - h, w, h);
  g.fillStyle = wallCol;
  g.fillRect(x + 2, gy - h + 2, w - 4, h - 10);
  g.fillStyle = '#3c2a22';
  g.fillRect(x, gy - 10, w, 10);
  // Timber beams
  g.fillStyle = '#2a1a12';
  g.fillRect(x + 2, gy - h + 2, 2, h - 12);
  g.fillRect(x + w - 4, gy - h + 2, 2, h - 12);
  g.fillRect(x + 2, gy - Math.round(h * 0.52), w - 4, 2);
  // Chimney
  g.fillStyle = '#342c3c';
  g.fillRect(x + w - 12, gy - h - 14, 6, 14);
  // Pitched roof
  g.fillStyle = roofCol;
  g.beginPath();
  g.moveTo(x - 5, gy - h + 2);
  g.lineTo(x + w / 2, gy - h - 16);
  g.lineTo(x + w + 5, gy - h + 2);
  g.closePath();
  g.fill();
  g.strokeStyle = '#181020';
  g.lineWidth = 1;
  g.stroke();
  // Warm amber glowing windows
  const winW = Math.max(5, Math.round(w * 0.16));
  [x + Math.round(w * 0.22), x + Math.round(w * 0.62)].forEach((wx) => {
    const wy = gy - Math.round(h * 0.72);
    const gl = g.createRadialGradient(wx + winW / 2, wy + 4, 1, wx + winW / 2, wy + 4, 14);
    gl.addColorStop(0, 'rgba(255,195,90,0.42)');
    gl.addColorStop(1, 'rgba(255,160,50,0)');
    g.fillStyle = gl;
    g.fillRect(wx - 10, wy - 8, winW + 20, 24);
    g.fillStyle = '#1c121e';
    g.fillRect(wx - 1, wy - 1, winW + 2, 9);
    g.fillStyle = '#ffcf6e';
    g.fillRect(wx, wy, winW, 7);
    g.fillStyle = '#2a1a12';
    g.fillRect(wx + Math.floor(winW / 2), wy, 1, 7);
    g.fillRect(wx, wy + 3, winW, 1);
  });
  // Wooden arched door
  g.fillStyle = '#1a1014';
  g.fillRect(x + Math.round(w * 0.42), gy - 14, 7, 14);
  g.fillStyle = '#5a3820';
  g.fillRect(x + Math.round(w * 0.42) + 1, gy - 13, 5, 13);
}

function mkLayers(a: number) {
  const r = rng(a * 131 + 7);
  const L: { c: HTMLCanvasElement; f: number; m?: number }[] = [];
  let c = cv(CW * 2, CH * 2);
  let g = c.getContext('2d')!;
  g.scale(2, 2);

  const SK = [
    ['#0e153e', '#343680', '#965692', '#f2a46a'],
    ['#04050e', '#0a0b24', '#12143d', '#1d1e50'],
    ['#13092a', '#35195e', '#6d2f88', '#be6ea8'],
  ][a];

  const skyGrad = g.createLinearGradient(0, 0, 0, CH);
  skyGrad.addColorStop(0, SK[0]);
  skyGrad.addColorStop(0.35, SK[1]);
  skyGrad.addColorStop(0.7, SK[2]);
  skyGrad.addColorStop(1, SK[3]);
  g.fillStyle = skyGrad;
  g.fillRect(0, 0, CW, CH);

  if (a !== 1) {
    const mx = a ? 230 : 250;
    const mg = g.createRadialGradient(mx, 34, 6, mx, 34, 42);
    mg.addColorStop(0, a ? 'rgba(220,175,255,0.45)' : 'rgba(255,244,205,0.52)');
    mg.addColorStop(0.5, a ? 'rgba(170,115,240,0.16)' : 'rgba(255,215,155,0.18)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = mg;
    g.fillRect(mx - 44, -10, 88, 88);
    g.fillStyle = a ? '#d6b6f6' : '#f8f0d8';
    g.beginPath();
    g.arc(mx, 34, 15, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = a ? '#b78de0' : '#e6d8b4';
    g.beginPath();
    g.arc(mx - 4, 30, 4, 0, Math.PI * 2);
    g.arc(mx + 6, 38, 3, 0, Math.PI * 2);
    g.fill();
    if (a === 2) {
      g.strokeStyle = 'rgba(232,200,255,0.6)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(mx, 34, 27, 6.5, -0.35, 0, 6.3);
      g.stroke();
    }
    // Smooth aurora band
    for (let x = 0; x < CW; x += 2) {
      const y = 24 + Math.sin(x * 0.03 + a) * 12 + Math.sin(x * 0.09) * 4;
      const ag = g.createLinearGradient(0, y, 0, y + 26);
      ag.addColorStop(0, a ? 'rgba(170,112,255,0)' : 'rgba(100,255,180,0)');
      ag.addColorStop(0.35, a ? 'rgba(170,112,255,0.12)' : 'rgba(100,255,180,0.08)');
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = ag;
      g.fillRect(x, y, 2, 26);
    }
  }
  L.push({ c, f: 0 });

  const lw = (f: number) => Math.ceil((96 * T - CW) * f + CW) + 16;
  // Far mountains + castles / cavern ice / floating islands
  const w1 = lw(0.14);
  c = cv(w1 * 2, CH * 2);
  g = c.getContext('2d')!;
  g.scale(2, 2);
  if (a === 0) {
    g.fillStyle = '#1b204d';
    g.beginPath();
    g.moveTo(0, CH);
    for (let x = 0; x <= w1; x += 4) {
      g.lineTo(x, 96 - Math.abs(Math.sin(x * 0.02 + 1)) * 34 - Math.sin(x * 0.07) * 8);
    }
    g.lineTo(w1, CH);
    g.fill();
    castle(g, w1 * 0.62, 100, 1, '#141a40', '#ffd070');
    castle(g, w1 * 0.2, 108, 0.55, '#181e48', '#ffd070');
  } else if (a === 1) {
    for (let i = 0; i < 11; i++) {
      const x = r() * w1;
      const h = 30 + r() * 52;
      Pg(g, [[x - 9, 0], [x + 9, 0], [x, h]], '#101030');
    }
    for (let i = 0; i < 12; i++) {
      const x = r() * w1;
      const h = 20 + r() * 32;
      Fe(g, x, CH - 8, 16, 16, '#40c8e8', 0.12);
      Cr(g, x, CH - 6, 10, h, '#40c8e8');
    }
  } else {
    for (let i = 0; i < 5; i++) {
      const x = w1 * (0.08 + 0.21 * i);
      const y = 34 + r() * 38;
      Pg(g, [[x - 26, y], [x + 26, y], [x + 14, y + 16], [x, y + 26], [x - 14, y + 16]], '#3a2a5a');
      castle(g, x, y, 0.35, '#2a1a48', '#f0d070');
      Fe(g, x, y + 30, 18, 6, '#a070ff', 0.18);
    }
    g.fillStyle = '#2a1a48';
    g.beginPath();
    g.moveTo(0, CH);
    for (let x = 0; x <= w1; x += 4) g.lineTo(x, 112 - Math.abs(Math.sin(x * 0.03)) * 26);
    g.lineTo(w1, CH);
    g.fill();
  }
  L.push({ c, f: 0.14 });

  // Mid layer: pine forest + volumetric light beams / cavern arches / ruined colonnade
  const w2 = lw(0.34);
  c = cv(w2 * 2, CH * 2);
  g = c.getContext('2d')!;
  g.scale(2, 2);
  if (a === 0) {
    for (let x = 0; x < w2; x += 9 + r() * 8) {
      const h = 30 + r() * 36;
      [0, 1, 2].forEach((i) =>
        Pg(
          g,
          [
            [x - 10 + i * 2, 150 - i * h * 0.28],
            [x + 10 - i * 2, 150 - i * h * 0.28],
            [x, 150 - h * 0.45 - i * h * 0.28 - 8],
          ],
          i % 2 ? '#12301e' : '#174028'
        )
      );
      g.fillStyle = '#0e2418';
      g.fillRect(x - 1, 140, 3, 12);
    }
    for (let i = 0; i < 4; i++) {
      const x = r() * w2;
      const beam = g.createLinearGradient(x, 0, x + 36, 150);
      beam.addColorStop(0, 'rgba(255,244,185,0.12)');
      beam.addColorStop(1, 'rgba(255,244,185,0)');
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 16, 0);
      g.lineTo(x + 58, 150);
      g.lineTo(x + 18, 150);
      g.fill();
    }
  } else if (a === 1) {
    for (let i = 0; i < 16; i++) {
      const x = r() * w2;
      const h = 26 + r() * 40;
      Pg(g, [[x - 8, 150], [x + 8, 150], [x, 150 - h]], '#1a1a3a');
      Pg(g, [[x - 9, 0], [x + 9, 0], [x, 16 + r() * 40]], '#14142e');
    }
    for (let i = 0; i < 8; i++) {
      const x = r() * w2;
      Fe(g, x, 140, 18, 18, '#8a60ff', 0.14);
      Cr(g, x, 150, 9, 22 + r() * 16, '#9a78ff');
    }
    Fe(g, w2 / 2, 150, w2 / 2, 14, '#3a8ac8', 0.25);
  } else {
    for (let i = 0; i < 8; i++) {
      const x = 40 + (i * w2) / 8 + r() * 18;
      const h = 50 + r() * 40;
      g.fillStyle = '#3a2c58';
      g.fillRect(x - 5, 150 - h, 10, h);
      g.fillStyle = '#4a3a6a';
      g.fillRect(x - 7, 150 - h, 14, 4);
      if (i % 2 === 0) {
        g.fillStyle = '#3a2c58';
        g.beginPath();
        g.arc(x + 22, 150 - h + 14, 22, Math.PI, 0);
        g.lineTo(x + 44, 150 - h + 14);
        g.lineTo(x, 150 - h + 14);
        g.fill();
        g.fillStyle = '#14102a';
        g.beginPath();
        g.arc(x + 22, 150 - h + 16, 15, Math.PI, 0);
        g.fill();
      }
      g.fillStyle = 'rgba(240,208,112,0.85)';
      g.fillRect(x - 1, 150 - h + 16, 2, 6);
      g.fillRect(x - 3, 150 - h + 19, 6, 1);
    }
  }
  L.push({ c, f: 0.34 });

  // Soft atmospheric horizon mist
  c = cv(CW, CH);
  g = c.getContext('2d')!;
  const mist = g.createLinearGradient(0, 96, 0, CH);
  mist.addColorStop(0, 'rgba(0,0,0,0)');
  mist.addColorStop(1, a === 1 ? 'rgba(58,138,200,0.22)' : a ? 'rgba(160,112,208,0.2)' : 'rgba(200,224,255,0.18)');
  g.fillStyle = mist;
  g.fillRect(0, 96, CW, CH - 96);
  L.push({ c, f: 0, m: 1 });

  return (LAY[a] = L);
}

// Hearthmoor Town mid-ground village layer (cottages, plaza wall, cozy lanterns)
let TOWN_BG: HTMLCanvasElement | null = null;
function getTownMidLayer(): HTMLCanvasElement {
  if (TOWN_BG) return TOWN_BG;
  const w = 62 * T;
  const c = cv(w * 2, CH * 2);
  const g = c.getContext('2d')!;
  g.scale(2, 2);
  // Distant garden hedges & cobblestone terrace wall along y=126..144
  g.fillStyle = '#1b2b22';
  for (let x = 0; x < w; x += 18) {
    g.beginPath();
    g.arc(x + 9, 134, 11, Math.PI, 0);
    g.fill();
  }
  g.fillStyle = '#2f293e';
  g.fillRect(0, 132, w, 14);
  g.fillStyle = '#473e5c';
  for (let x = 0; x < w; x += 16) {
    g.fillRect(x + 1, 133, 14, 3);
  }
  // Cozy Hearthmoor Cottages flanking the square and east avenue
  drawCottage(g, 38, 134, 48, 42, '#7d2f2c', '#574642');
  drawCottage(g, 110, 134, 56, 48, '#3f4a73', '#615249');
  drawCottage(g, 314, 134, 44, 38, '#73442b', '#5d4a3f');
  drawCottage(g, 520, 134, 50, 44, '#3e6246', '#5e4e44');
  drawCottage(g, 645, 134, 52, 46, '#7a2f32', '#645448');
  drawCottage(g, 780, 134, 48, 40, '#443a68', '#594b45');
  return (TOWN_BG = c);
}

function mkBG(i: number) {
  const c = cv(960, 320); // 2x resolution for crisp HD-2D elemental floors
  const g = c.getContext('2d')!;
  g.scale(2, 2);
  const r = rng(i * 31 + 7);
  const V = (st: string[]) => {
    const q = g.createLinearGradient(0, 0, 0, 114);
    st.forEach((x, n) => q.addColorStop(n / (st.length - 1), x));
    g.fillStyle = q;
    g.fillRect(0, 0, 480, 160);
  };
  const P = (p: number[][], k: string) => {
    g.fillStyle = k;
    g.beginPath();
    p.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
    g.closePath();
    g.fill();
  };
  const O = (x: number, y: number, rx: number, ry: number, k: string) => {
    g.fillStyle = k;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, 7);
    g.fill();
  };
  const D = (n: number, k: string, y0: number, y1: number, s: number) => {
    g.fillStyle = k;
    for (let q = 0; q < n; q++) g.fillRect((r() * 480) | 0, y0 + ((r() * (y1 - y0)) | 0), s, s);
  };
  const G = (y: number, a: string, b: string) => {
    const q = g.createLinearGradient(0, y, 0, 160);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    g.fillStyle = q;
    g.fillRect(0, y, 480, 160 - y);
  };
  const H = (y: number, a: number, f: number, ph: number, k: string) => {
    const p: number[][] = [[0, 160]];
    for (let x = 0; x <= 480; x += 6) p.push([x, y - a * Math.sin(x * f + ph) - a * 0.5 * Math.sin(x * f * 2.3 + ph * 2)]);
    p.push([480, 160]);
    P(p, k);
  };
  const Ln = (p: number[][], w: number, k: string) => {
    g.strokeStyle = k;
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.beginPath();
    p.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
    g.stroke();
  };
  const Bolt = (x: number, y: number, k: string, w: number) => {
    const p: number[][] = [[x, y]];
    let cx = x,
      cy = y;
    while (cy < 108) {
      cx += r() * 16 - 8;
      cy += 10 + r() * 10;
      p.push([cx, cy]);
    }
    Ln(p, w + 2.4, k + '44');
    Ln(p, w, k);
  };

  if (i === 0) {
    V(['#2a1030', '#a8381f', '#ff9a4a']);
    O(380, 92, 34, 34, '#ffd08055');
    O(380, 92, 18, 18, '#ffe0a0');
    P([[40, 112], [150, 36], [170, 36], [280, 112]], '#2a1418');
    P([[200, 112], [300, 60], [330, 60], [420, 112]], '#2e181c');
    O(160, 36, 16, 4, '#ffb030');
    for (let n = 0; n < 3; n++) Ln([[158 + n * 4, 38], [150 + n * 14 - 20, 70], [140 + n * 20 - 30, 108]], 3, '#ff7a1a');
    for (let n = 0; n < 5; n++) O(156 + n * 5, 26 - n * 5, 8 + n * 2, 6 + n, '#4a3a3a88');
    H(106, 6, 0.03, 0, '#1a0c10');
    G(112, '#2a1410', '#120808');
    D(70, '#ffa040', 10, 130, 1);
    O(60, 126, 28, 3, '#ff5a1a28');
    O(60, 126, 14, 1.5, '#ff8a2a66');
    O(348, 132, 34, 3, '#ff5a1a28');
    O(348, 132, 16, 1.5, '#ff8a2a66');
  } else if (i === 5) {
    V(['#0a0206', '#5a0a10', '#e0401a']);
    O(80, 48, 34, 34, '#7a0e10');
    O(80, 48, 28, 28, '#b01818');
    P([[0, 118], [100, 22], [130, 22], [240, 118]], '#1a0a0c');
    P([[200, 118], [330, 40], [360, 40], [470, 118]], '#200c10');
    P([[330, 118], [420, 70], [440, 70], [480, 118]], '#1a0a0c');
    O(115, 22, 18, 5, '#ffcc40');
    for (let n = 0; n < 9; n++) {
      const a = (n / 8) * 2 - 1;
      Ln([[115, 22], [115 + a * 40, -6], [115 + a * 70, 40]], 2, '#ff9a1a');
    }
    for (let n = 0; n < 40; n++) {
      const x = r() * 480,
        y = r() * 100;
      Ln([[x, y], [x - 2, y + 8]], 1, '#ff7a1a');
    }
    O(120, 6, 60, 10, '#2a1a1a99');
    O(300, 10, 70, 12, '#2a1a1a88');
    G(112, '#2a0a0a', '#0a0404');
    P([[0, 122], [480, 118], [480, 132], [0, 136]], '#c02a10');
    P([[0, 126], [480, 122], [480, 129], [0, 132]], '#ff9a1a');
    D(90, '#ff7a1a', 10, 140, 1);
  } else if (i === 1) {
    V(['#1a4a7a', '#5ab0d8', '#d0f4ff']);
    O(110, 92, 26, 26, '#fff0c066');
    O(110, 92, 15, 15, '#fff8d8');
    G(96, '#2a8ab0', '#0e3a5a');
    for (let n = 0; n < 26; n++) {
      const y = 98 + n * 2.4,
        x = r() * 480;
      Ln([[x, y], [x + 22, y]], 1, '#9ae8f488');
    }
    P([[300, 96], [330, 80], [360, 96]], '#1a4a5a');
    P([[400, 96], [430, 76], [470, 96]], '#1a4a5a');
    P([[240, 94], [262, 94], [256, 98], [246, 98]], '#3a2a1a');
    Ln([[251, 94], [251, 78]], 1, '#3a2a1a');
    P([[251, 78], [262, 92], [251, 92]], '#fff');
    G(126, '#d8c8a0', '#a89868');
    D(40, '#f8f0d0', 128, 158, 1);
    O(60, 140, 10, 5, '#ff8a8a');
    O(380, 142, 8, 4, '#ffb0a0');
  } else if (i === 6) {
    V(['#02081a', '#0a2a4a', '#1a5a7a']);
    for (let n = 0; n < 6; n++) P([[60 + n * 60, 0], [90 + n * 60, 0], [70 + n * 60 + 30, 110], [60 + n * 60 + 10, 110]], '#7ae8ff14');
    P([[0, 110], [0, 30], [40, 10], [100, 26], [130, 60], [110, 100], [160, 110]], '#0e4a6a');
    P([[40, 10], [100, 26], [130, 60], [96, 50], [70, 30]], '#8ae8ff');
    for (let n = 0; n < 14; n++) O(20 + n * 8, 16 + n * 4, 3, 2, '#e8fcff');
    G(100, '#0c2a44', '#04101e');
    P([[320, 108], [340, 80], [400, 84], [420, 108]], '#1a1a2a');
    Ln([[340, 80], [350, 56]], 2, '#1a1a2a');
    Ln([[390, 84], [380, 60]], 2, '#1a1a2a');
    D(80, '#40e8ff', 20, 150, 1);
    O(200, 140, 14, 6, '#2ae0c0');
    O(440, 138, 12, 5, '#ff60c0');
    G(128, '#0e2e40', '#04101e');
  } else if (i === 2) {
    V(['#7ac0a0', '#c8e0a0', '#f8f0c0']);
    for (let n = 0; n < 4; n++) P([[80 + n * 90, 0], [100 + n * 90, 0], [60 + n * 90 + 60, 112], [20 + n * 90 + 50, 112]], '#fff8c01c');
    H(90, 12, 0.02, 1, '#5a9a62');
    H(100, 10, 0.025, 2, '#3a7a42');
    P([[150, 108], [160, 56], [190, 40], [230, 56], [240, 108], [220, 108], [212, 70], [178, 70], [170, 108]], '#6a5a48');
    for (let n = 0; n < 18; n++) {
      const x = r() * 480,
        y = 96 + r() * 10;
      P([[x, y], [x - 5, y + 14], [x + 5, y + 14]], '#2a6a2a');
    }
    G(112, '#4a8a32', '#2a5a1e');
    O(330, 132, 16, 8, '#7a7a6a');
    O(340, 128, 8, 4, '#5a9a42');
    D(50, '#fff060', 110, 158, 1);
  } else if (i === 7) {
    V(['#1a0e08', '#6a4020', '#c08a40']);
    P([[0, 112], [0, 60], [60, 56], [70, 40], [110, 40], [120, 60], [170, 62], [180, 112]], '#4a2a18');
    P([[220, 112], [230, 50], [280, 44], [330, 52], [340, 112]], '#3e2414');
    for (let n = 0; n < 5; n++) Ln([[10, 66 + n * 9], [170, 66 + n * 9]], 1, '#8a5a2a66');
    P([[400, 112], [410, 30], [420, 112]], '#2a180e');
    P([[440, 112], [452, 50], [462, 112]], '#2a180e');
    G(110, '#3a2616', '#140a06');
    for (const [x, col] of [[60, '#40ff80'], [150, '#c070ff'], [300, '#40ff80'], [400, '#c070ff']] as [number, string][]) {
      P([[x, 150], [x + 4, 118], [x + 8, 150]], col);
      P([[x + 8, 150], [x + 13, 124], [x + 18, 150]], col);
      O(x + 9, 140, 18, 10, col + '30');
    }
    D(70, '#e8c890', 20, 140, 1);
  } else if (i === 3) {
    V(['#4aa0f0', '#9ad8ff', '#f4fcff']);
    for (let n = 0; n < 10; n++) {
      const x = r() * 480,
        y = 20 + r() * 50;
      O(x, y, 22 + r() * 14, 7, '#fff');
      O(x + 10, y - 4, 14, 6, '#fff');
    }
    for (const [x, y, w] of [[90, 50, 36], [260, 66, 28], [400, 44, 32]]) {
      P([[x - w, y], [x + w, y], [x + w * 0.3, y + w * 1.3], [x - w * 0.3, y + w * 1.3]], '#8a6a4a');
      O(x, y, w, 6, '#5ab05a');
      Ln([[x + w * 0.5, y + 4], [x + w * 0.5, y + w * 1.2]], 1.5, '#bfe8ff');
    }
    Ln([[310, 112], [310, 84]], 2, '#4a4a5a');
    for (let n = 0; n < 4; n++) Ln([[310, 84], [310 + Math.cos(n * 1.57 + 0.3) * 18, 84 + Math.sin(n * 1.57 + 0.3) * 18]], 2, '#fff');
    for (let n = 0; n < 5; n++) Ln([[30 + n * 40, 30 + n * 3], [34 + n * 40, 26 + n * 3], [38 + n * 40, 30 + n * 3]], 1, '#fff');
    G(114, '#e8f4ff', '#a8c8e8');
    for (let n = 0; n < 8; n++) O(r() * 480, 124 + r() * 30, 24, 4, '#ffffffaa');
  } else if (i === 8) {
    V(['#0e1a24', '#3a5a74', '#8aa8bc']);
    for (let n = 0; n < 8; n++) O(r() * 480, 10 + r() * 30, 50, 14, '#1e2e3c');
    for (let n = 0; n < 9; n++) {
      const y = 104 - n * 11,
        w = 14 + n * 7;
      O(250, y, w, 5, n % 2 ? '#7a9ab0' : '#a8c4d4');
    }
    for (let n = 0; n < 7; n++) Ln([[250 - 14 - n * 6, 100 - n * 12], [250 + 30 + n * 6, 96 - n * 12]], 1, '#e8f4ff66');
    for (let n = 0; n < 26; n++) {
      const x = r() * 480,
        y = 20 + r() * 86;
      Ln([[x, y], [x + 6, y - 2]], 1, '#c0d8e8');
    }
    P([[40, 100], [60, 84], [100, 84], [120, 100]], '#2a3a4a');
    P([[390, 100], [410, 80], [450, 80], [470, 100]], '#2a3a4a');
    Bolt(100, 0, '#fff6a0', 1);
    G(112, '#2a3a4a', '#0e161e');
  } else if (i === 4) {
    V(['#1a1040', '#6a3a9a', '#ffd060']);
    Bolt(80, 0, '#fff6c0', 2);
    Bolt(260, 0, '#fff6c0', 2);
    Bolt(420, 0, '#fff6c0', 2);
    for (const x of [60, 160, 300, 400]) {
      Ln([[x, 112], [x, 60]], 3, '#241a3a');
      Ln([[x - 8, 70], [x + 8, 70]], 2, '#241a3a');
      O(x, 58, 5, 5, '#ffe060');
      O(x, 58, 9, 9, '#ffe06044');
    }
    H(108, 6, 0.03, 0.4, '#2a1a44');
    G(114, '#241a3a', '#0a0614');
    D(30, '#ffe060', 20, 130, 2);
    for (let n = 0; n < 4; n++) O(r() * 480, r() * 100 + 10, 4, 4, '#a070ff');
  } else if (i === 9) {
    V(['#030108', '#1a0a38', '#4a1a7a']);
    O(240, 22, 90, 24, '#2a1550');
    O(240, 22, 60, 14, '#6a3ab0');
    O(240, 22, 28, 8, '#ffe880');
    O(240, 22, 12, 4, '#fff');
    Bolt(200, 24, '#ffe040', 3);
    Bolt(300, 24, '#ffe040', 3);
    Bolt(120, 10, '#a070ff', 2);
    Bolt(380, 10, '#a070ff', 2);
    for (const x of [70, 200, 330, 430]) {
      P([[x - 6, 112], [x - 4, 70], [x + 4, 70], [x + 6, 112]], '#2a2a3e');
      O(x, 66, 6, 6, '#ffe040');
      O(x, 66, 12, 12, '#ffe04033');
    }
    P([[0, 112], [30, 96], [60, 112]], '#1a1a2e');
    G(112, '#1c1038', '#05020e');
    Ln([[0, 132], [120, 126], [260, 134], [480, 128]], 1.5, '#ffe04088');
    D(60, '#a070ff', 20, 140, 1);
  } else {
    g.fillStyle = '#05010c';
    g.fillRect(0, 0, 480, 160);
    O(240, 66, 150, 60, '#2a0a4a44');
    O(240, 66, 100, 34, '#6a1a9a44');
    for (let n = 0; n < 5; n++) {
      g.strokeStyle = ['#ff60ff', '#b070ff', '#7a3ab0', '#ff90ff', '#d0a0ff'][n];
      g.lineWidth = 2.4 - n * 0.3;
      g.beginPath();
      g.ellipse(240, 66, 70 - n * 9, 16 - n * 2.2, -0.18, 0, 7);
      g.stroke();
    }
    O(240, 66, 26, 26, '#000');
    g.strokeStyle = '#ff60ff';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(240, 66, 26, 26, 0, 0, 7);
    g.stroke();
    for (let n = 0; n < 4; n++) {
      g.strokeStyle = '#e0b0ff55';
      g.beginPath();
      g.ellipse(240, 66, 40 + n * 14, 40 + n * 14, 0, 3.6, 5.6);
      g.stroke();
    }
    for (const [x, y, w] of [[60, 40, 16], [400, 30, 20], [120, 92, 12], [440, 84, 14], [330, 100, 10]]) {
      P([[x, y - w], [x + w * 0.7, y], [x, y + w], [x - w * 0.7, y]], '#1a0e2e');
      Ln([[x, y - w], [x + w * 0.7, y], [x, y + w]], 1, '#ff60ff');
    }
    D(120, '#fff', 0, 112, 1);
    D(30, '#ff90ff', 0, 112, 1);
    G(114, '#120a24', '#05010c');
    Ln([[0, 116], [480, 116]], 2, '#ff60ff');
    for (let n = 0; n < 8; n++) Ln([[n * 60, 116], [n * 60 + 20, 160]], 1, '#7a3ab066');
  }
  return c;
}

export function BGP(k: number) {
  const i = k === 31 ? 10 : ((k - 1) % 5) + (k >= 16 ? 5 : 0);
  return BGC[i] || (BGC[i] = mkBG(i));
}

let _envReady = false;
export function initTilesAndDeco() {
  if (_envReady) return;
  _envReady = true;
  mkDeco();
  [0, 1, 2].forEach((a) => {
    mkTiles(a);
    mkLayers(a);
  });
  for (let a = 3; a < 14; a++) mkTiles(a);
}

export function drawBG(g: CanvasRenderingContext2D, cx: number, a: number, worldWidthTiles: number, tick: number) {
  initTilesAndDeco();
  if ((a >= 5 && a <= 34) || a === 36 || a === 37) {
    const p = BGP(a === 36 ? 28 : a === 37 ? 31 : a - 4);
    const sx = Math.round(Math.min(1, cx / Math.max(1, worldWidthTiles * T - CW)) * 160) * 2;
    g.imageSmoothingEnabled = true;
    g.drawImage(p, sx, 0, 640, 320, 0, 0, CW, CH);
    return;
  }
  const L = LAY[LK(a)];
  g.imageSmoothingEnabled = true;
  g.drawImage(L[0].c, 0, 0, CW, CH);
  if (a !== 1) {
    STR.forEach((s) => {
      g.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(tick * 0.03 + s.p));
      g.fillStyle = '#fff9e6';
      g.fillRect(s.x, s.y, s.s, s.s);
    });
    g.globalAlpha = 1;
  }
  for (let i = 1; i < L.length; i++) {
    const l = L[i];
    if (l.m) {
      g.drawImage(l.c, 0, 0);
    } else {
      const sx = Math.max(0, Math.min(l.c.width - CW * 2, Math.round(cx * l.f * 2)));
      g.drawImage(l.c, sx, 0, CW * 2, 320, 0, 0, CW, CH);
    }
  }
  // Hearthmoor Town mid-ground cottages and warm twilight plaza
  if (a === 3) {
    const tb = getTownMidLayer();
    const sx = Math.max(0, Math.min(tb.width - CW * 2, Math.round(cx * 2)));
    g.drawImage(tb, sx, 0, CW * 2, 320, 0, 0, CW, CH);
  }
}

export function drawAmb(g: CanvasRenderingContext2D, a: number, tick: number) {
  const col = ['#d8ff70', '#70e8ff', '#c8a0ff'][LK(a)] || ['#ff9a40', '#7ad8ff', '#c8e070', '#d8fff8', '#fff060'][(a - 5) % 5];
  g.save();
  g.globalCompositeOperation = 'lighter';
  AMB.forEach((m) => {
    m.x = (m.x + m.vx + CW) % CW;
    m.y += m.vy + Math.sin(tick * 0.03 + m.p) * 0.12;
    if (m.y < 0) m.y = CH;
    if (m.y > CH) m.y = 0;
    const al = 0.28 + 0.65 * Math.abs(Math.sin(tick * 0.04 + m.p));
    g.fillStyle = col;
    g.globalAlpha = al * 0.35;
    g.beginPath();
    g.arc(m.x, m.y, m.r * 2.2, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = al;
    g.beginPath();
    g.arc(m.x, m.y, m.r * 0.7, 0, Math.PI * 2);
    g.fill();
  });
  g.restore();
}

export function drawPromptBadge(g: CanvasRenderingContext2D, x: number, y: number, label: string, color = '#ffe89c') {
  if (x < -16 || x > CW + 16) return;
  g.save();
  g.font = 'bold 4.8px "Plus Jakarta Sans", system-ui, sans-serif';
  const tw = g.measureText(label).width;
  const bw = tw + 6.5;
  const bx = Math.max(4, Math.min(CW - bw - 4, x - bw / 2));
  const by = Math.max(4, y - 4);
  g.fillStyle = 'rgba(13, 9, 24, 0.88)';
  g.strokeStyle = 'rgba(218, 173, 79, 0.78)';
  g.lineWidth = 0.65;
  g.beginPath();
  g.roundRect(bx, by, bw, 8.2, 2.5);
  g.fill();
  g.stroke();
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(label, bx + bw / 2, by + 4.3);
  g.restore();
}

const GLOW_CACHE: Record<string, HTMLCanvasElement> = {};
export function stampGlow(g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, alpha = 0.35) {
  let s = GLOW_CACHE[col];
  if (!s) {
    s = cv(64, 64);
    const sg = s.getContext('2d')!;
    const gr = sg.createRadialGradient(32, 32, 1, 32, 32, 32);
    gr.addColorStop(0, hexToRgba(col, 1));
    gr.addColorStop(1, hexToRgba(col, 0));
    sg.fillStyle = gr;
    sg.fillRect(0, 0, 64, 64);
    GLOW_CACHE[col] = s;
  }
  g.save();
  g.globalAlpha = alpha;
  g.drawImage(s, x - r, y - r, r * 2, r * 2);
  g.restore();
}

export function drawShop(g: CanvasRenderingContext2D, x: number, y: number, nearPl: boolean, tick: number) {
  stampGlow(g, x, y + 6, 26, '#ffc35a', 0.34);

  // Back wall & timber posts
  g.fillStyle = '#181024';
  g.fillRect(x - 16, y - 6, 32, 34);
  g.fillStyle = '#5c3a1d';
  g.fillRect(x - 15, y - 4, 2, 32);
  g.fillRect(x + 13, y - 4, 2, 32);
  // Merchant counter + potion bottles + gold scales
  g.fillStyle = '#8b5b2c';
  g.fillRect(x - 15, y + 10, 30, 18);
  g.fillStyle = '#ad753b';
  g.fillRect(x - 16, y + 9, 32, 3);
  // Merchant
  g.fillStyle = '#e8b890';
  g.fillRect(x - 3, y + 3, 6, 6);
  g.fillStyle = '#2d4b8e';
  g.fillRect(x - 4, y + 9, 8, 7);
  // Striped awning with scalloped trim
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? '#faf0d6' : '#c92e2e';
    g.fillRect(x - 16 + i * 4, y - 5, 4, 10);
    g.beginPath();
    g.arc(x - 14 + i * 4, y + 5, 2, 0, Math.PI);
    g.fill();
  }
  // Swaying brass lantern
  const sw = Math.sin(tick * 0.06) * 1.2;
  g.fillStyle = '#ffd34a';
  g.fillRect(x - 12 + sw, y + 6, 3, 4);
  g.fillStyle = '#ffe580';
  g.fillRect(x + 7, y + 7, 3, 2);
  g.fillStyle = '#e04a4a';
  g.fillRect(x - 10, y + 7, 2, 2);
  if (nearPl) drawPromptBadge(g, x, y - 10, 'E: Shop');
}

export function drawFountain(g: CanvasRenderingContext2D, x: number, y: number, nearPl: boolean, tick: number) {
  stampGlow(g, x, y + 12, 22, '#50c3ff', 0.35);
  // Marble basin
  g.fillStyle = '#6c7288';
  g.fillRect(x - 13, y + 15, 26, 9);
  g.fillStyle = '#9aa1b8';
  g.fillRect(x - 14, y + 14, 28, 3);
  g.fillStyle = '#8a91a8';
  g.fillRect(x - 3, y + 3, 6, 12);
  // Water pool & animated spout arcs
  g.fillStyle = '#3cb0ff';
  g.fillRect(x - 11, y + 12, 22, 3);
  g.fillStyle = '#7ad6ff';
  for (let i = 0; i < 6; i++) {
    const t = ((tick * 0.08 + i * 0.4) % 1);
    const sx = x + (i % 2 ? 1 : -1) * t * 9;
    const sy = y + 2 - Math.sin(t * Math.PI) * 5 + t * 10;
    g.fillRect(sx | 0, sy | 0, 1.5, 1.5);
  }
  if (nearPl) drawPromptBadge(g, x, y - 7, 'E: Heal', '#8fe8ff');
}

export function drawNoticeBoard(g: CanvasRenderingContext2D, x: number, y: number, nearPl: boolean) {
  g.fillStyle = '#4e351d';
  g.fillRect(x - 2, y + 14, 4, 10);
  g.fillStyle = '#6e4b28';
  g.fillRect(x - 11, y + 2, 22, 14);
  g.fillStyle = '#4e351d';
  g.fillRect(x - 12, y, 24, 3);
  g.fillStyle = '#f5ecd6';
  g.fillRect(x - 8, y + 5, 6, 6);
  g.fillRect(x + 1, y + 6, 7, 7);
  g.fillStyle = '#c92e2e';
  g.fillRect(x - 6, y + 4, 2, 2);
  g.fillRect(x + 4, y + 5, 2, 2);
  if (nearPl) drawPromptBadge(g, x, y - 7, 'E: Read');
}

export function drawWarden(g: CanvasRenderingContext2D, x: number, y: number, nearPl: boolean) {
  g.fillStyle = 'rgba(0,0,0,0.4)';
  g.fillRect(x - 7, y + 22, 14, 2);
  g.fillStyle = '#8b242a';
  g.fillRect(x - 7, y + 10, 14, 13);
  g.fillStyle = '#e8b890';
  g.fillRect(x - 4, y + 2, 8, 8);
  g.fillStyle = '#d4a644';
  g.fillRect(x - 5, y, 10, 3);
  g.fillRect(x - 6, y + 9, 12, 2);
  // Halberd
  g.fillStyle = '#8a6838';
  g.fillRect(x + 7, y - 2, 1.5, 26);
  g.fillStyle = '#dce4f2';
  g.fillRect(x + 6, y - 4, 4, 5);
  if (nearPl) drawPromptBadge(g, x, y - 9, 'E: Talk');
}

export function drawTower(g: CanvasRenderingContext2D, x: number, nearPl: boolean, tick: number) {
  const E5 = ['#ff7a3a', '#4ab0ff', '#b8864a', '#5ee0d0', '#ffd83a'];
  // Grand gothic stone base + ashlar bricks
  g.fillStyle = '#383848';
  g.fillRect(x - 36, 0, 72, 144);
  g.fillStyle = '#2d2d3c';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 4; c++) {
      if ((r + c) % 2) g.fillRect(x - 36 + c * 18, r * 18, 18, 18);
    }
  }
  g.fillStyle = '#535368';
  g.fillRect(x - 38, 0, 3, 144);
  g.fillRect(x + 35, 0, 3, 144);
  // 5 elemental lantern sconces & stained windows
  for (let i = 0; i < 5; i++) {
    const col = E5[i];
    const wy = 8 + i * 24;
    const pulse = 0.25 + 0.1 * Math.sin(tick * 0.06 + i);
    stampGlow(g, x, wy + 7, 28, col, pulse);

    g.fillStyle = col;
    g.fillRect(x - 41, wy - 1, 6, 15);
    g.fillRect(x + 35, wy - 1, 6, 15);
    g.fillStyle = '#ffd880';
    g.fillRect(x - 8, wy, 16, 13);
    g.fillStyle = '#241b35';
    g.fillRect(x - 1, wy, 2, 13);
  }
  // Ornate arch doorway
  g.fillStyle = '#120a1c';
  g.fillRect(x - 12, 112, 24, 32);
  g.beginPath();
  g.arc(x, 112, 12, Math.PI, 0);
  g.fill();
  g.strokeStyle = '#d4a948';
  g.lineWidth = 1.4;
  g.stroke();
  g.fillStyle = '#d4a948';
  g.fillRect(x - 13, 112, 26, 2);
  g.fillStyle = '#ffe9a8';
  g.font = 'bold 6.5px Cinzel, Georgia, serif';
  g.textAlign = 'center';
  g.fillText('SPIRE', x, 106);
  if (nearPl) drawPromptBadge(g, x, 92, 'E: Enter Tower');
}

export function drawDoor(
  g: CanvasRenderingContext2D,
  x: number,
  y0: number,
  k: number,
  j: number,
  done: boolean,
  un: boolean,
  nearPl: boolean,
  tick: number
) {
  const b = j === MME3.SUBS(k);
  const w = b ? 26 : 20;
  const h = b ? 34 : 28;
  const y = y0 + 28 - h;
  const c = ECOL[MME3.LV[k - 1].el];
  const nxt = un && !done;

  if (nxt) {
    stampGlow(g, x, y + h / 2, 24, c, 0.35 + 0.12 * Math.sin(tick * 0.08));
  }

  if (b) {
    const bw = w + 22,
      bx = x - bw / 2,
      by = y - 16,
      bh = h + 18;
    g.fillStyle = done ? '#d8d8e6' : '#4a0f18';
    g.fillRect(bx - 2, by - 2, bw + 4, bh + 2);
    g.fillStyle = done ? '#f6f6ff' : '#8a1d2a';
    g.fillRect(bx, by, bw, bh);
    g.fillStyle = done ? '#e2e2f2' : '#6e1420';
    for (let q = 0; q < bh; q += 6) g.fillRect(bx, by + q, bw, 1);
    g.fillStyle = done ? '#ffe880' : '#c9a24a';
    g.fillRect(bx, by, bw, 2);
    g.fillRect(bx, by, 2, bh);
    g.fillRect(bx + bw - 2, by, 2, bh);
  }

  g.fillStyle = '#120a1c';
  g.fillRect(x - w / 2 - 2, y - 2, w + 4, h + 2);
  g.fillStyle = !un ? '#3f3f4c' : done ? '#286e34' : '#6b4927';
  g.fillRect(x - w / 2, y, w, h);
  g.fillStyle = un ? c : '#707080';
  g.fillRect(x - w / 2, y, w, 2);
  g.fillRect(x - w / 2, y, 2, h);
  g.fillRect(x + w / 2 - 2, y, 2, h);
  if (nxt && ((tick >> 4) % 2 === 0)) {
    g.strokeStyle = '#fff';
    g.lineWidth = 1;
    g.strokeRect(x - w / 2 - 1.5, y - 1.5, w + 3, h + 3);
  }
  g.fillStyle = !un ? '#222' : done ? '#ffe880' : '#ffd34a';
  if (!un) {
    g.fillRect(x - 3, y + h / 2 - 1, 6, 6);
    g.fillRect(x - 2, y + h / 2 - 4, 4, 3);
  } else if (done) {
    g.fillRect(x - 2, y + h / 2 - 3, 4, 6);
    g.fillRect(x - 4, y + h / 2 - 1, 8, 2);
  } else {
    g.fillRect(x + w / 2 - 6, y + h / 2, 2, 2);
  }
  if (b) {
    g.fillStyle = '#ffd34a';
    g.fillRect(x - 6, y - 6, 12, 4);
    for (let i = 0; i < 3; i++) g.fillRect(x - 6 + i * 5, y - 9, 2, 3);
  }
  g.fillStyle = b && done ? '#5a3a10' : '#fff';
  g.font = 'bold 7.5px "JetBrains Mono", monospace';
  g.textAlign = 'center';
  g.fillText(b ? (done ? 'CLEARED' : 'BOSS') : String(j), x, y - (b ? 11 : 4));
  if (nearPl) drawPromptBadge(g, x, y + h + 11, 'E: Door');
}

export function drawExitObject(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: string,
  end: boolean | undefined,
  area: number,
  nearPl: boolean,
  tick: number
) {
  const oval = (ox: number, oy: number, rx: number, ry: number, col: string) => {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(ox, oy, rx, ry, 0, 0, 7);
    g.fill();
  };
  if (end) {
    stampGlow(g, x, y + 12, 28, '#b07aff', 0.45);
    oval(x, y + 12, 12, 16, '#2a1060');
    oval(x, y + 12, 9, 13, '#6a3ae0');
    oval(x, y + 12, 5, 9, '#d0b0ff');
    for (let i = 0; i < 6; i++) {
      const a = tick / 20 + i * 1.05;
      g.fillStyle = '#e8d0ff';
      g.fillRect(x + Math.cos(a) * 14, y + 12 + Math.sin(a) * 18, 2, 2);
    }
    if (nearPl) drawPromptBadge(g, Math.min(x, CW - 42), y - 6, 'E: Return');
    else drawPromptBadge(g, Math.min(x, CW - 42), y - 6, 'PORTAL', '#d8b4ff');
    return;
  }
  if (w === 'forest' || w === 'town') {
    oval(x, y + 12, 12, 16, '#0f2a14');
    oval(x, y + 12, 9, 13, '#2a8a3a');
    oval(x, y + 12, 5, 9, '#a8ffb0');
    drawPromptBadge(
      g,
      x,
      y - 6,
      w === 'forest' ? (nearPl ? 'E: Dense Forest' : 'FOREST') : nearPl ? 'E: Town' : 'TOWN',
      '#a8ffb0'
    );
    return;
  }
  if (w === 'tower' && area === 3) {
    drawTower(g, x, nearPl, tick);
    return;
  }
  if (w === 'home' || w === 'tower' || w === 'roof') {
    oval(x, y + 12, 10, 12, '#6a3ae0');
    oval(x, y + 12, 6, 8, '#d0b0ff');
  } else if (w === 'lift') {
    g.fillStyle = '#4a4a55';
    g.fillRect(x - 10, y, 20, 26);
    g.fillStyle = '#c9a24a';
    g.fillRect(x - 10, y, 20, 2);
    g.fillRect(x - 10, y + 24, 20, 2);
    g.fillRect(x - 1, y, 2, 26);
  } else if (w === 'void') {
    g.fillStyle = '#120a1c';
    g.fillRect(x - 12, y - 4, 24, 30);
    g.fillStyle = '#000';
    g.fillRect(x - 9, y - 1, 18, 27);
    ['#ff7a3a', '#4ab0ff', '#b8864a', '#5ee0d0', '#ffd83a'].forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(x - 9 + i * 4, y - 3, 3, 2);
    });
  } else {
    g.fillStyle = '#6a6a7a';
    for (let i = 0; i < 5; i++) g.fillRect(x - 10 + (w === 'down' ? 4 - i : i) * 3, y + 22 - i * 5, 10, 5);
    g.fillStyle = '#ffd34a';
    g.fillRect(x - 1, y - 2, 2, 6);
  }
  if (nearPl) {
    const label =
      {
        home: 'Return home',
        lift: 'Lift',
        void: 'Sealed Gate',
        down: 'Down',
        tower: area === 3 ? 'Enter Tower' : 'Tower floor',
      }[w] || (w === 'up1' || +w.slice(2) > 0 ? 'Stairs up' : 'Use');
    drawPromptBadge(g, x, y - 8, 'E: ' + label);
  }
}

export const RSC = ['#ff6a1a', '#4ab0ff', '#b8864a', '#5ee0d0', '#ffd83a'];
export const RSN = ['Fire', 'Water', 'Earth', 'Wind', 'Lightning'];
export function drawRunestone(g: CanvasRenderingContext2D, x: number, y0: number, id: number, nearPl: boolean, tick: number) {
  const y = y0 + Math.sin(tick / 20 + id) * 2;
  const c = RSC[id];
  g.save();
  g.globalCompositeOperation = 'lighter';
  stampGlow(g, x, y, 18, c, 0.72);
  g.restore();
  g.fillStyle = '#120a1c';
  g.beginPath();
  g.moveTo(x, y - 9);
  g.lineTo(x + 6, y);
  g.lineTo(x, y + 9);
  g.lineTo(x - 6, y);
  g.closePath();
  g.fill();
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x, y - 7);
  g.lineTo(x + 4, y);
  g.lineTo(x, y + 7);
  g.lineTo(x - 4, y);
  g.closePath();
  g.fill();
  g.fillStyle = '#fff';
  g.fillRect(x - 1, y - 4, 2, 4);
  if (nearPl) drawPromptBadge(g, Math.min(Math.max(x, 50), CW - 50), y - 14, 'E: Take ' + RSN[id] + ' stone');
}

export const FH = 72;
export const fy = (k: number) => (31 - k) * FH;
const EL5 = ['fire', 'water', 'earth', 'wind', 'lightning'] as const;

export function twDeco(g: CanvasRenderingContext2D, k: number, y: number, el: string, tick: number) {
  const H = FH - 9;
  const hi = k >= 23;
  const fl = (x: number, yy: number, c: string) => {
    const h = 4 + Math.sin(tick / 5 + x) * 1.5;
    g.fillStyle = c + '55';
    g.fillRect(x - 3, yy - h - 2, 7, h + 4);
    g.fillStyle = c;
    g.fillRect(x - 1, yy - h, 3, h);
    g.fillStyle = '#fff';
    g.fillRect(x, yy - h / 2, 1, 2);
  };
  g.fillStyle = '#00000066';
  g.fillRect(0, y + 3, CW, H);
  g.fillStyle = el + '1c';
  g.fillRect(40, y + 3, CW - 40, H);
  g.fillStyle = '#00000055';
  for (let r = 0; r < 5; r++) g.fillRect(40, y + 8 + r * 14, CW - 40, 1);
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r * 7 + c * 3 + k) % 5 === 0) {
        g.fillStyle = '#ffffff10';
        g.fillRect(44 + c * 34 + (r % 2) * 17, y + 9 + r * 14, 12, 5);
      }
    }
  }
  for (const px of [78, 206, 252]) {
    g.fillStyle = '#1d1a2a';
    g.fillRect(px, y + 3, 7, H);
    g.fillStyle = '#2e2a40';
    g.fillRect(px, y + 3, 2, H);
    g.fillStyle = el + '88';
    g.fillRect(px - 1, y + 3, 9, 3);
    g.fillRect(px - 1, y + H - 3, 9, 3);
    g.fillStyle = el;
    for (let q = 0; q < 3; q++) if (((tick >> 4) + q + px) % 3) g.fillRect(px + 2, y + 14 + q * 12, 3, 5);
  }
  for (const tx of [211, 257]) {
    g.fillStyle = '#3a2a1a';
    g.fillRect(tx - 2, y + 22, 5, 3);
    g.fillRect(tx, y + 18, 1, 5);
    fl(tx, y + 18, el);
  }
  for (let i = 0; i < 3; i++) {
    const wx = 96 + i * 44;
    g.fillStyle = el + '44';
    g.fillRect(wx - 3, y + 8, 22, 34);
    g.fillStyle = '#120a1c';
    g.fillRect(wx + 7, y + 12, 2, 22);
    g.fillRect(wx + 2, y + 22, 12, 2);
    g.fillStyle = '#fff6';
    g.fillRect(wx + 3, y + 14, 2, 5);
    if (hi) {
      g.fillStyle = el;
      g.fillRect(wx + 6, y + 4, 4, 4);
      g.fillStyle = '#120a1c';
      g.fillRect(wx + 7, y + 5, 2, 2);
    }
  }
  g.fillStyle = '#4a4a5a';
  for (const cx of [90, 134, 178, 226]) {
    const L = 6 + (cx % 3) * 5;
    for (let q = 0; q < L; q += 3) g.fillRect(cx + (q % 6 ? 1 : 0), y + 3 + q, 2, 2);
  }
  for (let i = 0; i < 8; i++) {
    const rx = 88 + i * 13;
    g.fillStyle = el;
    g.globalAlpha = 0.25 + 0.6 * (((tick >> 2) + i * 5) % 24 < 12 ? 1 : 0);
    g.fillRect(rx, y + H - 1, 6, 2);
    g.fillRect(rx + 2, y + H - 4, 2, 3);
    g.globalAlpha = 1;
  }
  const pc = hi ? '#b070ff' : el;
  for (let i = 0; i < 7; i++) {
    const mx = 60 + ((i * 47 + tick * 0.3) % 230),
      my = y + H - ((tick * 0.4 + i * 23) % (H - 6));
    g.fillStyle = pc;
    g.globalAlpha = 0.5;
    g.fillRect(mx, my, 2, 2);
    g.globalAlpha = 1;
  }
  if (hi) {
    g.strokeStyle = '#b070ff88';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(300, y + 3);
    g.lineTo(296, y + 14);
    g.lineTo(302, y + 22);
    g.lineTo(297, y + 34);
    g.moveTo(46, y + H);
    g.lineTo(52, y + H - 10);
    g.lineTo(48, y + H - 18);
    g.stroke();
    g.fillStyle = '#b070ff22';
    g.fillRect(40, y + 3, CW - 40, H);
  }
  g.fillStyle = el + '55';
  g.beginPath();
  g.ellipse(232, y + FH - 28, 19, 26, 0, 0, 7);
  g.fill();
}

export function drawTowerInterior(
  g: CanvasRenderingContext2D,
  tw: { f: number; x: number; cy: number; d: number; mv: number; msg: string; mt: number },
  accF: (k: number) => boolean,
  playerSheet: HTMLCanvasElement,
  tick: number
) {
  g.fillStyle = '#14101e';
  g.fillRect(0, 0, CW, CH);
  const oy = 80 - tw.cy;
  g.textAlign = 'center';
  for (let k = Math.max(0, tw.f - 2); k <= Math.min(31, tw.f + 2); k++) {
    const y = fy(k) + oy;
    const ok = accF(k);
    const el = k > 0 && k < 31 ? ECOL[EL5[(k - 1) % 5]] : '#c9a24a';
    const yb = y + FH - 10;
    if (y > CH || y + FH < 0) continue;

    g.fillStyle = k === 0 ? '#4a3a2a' : k === 31 ? '#2a2a5a' : '#3a3a4a';
    g.fillRect(0, y, CW, FH - 4);
    g.fillStyle = '#00000030';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 9; c++) if ((r + c) % 2) g.fillRect(c * 36, y + r * 17, 36, 17);
    }
    g.fillStyle = '#120a1c';
    g.fillRect(0, y + FH - 6, CW, 6);
    g.fillRect(0, y, CW, 3);

    if (k > 0 && k < 31) {
      for (let i = 0; i < 3; i++) {
        g.fillStyle = '#120a1c';
        g.fillRect(96 + i * 44, y + 10, 16, 26);
        g.fillStyle = el + 'aa';
        g.fillRect(98 + i * 44, y + 12, 12, 22);
      }
    }
    if (k >= 16 && k < 31) twDeco(g, k, y, el, tick);

    // Brass Lift
    g.fillStyle = '#252532';
    g.fillRect(0, y + 3, 40, FH - 9);
    g.fillStyle = '#c9a24a';
    g.fillRect(4, y + 8, 32, FH - 20);
    g.fillStyle = '#1b1030';
    g.fillRect(7, y + 11, 26, FH - 26);
    g.fillStyle = '#ffd34a';
    g.font = 'bold 7.5px "JetBrains Mono", monospace';
    g.fillText('LIFT', 20, y + 30);
    g.fillText('▲▼', 20, y + 42);

    if (k > 0 && k < 31) {
      g.fillStyle = '#9e2424';
      g.fillRect(46, y + 16, 24, 22);
      g.strokeStyle = '#ffd880';
      g.lineWidth = 1;
      g.strokeRect(46.5, y + 16.5, 23, 21);
      g.fillStyle = '#fff';
      g.font = 'bold 13px "JetBrains Mono", monospace';
      g.fillText(String(k), 58, y + 32);
    }

    const px = k === 0 ? 252 : 232;
    if (k === 0) {
      g.fillStyle = '#120a1c';
      g.fillRect(px - 12, y + 14, 24, FH - 20);
      g.fillStyle = '#c9a24a';
      g.fillRect(px - 12, y + 14, 24, 2);
    } else {
      const c = ok ? (k === 31 ? '#b070ff' : el) : '#666';
      if (ok) {
        const pg = g.createRadialGradient(px, yb - 18, 2, px, yb - 18, 26);
        pg.addColorStop(0, hexToRgba(c, 0.45));
        pg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = pg;
        g.fillRect(px - 26, yb - 44, 52, 52);
      }
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(px, yb - 18, 12, 20, 0, 0, 7);
      g.fill();
      g.fillStyle = '#1b1030';
      g.beginPath();
      g.ellipse(px, yb - 18, 7, 15, 0, 0, 7);
      g.fill();
      g.fillStyle = c + '88';
      g.beginPath();
      g.ellipse(px, yb - 18, 4, 10, 0, 0, 7);
      g.fill();
    }

    if (k < 31) {
      g.fillStyle = '#6a6a7a';
      for (let s2 = 0; s2 < 5; s2++) g.fillRect(286 + s2 * 6, yb - 4 - s2 * 5, 6, 5 + s2 * 5);
    }
    g.fillStyle = '#f8f0dc';
    g.font = 'bold 7.5px "Plus Jakarta Sans", sans-serif';
    g.fillText(
      k === 0 ? 'GROUND FLOOR · door to town' : k === 31 ? 'ROOF · sealed gate' : 'Level ' + k + ' · ' + MME3.LV[k - 1].name,
      160,
      y + 10
    );
    if (!ok && k > 0) {
      g.fillStyle = '#000a';
      g.fillRect(40, y + 3, CW - 40, FH - 9);
      g.fillStyle = '#fff';
      g.fillText('LOCKED', 160, y + 32);
    }
  }

  const yb = fy(tw.f) + oy + FH - 10;
  const fr = tw.mv ? 2 + ((tick >> 3) & 3) : (tick >> 5) & 1;
  g.save();
  g.translate(tw.x, 0);
  if (tw.d < 0) g.scale(-1, 1);
  g.fillStyle = '#0006';
  g.fillRect(-5, yb, 10, 2);
  g.imageSmoothingEnabled = false;
  g.drawImage(playerSheet, fr * 24, 0, 24, 24, -12, yb - 23, 24, 24);
  g.restore();

  const f = tw.f;
  const x = tw.x;
  const hint =
    x < 42
      ? 'E: Lift'
      : x > 280
      ? 'E: Stairs up'
      : f === 0 && Math.abs(x - 252) < 22
      ? 'E: Back to town'
      : f === 31 && Math.abs(x - 232) < 24
      ? 'E: Sealed Gate'
      : f >= 1 && f <= 30 && Math.abs(x - 232) < 24
      ? 'E: Enter Level ' + f
      : '';
  if (hint) drawPromptBadge(g, x, yb - 30, hint);
  if (tw.mt > 0) {
    drawPromptBadge(g, 160, 10, tw.msg, '#ffd34a');
  }
}

export { mix, cl, rp };
