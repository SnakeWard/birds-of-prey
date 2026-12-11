import type { AudioBus } from "./audio";
import {
  BOSSES,
  THEME_NAME,
  frameLayout,
  frameSilhouette,
  getContract,
  type Caliber,
  type Era,
  type Theme,
  type WeaponDef,
  type WeaponKind,
} from "./data";
import { aimAngle, clamp, moveToward, wrapAngle } from "./math";
import { buildLightning, beamWidth, type Bolt } from "./munitions";
import { derive, type Derived, type DerivedGun, type Save } from "./store";
import { resolveWeapon } from "./upgrades";
import { getTerritory, warOrders } from "./war";

export interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  r: number;
  friendly: boolean;
  life: number;
  kind: WeaponKind;
  caliber: Caliber;
  splash: number;
  homing: number;
  target: number;
  trail: { x: number; y: number }[];
}

export interface BossPart {
  id: string;
  kind: "engine" | "turret" | "hull" | "super";
  ox: number;
  oy: number;
  hp: number;
  maxHp: number;
  r: number;
  alive: boolean;
  /** Cabin stays shut until every engine is dead. */
  sealed: boolean;
}

export interface Enemy {
  id: number;
  alive: boolean;
  kind: "scout" | "fighter" | "bomber" | "turret" | "boss";
  sil: Silhouette;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  r: number;
  phase: number;
  fire: number;
  boss: boolean;
  score: number;
  flash: number;
  scale: number;
  setpiece?: "blimp" | "dreadnought" | "fortress";
  /** Ground battery. Guns track. Flak bursts. */
  battery?: "gun" | "flak";
  parts?: BossPart[];
}

export type Silhouette =
  | "biplane"
  | "triplane"
  | "mono"
  | "fortress"
  | "jet"
  | "wing"
  | "turret";

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  kind: "spark" | "smoke" | "ring" | "fire";
  r: number;
}

export interface Floater {
  x: number;
  y: number;
  text: string;
  life: number;
}

export interface Arc {
  frames: Bolt[][];
  life: number;
  max: number;
}

export interface Beam {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  life: number;
  max: number;
  width: number;
}

export interface ShipPart {
  id: string;
  kind: "engine" | "gunner";
  /** nose / port / starboard, or the hardpoint id for a gunner. */
  mount: string;
  ox: number;
  oy: number;
  r: number;
  hp: number;
  maxHp: number;
  /** 0 healthy, 1 smoke, 2 fire, 3 out. Only moves forward. */
  stage: number;
}

export interface Gun {
  weapon: WeaponDef;
  ox: number;
  oy: number;
  cd: number;
  level: number;
  addon: string | null;
  role: "fixed" | "turret";
  bearing: number;
  sweep: number;
}

export interface Sim {
  mode: "attract" | "fly" | "pause" | "debrief" | "hangar";
  time: number;
  rail: number;
  mission: number;
  seed: number;
  era: Era;
  look: Era;
  theme: Theme;
  /** One biome, or the territory's pair. The generator will not leave this set. */
  biomes: Theme[];
  threatCap: number;
  threatGap: number;
  threatHp: number;
  territoryId: string;
  w: number;
  h: number;
  dpr: number;
  reduce: boolean;
  score: number;
  banner: { text: string; sub: string; t: number } | null;
  bossState: "pending" | "active" | "dying" | "dead";
  exit: number;
  spawnIn: number;
  shake: number;
  shakeX: number;
  shakeY: number;
  flash: number;
  freeze: number;
  ai: boolean;
  muted: boolean;
  focusHeld: boolean;
  probeKeys: string[] | null;
  probeSteer: number | null;
  stickOn: boolean;
  stickX: number;
  stickY: number;
  player: {
    x: number;
    y: number;
    relX: number;
    relY: number;
    yaw: number;
    bank: number;
    bankVel: number;
    speed: number;
    mvx: number;
    mvy: number;
    vx: number;
    vy: number;
    hp: number;
    maxHp: number;
    iframes: number;
    r: number;
    scale: number;
    sil: Silhouette;
    hurt: number;
    parts: ShipPart[];
  };
  guns: Gun[];
  derived: Derived | null;
  bullets: Bullet[];
  enemies: Enemy[];
  particles: Particle[];
  floaters: Floater[];
  arcs: Arc[];
  beams: Beam[];
  sight: { x: number; y: number; locked: boolean } | null;
  pilotCall: string;
  contractId: string;
  contractBoss: boolean;
  contractClock: number;
  contractMix: { scout: number; fighter: number; bomber: number; turret: number; flak?: number };
  setpiece: "ace" | "blimp" | "dreadnought" | "fortress";
  bossName: string;
  pass: number;
  /** 0 idle, otherwise animates 0..PI while the ground turns. */
  turn: number;
  nextId: number;
  shotQueued: string | null;
  gunner: number;
  gunnerFlash: number;
  audio: AudioBus | null;
  ended: boolean;
  acked: boolean;
}

export function createSim(): Sim {
  return {
    mode: "attract",
    time: 0,
    rail: 0,
    mission: 108,
    seed: 1,
    era: "biplane",
    look: "biplane",
    theme: "land",
    biomes: ["land"],
    threatCap: 7,
    threatGap: 0,
    threatHp: 1,
    territoryId: "",
    w: 800,
    h: 600,
    dpr: 1,
    reduce: false,
    score: 0,
    banner: null,
    bossState: "pending",
    exit: 0,
    spawnIn: 0.4,
    shake: 0,
    shakeX: 0,
    shakeY: 0,
    flash: 0,
    freeze: 0,
    ai: true,
    muted: false,
    focusHeld: false,
    probeKeys: null,
    probeSteer: null,
    stickOn: false,
    stickX: 0,
    stickY: 0,
    player: {
      x: 0,
      y: 0,
      relX: 0,
      relY: -20,
      yaw: 0,
      bank: 0,
      bankVel: 0,
      speed: 48,
      mvx: 0,
      mvy: 0,
      vx: 0,
      vy: 0,
      hp: 120,
      maxHp: 120,
      iframes: 0,
      r: 13,
      scale: 1,
      sil: "biplane",
      hurt: 0,
      parts: [],
    },
    guns: [],
    derived: null,
    bullets: [],
    enemies: [],
    particles: [],
    floaters: [],
    arcs: [],
    beams: [],
    sight: null,
    pilotCall: "Cruise",
    contractId: "bp-drache",
    contractBoss: true,
    contractClock: 44,
    contractMix: { scout: 2, fighter: 4, bomber: 2, turret: 2 },
    setpiece: "ace",
    bossName: "Red Drache",
    pass: 1,
    turn: 0,
    nextId: 1,
    shotQueued: null,
    gunner: 0,
    gunnerFlash: 0,
    audio: null,
    ended: false,
    acked: false,
  };
}

function silhouetteFor(era: Era, kind: Enemy["kind"], size: "small" | "medium" | "large"): Silhouette {
  if (kind === "turret") return "turret";
  if (kind === "boss") {
    if (era === "biplane") return "triplane";
    if (era === "single") return "fortress";
    return "wing";
  }
  if (era === "jet") return "jet";
  if (era === "single") return size === "large" || kind === "bomber" ? "mono" : "mono";
  if (kind === "bomber") return "biplane";
  return "biplane";
}

function playerSil(frame: NonNullable<ReturnType<typeof derive>["frame"]>) {
  return frameSilhouette(frame);
}

export function beginSortie(sim: Sim, save: Save, source: "contract" | "war" = "contract") {
  const d = derive(save);
  const territory = source === "war" ? getTerritory(save.territory) : undefined;
  const mark = territory ? (save.grounds[territory.id] ?? { patrols: 0, boss: false }) : null;
  const orders = territory && mark ? warOrders(territory, mark) : null;
  const contract = orders ? undefined : getContract(save.contract);
  const themeRoll = Math.floor(Math.random() * 3);
  const theme: Theme = orders ? territory!.biomes[0] : (contract?.theme ?? (["land", "sea", "cloud"] as const)[themeRoll]);
  sim.mode = "fly";
  sim.time = 0;
  sim.rail = 0;
  sim.seed = Math.floor(Math.random() * 1e9);
  sim.era = save.loadout.era;
  sim.look = save.loadout.era;
  sim.theme = theme;
  sim.biomes = orders ? [...territory!.biomes] : [theme];
  sim.mission = orders?.pace ?? contract?.pace ?? 108;
  sim.contractId = orders ? "" : (contract?.id ?? "");
  sim.territoryId = territory?.id ?? "";
  sim.contractBoss = orders ? orders.boss : (contract?.boss ?? true);
  sim.contractClock = orders?.clock ?? contract?.clock ?? 44;
  sim.contractMix = orders?.weights ?? contract?.weights ?? { scout: 2, fighter: 4, bomber: 2, turret: 2 };
  sim.threatCap = orders?.cap ?? 7;
  sim.threatGap = orders?.gap ?? 0;
  sim.threatHp = orders?.hp ?? 1;
  sim.setpiece = orders ? territory!.boss : (contract?.setpiece ?? "ace");
  sim.bossName = orders ? territory!.bossName : (contract?.name ?? BOSSES[save.loadout.era].name);
  sim.pass = 1;
  sim.turn = 0;
  sim.score = 0;
  sim.bossState = "pending";
  sim.exit = 0;
  sim.spawnIn = 0.35;
  sim.shake = 0;
  sim.flash = 0;
  sim.gunner = 0;
  sim.gunnerFlash = 0;
  sim.freeze = 0;
  sim.ended = false;
  sim.acked = false;
  sim.ai = save.ai;
  sim.muted = save.muted;
  sim.derived = d;
  sim.bullets = [];
  sim.enemies = [];
  sim.particles = [];
  sim.floaters = [];
  sim.arcs = [];
  sim.beams = [];
  sim.sight = null;
  sim.banner = {
    text: territory?.name ?? contract?.name ?? THEME_NAME[theme],
    sub: orders?.line ?? (contract ? contract.client : "Sortie"),
    t: 2.4,
  };
  const size = d.frame.size;
  const layout = d.frame.airframe ?? "fighter";
  const scale = (size === "small" ? 0.86 : size === "large" ? 1.22 : 1) * (layout === "bomber" ? 1.12 : layout === "interceptor" ? 1.05 : 1);
  sim.player = {
    x: 0,
    y: 0,
    relX: 0,
    relY: -30,
    yaw: 0,
    bank: 0,
    bankVel: 0,
    speed: 52 * d.speed,
    mvx: 0,
    mvy: 0,
    vx: 0,
    vy: 0,
    hp: d.hp,
    maxHp: d.hp,
    iframes: 1.35,
    r: 12 * scale,
    scale,
    sil: playerSil(d.frame),
    hurt: 0,
    parts: makeShipParts(d, scale),
  };
  sim.guns = d.guns.map((g: DerivedGun) => ({
    weapon: g.weapon,
    ox: g.ox,
    oy: g.oy,
    cd: 0.2,
    level: g.level,
    addon: g.addon,
    role: g.role,
    bearing: g.bearing,
    sweep: g.sweep,
  }));
  placePlayer(sim);
}

export function enterAttract(sim: Sim) {
  sim.mode = "attract";
  sim.look = "biplane";
  sim.era = "biplane";
  sim.theme = "land";
  sim.enemies = [];
  sim.bullets = [];
  sim.arcs = [];
  sim.beams = [];
  sim.banner = null;
  sim.shake = 0;
  sim.player.hp = sim.player.maxHp;
  sim.player.hurt = 0;
  for (const part of sim.player.parts ?? []) {
    part.hp = part.maxHp;
    part.stage = 0;
  }
  sim.player.sil = "biplane";
  sim.player.scale = 1;
  sim.sight = null;
}

function placePlayer(sim: Sim) {
  sim.player.x = sim.player.relX;
  sim.player.y = sim.rail + sim.player.relY;
}

function readAxes(sim: Sim, keys: ReadonlySet<string>) {
  let steer = 0;
  let fore = 0;
  const source: readonly string[] = sim.probeKeys ?? [...keys];
  const has = (code: string) => (sim.probeKeys ? sim.probeKeys.includes(code) : source.includes(code));
  if (has("KeyA") || has("ArrowLeft")) steer += 1;
  if (has("KeyD") || has("ArrowRight")) steer -= 1;
  if (has("KeyW") || has("ArrowUp")) fore += 1;
  if (has("KeyS") || has("ArrowDown")) fore -= 1;
  if (sim.probeSteer != null) steer = sim.probeSteer;
  if (!sim.probeKeys && sim.probeSteer == null && sim.stickOn) {
    steer = clamp(-sim.stickX, -1, 1);
    fore = clamp(sim.stickY, -1, 1);
  }
  const focus = sim.focusHeld || (!sim.probeKeys && keys.has("Space"));
  return { steer: clamp(steer, -1, 1), fore: clamp(fore, -1, 1), focus };
}

function eraMul(era: Era) {
  if (era === "jet") return 1.26;
  if (era === "single") return 1.12;
  return 1;
}

function spawnEnemy(sim: Sim, kind: Enemy["kind"]) {
  const mul = eraMul(sim.era);
  const specs = {
    scout: { hp: 32, r: 15, score: 90, scale: 0.78, fire: 1.45 },
    fighter: { hp: 68, r: 17, score: 140, scale: 0.92, fire: 1.15 },
    bomber: { hp: 150, r: 26, score: 220, scale: 1.28, fire: 1.8 },
    turret: { hp: 52, r: 16, score: 80, scale: 0.9, fire: 1.55 },
    boss: { hp: BOSSES[sim.era].hp, r: 42, score: 1000, scale: 2.05, fire: 1.05 },
  } as const;
  const spec = specs[kind];
  const yAhead = sim.rail + sim.h * 0.56 + 70 + Math.random() * 40;
  const flank = (kind === "fighter" || kind === "scout") && Math.random() < 0.34;
  const y = flank ? sim.rail + (Math.random() * 0.35 - 0.12) * sim.h : yAhead;
  const x = kind === "boss"
    ? 0
    : flank
      ? (Math.random() < 0.5 ? -1 : 1) * sim.w * 0.46
      : (Math.random() * 2 - 1) * sim.w * 0.32;
  const enemy: Enemy = {
    id: sim.nextId++,
    alive: true,
    kind,
    sil: kind === "boss" ? silhouetteFor(sim.era, "boss", "large") : silhouetteFor(sim.era, kind, "medium"),
    x,
    y,
    vx: 0,
    vy: 0,
    hp: Math.round(spec.hp * mul * (sim.threatHp || 1)),
    maxHp: Math.round(spec.hp * mul * (sim.threatHp || 1)),
    r: kind === "boss" ? 40 : spec.r,
    phase: Math.random() * 6,
    fire: 0.4 + Math.random() * spec.fire,
    boss: kind === "boss",
    score: spec.score,
    flash: 0,
    scale: kind === "boss" ? (sim.era === "single" ? 2.3 : 2) : spec.scale,
  };
  sim.enemies.push(enemy);
  return enemy;
}

function makePart(
  id: string,
  kind: BossPart["kind"],
  ox: number,
  oy: number,
  hp: number,
  r: number,
  sealed = false,
): BossPart {
  return { id, kind, ox, oy, hp, maxHp: hp, r, alive: true, sealed };
}

function blimpParts(): BossPart[] {
  return [
    makePart("eng-port-a", "engine", -78, 100, 80, 26),
    makePart("eng-stbd-a", "engine", 78, 100, 80, 26),
    makePart("eng-port-b", "engine", -78, -30, 80, 26),
    makePart("eng-stbd-b", "engine", 78, -30, 80, 26),
    makePart("gun-fore", "turret", 0, 36, 70, 22),
    makePart("gun-aft", "turret", 0, -8, 70, 22),
    makePart("cabin", "hull", 0, 16, 280, 32, true),
  ];
}

function dreadParts(): BossPart[] {
  return [
    makePart("bow", "turret", 0, -108, 120, 24),
    makePart("stern", "turret", 0, 108, 120, 24),
    makePart("port", "turret", -48, 8, 100, 22),
    makePart("stbd", "turret", 48, 8, 100, 22),
    makePart("bridge", "super", 0, 28, 170, 28),
    makePart("funnel", "super", 0, 68, 140, 22),
  ];
}

function fortParts(): BossPart[] {
  return [
    makePart("nw", "turret", -74, 74, 100, 24),
    makePart("ne", "turret", 74, 74, 100, 24),
    makePart("sw", "turret", -74, -74, 100, 24),
    makePart("se", "turret", 74, -74, 100, 24),
    makePart("keep", "hull", 0, 0, 340, 36),
  ];
}

function spawnSetpiece(sim: Sim) {
  const kind = sim.setpiece;
  const parts = kind === "blimp" ? blimpParts() : kind === "dreadnought" ? dreadParts() : fortParts();
  const max = parts.reduce((sum, part) => sum + part.maxHp, 0);
  const enemy: Enemy = {
    id: sim.nextId++,
    alive: true,
    kind: "boss",
    sil: "fortress",
    x: 0,
    y: sim.rail + sim.h * 0.96,
    vx: 0,
    vy: 0,
    hp: max,
    maxHp: max,
    r: 18,
    phase: 0,
    fire: 0.6,
    boss: true,
    score: 1200,
    flash: 0,
    scale: 1,
    setpiece: kind === "ace" ? "blimp" : kind,
    parts,
  };
  sim.enemies.push(enemy);
  const sub = kind === "blimp" ? "Engines first" : kind === "dreadnought" ? "Turrets, then the works" : "Pass 1";
  sim.banner = { text: sim.bossName, sub, t: 2.4 };
  sim.audio?.boom(true);
}

function enginesLeft(e: Enemy) {
  return !!e.parts?.some((part) => part.kind === "engine" && part.alive);
}

function openParts(e: Enemy) {
  if (!e.parts) return [];
  const sealed = enginesLeft(e);
  return e.parts.filter((part) => part.alive && !(part.sealed && sealed && part.kind === "hull"));
}

function aimPoint(e: Enemy, ox: number, oy: number) {
  const open = openParts(e);
  if (!open.length) return { x: e.x, y: e.y };
  let best = open[0];
  let bestD = 1e9;
  for (const part of open) {
    const d = Math.hypot(e.x + part.ox - ox, e.y + part.oy - oy);
    if (d < bestD) {
      best = part;
      bestD = d;
    }
  }
  return { x: e.x + best.ox, y: e.y + best.oy };
}

function syncBoss(e: Enemy) {
  if (!e.parts) return;
  e.hp = e.parts.reduce((sum, part) => sum + Math.max(0, part.hp), 0);
  e.maxHp = e.parts.reduce((sum, part) => sum + part.maxHp, 0);
}

function destroyPart(sim: Sim, e: Enemy, part: BossPart) {
  if (!part.alive && part.hp <= 0) return;
  part.alive = false;
  part.hp = 0;
  const x = e.x + part.ox;
  const y = e.y + part.oy;
  boom(sim, x, y, 0.55);
  sim.audio?.boom(false);
  const word = part.kind === "engine" ? "Engine" : part.kind === "turret" ? "Turret" : part.kind === "super" ? "Works" : "Hull";
  sim.floaters.push({ x, y, text: word, life: 0.9 });
  if (part.kind === "engine" && e.parts && !enginesLeft(e)) {
    sim.banner = { text: "Hull exposed", sub: "Burn the cabin", t: 1.8 };
  }
  if (part.kind === "hull" && part.sealed && e.parts) {
    for (const other of e.parts) {
      other.alive = false;
      other.hp = 0;
    }
  }
  syncBoss(e);
}

function hurtPart(sim: Sim, e: Enemy, x: number, y: number, r: number, damage: number) {
  if (!e.parts) return false;
  let best: BossPart | null = null;
  let bestD = 1e9;
  for (const part of openParts(e)) {
    const d = Math.hypot(e.x + part.ox - x, e.y + part.oy - y);
    if (d < part.r + r && d < bestD) {
      best = part;
      bestD = d;
    }
  }
  if (!best) return false;
  best.hp -= damage;
  e.flash = 0.08;
  if (best.hp <= 0) destroyPart(sim, e, best);
  else syncBoss(e);
  return true;
}

export function forceKillBoss(sim: Sim) {
  if (sim.mode !== "fly") return;
  if (sim.bossState === "pending") {
    spawnEnemy(sim, "boss");
    sim.bossState = "active";
    const boss = BOSSES[sim.era];
    sim.banner = { text: boss.name, sub: boss.sub, t: 2.2 };
  }
  for (const e of sim.enemies) {
    if (!e.boss || !e.alive) continue;
    if (e.parts) {
      for (const part of e.parts) {
        part.alive = false;
        part.hp = 0;
      }
      syncBoss(e);
    }
    e.hp = 0;
  }
}

function localToWorld(ox: number, oy: number, yaw: number, px: number, py: number) {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return { x: px + c * ox - s * oy, y: py + s * ox + c * oy };
}

function worldToLocal(wx: number, wy: number, yaw: number, px: number, py: number) {
  const dx = wx - px;
  const dy = wy - py;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return { ox: c * dx + s * dy, oy: -s * dx + c * dy };
}

function intercept(
  ox: number,
  oy: number,
  tx: number,
  ty: number,
  vx: number,
  vy: number,
  speed: number,
) {
  const rx = tx - ox;
  const ry = ty - oy;
  const a = vx * vx + vy * vy - speed * speed;
  const b = 2 * (rx * vx + ry * vy);
  const c = rx * rx + ry * ry;
  let t = -1;
  if (Math.abs(a) < 1e-3) {
    if (Math.abs(b) < 1e-3) return null;
    t = -c / b;
  } else {
    const disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const s = Math.sqrt(disc);
    const t1 = (-b - s) / (2 * a);
    const t2 = (-b + s) / (2 * a);
    const cands = [t1, t2].filter((n) => n > 0.02 && n < 3.4);
    if (!cands.length) return null;
    t = Math.min(...cands);
  }
  if (!(t > 0)) return null;
  return { x: tx + vx * t, y: ty + vy * t, t };
}

function pickTarget(sim: Sim, ox: number, oy: number, weapon: WeaponDef, center: number, arc: number) {
  let best: { e: Enemy; x: number; y: number; d: number } | null = null;
  for (const e of sim.enemies) {
    if (!e.alive) continue;
    const aimAt = e.parts ? aimPoint(e, ox, oy) : { x: e.x, y: e.y };
    let point: { x: number; y: number; t: number } | null = null;
    if (weapon.kind === "laser" || weapon.kind === "lightning") {
      const dx = aimAt.x - ox;
      const dy = aimAt.y - oy;
      const dist = Math.hypot(dx, dy);
      if (dist > weapon.range) continue;
      point = { x: aimAt.x, y: aimAt.y, t: 0 };
    } else {
      point = intercept(ox, oy, aimAt.x, aimAt.y, e.vx, e.vy, weapon.speed);
      if (!point) continue;
      if (point.t * weapon.speed > weapon.range) continue;
    }
    const ang = aimAngle(point.x - ox, point.y - oy);
    if (Math.abs(wrapAngle(ang - center)) > arc) continue;
    const d = Math.hypot(point.x - ox, point.y - oy);
    if (!best || d < best.d) best = { e, x: point.x, y: point.y, d };
  }
  return best;
}

function pushBullet(sim: Sim, b: Bullet) {
  if (sim.bullets.length > 220) sim.bullets.shift();
  sim.bullets.push(b);
}

function damageEnemy(e: Enemy, amount: number) {
  if (!e.alive) return;
  e.hp -= amount;
  e.flash = 0.07;
}

function killEnemy(sim: Sim, e: Enemy) {
  if (!e.alive) return;
  e.alive = false;
  sim.score += e.score;
  sim.floaters.push({ x: e.x, y: e.y, text: String(e.score), life: 0.8 });
  boom(sim, e.x, e.y, e.boss ? 1 : e.kind === "bomber" ? 0.7 : 0.45);
  sim.audio?.boom(e.boss || e.kind === "bomber");
  if (e.boss) {
    sim.shake = Math.max(sim.shake, 14);
    sim.bossState = "dying";
    sim.exit = e.setpiece ? 2.15 : 1.55;
    sim.player.iframes = Math.max(sim.player.iframes, 2.2);
    if (e.setpiece) {
      for (let i = 0; i < 42; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 40 + Math.random() * 220;
        sim.particles.push({
          x: e.x + (Math.random() - 0.5) * 160,
          y: e.y + (Math.random() - 0.5) * 200,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 20,
          life: 0.5 + Math.random() * 0.7,
          max: 1,
          kind: i % 3 === 0 ? "smoke" : "fire",
          r: 4 + Math.random() * 8,
        });
      }
      sim.banner = {
        text: e.setpiece === "blimp" ? "She's burning" : "Structure down",
        sub: sim.bossName,
        t: 2,
      };
    } else {
      sim.banner = { text: "Bandit down", sub: BOSSES[sim.era].name, t: 1.6 };
    }
  } else {
    sim.shake = Math.max(sim.shake, 2.2);
  }
}

function boom(sim: Sim, x: number, y: number, scale: number) {
  const n = Math.round(8 + scale * 10);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 30 + Math.random() * 120 * scale;
    sim.particles.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 0.35 + Math.random() * 0.35,
      max: 0.6,
      kind: i % 4 === 0 ? "smoke" : "spark",
      r: 2 + Math.random() * 3 * scale,
    });
  }
  sim.particles.push({ x, y, vx: 0, vy: 0, life: 0.28, max: 0.28, kind: "ring", r: 10 + 18 * scale });
  if (sim.particles.length > 140) sim.particles.splice(0, sim.particles.length - 140);
}

function burstFlak(sim: Sim, b: Bullet) {
  boom(sim, b.x, b.y, 0.45);
  const p = sim.player;
  if (p.iframes > 0 || sim.bossState === "dying") return;
  const reach = b.splash + p.r;
  const d = Math.hypot(b.x - p.x, b.y - p.y);
  if (d >= reach) return;
  strikePlayer(sim, b.damage * (1 - d / reach), b.x, b.y);
}

function splash(sim: Sim, x: number, y: number, radius: number, damage: number) {
  if (radius <= 0) return;
  for (const e of sim.enemies) {
    if (!e.alive) continue;
    const d = Math.hypot(e.x - x, e.y - y);
    if (d < radius + e.r) damageEnemy(e, damage * (1 - d / (radius + e.r)));
  }
  sim.particles.push({ x, y, vx: 0, vy: 0, life: 0.22, max: 0.22, kind: "ring", r: radius * 0.4 });
}

function backseat(gun: Gun) {
  return gun.role === "turret" && Math.abs(wrapAngle(gun.bearing - Math.PI)) < 0.25 && gun.oy > -14;
}

function tryFire(sim: Sim, gun: Gun) {
  const p = sim.player;
  const origin = localToWorld(gun.ox, gun.oy, p.yaw, p.x, p.y);
  const nose = -p.yaw;
  const weapon = resolveWeapon(gun.weapon, gun.level, gun.addon);
  const center = nose + (gun.role === "turret" ? gun.bearing : 0);
  const arc = gun.role === "turret" ? gun.sweep : weapon.arc;
  const damage = weapon.damage;
  const target = pickTarget(sim, origin.x, origin.y, weapon, center, arc);
  if (!target) return false;
  sim.sight = { x: target.x, y: target.y, locked: true };

  if (weapon.kind === "lightning") {
    const pts = [{ x: origin.x, y: origin.y }];
    let x = target.e.x;
    let y = target.e.y;
    const used = new Set<number>([target.e.id]);
    damageEnemy(target.e, damage);
    pts.push({ x, y });
    for (let i = 1; i < weapon.jumps; i++) {
      let best: Enemy | null = null;
      let bestD = 168;
      for (const e of sim.enemies) {
        if (!e.alive || used.has(e.id)) continue;
        const d = Math.hypot(e.x - x, e.y - y);
        if (d < bestD) {
          best = e;
          bestD = d;
        }
      }
      if (!best) break;
      used.add(best.id);
      damageEnemy(best, damage * 0.85);
      x = best.x;
      y = best.y;
      pts.push({ x, y });
    }
    sim.arcs.push({ frames: buildLightning(pts, weapon.caliber === "heavy"), life: 0.22, max: 0.22 });
    sim.shotQueued = weapon.kind;
    return true;
  }

  if (weapon.kind === "laser") {
    damageEnemy(target.e, damage);
    sim.beams.push({
      x0: origin.x,
      y0: origin.y,
      x1: target.e.x,
      y1: target.e.y,
      life: 0.1,
      max: 0.1,
      width: beamWidth(weapon.caliber),
    });
    sim.shotQueued = weapon.kind;
    return true;
  }

  const base = aimAngle(target.x - origin.x, target.y - origin.y);
  const pellets = weapon.pellets;
  for (let i = 0; i < pellets; i++) {
    const spread = (Math.random() - 0.5) * weapon.spread;
    const ang = base + spread;
    const spd = weapon.speed;
    pushBullet(sim, {
      x: origin.x,
      y: origin.y,
      vx: Math.sin(ang) * spd,
      vy: Math.cos(ang) * spd,
      damage,
      r: weapon.kind === "rocket" || weapon.kind === "cannon" ? 5 : weapon.kind === "rifle" ? 3.2 : 2.6,
      friendly: true,
      life: weapon.range / spd,
      kind: weapon.kind,
      caliber: weapon.caliber,
      splash: weapon.splash,
      homing: weapon.homing,
      target: weapon.homing > 0 ? target.e.id : -1,
      trail: [],
    });
  }
  sim.particles.push({
    x: origin.x,
    y: origin.y,
    vx: 0,
    vy: 0,
    life: 0.05,
    max: 0.05,
    kind: "spark",
    r: 4,
  });
  sim.shotQueued = weapon.kind;
  return true;
}

function enemyShoot(sim: Sim, e: Enemy) {
  if (e.parts) {
    for (const part of e.parts) {
      if (!part.alive || part.kind !== "turret") continue;
      const ox = e.x + part.ox;
      const oy = e.y + part.oy;
      const dx = sim.player.x - ox;
      const dy = sim.player.y - oy;
      const dist = Math.hypot(dx, dy) || 1;
      const spd = 168;
      const ang = aimAngle(dx, dy);
      pushBullet(sim, {
        x: ox,
        y: oy,
        vx: Math.sin(ang) * spd,
        vy: Math.cos(ang) * spd,
        damage: 9,
        r: 4.2,
        friendly: false,
        life: Math.min(2.2, dist / spd + 0.4),
        kind: "mg",
        caliber: "light",
        splash: 0,
        homing: 0,
        target: -1,
        trail: [],
      });
    }
    return;
  }
  const p = sim.player;
  const dx = p.x - e.x;
  const dy = p.y - e.y;
  const dist = Math.hypot(dx, dy) || 1;
  if (e.battery === "flak") {
    const spd = 112;
    const t = dist / spd;
    const aimX = p.x + p.vx * t * 0.5;
    const aimY = p.y + p.vy * t * 0.5;
    const ang = aimAngle(aimX - e.x, aimY - e.y);
    pushBullet(sim, {
      x: e.x,
      y: e.y - 6,
      vx: Math.sin(ang) * spd,
      vy: Math.cos(ang) * spd,
      damage: 12,
      r: 5.2,
      friendly: false,
      life: Math.min(1.55, Math.max(0.35, dist / spd)),
      kind: "cannon",
      caliber: "heavy",
      splash: 42,
      homing: 0,
      target: -1,
      trail: [],
    });
    return;
  }
  const spd = e.boss ? 176 : 158;
  const t = dist / spd;
  const aimX = p.x + p.vx * t * 0.72;
  const aimY = p.y + p.vy * t * 0.72;
  const base = aimAngle(aimX - e.x, aimY - e.y);
  const phase = e.boss ? (e.hp < e.maxHp * 0.33 ? 3 : e.hp < e.maxHp * 0.66 ? 2 : 1) : 1;
  const count = e.boss ? (phase === 3 ? 5 : phase === 2 ? 3 : 1) : 1;
  const fan = e.boss ? 0.18 * phase : 0.12;
  for (let i = 0; i < count; i++) {
    const ang = base + (count === 1 ? (Math.random() - 0.5) * fan : (i - (count - 1) / 2) * fan);
    pushBullet(sim, {
      x: e.x,
      y: e.y - 8,
      vx: Math.sin(ang) * spd,
      vy: Math.cos(ang) * spd,
      damage: (e.boss ? 12 : 8) * (sim.era === "jet" ? 1.15 : sim.era === "single" ? 1.05 : 1),
      r: e.boss ? 5.5 : 4.4,
      friendly: false,
      life: 2.4,
      kind: "mg",
      caliber: e.boss ? "medium" : "light",
      splash: 0,
      homing: 0,
      target: -1,
      trail: [],
    });
  }
  if (e.boss && phase === 3 && Math.random() < 0.45) {
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      pushBullet(sim, {
        x: e.x,
        y: e.y,
        vx: Math.sin(ang) * 120,
        vy: Math.cos(ang) * 120,
        damage: 10,
        r: 4.2,
        friendly: false,
        life: 2.6,
        kind: "mg",
        caliber: "light",
        splash: 0,
        homing: 0,
        target: -1,
        trail: [],
      });
    }
  }
}

function rollKind(sim: Sim): Enemy["kind"] | "flak" {
  const mix = sim.contractMix;
  const bag: { kind: Enemy["kind"] | "flak"; w: number }[] = [
    { kind: "scout", w: mix.scout },
    { kind: "fighter", w: mix.fighter },
    { kind: "bomber", w: mix.bomber },
    { kind: "turret", w: mix.turret },
    { kind: "flak", w: mix.flak ?? 0 },
  ];
  const total = bag.reduce((sum, item) => sum + item.w, 0) || 1;
  let roll = Math.random() * total;
  for (const item of bag) {
    roll -= item.w;
    if (roll <= 0) return item.kind;
  }
  return "fighter";
}

function steerEnemies(sim: Sim, dt: number) {
  for (const e of sim.enemies) {
    if (!e.alive) continue;
    if (e.setpiece === "blimp" || e.setpiece === "dreadnought") {
      const park = sim.rail + sim.h * (e.setpiece === "blimp" ? 0.24 : 0.14);
      e.vx = Math.sin(sim.time * 0.32 + e.phase) * 20;
      e.vy = clamp((park - e.y) * 0.7, -36, 70);
    } else if (e.setpiece === "fortress") {
      e.vx = 0;
      e.vy = 0;
    } else if (e.boss) {
      const holdY = sim.rail + Math.min(sim.h * 0.28, 230);
      const holdX = Math.sin(sim.time * (e.hp < e.maxHp * 0.5 ? 1.15 : 0.75)) * sim.w * 0.26;
      e.vx = clamp((holdX - e.x) * 1.6, -180, 180);
      e.vy = clamp((holdY - e.y) * 2.1, -220, 260);
    } else if (e.kind === "turret") {
      e.vx = 0;
      e.vy = 0;
    } else if (e.kind === "fighter") {
      e.vx = clamp((sim.player.x - e.x) * 1.15, -150, 150);
      e.vy = sim.mission * 0.22 + Math.sin(sim.time * 1.4 + e.phase) * 24;
    } else if (e.kind === "bomber") {
      e.vx = Math.sin(sim.time * 0.55 + e.phase) * 36;
      e.vy = sim.mission * 0.08;
    } else {
      e.vx = Math.sin(sim.time * 2 + e.phase) * 70;
      e.vy = -36;
    }
    if (!e.boss && e.kind !== "turret") {
      for (const o of sim.enemies) {
        if (o === e || !o.alive) continue;
        const dx = e.x - o.x;
        const dy = e.y - o.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.1 && d < 46) {
          e.vx += (dx / d) * 50;
          e.vy += (dy / d) * 24;
        }
      }
    }
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    e.fire -= dt;
    e.flash = Math.max(0, e.flash - dt);
    const onScreen = e.y - sim.rail < sim.h * 0.58 && e.y - sim.rail > -sim.h * 0.55;
    if (e.fire <= 0 && onScreen && sim.bossState !== "dying") {
      const phase = e.boss ? (e.hp < e.maxHp * 0.33 ? 0.5 : e.hp < e.maxHp * 0.66 ? 0.72 : 1.05) : 0;
      e.fire = e.boss
        ? phase
        : e.battery === "flak"
          ? 2.2
          : e.kind === "scout"
            ? 1.45
            : e.kind === "fighter"
              ? 1.15
              : e.kind === "bomber"
                ? 1.85
                : 1.6;
      enemyShoot(sim, e);
    }
  }
}

function ageFx(sim: Sim, dt: number) {
  sim.shake = Math.max(0, sim.shake - dt * (sim.reduce ? 40 : 16));
  const mag = sim.reduce ? 0 : sim.shake;
  sim.shakeX = Math.sin(sim.time * 74) * mag;
  sim.shakeY = Math.cos(sim.time * 61) * mag;
  sim.flash = Math.max(0, sim.flash - dt * 2.5);
  if (sim.banner) {
    sim.banner.t -= dt;
    if (sim.banner.t <= 0) sim.banner = null;
  }
  for (const p of sim.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  sim.particles = sim.particles.filter((p) => p.life > 0);
  for (const f of sim.floaters) f.life -= dt;
  sim.floaters = sim.floaters.filter((f) => f.life > 0);
  for (const a of sim.arcs) a.life -= dt;
  sim.arcs = sim.arcs.filter((a) => a.life > 0);
  for (const b of sim.beams) b.life -= dt;
  sim.beams = sim.beams.filter((b) => b.life > 0);
}

function screenY(sim: Sim, y: number) {
  return sim.h * 0.52 - (y - sim.rail);
}

function autopilot(sim: Sim) {
  const p = sim.player;
  let ix = 0;
  let iy = 0.42;
  let call = "Cruise";
  let evade = 0;
  let threat = 0;
  for (const b of sim.bullets) {
    if (b.friendly) continue;
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 180 || dist < 1) continue;
    if (b.vx * dx + b.vy * dy <= 0) continue;
    const w = (1 - dist / 180) ** 2;
    threat += w;
    const side = dx * -b.vy + dy * b.vx >= 0 ? 1 : -1;
    evade += side * w;
  }
  if (threat > 0.12) {
    ix += clamp(evade * 1.8, -1, 1);
    iy -= 0.12;
    call = "Evade";
  }

  let best: Enemy | null = null;
  let bestScore = -1;
  for (const e of sim.enemies) {
    if (!e.alive) continue;
    if (e.y < p.y - 80) continue;
    const d = Math.hypot(e.x - p.x, e.y - p.y) + 1;
    const value = (e.score + (e.boss ? 400 : 0)) / d;
    if (value > bestScore) {
      best = e;
      bestScore = value;
    }
  }
  if (best && threat < 1.1) {
    const spot = best.parts ? aimPoint(best, p.x, p.y) : { x: best.x, y: best.y };
    const want = clamp((spot.x - p.x) / 120, -0.9, 0.9);
    ix = ix * 0.45 + want * 0.7;
    if (call !== "Evade") call = "Line up";
  }
  ix -= clamp(p.relX / (sim.w * 0.34), -1, 1) * 0.55;

  const anchor = sim.h * 0.52;
  const desiredRel = anchor - sim.h * 0.64;
  iy += clamp((desiredRel - p.relY) / 90, -0.55, 0.75);
  if (sim.bossState === "active") {
    ix += Math.sin(sim.time * 1.25) * 0.42;
    call = threat > 0.2 ? "Boss weave" : "Press boss";
  }
  return {
    ix: clamp(ix, -1, 1),
    iy: clamp(iy, -0.4, 1),
    focus: threat > 0.55,
    call,
  };
}

function makeShipParts(d: Derived, scale: number): ShipPart[] {
  const layout = frameLayout(d.frame);
  const n = layout === "quad" ? 4 : layout === "twin" || d.engine.look === "twin" ? 2 : 1;
  const s = scale;
  const eHp = Math.max(28, Math.round(d.hp * (n === 1 ? 0.55 : n === 2 ? 0.4 : 0.3)));
  const spots =
    n === 4
      ? [
          { mount: "port", ox: -8.6 * s, oy: 3.2 * s, r: 4.4 * s },
          { mount: "port", ox: -3.6 * s, oy: 4.4 * s, r: 4.2 * s },
          { mount: "starboard", ox: 3.6 * s, oy: 4.4 * s, r: 4.2 * s },
          { mount: "starboard", ox: 8.6 * s, oy: 3.2 * s, r: 4.4 * s },
        ]
      : n === 2
        ? [
            { mount: "port", ox: -6.4 * s, oy: 3.6 * s, r: 5.6 * s },
            { mount: "starboard", ox: 6.4 * s, oy: 3.6 * s, r: 5.6 * s },
          ]
        : [{ mount: "nose", ox: 0, oy: 5.2 * s, r: 8 * s }];
  const parts: ShipPart[] = spots.map((spot, i) => ({
    id: `eng-${i}`,
    kind: "engine" as const,
    mount: spot.mount,
    ox: spot.ox,
    oy: spot.oy,
    r: spot.r,
    hp: eHp,
    maxHp: eHp,
    stage: 0,
  }));
  const gHp = Math.max(24, Math.round(d.hp * 0.36));
  for (const hp of d.frame.hardpoints) {
    if (hp.role !== "turret") continue;
    parts.push({
      id: hp.id,
      kind: "gunner",
      mount: hp.id,
      ox: hp.ox,
      oy: hp.oy,
      r: 7.5 * s,
      hp: gHp,
      maxHp: gHp,
      stage: 0,
    });
  }
  return parts;
}

/** Mean engine integrity, 1 when the ship has no motors tracked. */
export function engineOutput(sim: Sim) {
  const engines = sim.player.parts?.filter((p) => p.kind === "engine") ?? [];
  if (!engines.length) return 1;
  let sum = 0;
  for (const part of engines) sum += part.maxHp > 0 ? clamp(part.hp / part.maxHp, 0, 1) : 1;
  return sum / engines.length;
}

function sputterMul(sim: Sim) {
  const sick = (sim.player.parts ?? []).some((p) => p.kind === "engine" && p.maxHp > 0 && p.hp < p.maxHp * 0.7);
  if (!sick) return 1;
  const w = Math.sin(sim.time * 16.5);
  const w2 = Math.sin(sim.time * 5.2 + 1.3);
  if (w > 0.55 && w2 > 0) return 0.7;
  if (w > 0.2) return 0.86;
  return 1;
}

/** Positive pulls to port. A dead motor on that side drags the nose. */
function enginePull(sim: Sim) {
  const engines = sim.player.parts?.filter((p) => p.kind === "engine") ?? [];
  if (engines.length < 2) return 0;
  let pull = 0;
  for (const part of engines) {
    if (Math.abs(part.ox) < 1.5 || part.maxHp <= 0) continue;
    const loss = 1 - clamp(part.hp / part.maxHp, 0, 1);
    pull += (part.ox < 0 ? 1 : -1) * loss;
  }
  return pull / engines.length;
}

function gunnerFactor(sim: Sim, gun: Gun) {
  if (gun.role !== "turret") return 1;
  let best: ShipPart | null = null;
  let bestD = 6;
  for (const part of sim.player.parts ?? []) {
    if (part.kind !== "gunner") continue;
    const d = Math.hypot(part.ox - gun.ox, part.oy - gun.oy);
    if (d < bestD) {
      best = part;
      bestD = d;
    }
  }
  if (!best || best.maxHp <= 0) return 1;
  return 0.28 + 0.72 * clamp(best.hp / best.maxHp, 0, 1);
}

export function damageLine(sim: Sim) {
  const bits: string[] = [];
  const groups = new Map<string, number>();
  for (const part of sim.player.parts ?? []) {
    if (part.kind !== "engine" || part.maxHp <= 0) continue;
    const t = part.hp / part.maxHp;
    const prev = groups.get(part.mount);
    groups.set(part.mount, prev === undefined ? t : Math.min(prev, t));
  }
  const label: Record<string, string> = { nose: "Nose", port: "Port", starboard: "Stbd" };
  for (const [mount, t] of groups) {
    if (t >= 0.62) continue;
    const name = label[mount] ?? "Engine";
    bits.push(t <= 0 ? `${name} out` : t < 0.28 ? `${name} fire` : `${name} smoke`);
  }
  const guns = (sim.player.parts ?? []).filter((p) => p.kind === "gunner");
  if (guns.some((g) => g.hp <= 0)) bits.push("Gunner down");
  else if (guns.some((g) => g.maxHp > 0 && g.hp / g.maxHp < 0.62)) bits.push("Gunner slow");
  return bits.join(" · ");
}

function partWord(part: ShipPart, stage: number) {
  if (part.kind === "gunner") {
    if (stage === 1) return "Gunner hit";
    if (stage === 2) return "Slow fire";
    return "Gunner down";
  }
  const side = part.mount === "port" ? "Port" : part.mount === "starboard" ? "Stbd" : "Nose";
  if (stage === 1) return `${side} smoke`;
  if (stage === 2) return `${side} fire`;
  return `${side} out`;
}

function notePart(sim: Sim, part: ShipPart) {
  const t = part.maxHp > 0 ? part.hp / part.maxHp : 0;
  const stage = t <= 0 ? 3 : t < 0.28 ? 2 : t < 0.62 ? 1 : 0;
  if (stage <= part.stage) return;
  part.stage = stage;
  const at = localToWorld(part.ox, part.oy, sim.player.yaw, sim.player.x, sim.player.y);
  sim.floaters.push({ x: at.x, y: at.y + 16, text: partWord(part, stage), life: 1.15 });
  if (stage >= 2) {
    for (let i = 0; i < 5; i++) {
      sim.particles.push({
        x: at.x,
        y: at.y,
        vx: (Math.random() - 0.5) * 40,
        vy: (Math.random() - 0.5) * 40,
        life: 0.28,
        max: 0.28,
        kind: i % 2 === 0 ? "fire" : "spark",
        r: 3 + i,
      });
    }
  }
}

function strikePlayer(sim: Sim, amount: number, wx: number, wy: number, punch = 6) {
  const p = sim.player;
  p.hp -= amount;
  p.iframes = 0.78;
  p.hurt = 0.18;
  sim.shake = Math.max(sim.shake, punch);
  sim.flash = 0.45;
  sim.freeze = 0.04;
  sim.audio?.hit();
  const local = worldToLocal(wx, wy, p.yaw, p.x, p.y);
  let best: ShipPart | null = null;
  let bestD = 1e9;
  for (const part of p.parts ?? []) {
    const d = Math.hypot(part.ox - local.ox, part.oy - local.oy);
    if (d < part.r + 5 && d < bestD) {
      best = part;
      bestD = d;
    }
  }
  if (!best) return;
  best.hp = Math.max(0, best.hp - amount);
  notePart(sim, best);
  const at = localToWorld(best.ox, best.oy, p.yaw, p.x, p.y);
  sim.particles.push({ x: at.x, y: at.y, vx: 0, vy: 8, life: 0.12, max: 0.12, kind: "spark", r: 5 });
}

function ventShip(sim: Sim, dt: number) {
  if (sim.mode !== "fly" || sim.bossState === "dying") return;
  const p = sim.player;
  const aft = localToWorld(0, -1, p.yaw, 0, 0);
  const wear = p.maxHp > 0 ? 1 - clamp(p.hp / p.maxHp, 0, 1) : 0;
  const rate = sim.reduce ? 0.45 : 1;
  for (const part of p.parts ?? []) {
    if (part.kind !== "engine" || part.maxHp <= 0) continue;
    const hurt = 1 - clamp(part.hp / part.maxHp, 0, 1);
    if (hurt < 0.2) continue;
    const chance = (hurt > 0.68 ? 9 : 4.2) * dt * rate;
    if (Math.random() > chance) continue;
    const at = localToWorld(part.ox, part.oy, p.yaw, p.x, p.y);
    const fire = hurt > 0.68;
    sim.particles.push({
      x: at.x + (Math.random() - 0.5) * 3,
      y: at.y + (Math.random() - 0.5) * 3,
      vx: p.vx * (fire ? 0.55 : 0.08) + aft.x * (fire ? 8 : 14) + (Math.random() - 0.5) * 12,
      vy: p.vy * (fire ? 0.55 : 0.08) + aft.y * (fire ? 8 : 14) + (Math.random() - 0.5) * 10,
      life: fire ? 0.32 : 0.75,
      max: fire ? 0.32 : 0.75,
      kind: fire && Math.random() < 0.7 ? "fire" : "smoke",
      r: fire ? 3.4 : 4.2 + hurt * 3,
    });
  }
  if (wear > 0.42 && Math.random() < wear * 3.2 * dt * rate) {
    sim.particles.push({
      x: p.x + (Math.random() - 0.5) * 8,
      y: p.y + (Math.random() - 0.5) * 6,
      vx: p.vx * 0.05 + aft.x * 10,
      vy: p.vy * 0.05 + aft.y * 10,
      life: 0.6,
      max: 0.6,
      kind: "smoke",
      r: 3.2 + wear * 2.4,
    });
  }
}

export function step(sim: Sim, dt: number, keys: ReadonlySet<string>) {
  if (sim.mode === "pause" || sim.mode === "debrief" || sim.mode === "hangar") return;
  sim.time += dt;
  if (sim.mode === "attract") {
    sim.rail += 86 * dt;
    sim.player.yaw = -Math.sin(sim.time * 0.65) * 0.28;
    sim.player.bank = Math.sin(sim.time * 0.65) * 0.95;
    sim.player.bankVel = Math.cos(sim.time * 0.65) * 0.4;
    sim.player.relX = Math.sin(sim.time * 0.37) * 36;
    sim.player.relY = -10;
    sim.player.speed = 70;
    placePlayer(sim);
    sim.audio?.engine(0.35, "biplane");
    ageFx(sim, dt);
    return;
  }

  if (sim.freeze > 0) {
    sim.freeze -= dt;
    ageFx(sim, dt);
    return;
  }

  const d = sim.derived;
  const maneuver = d?.maneuver ?? 1;
  const speedStat = d?.speed ?? 1;
  const rofMod = d?.rof ?? 1;
  const power = engineOutput(sim);
  const cough = sputterMul(sim);
  const drive = (0.5 + 0.5 * power) * cough;
  const handling = maneuver * (0.62 + 0.38 * power);
  const auto = autopilot(sim);
  const probed = sim.probeKeys != null || sim.probeSteer != null;
  const axes = readAxes(sim, keys);
  let ix = auto.ix;
  let iy = auto.iy;
  let focus = auto.focus;
  sim.pilotCall = auto.call;
  if (probed) {
    ix = clamp(-axes.steer, -1, 1);
    iy = axes.fore === 0 ? 0.42 : axes.fore;
    focus = axes.focus;
    sim.pilotCall = "Stick";
  } else if (power < 0.34) {
    sim.pilotCall = "Engines failing";
  } else if (power < 0.72) {
    sim.pilotCall = "Engine rough";
  }
  const foreTarget = iy > 0.2 ? iy : iy < -0.15 ? 0.12 : 0.4;
  sim.player.speed = moveToward(
    sim.player.speed,
    (48 + 168 * foreTarget) * speedStat * drive,
    (power < 0.85 ? 80 : 220) * dt,
  );
  const bankTarget = clamp(ix * 1.05, -1, 1);
  if (sim.reduce) {
    sim.player.bank = moveToward(sim.player.bank, bankTarget, 1.4 * dt);
    sim.player.bankVel = 0;
  } else {
    const accel = (bankTarget - sim.player.bank) * (14 + 14 * handling) - sim.player.bankVel * 6.2;
    sim.player.bankVel += accel * dt;
    sim.player.bank = clamp(sim.player.bank + sim.player.bankVel * dt, -1.12, 1.12);
  }
  const pull = enginePull(sim);
  const yawTarget = -sim.player.bank * 0.46 + pull * 0.22;
  sim.player.yaw = moveToward(sim.player.yaw, yawTarget, (1.1 + handling * 1.5) * dt);

  const mag = Math.hypot(ix, iy);
  if (mag > 1) {
    ix /= mag;
    iy /= mag;
  }

  const focusScale = focus ? 0.62 : 1;
  const maxMove = (188 + 36 * handling) * focusScale;
  const agility = (3.2 + 9 * handling) * maxMove;
  sim.player.mvx = moveToward(sim.player.mvx, ix * maxMove, agility * dt);
  sim.player.mvy = moveToward(sim.player.mvy, iy * maxMove * 0.92, agility * dt);
  sim.player.mvx -= pull * 36 * dt;
  sim.player.relX += sim.player.mvx * dt;
  sim.player.relY += sim.player.mvy * dt;
  const turning = sim.turn > 0 && sim.turn < Math.PI;
  if (turning) {
    const before = Math.cos(sim.turn);
    sim.turn = Math.min(Math.PI, sim.turn + dt * 1.7);
    if (before > 0 && Math.cos(sim.turn) <= 0) {
      const fort = sim.enemies.find((e) => e.setpiece === "fortress" && e.alive);
      if (fort) fort.y = sim.rail + sim.h * 0.98;
    }
    if (sim.turn >= Math.PI - 0.001) sim.turn = 0;
  } else {
    sim.rail += sim.mission * dt * drive;
    const fort = sim.enemies.find((e) => e.setpiece === "fortress" && e.alive);
    if (fort && fort.parts?.some((part) => part.alive) && screenY(sim, fort.y) > sim.h + 40) {
      sim.pass += 1;
      sim.turn = 0.02;
      sim.banner = { text: `Pass ${sim.pass}`, sub: "The ground turns", t: 1.8 };
    }
  }

  const top = 76;
  const bottom = Math.max(top + 90, sim.h - 168);
  const anchor = sim.h * 0.52;
  const maxRel = anchor - top;
  const minRel = anchor - bottom;
  sim.player.relY = clamp(sim.player.relY, Math.min(minRel, maxRel), Math.max(minRel, maxRel));
  sim.player.relX = clamp(sim.player.relX, -sim.w * 0.4, sim.w * 0.4);
  placePlayer(sim);
  sim.player.vx = sim.player.mvx;
  sim.player.vy = sim.player.mvy + sim.mission;
  sim.player.iframes = Math.max(0, sim.player.iframes - dt);
  sim.player.hurt = Math.max(0, sim.player.hurt - dt);

  if (sim.bossState === "pending") {
    sim.spawnIn -= dt;
    const alive = sim.enemies.filter((e) => e.alive).length;
    if (sim.spawnIn <= 0 && alive < (sim.threatCap || 7)) {
      sim.spawnIn = sim.threatGap > 0 ? sim.threatGap : Math.max(0.95, 1.85 - sim.time * 0.018);
      const rolled = rollKind(sim);
      const grounded = rolled === "turret" || rolled === "flak";
      const kind: Enemy["kind"] = sim.theme === "cloud" && grounded ? "fighter" : rolled === "flak" ? "turret" : rolled;
      const enemy = spawnEnemy(sim, kind);
      if (rolled === "flak" && kind === "turret") {
        enemy.battery = "flak";
        enemy.hp = Math.round(enemy.hp * 1.35);
        enemy.maxHp = enemy.hp;
        enemy.r = 22;
        enemy.scale = 1.15;
        enemy.score = 110;
      } else if (kind === "turret") {
        enemy.battery = "gun";
      }
    }
    if (sim.time > sim.contractClock) {
      if (sim.contractBoss) {
        if (sim.setpiece !== "ace") spawnSetpiece(sim);
        else spawnEnemy(sim, "boss");
        sim.bossState = "active";
        sim.banner = {
          text: sim.bossName || BOSSES[sim.era].name,
          sub: sim.setpiece === "ace" ? BOSSES[sim.era].sub : sim.banner?.sub ?? "",
          t: 2.4,
        };
        sim.audio?.boom(true);
      } else {
        sim.bossState = "dying";
        sim.exit = 1.35;
        sim.banner = {
          text: sim.territoryId ? "Patrol filled" : "Contract filled",
          sub: sim.banner?.sub ?? (sim.territoryId ? "The ground holds" : "Paid"),
          t: 1.8,
        };
        sim.score += 180;
      }
    }
  }

  steerEnemies(sim, dt);

  sim.sight = null;
  sim.shotQueued = null;
  sim.gunnerFlash = Math.max(0, sim.gunnerFlash - dt);
  if (sim.bossState !== "dying") {
    let want = 0;
    let tracking = false;
    for (const gun of sim.guns) {
      if (backseat(gun)) {
        const origin = localToWorld(gun.ox, gun.oy, sim.player.yaw, sim.player.x, sim.player.y);
        const center = -sim.player.yaw + gun.bearing;
        const live = resolveWeapon(gun.weapon, gun.level, gun.addon);
        const tracked = pickTarget(sim, origin.x, origin.y, live, center, gun.sweep);
        if (tracked) {
          const ang = aimAngle(tracked.x - origin.x, tracked.y - origin.y);
          want = clamp(wrapAngle(ang - center), -gun.sweep, gun.sweep);
          tracking = true;
        }
      }
      gun.cd -= dt;
      if (gun.cd > 0) continue;
      const crew = gunnerFactor(sim, gun);
      const rof = resolveWeapon(gun.weapon, gun.level, gun.addon).rof * rofMod * (focus ? 0.85 : 1) * crew;
      if (tryFire(sim, gun)) {
        gun.cd = 1 / Math.max(0.2, rof);
        if (backseat(gun)) sim.gunnerFlash = 0.1;
      }
    }
    const dorsal = (sim.player.parts ?? []).find((part) => part.kind === "gunner" && part.mount === "dorsal");
    const swing = dorsal && dorsal.maxHp > 0 ? 0.32 + 0.68 * clamp(dorsal.hp / dorsal.maxHp, 0, 1) : 1;
    sim.gunner = moveToward(sim.gunner, tracking ? want : 0, (tracking ? 3.4 : 1.5) * swing * dt);
  }
  if (sim.shotQueued) sim.audio?.shot(sim.shotQueued);
  if (!sim.sight && sim.guns.length) {
    const nose = localToWorld(0, 150, sim.player.yaw, sim.player.x, sim.player.y);
    sim.sight = { x: nose.x, y: nose.y, locked: false };
  }

  for (const b of sim.bullets) {
    if (b.homing > 0) {
      let target = sim.enemies.find((e) => e.alive && e.id === b.target);
      if (!target) {
        let best: Enemy | null = null;
        let bestD = 1e9;
        for (const e of sim.enemies) {
          if (!e.alive) continue;
          const d = Math.hypot(e.x - b.x, e.y - b.y);
          if (d < bestD) {
            best = e;
            bestD = d;
          }
        }
        target = best ?? undefined;
        if (target) b.target = target.id;
      }
      if (target) {
        const desired = aimAngle(target.x - b.x, target.y - b.y);
        let cur = aimAngle(b.vx, b.vy);
        const delta = clamp(wrapAngle(desired - cur), -b.homing * dt, b.homing * dt);
        cur += delta;
        const sp = Math.hypot(b.vx, b.vy);
        b.vx = Math.sin(cur) * sp;
        b.vy = Math.cos(cur) * sp;
      }
    }
    if (b.kind === "rocket" || b.kind === "missile") {
      const cap = b.kind === "missile" ? 18 : 10;
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > cap) b.trail.splice(0, b.trail.length - cap);
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
  }

  const p = sim.player;
  for (const b of sim.bullets) {
    if (b.life <= 0) continue;
    if (!b.friendly && p.iframes <= 0 && sim.bossState !== "dying") {
      if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + p.r) {
        const sp = Math.hypot(b.vx, b.vy) || 1;
        strikePlayer(sim, b.damage, b.x - (b.vx / sp) * 4, b.y - (b.vy / sp) * 4);
        b.life = 0;
        b.splash = 0;
        continue;
      }
    }
    if (!b.friendly) continue;
    for (const e of sim.enemies) {
      if (!e.alive) continue;
      if (e.parts) {
        if (hurtPart(sim, e, b.x, b.y, b.r, b.damage)) {
          if (b.splash > 0) {
            for (const part of openParts(e)) {
              const d = Math.hypot(e.x + part.ox - b.x, e.y + part.oy - b.y);
              if (d >= b.splash + part.r) continue;
              part.hp -= b.damage * 0.4 * (1 - d / (b.splash + part.r));
              if (part.hp <= 0) destroyPart(sim, e, part);
            }
            syncBoss(e);
          }
          b.life = 0;
          break;
        }
        continue;
      }
      if (Math.hypot(b.x - e.x, b.y - e.y) < b.r + e.r) {
        damageEnemy(e, b.damage);
        if (b.splash > 0) splash(sim, b.x, b.y, b.splash, b.damage * 0.45);
        b.life = 0;
        break;
      }
    }
  }
  sim.bullets = sim.bullets.filter((b) => {
    if (b.life > 0) return Math.abs(screenY(sim, b.y)) < sim.h + 200;
    if (!b.friendly && b.splash > 0) burstFlak(sim, b);
    return false;
  });

  if (sim.bossState !== "dying") {
    for (const e of sim.enemies) {
      if (!e.alive || p.iframes > 0) continue;
      if (Math.hypot(e.x - p.x, e.y - p.y) < e.r * 0.7 + p.r) {
        strikePlayer(sim, e.boss ? 18 : 14, e.x, e.y, 7);
        if (!e.boss) damageEnemy(e, 20);
      }
    }
  }

  for (const e of sim.enemies) {
    if (e.alive && e.hp <= 0) killEnemy(sim, e);
  }
  sim.enemies = sim.enemies.filter((e) => {
    if (!e.alive && !e.boss) return false;
    if (e.boss && !e.alive) return false;
    const sy = screenY(sim, e.y);
    if (!e.boss && (sy > sim.h + 120 || sy < -520)) return false;
    return e.alive;
  });

  if (sim.floaters.length > 14) sim.floaters.splice(0, sim.floaters.length - 14);

  sim.audio?.engine(clamp(sim.player.speed / 200, 0, 1), sim.era);
  ventShip(sim, dt);
  ageFx(sim, dt);

  if (!sim.ended && sim.player.hp <= 0 && sim.bossState !== "dying" && sim.bossState !== "dead") {
    sim.player.hp = 0;
    sim.ended = true;
    sim.mode = "debrief";
    sim.audio?.boom(true);
    sim.audio?.silence();
    return;
  }
  if (!sim.ended && sim.bossState === "dying") {
    sim.exit -= dt;
    if (sim.exit <= 0) {
      sim.bossState = "dead";
      sim.ended = true;
      sim.mode = "debrief";
      sim.audio?.silence();
    }
  }
}
