import type { Theme } from "./data";
import { hash01 } from "./math";

/** One ground cell in screen space. The generator fills these from the rail. */
export interface GroundCell {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  ix: number;
  iy: number;
  seed: number;
  /** 0..1 feature roll. Decides copse vs road vs empty field, not which drawing. */
  roll: number;
}

export const GROUND_VARIANTS = {
  field: ["meadow", "plowed", "fallow", "ditch"],
  wood: ["copse", "pine", "hedge", "orchard"],
  road: ["dirt", "lane", "paved", "junction"],
  farm: ["cottage", "barn", "chapel", "hamlet"],
  swell: ["swell", "chop", "foam", "cross"],
  island: ["turf", "rock", "sandbar", "wooded"],
  vessel: ["coaster", "lugger", "destroyer", "barge"],
  deck: ["puff", "stratus", "cumulus", "anvil"],
  cloud: ["bank", "streak", "puffs", "thunder"],
  snow: ["drift", "crust", "ribs", "scrub"],
  desert: ["dune", "pan", "scrub", "wadi"],
  forest: ["thicket", "pine", "canopy", "glade"],
  mountain: ["scree", "ridge", "strata", "boulders"],
} as const;

export type GroundKind = keyof typeof GROUND_VARIANTS;

const SALT: Record<GroundKind, number> = {
  field: 5,
  wood: 17,
  road: 21,
  farm: 33,
  swell: 41,
  island: 53,
  vessel: 67,
  deck: 71,
  cloud: 29,
  snow: 83,
  desert: 89,
  forest: 97,
  mountain: 103,
};

export function variantCount(kind: GroundKind) {
  return GROUND_VARIANTS[kind].length;
}

export function variantIndex(kind: GroundKind, ix: number, iy: number, seed: number) {
  const n = variantCount(kind);
  return Math.floor(hash01(ix, iy, seed + SALT[kind]) * n) % n;
}

export function variantName(kind: GroundKind, index: number) {
  const list = GROUND_VARIANTS[kind];
  return list[((index % list.length) + list.length) % list.length];
}

type Painter = (ctx: CanvasRenderingContext2D, cell: GroundCell) => void;

let film = false;

/** Biplane sorties paint the country in value, not hue. */
export function setFilm(on: boolean) {
  film = on;
}

function parseColor(input: string) {
  const hex = input.trim();
  if (hex[0] === "#") {
    const h = hex.slice(1);
    const n =
      h.length === 3
        ? h.split("").map((c) => parseInt(c + c, 16))
        : [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    if (n.some((v) => Number.isNaN(v))) return null;
    return { r: n[0], g: n[1], b: n[2], a: 1 };
  }
  const m = hex.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!m) return null;
  return { r: +m[1], g: +m[2], b: +m[3], a: m[4] != null ? +m[4] : 1 };
}

function filmGray(input: string) {
  const c = parseColor(input);
  if (!c) return input;
  const y = (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
  let v = y;
  if (c.g > c.r + 8 && y < 0.42) v = y * 0.48;
  else if (c.g > c.r + 8) v = 0.36 + (y - 0.35) * 0.9;
  else if (c.r > c.g + 12 && y > 0.4) v = Math.min(1, 0.8 + (y - 0.4) * 0.35);
  else if (c.r > c.g + 8) v = y * 0.7;
  v = Math.max(0, Math.min(1, v));
  const n = Math.round(v * 255);
  return `rgba(${n},${n},${n},${c.a})`;
}

function asFilm(ctx: CanvasRenderingContext2D): CanvasRenderingContext2D {
  if (!film) return ctx;
  return new Proxy(ctx, {
    get(target, prop) {
      const v = Reflect.get(target, prop, target);
      return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(target) : v;
    },
    set(target, prop, value) {
      if ((prop === "fillStyle" || prop === "strokeStyle") && typeof value === "string") {
        Reflect.set(target, prop, filmGray(value), target);
        return true;
      }
      Reflect.set(target, prop, value, target);
      return true;
    },
  });
}

function jitter(cell: GroundCell, salt: number) {
  return {
    x: (hash01(cell.ix + salt, cell.iy, cell.seed + 2) - 0.5) * cell.w * 0.28,
    y: (hash01(cell.ix, cell.iy + salt, cell.seed + 3) - 0.5) * cell.h * 0.28,
  };
}

function axis(cell: GroundCell) {
  return hash01(Math.floor(cell.ix / 2), Math.floor(cell.iy / 2), cell.seed + 21) > 0.5;
}

function meadow(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const greens = film
    ? ["#d8d8d0", "#8c8c84", "#b4b4aa", "#5c5c56"]
    : ["#6a7a48", "#7d8b56", "#5e6c42", "#4f6544"];
  const i = Math.floor(hash01(cell.ix, cell.iy, cell.seed + 8) * greens.length) % greens.length;
  ctx.globalAlpha = film ? 0.94 : 0.55;
  ctx.fillStyle = greens[i];
  ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
}

function plowed(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  ctx.globalAlpha = film ? 0.96 : 0.78;
  ctx.fillStyle = film ? "#3e3c38" : "#6a5136";
  ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = film ? "rgba(18,16,14,0.7)" : "rgba(36,24,14,0.4)";
  ctx.lineWidth = 2;
  const gap = 16;
  const y0 = Math.ceil(cell.y / gap) * gap;
  for (let y = y0; y < cell.y + cell.h; y += gap) {
    ctx.beginPath();
    ctx.moveTo(cell.x + 3, y);
    ctx.lineTo(cell.x + cell.w - 3, y + 1.5);
    ctx.stroke();
  }
}

function fallow(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  ctx.globalAlpha = film ? 0.96 : 0.62;
  ctx.fillStyle = film ? "#e4e2da" : "#8d7b56";
  ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
  ctx.globalAlpha = 1;
  ctx.fillStyle = film ? "rgba(40,38,34,0.75)" : "rgba(70,58,36,0.7)";
  for (let i = 0; i < 8; i++) {
    const u = hash01(cell.ix + i * 3, cell.iy, cell.seed + 9);
    const v = hash01(cell.ix, cell.iy + i * 5, cell.seed + 9);
    ctx.fillRect(cell.x + 8 + u * (cell.w - 20), cell.y + 8 + v * (cell.h - 20), 4, 2);
  }
}

function ditch(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  ctx.globalAlpha = film ? 0.96 : 0.66;
  ctx.fillStyle = film ? "#2a2e2c" : "#3e5a46";
  ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = film ? "rgba(12,14,16,0.85)" : "rgba(22,64,86,0.7)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cell.x, cell.y + cell.h * 0.28);
  ctx.bezierCurveTo(cell.cx - 20, cell.cy - 10, cell.cx + 16, cell.cy + 18, cell.x + cell.w, cell.y + cell.h * 0.62);
  ctx.stroke();
  ctx.strokeStyle = "rgba(196,186,150,0.45)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#2a4030";
  for (let i = 0; i < 5; i++) {
    const t = (i + 0.5) / 5;
    const x = cell.x + cell.w * t;
    const y = cell.y + cell.h * (0.28 + t * 0.34);
    ctx.fillRect(x, y - 7, 2, 6);
  }
}

function copse(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 1);
  ctx.fillStyle = film ? "#141816" : "#24382c";
  ctx.beginPath();
  ctx.ellipse(cell.cx + j.x, cell.cy + j.y, 26 + cell.roll * 18, 16 + cell.roll * 6, cell.roll * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = film ? "#0c0e0c" : "#1a2c22";
  ctx.beginPath();
  ctx.ellipse(cell.cx + j.x - 10, cell.cy + j.y - 3, 12, 8, 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function pine(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 2);
  const base = cell.cy + j.y + 12;
  for (let i = 0; i < 5; i++) {
    const x = cell.cx + j.x + (i - 2) * 11;
    const ht = 18 + (i % 2) * 10;
    ctx.fillStyle = film ? (i % 2 ? "#101412" : "#1c221e") : i % 2 ? "#1c3228" : "#2c4a36";
    ctx.beginPath();
    ctx.moveTo(x, base - ht);
    ctx.lineTo(x + 7, base);
    ctx.lineTo(x - 7, base);
    ctx.closePath();
    ctx.fill();
  }
}

function hedge(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const vertical = axis(cell);
  ctx.fillStyle = film ? "#121614" : "#1e3226";
  if (vertical) ctx.fillRect(cell.cx - 7, cell.y + 8, 14, cell.h - 16);
  else ctx.fillRect(cell.x + 8, cell.cy - 7, cell.w - 16, 14);
  ctx.fillStyle = film ? "#2a302c" : "#3a5a34";
  const n = 6;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    if (vertical) {
      ctx.beginPath();
      ctx.arc(cell.cx, cell.y + 8 + t * (cell.h - 16), 6, 0, Math.PI * 2);
    } else {
      ctx.beginPath();
      ctx.arc(cell.x + 8 + t * (cell.w - 16), cell.cy, 6, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

function orchard(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 4);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = cell.cx + j.x + (col - 1) * 16;
      const y = cell.cy + j.y + (row - 1) * 14;
      ctx.fillStyle = "#6b5344";
      ctx.fillRect(x - 1, y, 2, 6);
      ctx.fillStyle = "#3d5c38";
      ctx.beginPath();
      ctx.arc(x, y - 3, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function band(ctx: CanvasRenderingContext2D, cell: GroundCell, vertical: boolean, breadth: number, color: string) {
  ctx.fillStyle = color;
  if (vertical) ctx.fillRect(cell.cx - breadth / 2, cell.y, breadth, cell.h);
  else ctx.fillRect(cell.x, cell.cy - breadth / 2, cell.w, breadth);
}

function verge(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  ctx.globalAlpha = 1;
  ctx.fillStyle = film ? "#6e6a62" : "#8d7b56";
  ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
}

function dirt(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  verge(ctx, cell);
  band(ctx, cell, axis(cell), 16, film ? "#4a4844" : "#c6b48a");
}

function lane(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const vertical = axis(cell);
  verge(ctx, cell);
  band(ctx, cell, vertical, 26, film ? "#3a3a36" : "#2a4030");
  band(ctx, cell, vertical, 12, film ? "#5a5854" : "#c6b48a");
}

function paved(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const vertical = axis(cell);
  verge(ctx, cell);
  band(ctx, cell, vertical, 18, film ? "#2e2e2c" : "#5a564c");
  ctx.fillStyle = "rgba(232,224,200,0.75)";
  if (vertical) {
    for (let y = cell.y + 6; y < cell.y + cell.h - 6; y += 18) ctx.fillRect(cell.cx - 1, y, 2, 8);
  } else {
    for (let x = cell.x + 6; x < cell.x + cell.w - 6; x += 18) ctx.fillRect(x, cell.cy - 1, 8, 2);
  }
}

function junction(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  verge(ctx, cell);
  ctx.fillStyle = film ? "#3e3e3a" : "#b7a078";
  ctx.fillRect(cell.x, cell.cy - 9, cell.w, 18);
  ctx.fillRect(cell.cx - 9, cell.y, 18, cell.h);
  ctx.fillStyle = "#8c734c";
  ctx.fillRect(cell.cx - 9, cell.cy - 9, 18, 18);
}

function cottage(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 6);
  const x = cell.cx + j.x;
  const y = cell.cy + j.y;
  ctx.fillStyle = "#6b5344";
  ctx.fillRect(x - 11, y - 7, 22, 16);
  ctx.fillStyle = "#3e342c";
  ctx.fillRect(x - 13, y - 12, 26, 6);
  ctx.fillStyle = "#c6b48a";
  ctx.fillRect(x - 2, y + 2, 5, 7);
}

function barn(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 7);
  const x = cell.cx + j.x;
  const y = cell.cy + j.y;
  ctx.fillStyle = "#7a3a32";
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 4);
  ctx.lineTo(x, y - 16);
  ctx.lineTo(x + 20, y - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#6b5344";
  ctx.fillRect(x - 18, y - 4, 36, 18);
  ctx.fillStyle = "#2a2118";
  ctx.fillRect(x - 5, y + 2, 10, 12);
}

function chapel(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 8);
  const x = cell.cx + j.x;
  const y = cell.cy + j.y;
  ctx.fillStyle = "#d9d0c0";
  ctx.fillRect(x - 8, y - 6, 16, 22);
  ctx.fillStyle = "#3e342c";
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 6);
  ctx.lineTo(x, y - 14);
  ctx.lineTo(x + 10, y - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 2, y - 26, 4, 14);
  ctx.fillRect(x - 5, y - 24, 10, 3);
  ctx.fillStyle = "#6b5344";
  ctx.fillRect(x - 3, y + 8, 6, 8);
}

function hamlet(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const spots = [
    [-16, 4],
    [6, -8],
    [14, 10],
  ];
  for (const [dx, dy] of spots) {
    const x = cell.cx + dx;
    const y = cell.cy + dy;
    ctx.fillStyle = "#6b5344";
    ctx.fillRect(x - 7, y - 4, 14, 10);
    ctx.fillStyle = dx < 0 ? "#7a3a32" : "#3e342c";
    ctx.fillRect(x - 8, y - 8, 16, 4);
  }
}

function swell(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  ctx.strokeStyle = "rgba(214,232,236,0.28)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cell.x + 8, cell.cy);
  ctx.bezierCurveTo(cell.cx - 24, cell.cy - 8, cell.cx + 12, cell.cy + 8, cell.x + cell.w - 8, cell.cy);
  ctx.stroke();
}

function chop(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  ctx.strokeStyle = "rgba(214,232,236,0.34)";
  ctx.lineWidth = 1.25;
  for (let i = 0; i < 3; i++) {
    const y = cell.y + cell.h * (0.28 + i * 0.22);
    const x = cell.x + 18 + i * 12;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 18, y - 6, x + 36, y + 1);
    ctx.stroke();
  }
}

function foam(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  ctx.strokeStyle = "rgba(186,214,220,0.25)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cell.x + 10, cell.cy + 2);
  ctx.quadraticCurveTo(cell.cx, cell.cy - 12, cell.x + cell.w - 12, cell.cy + 1);
  ctx.stroke();
  ctx.strokeStyle = "rgba(244,248,250,0.75)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function crossSea(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  ctx.strokeStyle = "rgba(214,232,236,0.3)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cell.x + 6, cell.cy - 8);
  ctx.quadraticCurveTo(cell.cx, cell.cy + 6, cell.x + cell.w - 6, cell.cy - 4);
  ctx.moveTo(cell.x + 10, cell.cy + 12);
  ctx.quadraticCurveTo(cell.cx + 8, cell.cy - 4, cell.x + cell.w - 14, cell.cy + 10);
  ctx.stroke();
}

function turf(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 3);
  ctx.fillStyle = "#6d7c4e";
  ctx.beginPath();
  ctx.ellipse(cell.cx + j.x, cell.cy + j.y, 36, 16, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5a6a40";
  ctx.beginPath();
  ctx.ellipse(cell.cx + j.x + 8, cell.cy + j.y - 2, 14, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
}

function rock(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 3);
  ctx.fillStyle = "#6a6258";
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - 0.5;
    const r = i % 2 ? 22 : 13;
    const x = cell.cx + j.x + Math.cos(a) * r;
    const y = cell.cy + j.y + Math.sin(a) * r * 0.55;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#4e4840";
  ctx.beginPath();
  ctx.ellipse(cell.cx + j.x - 4, cell.cy + j.y, 6, 3, 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function sandbar(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 3);
  ctx.fillStyle = "#d4c4a0";
  ctx.beginPath();
  ctx.ellipse(cell.cx + j.x, cell.cy + j.y, 42, 8, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,250,240,0.45)";
  ctx.beginPath();
  ctx.ellipse(cell.cx + j.x - 8, cell.cy + j.y - 1, 16, 3, -0.25, 0, Math.PI * 2);
  ctx.fill();
}

function woodedIsle(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 3);
  ctx.fillStyle = "#6d7c4e";
  ctx.beginPath();
  ctx.ellipse(cell.cx + j.x, cell.cy + j.y, 30, 14, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#24382c";
  for (const [dx, dy, r] of [
    [-8, -2, 8],
    [6, -4, 7],
    [0, 3, 6],
  ] as const) {
    ctx.beginPath();
    ctx.arc(cell.cx + j.x + dx, cell.cy + j.y + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function coaster(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 5);
  const x = cell.cx + j.x;
  const y = cell.cy + j.y;
  ctx.fillStyle = "#d9d3c5";
  ctx.fillRect(x - 16, y - 5, 32, 9);
  ctx.fillStyle = "#2c3338";
  ctx.fillRect(x - 4, y - 14, 6, 10);
  ctx.fillStyle = "#8a8478";
  ctx.fillRect(x + 6, y - 4, 6, 4);
}

function lugger(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 5);
  const x = cell.cx + j.x;
  const y = cell.cy + j.y;
  ctx.fillStyle = "#6b5344";
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 4);
  ctx.lineTo(x + 16, y + 3);
  ctx.lineTo(x + 12, y - 4);
  ctx.lineTo(x - 12, y - 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#2c241c";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - 2, y - 4);
  ctx.lineTo(x - 2, y - 20);
  ctx.stroke();
  ctx.fillStyle = "rgba(232,220,190,0.9)";
  ctx.beginPath();
  ctx.moveTo(x - 1, y - 18);
  ctx.lineTo(x + 12, y - 10);
  ctx.lineTo(x - 1, y - 6);
  ctx.closePath();
  ctx.fill();
}

function destroyer(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 5);
  const x = cell.cx + j.x;
  const y = cell.cy + j.y;
  ctx.fillStyle = "#3a4248";
  ctx.beginPath();
  ctx.moveTo(x - 28, y + 3);
  ctx.lineTo(x + 22, y + 4);
  ctx.lineTo(x + 30, y);
  ctx.lineTo(x + 22, y - 4);
  ctx.lineTo(x - 28, y - 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1c2228";
  ctx.fillRect(x - 8, y - 12, 4, 9);
  ctx.fillRect(x + 2, y - 14, 4, 11);
  ctx.strokeStyle = "rgba(230,240,244,0.45)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 30, y);
  ctx.lineTo(x + 44, y - 2);
  ctx.moveTo(x + 30, y);
  ctx.lineTo(x + 42, y + 3);
  ctx.stroke();
}

function barge(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const j = jitter(cell, 5);
  const x = cell.cx + j.x;
  const y = cell.cy + j.y;
  ctx.fillStyle = "#5c5346";
  ctx.fillRect(x - 24, y - 7, 48, 14);
  ctx.fillStyle = "#8b7352";
  ctx.fillRect(x - 16, y - 5, 10, 8);
  ctx.fillStyle = "#6b5344";
  ctx.fillRect(x - 2, y - 5, 10, 8);
  ctx.fillStyle = "#3e342c";
  ctx.fillRect(x + 12, y - 4, 8, 7);
}

function puff(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  const a = 0.18 + cell.roll * 0.28;
  ctx.fillStyle = `rgba(255,255,255,${a})`;
  ctx.beginPath();
  ctx.ellipse(cell.cx, cell.cy, 50 + cell.roll * 36, 18 + cell.roll * 8, cell.roll, 0, Math.PI * 2);
  ctx.fill();
}

function stratus(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  ctx.fillStyle = `rgba(255,255,255,${0.16 + cell.roll * 0.16})`;
  const h = 14 + cell.roll * 10;
  ctx.beginPath();
  ctx.ellipse(cell.cx, cell.cy, cell.w * 0.42, h, 0, 0, Math.PI * 2);
  ctx.fill();
}

function cumulus(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  ctx.fillStyle = `rgba(255,255,255,${0.22 + cell.roll * 0.25})`;
  ctx.beginPath();
  ctx.arc(cell.cx - 18, cell.cy + 4, 16, 0, Math.PI * 2);
  ctx.arc(cell.cx, cell.cy - 6, 22, 0, Math.PI * 2);
  ctx.arc(cell.cx + 20, cell.cy + 2, 14, 0, Math.PI * 2);
  ctx.fill();
}

function anvil(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  ctx.fillStyle = `rgba(236,240,244,${0.2 + cell.roll * 0.22})`;
  ctx.beginPath();
  ctx.ellipse(cell.cx, cell.cy - 8, 58, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(120,136,148,${0.18 + cell.roll * 0.12})`;
  ctx.beginPath();
  ctx.moveTo(cell.cx - 10, cell.cy - 4);
  ctx.lineTo(cell.cx + 12, cell.cy - 2);
  ctx.lineTo(cell.cx + 4, cell.cy + 28);
  ctx.lineTo(cell.cx - 6, cell.cy + 26);
  ctx.closePath();
  ctx.fill();
}

function cloudBank(ctx: CanvasRenderingContext2D, x: number, y: number, roll: number, alpha: number) {
  ctx.fillStyle = `rgba(255,255,255,${alpha + roll * 0.2})`;
  ctx.beginPath();
  ctx.ellipse(x, y, 70 + roll * 50, 22 + roll * 12, roll * 2, 0, Math.PI * 2);
  ctx.ellipse(x + 30, y + 6, 40, 16, 0, 0, Math.PI * 2);
  ctx.fill();
}

function cloudStreak(ctx: CanvasRenderingContext2D, x: number, y: number, roll: number, alpha: number) {
  ctx.fillStyle = `rgba(255,255,255,${alpha * 0.85 + roll * 0.12})`;
  ctx.beginPath();
  ctx.ellipse(x, y, 110 + roll * 40, 10 + roll * 6, -0.15, 0, Math.PI * 2);
  ctx.fill();
}

function cloudPuffs(ctx: CanvasRenderingContext2D, x: number, y: number, roll: number, alpha: number) {
  ctx.fillStyle = `rgba(255,255,255,${alpha + roll * 0.15})`;
  ctx.beginPath();
  ctx.arc(x - 28, y + 4, 16 + roll * 8, 0, Math.PI * 2);
  ctx.arc(x, y - 6, 22 + roll * 8, 0, Math.PI * 2);
  ctx.arc(x + 26, y + 2, 14 + roll * 6, 0, Math.PI * 2);
  ctx.fill();
}

function cloudThunder(ctx: CanvasRenderingContext2D, x: number, y: number, roll: number, alpha: number) {
  ctx.fillStyle = `rgba(255,255,255,${alpha + 0.08})`;
  ctx.beginPath();
  ctx.ellipse(x, y - 8, 78, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(90,104,116,${0.16 + roll * 0.1})`;
  ctx.beginPath();
  ctx.moveTo(x - 8, y);
  ctx.lineTo(x + 16, y + 2);
  ctx.lineTo(x + 4, y + 36);
  ctx.lineTo(x - 10, y + 30);
  ctx.closePath();
  ctx.fill();
}

function fillCell(ctx: CanvasRenderingContext2D, cell: GroundCell, color: string) {
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
}

function snowDrift(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  fillCell(ctx, cell, film ? "#e4e4e0" : "#efeae2");
  ctx.strokeStyle = film ? "rgba(90,90,86,0.45)" : "rgba(180,176,168,0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cell.x, cell.cy - 18);
  ctx.quadraticCurveTo(cell.cx, cell.cy - 28, cell.x + cell.w, cell.cy - 10);
  ctx.moveTo(cell.x, cell.cy + 16);
  ctx.quadraticCurveTo(cell.cx, cell.cy + 6, cell.x + cell.w, cell.cy + 22);
  ctx.stroke();
}

function snowCrust(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  fillCell(ctx, cell, film ? "#d4d4d0" : "#e2ddd4");
  ctx.strokeStyle = film ? "rgba(40,40,38,0.35)" : "rgba(90,96,104,0.45)";
  ctx.lineWidth = 1.25;
  const step = 28;
  for (let y = cell.y + 10; y < cell.y + cell.h; y += step) {
    ctx.beginPath();
    ctx.moveTo(cell.x + 6, y);
    ctx.lineTo(cell.cx, y + 8);
    ctx.lineTo(cell.x + cell.w - 6, y + 2);
    ctx.stroke();
  }
}

function snowRibs(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  fillCell(ctx, cell, film ? "#ecece8" : "#f3efe8");
  ctx.fillStyle = film ? "rgba(70,70,66,0.28)" : "rgba(150,158,166,0.35)";
  for (let y = cell.y + 8; y < cell.y + cell.h; y += 14) {
    ctx.fillRect(cell.x, y, cell.w, 3);
  }
}

function snowScrub(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  fillCell(ctx, cell, film ? "#d8d8d4" : "#e6e1d8");
  ctx.fillStyle = film ? "#2a2c2a" : "#3d4a3c";
  for (let i = 0; i < 7; i++) {
    const u = hash01(cell.ix + i, cell.iy, cell.seed + 4);
    const v = hash01(cell.ix, cell.iy + i, cell.seed + 6);
    ctx.fillRect(cell.x + 10 + u * (cell.w - 24), cell.y + 10 + v * (cell.h - 24), 7, 3);
  }
}

function dune(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  fillCell(ctx, cell, film ? "#c2bbae" : "#d2b072");
  ctx.fillStyle = film ? "rgba(70,66,58,0.28)" : "rgba(140,96,48,0.35)";
  ctx.beginPath();
  ctx.ellipse(cell.cx, cell.cy - 8, cell.w * 0.42, 16, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = film ? "rgba(40,38,34,0.2)" : "rgba(120,78,36,0.28)";
  ctx.beginPath();
  ctx.ellipse(cell.cx + 10, cell.cy + 18, cell.w * 0.36, 12, -0.15, 0, Math.PI * 2);
  ctx.fill();
}

function pan(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  fillCell(ctx, cell, film ? "#d0c8b8" : "#e4c98a");
  ctx.strokeStyle = film ? "rgba(40,36,30,0.4)" : "rgba(110,78,40,0.45)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cell.x + 12, cell.y + 16);
  ctx.lineTo(cell.cx, cell.cy);
  ctx.lineTo(cell.x + cell.w - 14, cell.y + cell.h - 18);
  ctx.moveTo(cell.cx - 10, cell.y + 12);
  ctx.lineTo(cell.cx + 16, cell.y + cell.h - 10);
  ctx.stroke();
}

function desertScrub(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  fillCell(ctx, cell, film ? "#b8b0a2" : "#c49a58");
  ctx.fillStyle = film ? "#2e322c" : "#5a6840";
  for (let i = 0; i < 6; i++) {
    const u = hash01(cell.ix + i * 2, cell.iy, cell.seed + 11);
    const v = hash01(cell.ix, cell.iy + i * 3, cell.seed + 13);
    const x = cell.x + 14 + u * (cell.w - 28);
    const y = cell.y + 14 + v * (cell.h - 28);
    ctx.beginPath();
    ctx.ellipse(x, y, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function wadi(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  fillCell(ctx, cell, film ? "#c8c0b0" : "#d4b06a");
  ctx.strokeStyle = film ? "#3a3834" : "#8a6238";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cell.x, cell.y + cell.h * 0.3);
  ctx.bezierCurveTo(cell.cx - 16, cell.cy, cell.cx + 12, cell.cy + 8, cell.x + cell.w, cell.y + cell.h * 0.7);
  ctx.stroke();
  ctx.strokeStyle = film ? "#8e8a82" : "#edd7a4";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function forestFloor(ctx: CanvasRenderingContext2D, cell: GroundCell, light = false) {
  fillCell(ctx, cell, film ? (light ? "#4a4e48" : "#2e322e") : light ? "#3d5a40" : "#1e3328");
}

function thicket(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  forestFloor(ctx, cell);
  ctx.fillStyle = film ? "#141816" : "#163024";
  for (let i = 0; i < 8; i++) {
    const u = hash01(cell.ix + i, cell.iy, cell.seed + 2);
    const v = hash01(cell.ix, cell.iy + i, cell.seed + 3);
    ctx.beginPath();
    ctx.ellipse(cell.x + 16 + u * (cell.w - 32), cell.y + 16 + v * (cell.h - 32), 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function forestPine(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  forestFloor(ctx, cell);
  ctx.fillStyle = film ? "#101412" : "#14281e";
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const x = cell.x + 22 + col * 28;
      const y = cell.y + 28 + row * 36;
      ctx.beginPath();
      ctx.moveTo(x, y - 16);
      ctx.lineTo(x + 8, y + 8);
      ctx.lineTo(x - 8, y + 8);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function canopy(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  forestFloor(ctx, cell);
  ctx.fillStyle = film ? "#1c201c" : "#1a3828";
  ctx.beginPath();
  ctx.ellipse(cell.cx - 20, cell.cy, 28, 20, 0.2, 0, Math.PI * 2);
  ctx.ellipse(cell.cx + 18, cell.cy + 6, 26, 18, -0.1, 0, Math.PI * 2);
  ctx.fill();
}

function glade(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  forestFloor(ctx, cell, true);
  ctx.fillStyle = film ? "#161a16" : "#14281c";
  for (const [dx, dy] of [
    [-34, -28],
    [30, -24],
    [-28, 26],
    [32, 28],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(cell.cx + dx, cell.cy + dy, 12, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function scree(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  fillCell(ctx, cell, film ? "#6a6864" : "#7a7268");
  ctx.fillStyle = film ? "#3a3a38" : "#4e4840";
  for (let i = 0; i < 18; i++) {
    const u = hash01(cell.ix + i, cell.iy, cell.seed + 7);
    const v = hash01(cell.ix, cell.iy + i, cell.seed + 8);
    ctx.fillRect(cell.x + u * (cell.w - 8), cell.y + v * (cell.h - 6), 4, 3);
  }
}

function ridge(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  fillCell(ctx, cell, film ? "#5e5c58" : "#6e665c");
  ctx.strokeStyle = film ? "#2a2a28" : "#3e3832";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cell.x, cell.y + cell.h * 0.75);
  ctx.lineTo(cell.x + cell.w, cell.y + cell.h * 0.22);
  ctx.stroke();
  ctx.strokeStyle = film ? "#8a8884" : "#a3988c";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function strata(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  fillCell(ctx, cell, film ? "#64625e" : "#72685c");
  const bands = film ? ["#3e3e3c", "#7a7874", "#2e2e2c", "#8e8c88"] : ["#5a5048", "#8a7e70", "#4a4038", "#a09080"];
  bands.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(cell.x, cell.y + i * (cell.h / 4), cell.w, cell.h / 4 - 2);
  });
}

function boulders(ctx: CanvasRenderingContext2D, cell: GroundCell) {
  fillCell(ctx, cell, film ? "#5a5854" : "#6a6258");
  ctx.fillStyle = film ? "#2c2c2a" : "#3a342e";
  for (let i = 0; i < 5; i++) {
    const u = hash01(cell.ix + i * 4, cell.iy, cell.seed + 15);
    const v = hash01(cell.ix, cell.iy + i * 4, cell.seed + 16);
    ctx.beginPath();
    ctx.ellipse(cell.x + 20 + u * (cell.w - 40), cell.y + 18 + v * (cell.h - 36), 10 + (i % 3) * 3, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

const PAINT: Record<GroundKind, readonly Painter[]> = {
  field: [meadow, plowed, fallow, ditch],
  wood: [copse, pine, hedge, orchard],
  road: [dirt, lane, paved, junction],
  farm: [cottage, barn, chapel, hamlet],
  swell: [swell, chop, foam, crossSea],
  island: [turf, rock, sandbar, woodedIsle],
  vessel: [coaster, lugger, destroyer, barge],
  deck: [puff, stratus, cumulus, anvil],
  cloud: [],
  snow: [snowDrift, snowCrust, snowRibs, snowScrub],
  desert: [dune, pan, desertScrub, wadi],
  forest: [thicket, forestPine, canopy, glade],
  mountain: [scree, ridge, strata, boulders],
};

const SKY = [cloudBank, cloudStreak, cloudPuffs, cloudThunder];

export function paintGroundVariant(ctx: CanvasRenderingContext2D, kind: GroundKind, variant: number, cell: GroundCell) {
  if (kind === "cloud") return;
  if (![cell.x, cell.y, cell.w, cell.h].every(Number.isFinite)) return;
  const list = PAINT[kind];
  const paint = list[((variant % list.length) + list.length) % list.length];
  if (!paint) return;
  try {
    paint(ctx, cell);
  } catch {
    /* one bad stamp must not freeze the sortie */
  }
}

/** One biome per cell. A pair splits the map between those two only. */
export function featuresFor(theme: Theme, roll: number): GroundKind[] {
  if (theme === "sea") {
    const out: GroundKind[] = ["swell"];
    if (roll > 0.84) out.push("island");
    else if (roll < 0.12) out.push("vessel");
    return out;
  }
  if (theme === "cloud") return ["deck"];
  if (theme === "snow") return ["snow"];
  if (theme === "desert") return ["desert"];
  if (theme === "forest") return ["forest"];
  if (theme === "mountain") return ["mountain"];
  if (theme === "roads") return ["road"];
  return ["field"];
}

export function paintGroundCell(
  ctx: CanvasRenderingContext2D,
  theme: Theme,
  cell: GroundCell,
  biomes?: readonly Theme[],
) {
  if (!(cell.w > 0) || !(cell.h > 0)) return;
  const palette = biomes && biomes.length > 0 ? biomes : [theme];
  const chosen = palette.length < 2 || cell.roll < 0.64 ? palette[0] : palette[1];
  const g = asFilm(ctx);
  g.save();
  try {
    for (const kind of featuresFor(chosen, cell.roll)) {
      paintGroundVariant(g, kind, variantIndex(kind, cell.ix, cell.iy, cell.seed), cell);
    }
    if (chosen === "farmland" && hash01(cell.ix, cell.iy, cell.seed + 33) > 0.72) {
      paintGroundVariant(g, "farm", variantIndex("farm", cell.ix, cell.iy, cell.seed), cell);
    }
  } finally {
    g.restore();
  }
}

export function paintSkyCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  variant: number,
  roll: number,
  alpha: number,
) {
  const g = asFilm(ctx);
  g.save();
  try {
    SKY[((variant % SKY.length) + SKY.length) % SKY.length]?.(g, x, y, roll, alpha);
  } catch {
    /* a bad cloud stamp is skipped */
  } finally {
    g.restore();
  }
}
