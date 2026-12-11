import type { WeaponDef, WeaponKind } from "./data";

/** A tune stacks onto the issued gun. Spread and splashMul multiply. The rest add. */
export interface Tune {
  dmg?: number;
  rof?: number;
  spread?: number;
  range?: number;
  spd?: number;
  pellets?: number;
  splashMul?: number;
  splashAdd?: number;
  homing?: number;
  jumps?: number;
  arc?: number;
}

export interface Step {
  name: string;
  line: string;
  tune: Tune;
}

export interface AddonDef {
  id: string;
  name: string;
  line: string;
  cost: number;
  tune: Tune;
}

export const MAX_WEAPON_LEVEL = 4;

export const KIND_WORD: Record<WeaponKind, string> = {
  mg: "Machine gun",
  shotgun: "Scattergun",
  rifle: "Rifle",
  cannon: "Cannon",
  rocket: "Rockets",
  laser: "Beam",
  missile: "Seeker",
  lightning: "Arc",
};

const RANKS: Record<WeaponKind, Step[]> = {
  mg: [
    { name: "Synchronizer", line: "Tighter through the prop.", tune: { spread: 0.84 } },
    { name: "Belt feed", line: "The gun doesn't pause to change a drum.", tune: { rof: 0.12 } },
    { name: "Tracer mix", line: "The sight holds farther out.", tune: { range: 0.12 } },
    { name: "Hardened", line: "Heavier bullets, same hose.", tune: { dmg: 0.16 } },
  ],
  shotgun: [
    { name: "Cylinder", line: "The pattern holds together.", tune: { spread: 0.8 } },
    { name: "Extra load", line: "Two more pellets in the cloud.", tune: { pellets: 2 } },
    { name: "Magnum", line: "Hotter powder. The shot gets there.", tune: { dmg: 0.14, spd: 0.08 } },
    { name: "Extended", line: "A longer tube, a quicker follow-up.", tune: { range: 0.12, rof: 0.08 } },
  ],
  rifle: [
    { name: "Peep sight", line: "The gate opens a little, and the slug stays true.", tune: { arc: 0.1, spread: 0.75 } },
    { name: "Spitzer", line: "A pointed slug. Flatter, farther.", tune: { spd: 0.14, range: 0.1 } },
    { name: "Match barrel", line: "The shot lands where the sight said.", tune: { dmg: 0.16 } },
    { name: "Quick bolt", line: "The next round is already waiting.", tune: { rof: 0.18 } },
  ],
  cannon: [
    { name: "Muzzle brake", line: "Less throw. The next shell is closer.", tune: { spread: 0.78 } },
    { name: "HE mix", line: "The burst grows.", tune: { splashMul: 1.18, dmg: 0.06 } },
    { name: "Belted feed", line: "The cannon starts to keep up.", tune: { rof: 0.16 } },
    { name: "Mine shell", line: "Thin case, nasty fill.", tune: { splashMul: 1.12, dmg: 0.1 } },
  ],
  rocket: [
    { name: "Folding fins", line: "They fly where you pointed.", tune: { spread: 0.72 } },
    { name: "Faster grain", line: "Less time hanging in the lead.", tune: { spd: 0.16 } },
    { name: "Larger head", line: "A wider cloud when it arrives.", tune: { splashMul: 1.2, dmg: 0.08 } },
    { name: "Ripple rack", line: "The next motor is already lit.", tune: { rof: 0.2 } },
  ],
  laser: [
    { name: "Collimator", line: "The beam stays a line.", tune: { spread: 0.65, range: 0.08 } },
    { name: "Capacitor bank", line: "The cell recovers sooner.", tune: { rof: 0.14 } },
    { name: "Overcharge", line: "A hotter pulse.", tune: { dmg: 0.18 } },
    { name: "Long focus", line: "It reaches, and it still cuts.", tune: { range: 0.14, dmg: 0.08 } },
  ],
  missile: [
    { name: "Wider seeker", line: "It turns harder off the rail.", tune: { homing: 0.45, arc: 0.1 } },
    { name: "Boost motor", line: "Less time for the target to dodge.", tune: { spd: 0.14 } },
    { name: "Heavier nose", line: "More metal in the warhead.", tune: { dmg: 0.14, splashMul: 1.12 } },
    { name: "Proximity", line: "A near miss still opens.", tune: { splashAdd: 16 } },
  ],
  lightning: [
    { name: "Long arc", line: "The bolt stretches.", tune: { range: 0.12 } },
    { name: "Extra fork", line: "It finds another plane in the formation.", tune: { jumps: 1 } },
    { name: "Heavier current", line: "The stroke bites.", tune: { dmg: 0.16 } },
    { name: "Fast cycle", line: "The coil is ready sooner.", tune: { rof: 0.18 } },
  ],
};

export const ADDONS: Record<WeaponKind, AddonDef[]> = {
  mg: [
    { id: "mg-drum", name: "Drum pan", line: "More rounds. The pattern opens up.", cost: 32, tune: { rof: 0.14, spread: 1.12 } },
    { id: "mg-api", name: "API belt", line: "Burns on the way through. A touch slower.", cost: 44, tune: { dmg: 0.1, splashAdd: 10, rof: -0.06 } },
    { id: "mg-sync", name: "Sync cam", line: "Fires clean through the prop. Narrower gate.", cost: 36, tune: { spread: 0.72, arc: -0.08 } },
  ],
  shotgun: [
    { id: "sg-choke", name: "Full choke", line: "A tight column. It falls short.", cost: 34, tune: { spread: 0.62, range: -0.1 } },
    { id: "sg-buck", name: "Buck-and-ball", line: "One heavy ball rides in the pattern.", cost: 40, tune: { pellets: 1, dmg: 0.12 } },
    { id: "sg-fletch", name: "Flechettes", line: "Darts, not shot. Fewer, faster.", cost: 46, tune: { spd: 0.2, pellets: -1, spread: 0.8 } },
  ],
  rifle: [
    { id: "rf-scope", name: "Telescopic", line: "A mean glass. The sight is pickier.", cost: 42, tune: { spread: 0.55, arc: -0.1 } },
    { id: "rf-tip", name: "Explosive tip", line: "The slug opens. A little less punch.", cost: 50, tune: { splashAdd: 26, dmg: -0.08 } },
    { id: "rf-bolt", name: "Speed bolt", line: "Work it faster. The group opens.", cost: 34, tune: { rof: 0.18, spread: 1.15 } },
  ],
  cannon: [
    { id: "cn-mine", name: "Mine shell", line: "Thin walls, a big airburst, softer hit.", cost: 52, tune: { splashMul: 1.35, dmg: -0.06 } },
    { id: "cn-ap", name: "AP shot", line: "Solid shot. The burst almost goes away.", cost: 44, tune: { dmg: 0.2, splashMul: 0.4 } },
    { id: "cn-brake", name: "Recoil buffer", line: "The barrel stays on the aim.", cost: 36, tune: { spread: 0.7, rof: 0.08 } },
  ],
  rocket: [
    { id: "rk-heat", name: "Shaped charge", line: "Punches a hole. The cloud shrinks.", cost: 48, tune: { dmg: 0.22, splashMul: 0.5 } },
    { id: "rk-frag", name: "Frag head", line: "A wide cloud and a lighter punch.", cost: 42, tune: { splashMul: 1.32, dmg: -0.08 } },
    { id: "rk-rail", name: "Rail guide", line: "Leaves the rail straight, and quicker.", cost: 34, tune: { spread: 0.55, spd: 0.1 } },
  ],
  laser: [
    { id: "lz-cap", name: "Hot cell", line: "A harder pulse. The bank needs longer.", cost: 46, tune: { dmg: 0.22, rof: -0.12 } },
    { id: "lz-wide", name: "Wide aperture", line: "Easier to lay on. The cut is thinner.", cost: 38, tune: { arc: 0.22, dmg: -0.1 } },
    { id: "lz-focus", name: "Focus lens", line: "Longer, and it doesn't wander.", cost: 48, tune: { range: 0.16, spread: 0.55 } },
  ],
  missile: [
    { id: "ms-ir", name: "Wide seeker", line: "Holds a lock well off the nose.", cost: 44, tune: { homing: 1, arc: 0.12 } },
    { id: "ms-prox", name: "Proximity fuze", line: "Bursts near the skin. Less steel.", cost: 48, tune: { splashAdd: 22, dmg: -0.06 } },
    { id: "ms-boost", name: "Loft motor", line: "Quicker, and it carries farther.", cost: 40, tune: { spd: 0.18, range: 0.08 } },
  ],
  lightning: [
    { id: "lt-fork", name: "Branch coil", line: "One more jump. The bolt is thinner.", cost: 52, tune: { jumps: 1, dmg: -0.12 } },
    { id: "lt-tight", name: "Tight bolt", line: "A mean single stroke. Shorter reach.", cost: 44, tune: { dmg: 0.2, range: -0.08 } },
    { id: "lt-drum", name: "Capacitor drum", line: "The arc strikes more often.", cost: 40, tune: { rof: 0.18 } },
  ],
};

export function addonKey(weaponId: string, addonId: string) {
  return `${weaponId}:${addonId}`;
}

export function addonById(kind: WeaponKind, id: string) {
  return ADDONS[kind].find((addon) => addon.id === id);
}

export function currentRank(kind: WeaponKind, level: number): Step {
  if (level <= 0) return { name: "Stock", line: "Issue pattern. No shop work yet.", tune: {} };
  return RANKS[kind][Math.min(level, MAX_WEAPON_LEVEL) - 1];
}

export function nextRank(kind: WeaponKind, level: number): Step | null {
  if (level >= MAX_WEAPON_LEVEL) return null;
  return RANKS[kind][level];
}

interface Acc {
  dmg: number;
  rof: number;
  spread: number;
  range: number;
  spd: number;
  pellets: number;
  splashMul: number;
  splashAdd: number;
  homing: number;
  jumps: number;
  arc: number;
}

function fold(into: Acc, tune: Tune) {
  if (tune.dmg) into.dmg += tune.dmg;
  if (tune.rof) into.rof += tune.rof;
  if (tune.spread) into.spread *= tune.spread;
  if (tune.range) into.range += tune.range;
  if (tune.spd) into.spd += tune.spd;
  if (tune.pellets) into.pellets += tune.pellets;
  if (tune.splashMul) into.splashMul *= tune.splashMul;
  if (tune.splashAdd) into.splashAdd += tune.splashAdd;
  if (tune.homing) into.homing += tune.homing;
  if (tune.jumps) into.jumps += tune.jumps;
  if (tune.arc) into.arc += tune.arc;
}

/** Issued stats plus every rank already bought, plus the one fitted add-on. */
export function resolveWeapon(weapon: WeaponDef, level: number, addonId?: string | null): WeaponDef {
  const acc: Acc = {
    dmg: 0,
    rof: 0,
    spread: 1,
    range: 0,
    spd: 0,
    pellets: 0,
    splashMul: 1,
    splashAdd: 0,
    homing: 0,
    jumps: 0,
    arc: 0,
  };
  const steps = RANKS[weapon.kind];
  const n = Math.max(0, Math.min(level, steps.length));
  for (let i = 0; i < n; i++) fold(acc, steps[i].tune);
  if (addonId) {
    const addon = addonById(weapon.kind, addonId);
    if (addon) fold(acc, addon.tune);
  }
  return {
    ...weapon,
    damage: Math.max(0.5, weapon.damage * (1 + acc.dmg)),
    rof: Math.max(0.15, weapon.rof * (1 + acc.rof)),
    spread: Math.max(0.004, weapon.spread * acc.spread),
    range: Math.max(80, weapon.range * (1 + acc.range)),
    speed: weapon.speed === 0 ? 0 : Math.max(40, weapon.speed * (1 + acc.spd)),
    pellets: Math.max(1, weapon.pellets + acc.pellets),
    splash: Math.max(0, weapon.splash * acc.splashMul + acc.splashAdd),
    homing: Math.max(0, weapon.homing + acc.homing),
    jumps: Math.max(0, weapon.jumps + acc.jumps),
    arc: Math.max(0.22, weapon.arc + acc.arc),
  };
}

function trim(n: number) {
  const digits = n >= 10 ? 0 : 1;
  return n.toFixed(digits);
}

function spreadLabel(spread: number) {
  const deg = spread * (180 / Math.PI);
  if (deg < 3) return `±${deg.toFixed(1)}°`;
  return `±${Math.round(deg)}°`;
}

export function weaponStats(weapon: WeaponDef) {
  const bits = [`${trim(weapon.damage)} dmg`, `${trim(weapon.rof)}/s`, spreadLabel(weapon.spread)];
  if (weapon.pellets > 1) bits.push(`${weapon.pellets} shot`);
  if (weapon.splash >= 8) bits.push(`${Math.round(weapon.splash)} burst`);
  if (weapon.homing > 0.2) bits.push("seeks");
  if (weapon.jumps > 0) bits.push(`${weapon.jumps} jumps`);
  bits.push(`${Math.round(weapon.range)} reach`);
  return bits.join(" · ");
}
