import type { AirProfile, Era, EngineLayout, EngineLook, GunnerSpot, Livery, Theme, WingShape } from "./data";
import { frameGunners, frameLayout, frameSilhouette } from "./data";
import { BOSSES } from "./data";
import { hash01 } from "./math";
import { paintBeam, paintLightning, paintProjectile } from "./munitions";
import { paintGroundCell, paintSkyCloud, setFilm, variantIndex } from "./ground";
import type { Save } from "./store";
import { derive } from "./store";
import type { Enemy, Silhouette, Sim } from "./sim";
import { damageLine } from "./sim";

function grade(era: Era) {
  if (era === "biplane") return "grayscale(1) contrast(1.22)";
  if (era === "single") return "saturate(0.82) contrast(1.08) sepia(0.18)";
  return "saturate(0.95) contrast(1.04)";
}

export function worldToScreen(sim: Sim, x: number, y: number) {
  return {
    x: sim.w / 2 + x + sim.shakeX,
    y: sim.h * 0.52 - (y - sim.rail) + sim.shakeY,
  };
}

let buffer: HTMLCanvasElement | null = null;
let noise: HTMLCanvasElement | null = null;
let coarseGrain: HTMLCanvasElement | null = null;

function noiseTile() {
  if (noise) return noise;
  noise = document.createElement("canvas");
  noise.width = 160;
  noise.height = 160;
  const c = noise.getContext("2d");
  if (!c) return noise;
  const img = c.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 90 + Math.random() * 80;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 55;
  }
  c.putImageData(img, 0, 0);
  return noise;
}

/** Halide clumps. Bigger than the silver-stock haze so color film still shows dirt. */
function coarseGrainTile() {
  if (coarseGrain) return coarseGrain;
  coarseGrain = document.createElement("canvas");
  coarseGrain.width = 128;
  coarseGrain.height = 128;
  const c = coarseGrain.getContext("2d");
  if (!c) return coarseGrain;
  const img = c.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = Math.random();
    const v = n < 0.07 ? 18 : n > 0.93 ? 245 : 96 + Math.random() * 48;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = n < 0.07 || n > 0.93 ? 210 : 70;
  }
  c.putImageData(img, 0, 0);
  return coarseGrain;
}

type Tone = "player" | "enemy" | "boss";

const TONE = {
  player: { body: "#4a4036", wing: "#f3efe4", accent: "#c6a15b" },
  enemy: { body: "#2a3342", wing: "#d5dbe2", accent: "#14181d" },
  boss: { body: "#1a120e", wing: "#efe6d6", accent: "#f4f0e6" },
} as const;

const LIVERY: Record<Livery, { body: string; wing: string; accent: string }> = {
  linen: { body: "#4a4036", wing: "#f3efe4", accent: "#c6a15b" },
  olive: { body: "#3c4634", wing: "#6e7c54", accent: "#c6a15b" },
  dazzle: { body: "#2c3338", wing: "#d9d3c5", accent: "#b5523a" },
  night: { body: "#241e1a", wing: "#3a342c", accent: "#c6a15b" },
  bare: { body: "#6a6258", wing: "#cfc6b6", accent: "#8c6e32" },
  stripe: { body: "#3a342c", wing: "#f3efe4", accent: "#b5523a" },
};

/** Values chosen so they still separate after the film grade. No hue. */
const MONO: Record<Livery, { body: string; wing: string; accent: string }> = {
  linen: { body: "#7a756c", wing: "#f4f1ea", accent: "#1a1814" },
  stripe: { body: "#1c1a18", wing: "#f7f4ee", accent: "#f7f4ee" },
  olive: { body: "#3a3a36", wing: "#8e8e86", accent: "#161614" },
  night: { body: "#121110", wing: "#2a2826", accent: "#efece4" },
  bare: { body: "#9a948c", wing: "#d4cfc6", accent: "#242220" },
  dazzle: { body: "#101010", wing: "#f2f2ee", accent: "#6a6a66" },
};

export interface CraftLook {
  bank?: number;
  wing?: WingShape;
  span?: number;
  engine?: EngineLook;
  livery?: Livery;
  layout?: EngineLayout;
  gunners?: GunnerSpot[];
  /** Radians off dead aft. Clamped to the side-to-rear arc when drawn. */
  turret?: number;
  turretHot?: boolean;
  wounds?: CraftWounds;
  /** Biplane hull. Color eras leave this classic. */
  profile?: AirProfile;
  /** Ground battery. Flak is a pit with twin tubes. Guns are a single mount. */
  battery?: "gun" | "flak";
  /** Draw with the gray plate instead of the color livery. */
  mono?: boolean;
}

export interface CraftWounds {
  /** 0 fresh, 1 falling apart. Tracks hull armor. */
  wear: number;
  /** Per engine, same order the nacelles are drawn. 0 fresh, 1 destroyed. */
  engines: number[];
  dorsal: number;
  beamL: number;
  beamR: number;
  tail: number;
}

type Vec = { x: number; y: number; lit: number };
type PlanPt = { x: number; z: number; y?: number };

function mix(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const toward = amt < 0 ? 0 : 255;
  const k = Math.min(1, Math.abs(amt));
  const ch = (c: number) => Math.round(c + (toward - c) * k);
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

function halfPlan(shape: WingShape, span: number, sign: number): PlanPt[] {
  const H = 32 * span;
  const s = sign;
  if (shape === "delta") {
    return [
      { x: 0, z: -16 },
      { x: s * H, z: 14 },
      { x: 0, z: 4 },
    ];
  }
  if (shape === "swept") {
    return [
      { x: 0, z: -7 },
      { x: s * H * 0.28, z: -4 },
      { x: s * H, z: 12 },
      { x: s * H * 0.5, z: 7 },
      { x: 0, z: 3 },
    ];
  }
  if (shape === "taper") {
    return [
      { x: 0, z: -7 },
      { x: s * H * 0.98, z: -1.5 },
      { x: s * H * 0.86, z: 3.5 },
      { x: 0, z: 5 },
    ];
  }
  if (shape === "clip") {
    const h = H * 0.72;
    return [
      { x: 0, z: -6.2 },
      { x: s * h, z: -5.4 },
      { x: s * h, z: 5 },
      { x: 0, z: 5.4 },
    ];
  }
  if (shape === "gull") {
    const k = H * 0.4;
    return [
      { x: 0, z: -6, y: 0 },
      { x: s * k, z: -8, y: 1.2 },
      { x: s * H, z: 1, y: 6 },
      { x: s * H, z: 6.2, y: 6 },
      { x: s * k, z: 3, y: 1.2 },
      { x: 0, z: 5, y: 0 },
    ];
  }
  return [
    { x: 0, z: -6 },
    { x: s * H, z: -4.2 },
    { x: s * H * 0.96, z: 5 },
    { x: 0, z: 5.2 },
  ];
}

function hullMetrics(profile: AirProfile, sil: Silhouette, motor: EngineLook) {
  let bodyW = sil === "fortress" ? 8.2 : sil === "wing" ? 6.2 : 5.6;
  let bodyL = sil === "fortress" ? 28 : motor === "inline" ? 22 : 19;
  let gap = 1;
  let stagger = 1;
  let lower = 1;
  if (sil === "biplane" || sil === "triplane") {
    if (profile === "stubby") {
      bodyW *= 1.28;
      bodyL *= 0.7;
      gap = 0.78;
      stagger = 0.48;
    } else if (profile === "hump") {
      bodyW *= 1.16;
      bodyL *= 0.82;
      gap = 0.88;
      stagger = 0.72;
    } else if (profile === "racer") {
      bodyW *= 0.76;
      bodyL *= 1.22;
      gap = 0.84;
      stagger = 0.9;
    } else if (profile === "sesqui") {
      bodyW *= 0.92;
      bodyL *= 1.24;
      gap = 1.05;
      stagger = 1.18;
      lower = 0.56;
    } else if (profile === "box") {
      bodyW *= 1.05;
      bodyL *= 1.32;
      gap = 1.28;
      stagger = 1.15;
    } else if (profile === "giant") {
      bodyW *= 1.16;
      bodyL *= 1.48;
      gap = 1.42;
      stagger = 1.22;
    }
  }
  return { bodyW, bodyL, gap, stagger, lower };
}

function wingInk(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return y > 0.55 ? { mark: "#161410", paper: "#f4f1ea" } : { mark: "#f4f1ea", paper: "#161410" };
}

function paintSolid(
  ctx: CanvasRenderingContext2D,
  sil: Silhouette,
  tone: Tone,
  time: number,
  bank: number,
  shape: WingShape,
  span: number,
  motor: EngineLook,
  paint: { body: string; wing: string; accent: string },
  livery?: Livery,
  layout: EngineLayout = "single",
  gunners: readonly GunnerSpot[] = [],
  simple = false,
  turretSwing = 0,
  turretHot = false,
  wounds?: CraftWounds,
  mono = false,
  profile: AirProfile = "classic",
) {
  const camY = 72;
  const camZ = 26;
  const focal = 74;
  const c = Math.cos(bank);
  const s = Math.sin(bank);
  const fl = Math.hypot(camY, camZ);
  const Fy = -camY / fl;
  const Fz = -camZ / fl;
  const Uy = -Fz;
  const Uz = Fy;
  const P = (x: number, y: number, z: number): Vec => {
    const xr = x * c + y * s;
    const yr = -x * s + y * c;
    const vy = yr - camY;
    const vz = z - camZ;
    const depth = vy * Fy + vz * Fz;
    const f = focal / Math.max(16, depth);
    const sy = vy * Uy + vz * Uz;
    return { x: xr * f, y: -sy * f, lit: yr };
  };
  const fill = (pts: Vec[], color: string, stroke = false) => {
    if (pts.length < 3) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = "rgba(12,10,8,0.55)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  };
  const loop = (local: { x: number; y: number; z: number }[]) => local.map((p) => P(p.x, p.y, p.z));

  const { bodyW, bodyL, gap, stagger, lower } = hullMetrics(profile, sil, motor);
  const stacks: { y: number; z: number; mul: number }[] =
    shape === "delta"
      ? [{ y: 0.4, z: 0, mul: 1 }]
      : sil === "triplane"
        ? [
            { y: 8 * gap, z: -11 * stagger, mul: 1 },
            { y: 3 * gap, z: -2 * stagger, mul: 1 },
            { y: -2.4 * gap, z: 7 * stagger, mul: lower },
          ]
        : sil === "biplane"
          ? [
              { y: 6.2 * gap, z: -8 * stagger, mul: 1 },
              { y: -2.2 * gap, z: 5 * stagger, mul: lower },
            ]
          : [{ y: sil === "jet" ? 0.2 : -0.4, z: 0, mul: 1 }];

  ctx.save();
  ctx.translate(Math.sin(bank) * 12, 16);
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath();
  const shadeWing = (sign: number, z0: number, mul: number) => {
    const plan = halfPlan(shape, span * mul, sign);
    ctx.moveTo(plan[0].x * c, (plan[0].z + z0) * 0.85);
    for (const p of plan) ctx.lineTo(p.x * c, (p.z + z0) * 0.85);
  };
  for (const st of stacks) {
    shadeWing(-1, st.z, st.mul);
    shadeWing(1, st.z, st.mul);
  }
  ctx.ellipse(0, 2, bodyW * Math.abs(c) + 2, bodyL * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  type Surf = { depth: number; draw: () => void };
  const surfs: Surf[] = [];

  const reach = 32 * span * (shape === "clip" ? 0.72 : 1);
  const count = layout === "quad" ? 4 : layout === "twin" || motor === "twin" ? 2 : 1;
  const wingMid = stacks.reduce((sum, st) => sum + st.y, 0) / stacks.length;
  const boomX = reach * 0.4;
  const boomY = stacks.length > 1 ? wingMid : -0.2;
  for (const st of stacks) {
    for (const sign of [-1, 1]) {
      const plan = halfPlan(shape, span * st.mul, sign);
      const top = plan.map((p) => P(p.x, st.y + (p.y ?? 0) + 2.4, p.z + st.z));
      const bot = plan.map((p) => P(p.x, st.y + (p.y ?? 0) - 2.2, p.z + st.z));
      const lit = top.reduce((a, p) => a + p.lit, 0) / top.length;
      surfs.push({
        depth: lit,
        draw: () => {
          if (!simple) {
            ctx.fillStyle = mix(paint.wing, -0.62);
            for (let i = 0; i < top.length; i++) {
              const j = (i + 1) % top.length;
              ctx.beginPath();
              ctx.moveTo(top[i].x, top[i].y);
              ctx.lineTo(top[j].x, top[j].y);
              ctx.lineTo(bot[j].x, bot[j].y);
              ctx.lineTo(bot[i].x, bot[i].y);
              ctx.closePath();
              ctx.fill();
            }
          }
          const belly = lit < -4;
          const lift = Math.max(-0.2, Math.min(0.42, lit / 18));
          fill(bot, mix(paint.wing, belly ? -0.35 : -0.62));
          fill(top, mix(paint.wing, belly ? -0.5 : 0.02 + lift), true);
          if (livery === "dazzle") {
            const a = top[0];
            const b = top[Math.min(2, top.length - 1)];
            const mid = top[Math.min(1, top.length - 1)];
            fill([a, mid, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 3, lit: 0 }], paint.accent);
          }
          if (Math.abs(st.y) >= Math.max(...stacks.map((q) => q.y)) - 0.2) {
            const mx = sign * reach * st.mul * 0.62;
            const mz = st.z - 1;
            const my = st.y + 1.3;
            if (mono) {
              const ink = wingInk(paint.wing);
              const foe = tone === "enemy" || tone === "boss";
              if (foe) {
                const c0 = P(mx, my, mz);
                const hx = P(mx + 5.4, my, mz);
                const hz = P(mx, my + 0.15, mz + 3.8);
                ctx.strokeStyle = ink.mark;
                ctx.lineWidth = 2.6;
                ctx.lineCap = "butt";
                ctx.beginPath();
                ctx.moveTo(c0.x - (hx.x - c0.x), c0.y - (hx.y - c0.y));
                ctx.lineTo(c0.x + (hx.x - c0.x), c0.y + (hx.y - c0.y));
                ctx.moveTo(c0.x - (hz.x - c0.x), c0.y - (hz.y - c0.y));
                ctx.lineTo(c0.x + (hz.x - c0.x), c0.y + (hz.y - c0.y));
                ctx.stroke();
              } else {
                const ring = (rad: number, color: string) => {
                  const disc: Vec[] = [];
                  for (let i = 0; i < 10; i++) {
                    const a = (i / 10) * Math.PI * 2;
                    disc.push(P(mx + Math.cos(a) * rad, my, mz + Math.sin(a) * rad * 0.72));
                  }
                  fill(disc, color);
                };
                ring(4.6, ink.mark);
                ring(2.8, ink.paper);
                ring(1.15, ink.mark);
              }
            } else {
              const disc: Vec[] = [];
              for (let i = 0; i < 8; i++) {
                const a = (i / 8) * Math.PI * 2;
                disc.push(P(mx + Math.cos(a) * 3.1, my, mz + Math.sin(a) * 2.4));
              }
              fill(disc, tone === "enemy" ? "#1c2128" : "#f4f0e6");
              const dot: Vec[] = [];
              for (let i = 0; i < 7; i++) {
                const a = (i / 7) * Math.PI * 2;
                dot.push(P(mx + Math.cos(a) * 1.4, my + 0.1, mz + Math.sin(a) * 1.1));
              }
              fill(dot, tone === "enemy" ? "#d5dbe2" : "#1a1814");
            }
          }
        },
      });
    }
  }

  if (stacks.length > 1) {
    const spanCut = count === 2 ? 1 : Math.min(1, lower);
    const bays =
      count === 2
        ? [0.68]
        : profile === "giant"
          ? [0.3, 0.58]
          : profile === "box"
            ? [0.28, 0.55]
            : profile === "stubby"
              ? [0.34]
              : [0.48];
    const xs = bays.flatMap((f) => [-reach * f * spanCut, reach * f * spanCut]);
    for (const x of xs) {
      for (let i = 0; i < stacks.length - 1; i++) {
        const a = P(x, stacks[i].y, stacks[i].z);
        const b = P(x, stacks[i + 1].y, stacks[i + 1].z);
        const depth = (a.lit + b.lit) / 2;
        surfs.push({
          depth,
          draw: () => {
            ctx.strokeStyle = "rgba(28,24,18,0.8)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          },
        });
      }
    }
  }

  const seg = simple ? 5 : 6;
  const pushHull = (ox: number, oy: number, rings: { z: number; rx: number; ry: number }[], segs = seg) => {
    const ringPts = rings.map((ring) => {
      const pts: Vec[] = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2 - Math.PI / 2;
        pts.push(P(ox + Math.cos(a) * ring.rx, oy + Math.sin(a) * ring.ry, ring.z));
      }
      return pts;
    });
    for (let r = 0; r < rings.length - 1; r++) {
      for (let i = 0; i < segs; i++) {
        const j = (i + 1) % segs;
        const quad = [ringPts[r][i], ringPts[r][j], ringPts[r + 1][j], ringPts[r + 1][i]];
        const depth = quad.reduce((sum, p) => sum + p.lit, 0) / 4;
        surfs.push({
          depth: 34 + depth * 0.04,
          draw: () => {
            const lift = Math.max(-0.45, Math.min(0.4, depth / 10));
            fill(quad, mix(paint.body, lift));
          },
        });
      }
    }
  };

  const noseZ = -bodyL - 6;
  const tailTip = bodyL + 7;
  const nacelleY = stacks.length > 1 ? wingMid : wingMid - 1.6;
  const nacelleZ = stacks[0].z;
  if (count === 2) {
    pushHull(0, boomY + 1.6, [
      { z: -bodyL * 0.42, rx: 2.1, ry: 2 },
      { z: -bodyL * 0.08, rx: bodyW * 0.7, ry: bodyW * 0.58 },
      { z: bodyL * 0.2, rx: bodyW * 0.5, ry: bodyW * 0.42 },
      { z: bodyL * 0.4, rx: 1.5, ry: 1.4 },
    ]);
    for (const sign of [-1, 1]) {
      pushHull(sign * boomX, boomY, [
        { z: noseZ, rx: 2.4, ry: 2.2 },
        { z: -bodyL * 0.2, rx: 4.15, ry: 3.55 },
        { z: bodyL * 0.15, rx: 3.9, ry: 3.3 },
        { z: bodyL * 0.85, rx: 2.5, ry: 2.2 },
        { z: tailTip, rx: 1.2, ry: 1.45 },
      ]);
    }
  } else {
    const sharp = profile === "racer" || profile === "sesqui" || motor === "inline";
    const blunt = profile === "stubby" || profile === "hump";
    pushHull(0, 0, [
      { z: -bodyL, rx: sharp ? 1.05 : blunt ? 3.1 : 2.4, ry: sharp ? 1.25 : blunt ? 3.3 : 2.6 },
      { z: -bodyL * 0.55, rx: bodyW * (sharp ? 0.68 : 0.92), ry: bodyW * (profile === "hump" ? 1.02 : sharp ? 0.7 : 0.82) },
      { z: -1, rx: bodyW * (blunt ? 1.08 : 1), ry: bodyW * (profile === "hump" ? 1.12 : 0.95) },
      { z: bodyL * 0.4, rx: bodyW * (profile === "stubby" ? 0.95 : 0.7), ry: bodyW * (profile === "stubby" ? 0.9 : 0.72) },
      { z: bodyL * 0.95, rx: profile === "stubby" ? 3.4 : sharp ? 1.7 : 2.4, ry: profile === "stubby" ? 3.2 : 2.8 },
    ]);
    if (count === 4) {
      const podSeg = simple ? 4 : 5;
      for (const frac of [-0.64, -0.34, 0.34, 0.64]) {
        pushHull(
          frac * reach,
          nacelleY,
          [
            { z: nacelleZ - 18, rx: 1.9, ry: 1.75 },
            { z: nacelleZ - 9, rx: 3.35, ry: 3 },
            { z: nacelleZ + 1, rx: 3.05, ry: 2.7 },
            { z: nacelleZ + 12, rx: 2.1, ry: 1.9 },
            { z: nacelleZ + 20, rx: 0.95, ry: 1.05 },
          ],
          podSeg,
        );
      }
      if (stacks.length > 1) {
        const keel = [
          P(-bodyW * 0.9, -1.1, -bodyL * 0.5),
          P(bodyW * 0.9, -1.1, -bodyL * 0.5),
          P(bodyW * 0.42, -bodyW * 0.9, bodyL * 0.08),
          P(-bodyW * 0.42, -bodyW * 0.9, bodyL * 0.08),
        ];
        const step = [
          P(-bodyW * 0.42, -bodyW * 0.9, bodyL * 0.08),
          P(bodyW * 0.42, -bodyW * 0.9, bodyL * 0.08),
          P(bodyW * 0.18, -1.5, bodyL * 0.82),
          P(-bodyW * 0.18, -1.5, bodyL * 0.82),
        ];
        surfs.push({
          depth: -28,
          draw: () => {
            fill(keel, mix(paint.body, -0.32), true);
            fill(step, mix(paint.body, -0.46), true);
          },
        });
      }
    }
  }

  const tailY = 1.1;
  if (profile === "hump" && count !== 2) {
    const hump = [
      P(-2.4, bodyW * 0.72, -bodyL * 0.78),
      P(2.4, bodyW * 0.72, -bodyL * 0.78),
      P(1.8, bodyW * 1.22, -bodyL * 0.22),
      P(-1.8, bodyW * 1.22, -bodyL * 0.22),
    ];
    surfs.push({
      depth: 42,
      draw: () => fill(hump, mix(paint.body, 0.22), true),
    });
  }
  const tailZ = bodyL * 0.62;
  if (count === 2) {
    for (const sign of [-1, 1]) {
      const x = sign * boomX;
      const face = [
        P(x, boomY + 1.2, tailTip - 11),
        P(x, boomY + 13, tailTip - 6),
        P(x + sign * 1.6, boomY + 11, tailTip + 2),
        P(x, boomY + 0.6, tailTip),
      ];
      const shade = face.reduce((sum, p) => sum + p.lit, 0) / face.length;
      surfs.push({
        depth: shade + 46,
        draw: () => fill(face, mix(paint.body, shade > 0 ? 0.08 : -0.25), true),
      });
    }
    const stabTop = [
      P(-boomX, boomY + 1.6, tailTip - 8),
      P(boomX, boomY + 1.6, tailTip - 8),
      P(boomX * 0.94, boomY + 0.4, tailTip + 1),
      P(-boomX * 0.94, boomY + 0.4, tailTip + 1),
    ];
    surfs.push({
      depth: 58,
      draw: () => fill(stabTop, mix(paint.wing, -0.08), true),
    });
  } else {
    for (const sign of [-1, 1]) {
      const tailMul = profile === "stubby" ? 0.22 : profile === "racer" ? 0.24 : profile === "giant" ? 0.46 : profile === "box" ? 0.4 : 0.34;
      const plan = halfPlan("straight", span * tailMul, sign).map((p) => ({ ...p, z: p.z * 0.65 }));
      const top = plan.map((p) => P(p.x, tailY + 0.7, p.z + tailZ));
      const bot = plan.map((p) => P(p.x, tailY - 0.7, p.z + tailZ));
      const lit = top.reduce((sum, p) => sum + p.lit, 0) / top.length;
      surfs.push({
        depth: lit,
        draw: () => {
          fill(bot, mix(paint.wing, -0.4));
          fill(top, mix(paint.wing, -0.05 + Math.max(-0.2, Math.min(0.25, lit / 20))), true);
        },
      });
    }
    const finFace = (x: number, top: number) => [
      P(x, 2.2, bodyL * 0.18),
      P(x, top, bodyL * 0.42),
      P(x === 0 ? 0.7 : x * 1.15, top * 0.86, bodyL * 1.02),
      P(x, 2, bodyL),
    ];
    const fins = profile === "giant" ? [-3.3, 0, 3.3] : profile === "box" ? [-1.8, 1.8] : [-0.55, 0.55];
    const finTop = profile === "stubby" ? 8.5 : profile === "giant" ? 15.5 : profile === "hump" ? 10 : 14;
    for (const x of fins) {
      const face = finFace(x, finTop);
      const depth = face.reduce((sum, p) => sum + p.lit, 0) / face.length;
      surfs.push({
        depth,
        draw: () => fill(face, mix(paint.body, depth > 0 ? 0.08 : -0.25), true),
      });
    }
  }

  if (livery === "stripe" || (!livery && tone === "player")) {
    const band = [
      P(-1.3, bodyW * 0.78, -bodyL * 0.2),
      P(1.3, bodyW * 0.78, -bodyL * 0.2),
      P(1.1, bodyW * 0.42, bodyL * 0.45),
      P(-1.1, bodyW * 0.42, bodyL * 0.45),
    ];
    surfs.push({
      depth: 40,
      draw: () => fill(band, paint.accent),
    });
  }

  const canopy = loop([
    { x: 0, y: 2.4, z: -12 },
    { x: 2.5, y: 3.3, z: -8 },
    { x: 2.3, y: 4.8, z: -4.5 },
    { x: 0, y: 5.4, z: -5.2 },
    { x: -2.3, y: 4.8, z: -4.5 },
    { x: -2.5, y: 3.3, z: -8 },
  ]);
  surfs.push({
    depth: 48,
    draw: () => {
      fill(canopy, "rgba(186,214,220,0.92)");
      ctx.beginPath();
      const g = P(0.8 * s, 5.1, -6);
      ctx.arc(g.x, g.y, 1.3, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.fill();
      const wear = wounds?.wear ?? 0;
      if (wear > 0.4) {
        const a = P(-1.4, 4.7, -7.2);
        const b = P(1.5, 3.5, -4.2);
        ctx.strokeStyle = `rgba(18,14,10,${0.35 + wear * 0.5})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 1.2);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    },
  });

  if (gunners.includes("dorsal")) {
    const limit = Math.PI / 2 + 0.22;
    const swing = Math.max(-limit, Math.min(limit, turretSwing));
    const hurt = wounds?.dorsal ?? 0;
    const dx = -Math.sin(swing);
    const dz = Math.cos(swing);
    const px = dz;
    const pz = -dx;
    const y0 = (count === 2 ? boomY + 4.4 : bodyW * 0.7 + 2.2) - hurt * 1.3;
    const z0 = count === 2 ? bodyL * 0.16 : bodyL * 0.22;
    const ring: Vec[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ring.push(P(Math.cos(a) * 2.7, y0, z0 + Math.sin(a) * 2.15));
    }
    const head: Vec[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      head.push(P(-dx * 0.8 + Math.cos(a) * 1.05, y0 + 2.15 - hurt * 0.8, z0 - dz * 0.7 + Math.sin(a) * 0.85));
    }
    surfs.push({
      depth: 90,
      draw: () => {
        fill(ring, hurt > 0.45 ? mix("#2a211c", -0.2) : mix(paint.accent, -0.15), true);
        fill(head, hurt > 0.75 ? "#0c0a08" : "#1c1916", true);
        if (hurt > 0.3) {
          const sc = P(0.4, y0 + 0.4, z0);
          ctx.fillStyle = `rgba(12,8,6,${0.35 + hurt * 0.45})`;
          ctx.beginPath();
          ctx.arc(sc.x, sc.y, 2.2 + hurt * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      },
    });
    for (const side of [-0.85, 0.85]) {
      const x1 = side * px;
      const z1 = z0 + side * pz;
      const y1 = y0 + 1.15;
      const len = 8.2;
      const w = 0.42;
      const barrel = [
        P(x1 + px * w, y1, z1 + pz * w),
        P(x1 - px * w, y1, z1 - pz * w),
        P(x1 + dx * len - px * w * 0.65, y1 + 0.4, z1 + dz * len - pz * w * 0.65),
        P(x1 + dx * len + px * w * 0.65, y1 + 0.4, z1 + dz * len + pz * w * 0.65),
      ];
      surfs.push({
        depth: 96,
        draw: () => {
          fill(barrel, "#14110e", true);
          if (!turretHot) return;
          const tip: Vec[] = [];
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            tip.push(
              P(
                x1 + dx * (len + 0.8) + Math.cos(a) * 1.1,
                y1 + 0.5 + Math.sin(a) * 0.7,
                z1 + dz * (len + 0.8),
              ),
            );
          }
          fill(tip, "#e7d7a4");
        },
      });
    }
  }
  if (gunners.includes("beams")) {
    const hurts = [wounds?.beamL ?? 0, wounds?.beamR ?? 0];
    for (const side of [-1, 1]) {
      const hurt = hurts[side < 0 ? 0 : 1];
      const cup: Vec[] = [];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        cup.push(P(side * (bodyW + 1.4) + Math.cos(a) * 2.1, Math.sin(a) * 2.1, 2));
      }
      const depth = cup.reduce((a, p) => a + p.lit, 0) / cup.length;
      surfs.push({
        depth,
        draw: () => {
          fill(cup, mix(paint.body, hurt > 0.4 ? -0.55 : -0.05), true);
          if (hurt <= 0.25) return;
          const sc = P(side * (bodyW + 1.4), 0.2, 2.4);
          ctx.fillStyle = `rgba(12,8,6,${0.3 + hurt * 0.5})`;
          ctx.beginPath();
          ctx.arc(sc.x, sc.y, 1.8 + hurt, 0, Math.PI * 2);
          ctx.fill();
        },
      });
    }
  }
  if (gunners.includes("tail")) {
    const hurt = wounds?.tail ?? 0;
    const sting = [
      P(-1.3, 1.6, bodyL * 0.82),
      P(1.3, 1.6, bodyL * 0.82),
      P(0.5, 1.1, bodyL + 8),
      P(-0.5, 1.1, bodyL + 8),
    ];
    surfs.push({
      depth: 18,
      draw: () => {
        fill(sting, mix(paint.body, hurt > 0.4 ? -0.5 : -0.1), true);
        if (hurt <= 0.25) return;
        const sc = P(0, 1.3, bodyL * 0.95);
        ctx.fillStyle = `rgba(12,8,6,${0.35 + hurt * 0.45})`;
        ctx.beginPath();
        ctx.arc(sc.x, sc.y, 1.6 + hurt * 1.4, 0, Math.PI * 2);
        ctx.fill();
      },
    });
  }

  const spin = motor === "rotary" ? 28 : 20;
  const drawProp = (cx: number, cy: number, cz: number, radius: number, blades: number, hurt = 0) => {
    const hub = P(cx, cy, cz);
    const pulse = Math.sin(time * 19 + cx * 0.7);
    const wind = hurt >= 0.98 ? 0.08 : hurt > 0.5 && pulse > 0.25 ? 0.18 : Math.max(0.12, 1 - hurt * 0.62);
    const rate = spin * wind;
    surfs.push({
      depth: 78,
      draw: () => {
        if (simple) {
          const disc: Vec[] = [];
          for (let i = 0; i < 7; i++) {
            const a = (i / 7) * Math.PI * 2;
            disc.push(P(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, cz - 0.6));
          }
          fill(disc, "#1a1612");
          const cap: Vec[] = [];
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            cap.push(P(cx + Math.cos(a) * 1.6, cy + Math.sin(a) * 1.6, cz - 1.2));
          }
          fill(cap, paint.accent);
          return;
        }
        ctx.fillStyle = hurt > 0.45 ? "rgba(8,6,4,0.92)" : "rgba(18,16,12,0.9)";
        for (let i = 0; i < blades; i++) {
          const a = time * rate + (i * Math.PI * 2) / blades;
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          const px = -sa * 1.15;
          const py = ca * 1.15;
          const blade = [
            P(cx + ca * 2 + px, cy + sa * 2 + py, cz - 0.8),
            P(cx + ca * radius + px * 0.35, cy + sa * radius + py * 0.35, cz - 0.8),
            P(cx + ca * radius - px * 0.35, cy + sa * radius - py * 0.35, cz - 0.8),
            P(cx + ca * 2 - px, cy + sa * 2 - py, cz - 0.8),
          ];
          fill(blade, hurt > 0.55 ? "#0c0a08" : "#1a1612");
        }
        const cap: Vec[] = [];
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          cap.push(P(cx + Math.cos(a) * 2.1, cy + Math.sin(a) * 2.1, cz - 1.4));
        }
        fill(cap, hurt > 0.4 ? mix(paint.accent, -0.45) : paint.accent);
        if (hurt > 0.22) {
          ctx.fillStyle = `rgba(16,10,8,${0.25 + hurt * 0.45})`;
          ctx.beginPath();
          ctx.arc(hub.x, hub.y, 3.2 + hurt * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      },
    });
  };
  const drawPlume = (x: number, y: number, z: number, len: number, hurt = 0) => {
    const hot = motor === "ram" ? "#d5e6ea" : "#b5523a";
    const core = motor === "ram" ? "#f4f0e6" : "#e7d7a4";
    const flick = hurt > 0.45 ? 0.45 + Math.abs(Math.sin(time * 30 + x)) * 0.7 : 1;
    const reachLen = len * flick * (hurt >= 0.98 ? 0.15 : 1 - hurt * 0.35);
    const wob = Math.sin(time * 34 + x) * (1.1 + hurt * 2);
    const flameA = [P(x - 2.2, y, z), P(x + 2.2, y, z), P(x + wob, y, z + reachLen)];
    const flameB = [P(x, y - 2, z), P(x, y + 2.2, z), P(x, y + wob * 0.4, z + reachLen * 0.85)];
    surfs.push({
      depth: 74 + y,
      draw: () => {
        fill(flameA, hurt > 0.5 ? "#6a3a28" : hot);
        fill(flameB, core);
      },
    });
  };
  const drawBurn = (x: number, y: number, z: number, hurt: number) => {
    if (hurt < 0.62) return;
    const flick = 0.55 + Math.abs(Math.sin(time * 28 + x * 2)) * 0.55;
    const len = (2.4 + hurt * 5.5) * flick;
    const wob = Math.sin(time * 42 + y) * 1.1;
    const hot = [P(x - 1.5, y, z + 0.4), P(x + 1.5, y, z + 0.4), P(x + wob, y + 0.3, z + len)];
    const core = [P(x - 0.55, y, z + 0.6), P(x + 0.55, y, z + 0.6), P(x + wob * 0.3, y, z + len * 0.62)];
    surfs.push({
      depth: 86,
      draw: () => {
        fill(hot, "#e07a32");
        fill(core, "#f4f0e6");
      },
    });
  };

  const jet = motor === "turbo" || motor === "burner" || motor === "ram";
  const stations =
    count === 4
      ? [-0.64, -0.34, 0.34, 0.64].map((frac) => ({
          x: frac * reach,
          y: nacelleY,
          nose: nacelleZ - 18,
          aft: nacelleZ + 20,
        }))
      : count === 2
        ? [-1, 1].map((sign) => ({
            x: sign * boomX,
            y: boomY,
            nose: noseZ,
            aft: tailTip,
          }))
        : [{ x: 0, y: 0, nose: -bodyL - 0.4, aft: bodyL * 0.7 }];
  for (let si = 0; si < stations.length; si++) {
    const station = stations[si];
    const hurt = wounds?.engines[si] ?? 0;
    const pod = count > 1;
    const scale = count === 4 ? 0.72 : count === 2 ? 0.88 : 1;
    if (jet) {
      const len = (motor === "burner" ? 14 : motor === "ram" ? 10 : 7) * (count === 1 ? 1.15 : scale);
      if (hurt < 0.98) drawPlume(station.x, station.y, station.aft, len, hurt);
      drawBurn(station.x, station.y, station.aft - 1, hurt);
      continue;
    }
    const radius = (motor === "inline" ? 3.2 : motor === "radial" ? 5.6 : 4.6) * (pod ? 1 : 1.6) * (0.85 + scale * 0.2);
    if (motor === "radial" || motor === "rotary" || pod) {
      const face: Vec[] = [];
      const r = (pod ? 3.6 : motor === "radial" ? 6.4 : 5) * (count === 4 ? 0.85 : 1);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        face.push(P(station.x + Math.cos(a) * r, station.y + Math.sin(a) * r, station.nose + 0.8));
      }
      surfs.push({
        depth: 72,
        draw: () => fill(face, mix(paint.body, hurt > 0.35 ? -0.55 : -0.18), true),
      });
    }
    drawProp(station.x, station.y, station.nose - 0.6, pod ? 7.2 * scale + 3.4 : radius, motor === "radial" || count > 1 ? 3 : 2, hurt);
    drawBurn(station.x, station.y, station.nose + 1.2, hurt);
  }

  const wear = wounds?.wear ?? 0;
  if (!simple && wear > 0.1) {
    const n = Math.min(8, Math.ceil(wear * 8));
    for (let i = 0; i < n; i++) {
      const u = hash01(i + 2, 5, 17);
      const v = hash01(i + 2, 11, 17);
      const x = (u - 0.5) * reach * 1.05;
      const z = (v - 0.42) * bodyL * 1.35;
      const blob = P(x, 2.5, z);
      const rad = 1.15 + hash01(i, 1, 8) * (1.1 + wear * 2.2);
      const alpha = 0.22 + wear * 0.5;
      surfs.push({
        depth: 64 + i * 0.01,
        draw: () => {
          ctx.fillStyle = `rgba(16,10,8,${alpha})`;
          ctx.beginPath();
          ctx.ellipse(blob.x, blob.y, rad * (0.65 + u * 0.7), rad * 0.5, u * 4, 0, Math.PI * 2);
          ctx.fill();
          if (wear > 0.48 && i % 2 === 0) {
            ctx.strokeStyle = `rgba(10,8,6,${0.3 + wear * 0.4})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(blob.x - rad, blob.y - 0.4);
            ctx.lineTo(blob.x + rad * 0.35, blob.y + rad * 0.45);
            ctx.stroke();
          }
        },
      });
    }
    if (wear > 0.32) {
      const a = P(0.5, 2.6, -bodyL * 0.35);
      const b = P(1.1, 1.5, bodyL * 0.55);
      surfs.push({
        depth: 63,
        draw: () => {
          ctx.strokeStyle = `rgba(12,8,6,${0.2 + wear * 0.45})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        },
      });
    }
  }

  surfs.sort((a, b) => a.depth - b.depth);
  for (const surf of surfs) surf.draw();
}

export function drawCraft(
  ctx: CanvasRenderingContext2D,
  sil: Silhouette,
  x: number,
  y: number,
  yaw: number,
  scale: number,
  tone: Tone,
  time: number,
  look?: CraftLook,
) {
  const bank = look?.bank ?? 0;
  const mono = look?.mono ?? false;
  const book = mono ? MONO : LIVERY;
  const paint = look?.livery
    ? book[look.livery]
    : mono
      ? MONO[tone === "player" ? "linen" : tone === "boss" ? "night" : "olive"]
      : TONE[tone];
  const shape: WingShape =
    look?.wing ??
    (sil === "jet" ? "swept" : sil === "wing" ? "delta" : sil === "mono" ? "taper" : "straight");
  const span = look?.span ?? (sil === "fortress" || sil === "wing" ? 1.35 : sil === "jet" ? 0.92 : 1);
  const motor: EngineLook =
    look?.engine ??
    (sil === "jet" || sil === "wing" ? "burner" : sil === "fortress" ? "twin" : sil === "mono" ? "inline" : "rotary");
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-yaw);
  ctx.scale(scale, scale);
  ctx.lineJoin = "round";

  if (sil === "turret") {
    if (look?.battery === "flak") {
      ctx.fillStyle = "#4a4338";
      ctx.beginPath();
      ctx.ellipse(0, 8, 20, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(12,10,8,0.6)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = paint.body;
      ctx.fillRect(-8, -10, 4, 20);
      ctx.fillRect(4, -10, 4, 20);
      ctx.beginPath();
      ctx.arc(0, 6, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    ctx.fillStyle = "#5c5346";
    ctx.beginPath();
    ctx.arc(0, 4, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(12,10,8,0.55)";
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.fillStyle = paint.body;
    ctx.fillRect(-3, -16, 6, 22);
    ctx.beginPath();
    ctx.arc(0, 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const layout: EngineLayout =
    look?.layout ?? (sil === "fortress" ? "quad" : sil === "wing" ? "twin" : motor === "twin" ? "twin" : "single");
  const gunners = look?.gunners ?? (sil === "fortress" ? (["beams", "tail"] as const) : []);
  const simple = tone !== "player";
  const profile = look?.profile ?? "classic";
  paintSolid(ctx, sil, tone, time, bank, shape, span, motor, paint, look?.livery, layout, gunners, simple, look?.turret ?? 0, look?.turretHot ?? false, look?.wounds, mono, profile);
  ctx.restore();
}

function groundBase(theme: Theme, film: boolean) {
  if (film) {
    if (theme === "snow") return "#d2d2cc";
    if (theme === "desert") return "#b0aa9c";
    if (theme === "forest") return "#3c403c";
    if (theme === "mountain") return "#6a6864";
    if (theme === "roads") return "#5e5c58";
    if (theme === "sea") return "#2c3338";
    if (theme === "cloud") return "#d4d6d8";
    return "#7a7a74";
  }
  if (theme === "snow") return "#e4e0d6";
  if (theme === "desert") return "#c6a56c";
  if (theme === "forest") return "#243828";
  if (theme === "mountain") return "#6a6258";
  if (theme === "farmland") return "#6a7848";
  if (theme === "roads") return "#8a7450";
  if (theme === "sea") return "#1a4660";
  if (theme === "cloud") return "#c5d2dc";
  return "#738454";
}

function paintTerrain(ctx: CanvasRenderingContext2D, sim: Sim) {
  const theme = sim.biomes?.[0] ?? sim.theme;
  const film = sim.look === "biplane";
  setFilm(film);
  ctx.fillStyle = groundBase(theme, film);
  ctx.fillRect(0, 0, sim.w, sim.h);
  if (theme === "cloud") {
    const haze = ctx.createLinearGradient(0, 0, 0, sim.h);
    haze.addColorStop(0, film ? "#e4e4e2" : "#d5e0e8");
    haze.addColorStop(1, film ? "#8e9294" : "#8ea4b4");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, sim.w, sim.h);
  }
  const cell = 190;
  const yTop = sim.rail + sim.h * 0.7;
  const yBot = sim.rail - sim.h * 0.7;
  const ix0 = Math.floor((-sim.w * 0.7) / cell) - 1;
  const ix1 = Math.floor((sim.w * 0.7) / cell) + 1;
  const iy0 = Math.floor(yBot / cell) - 1;
  const iy1 = Math.floor(yTop / cell) + 1;
  for (let iy = iy0; iy <= iy1; iy++) {
    for (let ix = ix0; ix <= ix1; ix++) {
      const roll = hash01(ix, iy, sim.seed);
      const wx = ix * cell;
      const wy = iy * cell;
      const p = worldToScreen(sim, wx, wy + cell);
      const p2 = worldToScreen(sim, wx + cell, wy);
      const w = p2.x - p.x;
      const h = p2.y - p.y;
      if (w < 4 || h < 4) continue;
      paintGroundCell(ctx, theme, {
        x: p.x,
        y: p.y,
        w,
        h,
        cx: p.x + w / 2,
        cy: p.y + h / 2,
        ix,
        iy,
        seed: sim.seed,
        roll,
      }, sim.biomes);
    }
  }
  const sky =
    theme === "cloud" ? 0.55 : theme === "desert" ? 0.06 : theme === "snow" || theme === "mountain" ? 0.26 : 0.16;
  paintClouds(ctx, sim, sky);
}

function paintClouds(ctx: CanvasRenderingContext2D, sim: Sim, alpha: number) {
  const cell = 240;
  const rail = sim.rail * 0.38;
  const yTop = rail + sim.h;
  const yBot = rail - sim.h;
  const ix0 = Math.floor((-sim.w) / cell) - 1;
  const ix1 = Math.floor(sim.w / cell) + 1;
  const iy0 = Math.floor(yBot / cell) - 1;
  const iy1 = Math.floor(yTop / cell) + 1;
  for (let iy = iy0; iy <= iy1; iy++) {
    for (let ix = ix0; ix <= ix1; ix++) {
      const roll = hash01(ix + 19, iy - 7, sim.seed + 3);
      if (roll < 0.45) continue;
      const wx = ix * cell + 40;
      const wy = iy * cell;
      const x = sim.w / 2 + wx + sim.shakeX;
      const y = sim.h * 0.52 - (wy - rail) + sim.shakeY;
      paintSkyCloud(ctx, x, y, variantIndex("cloud", ix, iy, sim.seed), roll, alpha);
    }
  }
}

function paintWorld(ctx: CanvasRenderingContext2D, sim: Sim) {
  const flip = sim.turn > 0.05 && sim.turn < Math.PI - 0.05;
  if (flip) {
    ctx.save();
    ctx.translate(sim.w / 2, sim.h * 0.52);
    ctx.scale(Math.cos(sim.turn), 1);
    ctx.translate(-sim.w / 2, -sim.h * 0.52);
  }
  paintTerrain(ctx, sim);
  const order = [...sim.enemies].sort((a, b) => b.y - a.y);
  for (const e of order) paintEnemy(ctx, sim, e);
  for (const p of sim.particles) {
    const s = worldToScreen(sim, p.x, p.y);
    const t = Math.max(0, p.life / p.max);
    if (p.kind === "ring") {
      ctx.strokeStyle = `rgba(244,240,230,${t})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, p.r + (1 - t) * 28, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.globalAlpha = t;
      ctx.fillStyle = p.kind === "fire" ? "#e07a32" : p.kind === "smoke" ? "rgba(40,36,30,0.55)" : "#f4f0e6";
      ctx.beginPath();
      const grow = p.kind === "smoke" ? 1 + (1 - t) * 0.85 : 1;
      ctx.arc(s.x, s.y, p.r * grow, 0, Math.PI * 2);
      ctx.fill();
      if (p.kind === "fire") {
        ctx.fillStyle = "#f4f0e6";
        ctx.beginPath();
        ctx.arc(s.x, s.y, p.r * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }
  for (const b of sim.beams) {
    const fade = b.max > 0 ? b.life / b.max : 0;
    paintBeam(ctx, worldToScreen(sim, b.x0, b.y0), worldToScreen(sim, b.x1, b.y1), b.width, fade);
  }
  for (const arc of sim.arcs) {
    const frames = arc.frames;
    if (!frames.length) continue;
    const frame = frames[Math.floor(sim.time * 28) % frames.length];
    const fade = arc.max > 0 ? arc.life / arc.max : 0;
    const strobe = Math.sin(sim.time * 62) > 0 ? 1 : 0.55;
    const screenBolts = frame.map((bolt) => ({
      rank: bolt.rank,
      pts: bolt.pts.map((pt) => worldToScreen(sim, pt.x, pt.y)),
    }));
    paintLightning(ctx, screenBolts, fade, strobe);
  }
  for (const b of sim.bullets) {
    const s = worldToScreen(sim, b.x, b.y);
    const trail = b.kind === "rocket" || b.kind === "missile" ? b.trail.map((pt) => worldToScreen(sim, pt.x, pt.y)) : [];
    paintProjectile(ctx, s.x, s.y, b.vx, b.vy, b.kind, b.caliber, trail, sim.time, b.friendly);
  }
  const p = sim.player;
  if (sim.mode !== "debrief" || p.hp > 0) {
    const s = worldToScreen(sim, p.x, p.y);
    ctx.save();
    if (p.hurt > 0) ctx.globalAlpha = 0.55;
    drawCraft(ctx, p.sil, s.x, s.y, p.yaw, p.scale, "player", sim.time, playerLook(sim));
    ctx.restore();
    if (p.iframes > 0 && sim.mode === "fly") {
      ctx.strokeStyle = "rgba(198,161,91,0.8)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(s.x, s.y, p.r + 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (sim.sight && sim.mode === "fly") {
    const s = worldToScreen(sim, sim.sight.x, sim.sight.y);
    ctx.strokeStyle = sim.sight.locked ? "rgba(247,244,238,0.95)" : "rgba(247,244,238,0.35)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(s.x, s.y, sim.sight.locked ? 12 : 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s.x - 18, s.y);
    ctx.lineTo(s.x - 8, s.y);
    ctx.moveTo(s.x + 8, s.y);
    ctx.lineTo(s.x + 18, s.y);
    ctx.moveTo(s.x, s.y - 18);
    ctx.lineTo(s.x, s.y - 8);
    ctx.moveTo(s.x, s.y + 8);
    ctx.lineTo(s.x, s.y + 18);
    ctx.stroke();
  }
  for (const f of sim.floaters) {
    const s = worldToScreen(sim, f.x, f.y - (0.8 - f.life) * 30);
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = "#f4f0e6";
    ctx.font = "600 14px 'Source Sans 3', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(f.text, s.x, s.y);
    ctx.globalAlpha = 1;
  }
  if (flip) ctx.restore();
}

function playerLook(sim: Sim): CraftLook {
  const bank = (sim.reduce ? 0.45 : 1) * sim.player.bank;
  const d = sim.derived;
  const engines = (sim.player.parts ?? [])
    .filter((part) => part.kind === "engine")
    .map((part) => (part.maxHp > 0 ? 1 - Math.max(0, part.hp) / part.maxHp : 0));
  const wound = (mount: string) => {
    const part = (sim.player.parts ?? []).find((p) => p.mount === mount);
    if (!part || part.maxHp <= 0) return 0;
    return 1 - Math.max(0, part.hp) / part.maxHp;
  };
  const wear = sim.player.maxHp > 0 ? 1 - Math.max(0, sim.player.hp) / sim.player.maxHp : 0;
  const wounds: CraftWounds = {
    wear,
    engines,
    dorsal: wound("dorsal"),
    beamL: wound("beamL"),
    beamR: wound("beamR"),
    tail: wound("tail"),
  };
  if (!d) return { bank, wing: "straight", span: 1, engine: "rotary", livery: "linen", layout: "single", wounds, profile: "classic", mono: sim.look === "biplane" };
  return {
    bank,
    wing: d.wings.shape,
    span: d.wings.span,
    engine: d.engine.look,
    livery: d.frame.livery,
    layout: frameLayout(d.frame),
    gunners: frameGunners(d.frame),
    turret: sim.gunner,
    turretHot: sim.gunnerFlash > 0,
    wounds,
    profile: d.frame.profile ?? "classic",
    mono: sim.look === "biplane",
  };
}

type TexName = "fabric" | "steel" | "wood" | "stone" | "earth";

const TEX_URL: Record<TexName, string> = {
  fabric: "/textures/airship-fabric.jpg",
  steel: "/textures/hull-steel.jpg",
  wood: "/textures/deck-wood.jpg",
  stone: "/textures/fort-stone.jpg",
  earth: "/textures/courtyard-earth.jpg",
};

const texImg: Partial<Record<TexName, HTMLImageElement>> = {};

function bossTex(name: TexName) {
  if (typeof Image === "undefined") return null;
  let img = texImg[name];
  if (!img) {
    img = new Image();
    img.decoding = "async";
    img.src = TEX_URL[name];
    texImg[name] = img;
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

type Axis = {
  x: number;
  y: number;
  ux: number;
  uy: number;
  px: number;
  py: number;
  len: number;
  ang: number;
};

function makeAxis(a: { x: number; y: number }, b: { x: number; y: number }): Axis {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: a.x, y: a.y, ux: dx / len, uy: dy / len, px: -dy / len, py: dx / len, len, ang: Math.atan2(dy, dx) };
}

function along(ax: Axis, t: number, w: number) {
  return {
    x: ax.x + ax.ux * ax.len * t + ax.px * w,
    y: ax.y + ax.uy * ax.len * t + ax.py * w,
  };
}

function fillMaterial(
  ctx: CanvasRenderingContext2D,
  name: TexName,
  fallback: string,
  trace: () => void,
  ax: number,
  ay: number,
  cover: number,
  rotation: number,
  shade?: () => void,
) {
  ctx.save();
  ctx.beginPath();
  trace();
  ctx.clip();
  const img = bossTex(name);
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(rotation);
  if (img) ctx.drawImage(img, -cover / 2, -cover / 2, cover, cover);
  else {
    ctx.fillStyle = fallback;
    ctx.fillRect(-cover / 2, -cover / 2, cover, cover);
  }
  ctx.restore();
  if (shade) shade();
  ctx.restore();
}

function strokeShape(ctx: CanvasRenderingContext2D, trace: () => void, width: number, color: string) {
  ctx.beginPath();
  trace();
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function traceLocalRound(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function scorch(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const g = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
  g.addColorStop(0, "rgba(18,10,8,0.9)");
  g.addColorStop(0.45, "rgba(48,28,16,0.55)");
  g.addColorStop(1, "rgba(48,28,16,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function gunCup(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, ang: number) {
  fillMaterial(
    ctx,
    "steel",
    "#3a4046",
    () => ctx.arc(x, y, r, 0, Math.PI * 2),
    x,
    y,
    r * 5.5,
    ang,
  );
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(16,14,12,0.8)";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(12,10,8,0.55)";
  ctx.fill();
}

function gunBarrel(ctx: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, len: number, thick: number, twin: boolean) {
  const dist = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(-dy, dx);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const offs = twin ? [-thick * 0.7, thick * 0.7] : [0];
  for (const off of offs) {
    ctx.fillStyle = "#241e1a";
    ctx.fillRect(rStart(len), off - thick / 2, len, thick);
    ctx.fillStyle = "#4a4036";
    ctx.fillRect(len * 0.15, off - thick / 2, len * 0.7, thick);
    ctx.fillStyle = "#14110e";
    ctx.fillRect(len - 2, off - thick / 2 - 1.2, 5, thick + 2.4);
  }
  ctx.restore();
}

function rStart(len: number) {
  return Math.max(4, len * 0.12);
}

function paintSetpiece(ctx: CanvasRenderingContext2D, sim: Sim, e: Enemy) {
  const parts = e.parts ?? [];
  const enginesAlive = parts.some((part) => part.kind === "engine" && part.alive);
  let aim = 0;
  if (e.setpiece === "blimp") {
    const nose = worldToScreen(sim, e.x, e.y - 140);
    const tail = worldToScreen(sim, e.x, e.y + 160);
    const ax = makeAxis(nose, tail);
    aim = ax.ang;
    paintBlimp(ctx, ax);
  } else if (e.setpiece === "dreadnought") {
    const bow = worldToScreen(sim, e.x, e.y - 150);
    const stern = worldToScreen(sim, e.x, e.y + 140);
    const ax = makeAxis(bow, stern);
    aim = ax.ang;
    paintDreadnought(ctx, ax);
  } else {
    paintFortress(ctx, sim, e);
  }
  for (const part of parts) {
    const s = worldToScreen(sim, e.x + part.ox, e.y + part.oy);
    if (!part.alive) {
      scorch(ctx, s.x, s.y, part.r * 1.25);
      continue;
    }
    if (part.kind === "engine") {
      const hub = worldToScreen(sim, e.x, e.y);
      ctx.strokeStyle = "rgba(36,30,24,0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(hub.x + (s.x - hub.x) * 0.55, hub.y + (s.y - hub.y) * 0.55);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
      fillMaterial(
        ctx,
        "steel",
        "#2c3136",
        () => ctx.ellipse(s.x, s.y, 18, 10, aim, 0, Math.PI * 2),
        s.x,
        s.y,
        70,
        aim,
      );
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(sim.time * 18 + part.ox);
      ctx.strokeStyle = "rgba(18,14,12,0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(16, 0);
      ctx.moveTo(0, -7);
      ctx.lineTo(0, 7);
      ctx.stroke();
      ctx.fillStyle = "#c6a15b";
      ctx.beginPath();
      ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (part.kind === "turret") {
      const dx = sim.player.x - (e.x + part.ox);
      const dy = sim.player.y - (e.y + part.oy);
      const naval = e.setpiece === "dreadnought";
      const fort = e.setpiece === "fortress";
      if (fort) {
        fillMaterial(
          ctx,
          "stone",
          "#6d5c48",
          () => ctx.arc(s.x, s.y, 24, 0, Math.PI * 2),
          s.x,
          s.y,
          120,
          0,
        );
        ctx.beginPath();
        ctx.arc(s.x, s.y, 24, 0, Math.PI * 2);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(28,22,16,0.85)";
        ctx.stroke();
      }
      gunCup(ctx, s.x, s.y, naval ? 15 : fort ? 11 : 9, aim);
      gunBarrel(ctx, s.x, s.y, dx, dy, naval ? 26 : 16, naval ? 3.4 : 2.4, naval);
    } else if (part.kind === "super") {
      if (part.id === "funnel") {
        fillMaterial(
          ctx,
          "steel",
          "#2a3036",
          () => ctx.ellipse(s.x, s.y, 13, 18, aim, 0, Math.PI * 2),
          s.x,
          s.y,
          90,
          aim,
        );
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(aim);
        ctx.fillStyle = "#14110e";
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(aim);
        fillMaterial(
          ctx,
          "steel",
          "#2a3036",
          () => traceLocalRound(ctx, -24, -15, 48, 30, 4),
          0,
          0,
          150,
          0,
        );
        ctx.fillStyle = "rgba(198,214,220,0.8)";
        for (let i = -1; i <= 1; i++) ctx.fillRect(i * 13 - 3, -3, 6, 6);
        ctx.restore();
      }
    } else if (e.setpiece === "fortress") {
      fillMaterial(
        ctx,
        "stone",
        "#5c4e40",
        () => ctx.rect(s.x - 32, s.y - 32, 64, 64),
        s.x,
        s.y,
        160,
        0,
      );
      fillMaterial(
        ctx,
        "wood",
        "#5a4636",
        () => ctx.rect(s.x - 24, s.y - 24, 48, 48),
        s.x,
        s.y,
        110,
        -Math.PI / 2,
      );
      ctx.strokeStyle = "rgba(24,16,10,0.75)";
      ctx.lineWidth = 2;
      ctx.strokeRect(s.x - 32, s.y - 32, 64, 64);
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - 24);
      ctx.lineTo(s.x, s.y + 24);
      ctx.stroke();
    } else {
      const exposed = part.sealed && !enginesAlive;
      const glow = exposed ? 0.55 + Math.sin(sim.time * 9) * 0.25 : 0;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(aim);
      fillMaterial(
        ctx,
        exposed ? "steel" : "wood",
        exposed ? "#6a4034" : "#4a3c30",
        () => traceLocalRound(ctx, -22, -13, 44, 26, 5),
        0,
        0,
        130,
        -Math.PI / 2,
      );
      ctx.fillStyle = exposed ? `rgba(226,120,48,${0.55 + glow * 0.4})` : "rgba(120,156,170,0.85)";
      ctx.fillRect(-12, -4, 24, 8);
      if (exposed) {
        ctx.fillStyle = `rgba(181,82,58,${0.28 + glow * 0.25})`;
        ctx.fillRect(-22, -13, 44, 26);
      }
      ctx.restore();
    }
  }
  if (e.flash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.45, e.flash * 3);
    ctx.fillStyle = "#fff6ea";
    if (e.setpiece === "fortress") {
      const s = worldToScreen(sim, e.x, e.y);
      ctx.fillRect(s.x - 100, s.y - 100, 200, 200);
    } else {
      const s = worldToScreen(sim, e.x, e.y);
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, 70, 130, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function paintBlimp(ctx: CanvasRenderingContext2D, ax: Axis) {
  const beam = 112;
  const mid = along(ax, 0.5, 0);
  const cover = Math.hypot(ax.len, beam * 2) * 1.55;
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.beginPath();
  ctx.ellipse(mid.x + 16, mid.y + 20, ax.len * 0.46, beam * 0.82, ax.ang, 0, Math.PI * 2);
  ctx.fill();
  const bag = () => ctx.ellipse(mid.x, mid.y, ax.len / 2, beam, ax.ang, 0, Math.PI * 2);
  fillMaterial(ctx, "fabric", "#d5d0c4", bag, mid.x, mid.y, cover, ax.ang, () => {
    const left = along(ax, 0.5, -beam);
    const right = along(ax, 0.5, beam);
    const g = ctx.createLinearGradient(left.x, left.y, right.x, right.y);
    g.addColorStop(0, "rgba(20,24,28,0.42)");
    g.addColorStop(0.38, "rgba(255,255,255,0.2)");
    g.addColorStop(1, "rgba(20,24,28,0.38)");
    ctx.fillStyle = g;
    ctx.fillRect(mid.x - ax.len, mid.y - ax.len, ax.len * 2, ax.len * 2);
    const nose = along(ax, 0, 0);
    const tail = along(ax, 1, 0);
    const g2 = ctx.createLinearGradient(nose.x, nose.y, tail.x, tail.y);
    g2.addColorStop(0, "rgba(16,18,20,0.28)");
    g2.addColorStop(0.12, "rgba(0,0,0,0)");
    g2.addColorStop(0.82, "rgba(0,0,0,0)");
    g2.addColorStop(1, "rgba(16,18,20,0.32)");
    ctx.fillStyle = g2;
    ctx.fillRect(mid.x - ax.len, mid.y - ax.len, ax.len * 2, ax.len * 2);
    ctx.strokeStyle = "rgba(48,56,60,0.35)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 8; i++) {
      const a = along(ax, i / 9, -beam);
      const b = along(ax, i / 9, beam);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    const seamA = along(ax, 0.04, 0);
    const seamB = along(ax, 0.96, 0);
    ctx.beginPath();
    ctx.moveTo(seamA.x, seamA.y);
    ctx.lineTo(seamB.x, seamB.y);
    ctx.stroke();
  });
  strokeShape(ctx, bag, 2, "rgba(36,40,44,0.55)");
  const fin = along(ax, 0.96, 0);
  ctx.save();
  ctx.translate(fin.x, fin.y);
  ctx.rotate(ax.ang);
  fillMaterial(
    ctx,
    "fabric",
    "#b7b3a8",
    () => {
      ctx.moveTo(-8, 20);
      ctx.lineTo(18, 24);
      ctx.lineTo(26, 96);
      ctx.lineTo(4, 100);
      ctx.lineTo(-12, 28);
      ctx.closePath();
      ctx.moveTo(-8, -20);
      ctx.lineTo(18, -24);
      ctx.lineTo(26, -96);
      ctx.lineTo(4, -100);
      ctx.lineTo(-12, -28);
      ctx.closePath();
    },
    10,
    0,
    180,
    0,
    () => {
      ctx.fillStyle = "rgba(20,24,28,0.12)";
      ctx.fillRect(-20, -110, 60, 220);
    },
  );
  ctx.restore();
  const cap = along(ax, 0.045, 0);
  fillMaterial(
    ctx,
    "steel",
    "#3c444c",
    () => ctx.ellipse(cap.x, cap.y, 16, beam * 0.34, ax.ang, 0, Math.PI * 2),
    cap.x,
    cap.y,
    80,
    ax.ang,
  );
  const cabin = along(ax, 0.52, 0);
  ctx.strokeStyle = "rgba(42,36,30,0.4)";
  ctx.lineWidth = 1;
  for (const w of [-78, -40, 40, 78]) {
    const p = along(ax, 0.52, w);
    ctx.beginPath();
    ctx.moveTo(cabin.x, cabin.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
}

function traceHull(ctx: CanvasRenderingContext2D, ax: Axis, beam: number) {
  const profile: [number, number][] = [
    [0, 0],
    [0.05, 0.16],
    [0.12, 0.42],
    [0.22, 0.74],
    [0.38, 1],
    [0.66, 1],
    [0.82, 0.9],
    [0.93, 0.7],
    [1, 0.42],
  ];
  const pts = profile.map(([t, k]) => along(ax, t, k * beam));
  for (let i = profile.length - 2; i >= 0; i--) pts.push(along(ax, profile[i][0], -profile[i][1] * beam));
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
}

function paintDreadnought(ctx: CanvasRenderingContext2D, ax: Axis) {
  const beam = 58;
  const mid = along(ax, 0.5, 0);
  const cover = Math.hypot(ax.len, beam * 2) * 1.25;
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  traceHull(ctx, { ...ax, x: ax.x + 12, y: ax.y + 16 }, beam);
  ctx.fill();
  ctx.strokeStyle = "rgba(214,232,236,0.38)";
  ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    const a = along(ax, -0.01, side * 6);
    const c = along(ax, 0.22, side * (beam + 26));
    const d = along(ax, 0.62, side * (beam + 10));
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(c.x, c.y, d.x, d.y);
    ctx.stroke();
  }
  const hull = () => traceHull(ctx, ax, beam);
  fillMaterial(ctx, "steel", "#3c4650", hull, mid.x, mid.y, cover, ax.ang, () => {
    const left = along(ax, 0.5, -beam);
    const right = along(ax, 0.5, beam);
    const g = ctx.createLinearGradient(left.x, left.y, right.x, right.y);
    g.addColorStop(0, "rgba(8,10,14,0.35)");
    g.addColorStop(0.5, "rgba(255,255,255,0.08)");
    g.addColorStop(1, "rgba(8,10,14,0.4)");
    ctx.fillStyle = g;
    ctx.fillRect(mid.x - ax.len, mid.y - ax.len, ax.len * 2, ax.len * 2);
  });
  strokeShape(ctx, hull, 5, "rgba(10,14,18,0.8)");
  const deck = () => traceHull(ctx, ax, beam * 0.62);
  fillMaterial(ctx, "wood", "#5c4a3a", deck, mid.x, mid.y, cover * 0.85, ax.ang - Math.PI / 2);
  strokeShape(ctx, deck, 1.5, "rgba(28,20,14,0.55)");
}

function paintFortress(ctx: CanvasRenderingContext2D, sim: Sim, e: Enemy) {
  const s = worldToScreen(sim, e.x, e.y);
  const o = 100;
  const inn = 72;
  ctx.fillStyle = "rgba(0,0,0,0.24)";
  ctx.fillRect(s.x - o + 12, s.y - o + 16, o * 2, o * 2);
  fillMaterial(
    ctx,
    "earth",
    "#8b7a52",
    () => ctx.rect(s.x - o - 18, s.y - o - 14, o * 2 + 36, o * 2 + 32),
    s.x,
    s.y,
    340,
    0,
  );
  fillMaterial(
    ctx,
    "stone",
    "#6d5c48",
    () => ctx.rect(s.x - o, s.y - o, o * 2, o * 2),
    s.x,
    s.y,
    280,
    0,
    () => {
      const g = ctx.createLinearGradient(s.x - o, s.y, s.x + o, s.y);
      g.addColorStop(0, "rgba(20,16,12,0.22)");
      g.addColorStop(0.4, "rgba(255,255,255,0.05)");
      g.addColorStop(1, "rgba(20,16,12,0.18)");
      ctx.fillStyle = g;
      ctx.fillRect(s.x - o, s.y - o, o * 2, o * 2);
    },
  );
  fillMaterial(
    ctx,
    "earth",
    "#7a6848",
    () => ctx.rect(s.x - inn, s.y - inn, inn * 2, inn * 2),
    s.x,
    s.y,
    220,
    0.15,
  );
  ctx.fillStyle = "rgba(36,28,20,0.78)";
  const step = 22;
  for (let i = -o + 16; i < o - 16; i += step) {
    ctx.fillRect(s.x + i, s.y - o, 8, 10);
    ctx.fillRect(s.x + i, s.y + o - 10, 8, 10);
    ctx.fillRect(s.x - o, s.y + i, 10, 8);
    ctx.fillRect(s.x + o - 10, s.y + i, 10, 8);
  }
  ctx.fillStyle = "#16120e";
  ctx.fillRect(s.x - 12, s.y + inn - 4, 24, o - inn + 4);
  ctx.strokeStyle = "rgba(90,70,48,0.9)";
  ctx.lineWidth = 3;
  ctx.strokeRect(s.x - 12, s.y + o - 16, 24, 10);
  ctx.strokeStyle = "rgba(28,22,16,0.85)";
  ctx.lineWidth = 4;
  ctx.strokeRect(s.x - o, s.y - o, o * 2, o * 2);
  ctx.lineWidth = 3;
  ctx.strokeRect(s.x - inn, s.y - inn, inn * 2, inn * 2);
}

function biplaneFoe(e: Enemy): { sil?: Silhouette; look: CraftLook } {
  const a = hash01(e.id, 4, 11);
  const b = hash01(e.id, 9, 2);
  if (e.boss) {
    return {
      look: {
        mono: true,
        livery: "night",
        profile: "classic",
        wing: "straight",
        span: 1.08,
        engine: "rotary",
        layout: "single",
      },
    };
  }
  if (e.kind === "turret") {
    return { look: { mono: true, livery: a > 0.5 ? "night" : "bare", profile: "classic" } };
  }
  if (e.kind === "bomber") {
    return {
      look: {
        mono: true,
        livery: a > 0.55 ? "dazzle" : "linen",
        profile: b > 0.45 ? "giant" : "box",
        wing: "straight",
        span: 1.22 + a * 0.2,
        engine: "rotary",
        layout: "quad",
        gunners: ["beams", "tail"],
      },
    };
  }
  if (e.kind === "scout") {
    return {
      look: {
        mono: true,
        livery: b > 0.5 ? "bare" : "linen",
        profile: "stubby",
        wing: a > 0.5 ? "clip" : "straight",
        span: 0.72 + b * 0.1,
        engine: "rotary",
        layout: "single",
      },
    };
  }
  const profiles: AirProfile[] = ["classic", "hump", "racer", "sesqui"];
  const livers: Livery[] = ["night", "olive", "stripe", "bare"];
  const wings: WingShape[] = ["straight", "gull", "taper", "clip"];
  const tri = a > 0.78;
  return {
    sil: tri ? "triplane" : undefined,
    look: {
      mono: true,
      livery: livers[Math.floor(a * 4) % 4],
      profile: tri ? "hump" : profiles[Math.floor(b * 4) % 4],
      wing: wings[Math.floor((a + b) * 4) % 4],
      span: 0.88 + b * 0.22,
      engine: a > 0.62 ? "inline" : "rotary",
      layout: "single",
      gunners: b > 0.84 ? ["dorsal"] : [],
    },
  };
}

function paintEnemy(ctx: CanvasRenderingContext2D, sim: Sim, e: Enemy) {
  if (!e.alive) return;
  if (e.setpiece) {
    paintSetpiece(ctx, sim, e);
    return;
  }
  const s = worldToScreen(sim, e.x, e.y);
  const face = Math.PI - Math.max(-0.4, Math.min(0.4, e.vx * 0.0025));
  const bank = Math.max(-0.9, Math.min(0.9, e.vx / 160));
  const foe = sim.look === "biplane" && !e.setpiece ? biplaneFoe(e) : null;
  const drawScale = e.scale * (foe && !e.boss ? 0.88 + hash01(e.id, 5, 5) * 0.26 : 1);
  drawCraft(ctx, foe?.sil ?? e.sil, s.x, s.y, e.boss ? Math.PI + Math.sin(sim.time * 0.8) * 0.18 : face, drawScale, e.boss ? "boss" : "enemy", sim.time, {
    bank: e.boss ? Math.sin(sim.time * 1.1) * 0.55 : bank,
    ...foe?.look,
    battery: e.battery,
  });
  if (e.flash > 0) {
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, e.r + 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (e.hp < e.maxHp && !e.boss) {
    const w = 28;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(s.x - w / 2, s.y - 28 * e.scale, w, 3);
    ctx.fillStyle = "#f4f0e6";
    ctx.fillRect(s.x - w / 2, s.y - 28 * e.scale, w * Math.max(0, e.hp / e.maxHp), 3);
  }
}

/** Grain, hairs, and dust. Biplane is silver stock. Prop war is the same dirt, in color. */
function paintFilmStock(
  ctx: CanvasRenderingContext2D,
  era: Era,
  time: number,
  w: number,
  h: number,
  reduce: boolean,
) {
  if (reduce) return;
  const color = era === "single";
  const tile = color ? coarseGrainTile() : noiseTile();
  const grain = era === "biplane" ? 0.2 : color ? 0.72 : 0.045;
  if (grain > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = color ? "overlay" : "source-over";
    ctx.globalAlpha = grain;
    const ox = Math.floor(time * (color ? 36 : 48)) % 160;
    const oy = Math.floor(time * (color ? 22 : 31)) % 160;
    const pattern = ctx.createPattern(tile, "repeat");
    if (pattern) {
      ctx.fillStyle = pattern;
      ctx.translate(ox, oy);
      ctx.fillRect(-ox, -oy, w + 160, h + 160);
    }
    ctx.restore();
  }
  if (!color && era !== "biplane") return;
  const tick = Math.floor(time * (color ? 3 : 5));
  const hairs = color ? 3 + (tick % 2) : 2 + (Math.floor(time * 3) % 2);
  ctx.save();
  ctx.lineWidth = color ? 1.35 : 1;
  for (let i = 0; i < hairs; i++) {
    const x = hash01(tick, i, 9) * w;
    const lean = (color ? 10 : 6) + hash01(tick, i, 4) * (color ? 28 : 18);
    ctx.strokeStyle = color
      ? i % 2 === 0
        ? "rgba(255,246,230,0.5)"
        : "rgba(22,14,8,0.4)"
      : "rgba(255,255,255,0.18)";
    ctx.beginPath();
    ctx.moveTo(x, hash01(tick, i, 2) * h * 0.2);
    ctx.lineTo(x + lean, h * (0.55 + hash01(i, tick, 6) * 0.45));
    ctx.stroke();
  }
  if (color) {
    const bucket = Math.floor(time * 2);
    for (let i = 0; i < 22; i++) {
      const u = hash01(bucket, i, 11);
      const v = hash01(i, bucket, 13);
      const big = i % 6 === 0;
      ctx.fillStyle = i % 3 === 0 ? "rgba(18,12,8,0.55)" : "rgba(255,248,232,0.5)";
      const s = big ? 3.4 : 1.8;
      ctx.beginPath();
      ctx.arc(u * w, v * h, s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Phone-safe aged dye. Hue stays. The print just goes warm and a little thin. */
function colorFilmBlit(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  try {
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = "#c4a06a";
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = "#8d6240";
    ctx.fillRect(0, 0, width, height);
  } catch {
    /* blend unsupported; grain still carries the stock */
  }
  ctx.restore();
}

let hudInk = "#ebe4d6";

function hudText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  align: CanvasTextAlign,
  font: string,
) {
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = align;
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(8,6,4,0.7)";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = hudInk;
  ctx.fillText(text, x, y);
}

function paintOverlay(ctx: CanvasRenderingContext2D, sim: Sim) {
  hudInk = sim.look === "biplane" ? "#e4e4e2" : "#ebe4d6";
  const g = ctx.createRadialGradient(sim.w / 2, sim.h / 2, sim.w * 0.2, sim.w / 2, sim.h / 2, sim.w * 0.72);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, sim.look === "biplane" ? "rgba(0,0,0,0.55)" : sim.look === "single" ? "rgba(42,28,16,0.46)" : "rgba(0,0,0,0.38)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, sim.w, sim.h);

  paintFilmStock(ctx, sim.look, sim.time, sim.w, sim.h, sim.reduce);
  if (sim.flash > 0) {
    const flash = sim.look === "biplane" ? `rgba(255,255,255,${sim.flash * 0.28})` : `rgba(181,82,58,${sim.flash * 0.35})`;
    ctx.fillStyle = flash;
    ctx.fillRect(0, 0, sim.w, sim.h);
  }
  if (sim.mode === "attract") return;

  const display = "'Oswald', 'Arial Narrow', sans-serif";
  const sans = "'Source Sans 3', 'Segoe UI', sans-serif";
  hudText(ctx, String(sim.score).padStart(6, "0"), 16, 28, 18, "left", display);
  hudText(
    ctx,
    sim.era === "biplane" ? "BIPLANE" : sim.era === "single" ? "SINGLE ENGINE" : "JET",
    92,
    28,
    16,
    "left",
    display,
  );
  const hpT = sim.player.maxHp > 0 ? Math.max(0, sim.player.hp / sim.player.maxHp) : 0;
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(16, 40, 120, 6);
  ctx.fillStyle = sim.look === "biplane" ? (hpT < 0.35 ? "#f4f0e6" : "#c8c8c2") : hpT < 0.35 ? "#b5523a" : "#c6a15b";
  ctx.fillRect(16, 40, 120 * hpT, 6);
  const hurtLine = sim.mode === "fly" ? damageLine(sim) : "";
  if (hurtLine) hudText(ctx, hurtLine.toUpperCase(), 16, 62, 12, "left", sans);
  const guns = sim.guns.map((g) => g.weapon.name).join("  ·  ");
  if (guns) hudText(ctx, guns, 16, hurtLine ? 78 : 64, 12, "left", sans);
  const boss = sim.enemies.find((e) => e.boss && e.alive);
  if (boss) {
    const label = sim.bossName || BOSSES[sim.era].name;
    hudText(ctx, label.toUpperCase(), sim.w / 2, 86, 16, "center", display);
    const bw = Math.min(240, sim.w - 48);
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(sim.w / 2 - bw / 2, 94, bw, 6);
    ctx.fillStyle = sim.look === "biplane" ? "#f4f0e6" : "#b5523a";
    ctx.fillRect(sim.w / 2 - bw / 2, 94, bw * Math.max(0, boss.hp / boss.maxHp), 6);
    if (boss.parts) {
      const engines = boss.parts.filter((part) => part.kind === "engine");
      const turrets = boss.parts.filter((part) => part.kind === "turret");
      const supers = boss.parts.filter((part) => part.kind === "super");
      const hull = boss.parts.find((part) => part.kind === "hull");
      let hint = "";
      if (engines.some((part) => part.alive)) {
        hint = `Engines ${engines.filter((part) => part.alive).length}`;
      } else if (hull?.sealed && hull.alive) hint = "Hull exposed";
      else if (turrets.some((part) => part.alive)) hint = `Turrets ${turrets.filter((part) => part.alive).length}`;
      else if (supers.some((part) => part.alive)) hint = "Superstructure";
      else if (hull?.alive) hint = boss.setpiece === "fortress" ? "Keep" : "Hull";
      if (boss.setpiece === "fortress" && hint) hint = `${hint} · pass ${sim.pass}`;
      if (hint) hudText(ctx, hint.toUpperCase(), sim.w / 2, 116, 12, "center", sans);
    }
  }
  if (sim.mode === "fly") {
    hudText(ctx, sim.pilotCall.toUpperCase(), 16, sim.h - 168, 14, "left", display);
    hudText(ctx, sim.sight?.locked ? "SIGHT LOCK" : "SIGHT SEEK", 16, sim.h - 148, 12, "left", sans);
  }
  if (sim.banner && sim.banner.t > 0) {
    const a = Math.min(1, sim.banner.t);
    ctx.globalAlpha = a;
    hudText(ctx, sim.banner.text.toUpperCase(), sim.w / 2, sim.h * 0.36, 28, "center", display);
    hudText(ctx, sim.banner.sub, sim.w / 2, sim.h * 0.36 + 22, 14, "center", sans);
    ctx.globalAlpha = 1;
  }
}

function useCanvasFilter() {
  if (typeof window === "undefined") return false;
  const narrow = window.innerWidth < 760;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  return !narrow && !coarse;
}

function applyGrade(ctx: CanvasRenderingContext2D, era: Era) {
  if (!useCanvasFilter()) return false;
  try {
    ctx.filter = grade(era);
    return true;
  } catch {
    return false;
  }
}

function clearGrade(ctx: CanvasRenderingContext2D, applied: boolean) {
  if (!applied) return;
  try {
    ctx.filter = "none";
  } catch {
    /* setter unsupported; the next frame builds a fresh buffer */
  }
}

/** Phone WebKit dies if ctx.filter is touched. `color` keeps the picture's shade and drops the hue. */
function gradeBlit(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  try {
    ctx.globalCompositeOperation = "color";
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, width, height);
  } catch {
    /* blend mode unsupported; the plate stays as painted */
  }
  ctx.restore();
}

export function draw(canvas: HTMLCanvasElement, sim: Sim) {
  if (!buffer || buffer.width !== canvas.width || buffer.height !== canvas.height) {
    buffer = document.createElement("canvas");
    buffer.width = canvas.width;
    buffer.height = canvas.height;
  }
  const wctx = buffer.getContext("2d");
  const ctx = canvas.getContext("2d");
  if (!wctx || !ctx) return;
  wctx.setTransform(sim.dpr, 0, 0, sim.dpr, 0, 0);
  wctx.clearRect(0, 0, sim.w, sim.h);
  paintWorld(wctx, sim);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const graded = applyGrade(ctx, sim.look);
  ctx.drawImage(buffer, 0, 0);
  clearGrade(ctx, graded);
  if (!graded && sim.look === "biplane") gradeBlit(ctx, canvas.width, canvas.height);
  if (!graded && sim.look === "single") colorFilmBlit(ctx, canvas.width, canvas.height);
  ctx.setTransform(sim.dpr, 0, 0, sim.dpr, 0, 0);
  paintOverlay(ctx, sim);
}

export function paintPreview(canvas: HTMLCanvasElement, save: Save, time: number) {
  const dpr = Math.min(window.innerWidth < 760 ? 1 : 1.5, window.devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (w < 2 || h < 2) return;
  const bw = Math.floor(w * dpr);
  const bh = Math.floor(h * dpr);
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const d = derive(save);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#171410";
  ctx.fillRect(0, 0, w, h);
  const graded = applyGrade(ctx, save.loadout.era);
  const sil = frameSilhouette(d.frame);
  const scale = d.frame.size === "small" ? 1.35 : d.frame.airframe === "bomber" ? 1.55 : d.frame.size === "large" ? 1.7 : 1.5;
  drawCraft(ctx, sil, w / 2, h / 2 + 6, -Math.sin(time * 1.35) * 0.28, scale, "player", time, {
    bank: Math.sin(time * 1.35) * 0.95,
    wing: d.wings.shape,
    span: d.wings.span,
    engine: d.engine.look,
    livery: d.frame.livery,
    layout: frameLayout(d.frame),
    gunners: frameGunners(d.frame),
    turret: frameGunners(d.frame).includes("dorsal") ? Math.sin(time * 0.85) * (Math.PI / 2) : 0,
    profile: d.frame.profile ?? "classic",
    mono: save.loadout.era === "biplane",
  });
  clearGrade(ctx, graded);
  if (!graded && save.loadout.era === "biplane") gradeBlit(ctx, w, h);
  if (!graded && save.loadout.era === "single") colorFilmBlit(ctx, w, h);
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  paintFilmStock(ctx, save.loadout.era, time, w, h, reduce);
}
