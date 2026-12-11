import type { Caliber, WeaponKind } from "./data";

export interface Pt {
  x: number;
  y: number;
}

export interface Bolt {
  pts: Pt[];
  /** 0 trunk, 1 fork, 2 twig */
  rank: number;
}

function jag(ax: number, ay: number, bx: number, by: number, steps: number, amp: number): Pt[] {
  const pts: Pt[] = [{ x: ax, y: ay }];
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const n = Math.max(2, steps);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const envelope = Math.sin(t * Math.PI);
    const wobble = (Math.random() - 0.5) * 2 * amp * envelope;
    pts.push({ x: ax + dx * t + nx * wobble, y: ay + dy * t + ny * wobble });
  }
  pts.push({ x: bx, y: by });
  return pts;
}

/** One discharge from A to B: a jagged trunk, side forks, and a crackle at the hit. */
export function forkSegment(ax: number, ay: number, bx: number, by: number, heavy: boolean): Bolt[] {
  const len = Math.hypot(bx - ax, by - ay) || 1;
  const amp = Math.min(heavy ? 38 : 24, Math.max(10, len * 0.18));
  const steps = Math.max(4, Math.min(heavy ? 10 : 8, Math.round(len / 42)));
  const main = jag(ax, ay, bx, by, steps, amp);
  const bolts: Bolt[] = [{ pts: main, rank: 0 }];
  const forks = heavy ? 2 : 1;
  const base = Math.atan2(by - ay, bx - ax);
  for (let f = 0; f < forks; f++) {
    const i = 1 + Math.floor(Math.random() * Math.max(1, main.length - 3));
    const origin = main[Math.min(i, main.length - 2)];
    const side = f % 2 === 0 ? 1 : -1;
    const ang = base + side * (0.5 + Math.random() * 0.7);
    const reach = Math.max(16, Math.min(heavy ? 96 : 62, len * (0.22 + Math.random() * 0.2)));
    const ex = origin.x + Math.cos(ang) * reach;
    const ey = origin.y + Math.sin(ang) * reach;
    const branch = jag(origin.x, origin.y, ex, ey, heavy ? 5 : 4, amp * 0.45);
    bolts.push({ pts: branch, rank: 1 });
    if (Math.random() < (heavy ? 0.75 : 0.45)) {
      const j = 1 + Math.floor(Math.random() * Math.max(1, branch.length - 2));
      const o = branch[Math.min(j, branch.length - 1)];
      const ang2 = ang + side * (0.55 + Math.random() * 0.55);
      const reach2 = 12 + Math.random() * (heavy ? 28 : 18);
      bolts.push({
        pts: jag(o.x, o.y, o.x + Math.cos(ang2) * reach2, o.y + Math.sin(ang2) * reach2, 3, 7),
        rank: 2,
      });
    }
  }
  const hit = main[main.length - 1];
  const cracks = heavy ? 3 : 2;
  for (let k = 0; k < cracks; k++) {
    const ang = base + (k - (cracks - 1) / 2) * 0.7 + (Math.random() - 0.5) * 0.4;
    const reach = 8 + Math.random() * (heavy ? 20 : 14);
    bolts.push({
      pts: jag(hit.x, hit.y, hit.x + Math.cos(ang) * reach, hit.y + Math.sin(ang) * reach, 3, 5),
      rank: 2,
    });
  }
  return bolts;
}

/** Two shapes of the same strike, so the bolt can jump between them. */
export function buildLightning(pts: Pt[], heavy: boolean): Bolt[][] {
  const build = () => {
    const all: Bolt[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      all.push(...forkSegment(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, heavy));
    }
    return all;
  };
  if (pts.length < 2) return [];
  return [build(), build()];
}

export function beamWidth(caliber: Caliber) {
  if (caliber === "heavy") return 5;
  if (caliber === "medium") return 3.6;
  return 2.3;
}

function strokePts(ctx: CanvasRenderingContext2D, pts: Pt[], color: string, width: number) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** Straight, even shaft. No jag, no fork. */
export function paintBeam(ctx: CanvasRenderingContext2D, a: Pt, b: Pt, width: number, fade: number) {
  const alpha = Math.max(0, Math.min(1, fade));
  if (alpha <= 0) return;
  ctx.save();
  ctx.lineCap = "butt";
  ctx.lineJoin = "miter";
  ctx.globalAlpha = 0.22 * alpha;
  ctx.strokeStyle = "#f3ead2";
  ctx.lineWidth = width * 3.4;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.globalAlpha = 0.8 * alpha;
  ctx.strokeStyle = "#fff8ea";
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = Math.max(1, width * 0.34);
  ctx.stroke();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(a.x, a.y, width * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(b.x, b.y, width * 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Jagged trunk plus forks. `bolts` are already in screen space. */
export function paintLightning(ctx: CanvasRenderingContext2D, bolts: Bolt[], fade: number, strobe: number) {
  const alpha = Math.max(0, Math.min(1, fade)) * strobe;
  if (alpha <= 0 || !bolts.length) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const bolt of bolts) {
    const sheath = bolt.rank === 0 ? 6.2 : bolt.rank === 1 ? 3.4 : 1.8;
    const core = bolt.rank === 0 ? 1.8 : bolt.rank === 1 ? 1.15 : 0.75;
    const rankAlpha = bolt.rank === 0 ? 1 : bolt.rank === 1 ? 0.82 : 0.62;
    strokePts(ctx, bolt.pts, `rgba(150, 190, 255, ${0.38 * alpha * rankAlpha})`, sheath);
    strokePts(ctx, bolt.pts, `rgba(246, 250, 255, ${alpha * rankAlpha})`, core);
  }
  ctx.restore();
}

function rankOf(caliber: Caliber) {
  return caliber === "heavy" ? 2 : caliber === "medium" ? 1 : 0;
}

interface ShellSpec {
  len: number;
  girth: number;
  sleek: number;
  tracer: number;
}

function shellSpec(kind: WeaponKind, caliber: Caliber): ShellSpec {
  const rank = rankOf(caliber);
  if (kind === "shotgun") return { len: 0, girth: 2.8 + rank * 0.75, sleek: 0, tracer: 0 };
  if (kind === "rifle") return { len: 22 + rank * 4, girth: 1.85 + rank * 0.32, sleek: 0.96, tracer: 16 + rank * 4 };
  if (kind === "cannon") return { len: 16 + rank * 3.4, girth: 4.2 + rank * 1.4, sleek: 0.46, tracer: 2 };
  return { len: 9 + rank * 2.2, girth: 3.2 + rank * 0.6, sleek: 0.16, tracer: 5 };
}

interface StoreSpec {
  len: number;
  girth: number;
  flame: number;
  flameGirth: number;
  trailWidth: number;
}

function storeSpec(kind: WeaponKind, caliber: Caliber): StoreSpec {
  const rank = rankOf(caliber);
  if (kind === "rocket") {
    return {
      len: 18 + rank * 4,
      girth: 5.2 + rank * 1.55,
      flame: 12 + rank * 3,
      flameGirth: 3.8 + rank * 0.95,
      trailWidth: 1.4,
    };
  }
  return {
    len: 24 + rank * 3,
    girth: 2.35 + rank * 0.4,
    flame: 15 + rank * 2,
    flameGirth: 1.35 + rank * 0.18,
    trailWidth: 0.95,
  };
}

function forward(vx: number, vy: number) {
  const sp = Math.hypot(vx, vy);
  if (sp < 1e-3) return { fx: 0, fy: -1, px: -1, py: 0 };
  const fx = vx / sp;
  const fy = -vy / sp;
  return { fx, fy, px: -fy, py: fx };
}

/** vx/vy are world velocity (screen up is -vy). Trail points are already on screen, oldest first. */
export function paintProjectile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  vy: number,
  kind: WeaponKind,
  caliber: Caliber,
  trail: Pt[],
  time: number,
  friendly: boolean,
) {
  if (kind === "rocket" || kind === "missile") {
    paintStore(ctx, x, y, vx, vy, kind, caliber, trail, time);
    return;
  }
  paintShell(ctx, x, y, vx, vy, kind, caliber, friendly);
}

function paintStore(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  vy: number,
  kind: WeaponKind,
  caliber: Caliber,
  trail: Pt[],
  time: number,
) {
  const spec = storeSpec(kind, caliber);
  const { fx, fy, px, py } = forward(vx, vy);
  const at = (along: number, side: number) => ({
    x: x + fx * along + px * side,
    y: y + fy * along + py * side,
  });
  const tail = -spec.len * 0.5;
  const nose = spec.len * 0.5;
  const tailPt = at(tail, 0);
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (trail.length) {
    const pts = trail.concat([tailPt]);
    for (let i = 1; i < pts.length; i++) {
      const t = i / (pts.length - 1);
      ctx.strokeStyle = `rgba(228, 224, 214, ${0.12 + t * 0.55})`;
      ctx.lineWidth = spec.trailWidth;
      ctx.beginPath();
      ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
      ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
    }
  }
  const flick = 0.7 + 0.3 * Math.abs(Math.sin(time * 38 + x * 0.07 + y * 0.03));
  const flameLen = spec.flame * flick;
  const tip = at(tail - flameLen, 0);
  const fl = at(tail - 0.5, -spec.flameGirth);
  const fr = at(tail - 0.5, spec.flameGirth);
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.lineTo(fl.x, fl.y);
  ctx.lineTo(fr.x, fr.y);
  ctx.closePath();
  ctx.fillStyle = kind === "rocket" ? "#ff5a14" : "#ffb04a";
  ctx.fill();
  const tip2 = at(tail - flameLen * 0.55, 0);
  const cl = at(tail - 0.5, -spec.flameGirth * 0.38);
  const cr = at(tail - 0.5, spec.flameGirth * 0.38);
  ctx.beginPath();
  ctx.moveTo(tip2.x, tip2.y);
  ctx.lineTo(cl.x, cl.y);
  ctx.lineTo(cr.x, cr.y);
  ctx.closePath();
  ctx.fillStyle = "#fff6df";
  ctx.fill();

  const g = spec.girth * 0.5;
  const shoulder = kind === "missile" ? nose - spec.len * 0.2 : nose - spec.len * 0.36;
  const n = at(nose, 0);
  const sr = at(shoulder, g);
  const sl = at(shoulder, -g);
  const tr = at(tail, g * (kind === "missile" ? 0.82 : 0.96));
  const tl = at(tail, -g * (kind === "missile" ? 0.82 : 0.96));
  ctx.beginPath();
  ctx.moveTo(n.x, n.y);
  ctx.lineTo(sr.x, sr.y);
  ctx.lineTo(tr.x, tr.y);
  ctx.lineTo(tl.x, tl.y);
  ctx.lineTo(sl.x, sl.y);
  ctx.closePath();
  ctx.fillStyle = kind === "rocket" ? "#c2b49a" : "#ece6da";
  ctx.fill();
  ctx.strokeStyle = "rgba(18, 14, 10, 0.75)";
  ctx.lineWidth = 1;
  ctx.stroke();
  const fin = kind === "rocket" ? g * 1.7 : g * 1.35;
  const root = tail + spec.len * 0.16;
  ctx.fillStyle = "#7c7366";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    const a = at(root, side * g * 0.7);
    const c = at(tail + 0.5, side * (g + fin));
    const d = at(tail - 0.4, side * g * 0.3);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintShell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  vy: number,
  kind: WeaponKind,
  caliber: Caliber,
  friendly: boolean,
) {
  const spec = shellSpec(kind, caliber);
  const { fx, fy, px, py } = forward(vx, vy);
  const at = (along: number, side: number) => ({
    x: x + fx * along + px * side,
    y: y + fy * along + py * side,
  });
  ctx.save();
  if (kind === "shotgun") {
    ctx.beginPath();
    ctx.arc(x, y, spec.girth, 0, Math.PI * 2);
    ctx.fillStyle = friendly ? "#f7f4ee" : "#140e0c";
    ctx.fill();
    ctx.strokeStyle = friendly ? "rgba(20,16,12,0.55)" : "#f4f0e6";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (spec.tracer > 0 && friendly) {
    const tail = at(-spec.len * 0.5, 0);
    const back = at(-spec.len * 0.5 - spec.tracer, 0);
    ctx.strokeStyle = kind === "rifle" ? "rgba(255,252,245,0.7)" : "rgba(247,244,238,0.45)";
    ctx.lineWidth = kind === "rifle" ? 1 : 1.25;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(back.x, back.y);
    ctx.lineTo(tail.x, tail.y);
    ctx.stroke();
  }
  const nose = spec.len * 0.5;
  const tail = -spec.len * 0.5;
  const g = spec.girth * 0.5;
  const point = spec.len * (0.16 + spec.sleek * 0.62);
  const shoulder = nose - point;
  const tailG = g * (1 - spec.sleek * 0.12);
  const n = at(nose, 0);
  const sr = at(shoulder, g);
  const sl = at(shoulder, -g);
  const tr = at(tail, tailG);
  const tl = at(tail, -tailG);
  ctx.beginPath();
  ctx.moveTo(n.x, n.y);
  ctx.lineTo(sr.x, sr.y);
  ctx.lineTo(tr.x, tr.y);
  ctx.lineTo(tl.x, tl.y);
  ctx.lineTo(sl.x, sl.y);
  ctx.closePath();
  if (!friendly) {
    ctx.fillStyle = "#140e0c";
    ctx.fill();
    ctx.strokeStyle = "#f4f0e6";
    ctx.lineWidth = 1.15;
    ctx.stroke();
  } else if (kind === "cannon") {
    ctx.fillStyle = "#d7d0c2";
    ctx.fill();
    ctx.strokeStyle = "rgba(20,16,12,0.7)";
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (kind === "rifle") {
    ctx.fillStyle = "#f6f1e6";
    ctx.fill();
    ctx.strokeStyle = "rgba(20,16,12,0.55)";
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    ctx.fillStyle = "#f7f4ee";
    ctx.fill();
    ctx.strokeStyle = "rgba(20,16,12,0.45)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (friendly && kind === "cannon") {
    const bandA = at(tail + spec.len * 0.22, tailG * 0.92);
    const bandB = at(tail + spec.len * 0.22, -tailG * 0.92);
    const bandC = at(tail + spec.len * 0.38, -g);
    const bandD = at(tail + spec.len * 0.38, g);
    ctx.beginPath();
    ctx.moveTo(bandA.x, bandA.y);
    ctx.lineTo(bandD.x, bandD.y);
    ctx.lineTo(bandC.x, bandC.y);
    ctx.lineTo(bandB.x, bandB.y);
    ctx.closePath();
    ctx.fillStyle = "#6e6558";
    ctx.fill();
  }
  ctx.restore();
}
