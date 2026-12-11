export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const moveToward = (v: number, to: number, max: number) => {
  const d = to - v;
  if (Math.abs(d) <= max) return to;
  return v + Math.sign(d) * max;
};

export const wrapAngle = (a: number) => {
  let x = a;
  while (x > Math.PI) x -= Math.PI * 2;
  while (x < -Math.PI) x += Math.PI * 2;
  return x;
};

/** North-facing angle: 0 is +Y (up-screen), positive is toward +X (right). */
export const aimAngle = (dx: number, dy: number) => Math.atan2(dx, dy);

export function hash01(ix: number, iy: number, seed: number) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed | 0, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
