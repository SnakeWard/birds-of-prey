import {
  CONTRACTS,
  ENGINES,
  FRAMES,
  WEAPONS,
  WINGS,
  eraGateLabel,
  fitsCaliber,
  getContract,
  getEngine,
  getFrame,
  getWeapon,
  getWing,
  unlockLabel,
  type Era,
  type FrameDef,
  type EngineDef,
  type HardpointRole,
  type Unlock,
  type WeaponDef,
  type WingDef,
} from "./data";
import { blankMark, getTerritory, warOrders, type GroundMark } from "./war";
import { MAX_WEAPON_LEVEL, addonById, addonKey } from "./upgrades";

export interface Loadout {
  era: Era;
  frame: string;
  wings: string;
  engine: string;
  mounts: Record<string, string | null>;
}

export interface Save {
  version: 1;
  salvage: number;
  best: number;
  total: number;
  sorties: number;
  bosses: Record<Era, number>;
  clears: Record<Era, number>;
  parts: string[];
  levels: Record<string, number>;
  /** `${weaponId}:${addonId}` already paid for. */
  ownedAddons: string[];
  /** One fitting per gun. Missing means bare. */
  fitted: Record<string, string>;
  loadout: Loadout;
  contract: string;
  /** Selected ground on the war map. */
  territory: string;
  /** Patrols flown and whether the objective is down. */
  grounds: Record<string, GroundMark>;
  done: string[];
  fresh: string[];
  ai: boolean;
  muted: boolean;
}

export interface DerivedGun {
  weapon: WeaponDef;
  hardpointId: string;
  name: string;
  ox: number;
  oy: number;
  level: number;
  addon: string | null;
  role: HardpointRole;
  bearing: number;
  sweep: number;
}

export interface Derived {
  frame: FrameDef;
  wings: WingDef;
  engine: EngineDef;
  maneuver: number;
  speed: number;
  rof: number;
  hp: number;
  weaponWeight: number;
  guns: DerivedGun[];
}

export interface SortieResult {
  victory: boolean;
  score: number;
  era: Era;
  salvage: number;
  notes: string[];
  bossName: string;
  contractName: string;
  contractBoss: boolean;
  /** True when the sortie was a war-map ground, not a mercenary contract. */
  ground: boolean;
}

const KEY = "birds-of-prey-save-v1";

const STARTER_FRAMES = ["sparrow", "jenny", "hornet", "vimy", "wildcat", "jug", "dart", "sabre"];
const STARTER_WINGS = ["bp-clip", "bp-patrol", "bp-bomb", "sp-clip", "sp-laminar", "sp-davis", "jt-stub", "jt-standard", "jt-crescent"];
const STARTER_ENGINES = ["bp-80", "bp-110", "bp-gang", "sp-radial", "sp-merlin", "sp-gang", "jt-turbo", "jt-after", "jt-gang"];
const STARTER_WEAPONS = ["vickers", "trench", "madsen", "lemat", "m30", "m50", "hispano", "hvar", "pulse", "sidewinder"];

function blank(): Save {
  return {
    version: 1,
    salvage: 0,
    best: 0,
    total: 0,
    sorties: 0,
    bosses: { biplane: 0, single: 0, jet: 0 },
    clears: { biplane: 0, single: 0, jet: 0 },
    parts: [
      ...STARTER_FRAMES,
      ...STARTER_WINGS,
      ...STARTER_ENGINES,
      ...STARTER_WEAPONS,
    ],
    levels: {},
    ownedAddons: [],
    fitted: {},
    loadout: {
      era: "biplane",
      frame: "jenny",
      wings: "bp-patrol",
      engine: "bp-110",
      mounts: { nose: "vickers", wingL: "madsen", wingR: "vickers" },
    },
    contract: "bp-drache",
    territory: "channel",
    grounds: {},
    done: [],
    fresh: [],
    ai: true,
    muted: false,
  };
}

export function eraUnlocked(save: Save, era: Era) {
  if (era === "biplane") return true;
  if (era === "single") return save.bosses.biplane > 0 || save.total >= 5000;
  return save.bosses.single > 0 || save.total >= 12000;
}

export function partUnlocked(save: Save, unlock: Unlock) {
  if (unlock.type === "start") return true;
  if (unlock.type === "score") return save.total >= unlock.score || save.best >= unlock.score;
  return save.bosses[unlock.era] > 0;
}

export function owns(save: Save, id: string) {
  return save.parts.includes(id);
}

function catalogOwned<T extends { id: string; era: Era; unlock: Unlock }>(
  save: Save,
  list: T[],
  era: Era,
) {
  return list.filter((item) => item.era === era && owns(save, item.id) && partUnlocked(save, item.unlock));
}

export function upgradeCost(level: number) {
  return 30 + level * 28;
}

export function weaponLevel(save: Save, id: string) {
  return save.levels[id] ?? 0;
}

export function derive(save: Save): Derived {
  const frame = getFrame(save.loadout.frame) ?? FRAMES[1];
  const wings = getWing(save.loadout.wings) ?? WINGS[1];
  const engine = getEngine(save.loadout.engine) ?? ENGINES[1];
  const guns: DerivedGun[] = [];
  let weaponWeight = 0;
  const weightOf = { light: 0.45, medium: 1, heavy: 1.65 };
  for (const hp of frame.hardpoints) {
    const id = save.loadout.mounts[hp.id];
    if (!id) continue;
    const weapon = getWeapon(id);
    if (!weapon) continue;
    if (weapon.era !== frame.era) continue;
    if (!owns(save, id) || !partUnlocked(save, weapon.unlock)) continue;
    if (!fitsCaliber(weapon.caliber, hp.max)) continue;
    weaponWeight += weightOf[weapon.caliber];
    guns.push({
      weapon,
      hardpointId: hp.id,
      name: hp.name,
      ox: hp.ox,
      oy: hp.oy,
      level: weaponLevel(save, id),
      addon: fittedAddon(save, id),
      role: hp.role,
      bearing: hp.bearing,
      sweep: hp.sweep,
    });
  }
  const maneuver =
    frame.maneuver * wings.turn * engine.agility * (1 / (1 + weaponWeight * 0.055));
  const speed = frame.speed * wings.speed * engine.speed * (1 / (1 + weaponWeight * 0.03));
  const hp = Math.round(frame.hp * engine.armor);
  return { frame, wings, engine, maneuver, speed, rof: frame.rof, hp, weaponWeight, guns };
}

function grantMet(save: Save) {
  const notes: string[] = [];
  const pool = [
    ...FRAMES.map((p) => ({ id: p.id, name: p.name, unlock: p.unlock, era: p.era })),
    ...WINGS.map((p) => ({ id: p.id, name: p.name, unlock: p.unlock, era: p.era })),
    ...ENGINES.map((p) => ({ id: p.id, name: p.name, unlock: p.unlock, era: p.era })),
    ...WEAPONS.map((p) => ({ id: p.id, name: p.name, unlock: p.unlock, era: p.era })),
  ];
  for (const era of ["biplane", "single", "jet"] as const) {
    if (eraUnlocked(save, era)) {
      for (const item of pool) {
        if (item.era !== era || item.unlock.type !== "start") continue;
        if (!save.parts.includes(item.id)) {
          save.parts.push(item.id);
          save.fresh.push(item.id);
          notes.push(`${item.name} issued`);
        }
      }
    }
  }
  for (const item of pool) {
    if (save.parts.includes(item.id)) continue;
    if (!partUnlocked(save, item.unlock)) continue;
    if (!eraUnlocked(save, item.era) && item.unlock.type !== "boss" && item.unlock.type !== "score") continue;
    if (!eraUnlocked(save, item.era)) continue;
    save.parts.push(item.id);
    save.fresh.push(item.id);
    notes.push(`${item.name} — ${unlockLabel(item.unlock)}`);
  }
  return notes;
}

export function settle(
  save: Save,
  victory: boolean,
  score: number,
  era: Era,
  contractId: string,
  territoryId = "",
): SortieResult {
  const next = structuredClone(save);
  const contract = getContract(contractId);
  const ground = territoryId ? getTerritory(territoryId) : undefined;
  const mark = ground ? (next.grounds[ground.id] ?? blankMark()) : null;
  const orders = ground && mark ? warOrders(ground, mark) : null;
  next.total += score;
  next.best = Math.max(next.best, score);
  next.sorties += 1;
  const warBoss = Boolean(victory && orders?.boss);
  if (victory && (contract?.boss || warBoss)) {
    next.bosses[era] += 1;
    next.clears[era] += 1;
  } else if (victory) {
    next.clears[era] += 1;
  }
  const hadSingle = eraUnlocked(save, "single");
  const hadJet = eraUnlocked(save, "jet");
  const notes = grantMet(next);
  if (!hadSingle && eraUnlocked(next, "single")) notes.unshift("Single-engine era unlocked");
  if (!hadJet && eraUnlocked(next, "jet")) notes.unshift("Jet era unlocked");
  if (victory && ground && mark && orders) {
    if (orders.boss) {
      mark.boss = true;
      notes.unshift(`${ground.bossName} is down. ${ground.name} is held.`);
    } else {
      mark.patrols = Math.min(ground.defense, mark.patrols + 1);
      notes.unshift(
        mark.patrols >= ground.defense
          ? `${ground.bossName} is waiting on ${ground.name}.`
          : `${ground.name}: patrol ${mark.patrols} of ${ground.defense}.`,
      );
    }
    next.grounds[ground.id] = mark;
  } else if (victory && contract && !next.done.includes(contract.id)) {
    next.done.push(contract.id);
    notes.unshift(`${contract.name} stamped`);
  }
  const salvage = Math.round((victory ? 80 : 22) + score / (victory ? 6 : 12));
  const payoff = victory ? (orders?.payoff ?? (contract ? contract.payoff : 0)) : 0;
  next.salvage += salvage + payoff;
  persist(next);
  return {
    victory,
    score,
    era,
    salvage: salvage + payoff,
    notes: notes.slice(0, 6),
    bossName: warBoss ? ground!.bossName : contract?.boss ? contract.name : "",
    contractName: ground?.name ?? contract?.name ?? "",
    contractBoss: warBoss || (contract?.boss ?? false),
    ground: Boolean(ground),
  };
}

function legalize(save: Save) {
  if (!eraUnlocked(save, save.loadout.era)) save.loadout.era = "biplane";
  const era = save.loadout.era;
  const frames = catalogOwned(save, FRAMES, era);
  if (!frames.some((f) => f.id === save.loadout.frame)) {
    save.loadout.frame = (frames[0] ?? FRAMES.find((f) => f.era === era)!).id;
  }
  const wings = catalogOwned(save, WINGS, era);
  if (!wings.some((w) => w.id === save.loadout.wings)) {
    save.loadout.wings = (wings[0] ?? WINGS.find((w) => w.era === era)!).id;
  }
  const engines = catalogOwned(save, ENGINES, era);
  if (!engines.some((e) => e.id === save.loadout.engine)) {
    save.loadout.engine = (engines[0] ?? ENGINES.find((e) => e.era === era)!).id;
  }
  const frame = getFrame(save.loadout.frame)!;
  const mounts: Record<string, string | null> = {};
  for (const hp of frame.hardpoints) {
    const id = save.loadout.mounts[hp.id];
    const weapon = id ? getWeapon(id) : undefined;
    if (
      weapon &&
      weapon.era === era &&
      owns(save, weapon.id) &&
      fitsCaliber(weapon.caliber, hp.max)
    ) {
      mounts[hp.id] = weapon.id;
    } else {
      mounts[hp.id] = null;
    }
  }
  save.loadout.mounts = mounts;
}

export function sanitize(raw: Partial<Save> | null): Save {
  const base = blank();
  if (!raw || raw.version !== 1) return base;
  const save: Save = {
    ...base,
    ...raw,
    version: 1,
    bosses: { ...base.bosses, ...raw.bosses },
    clears: { ...base.clears, ...raw.clears },
    levels: { ...raw.levels },
    ownedAddons: Array.isArray(raw.ownedAddons)
      ? raw.ownedAddons.filter((id) => typeof id === "string")
      : [],
    fitted:
      raw.fitted && typeof raw.fitted === "object"
        ? Object.fromEntries(
            Object.entries(raw.fitted).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
          )
        : {},
    parts: Array.isArray(raw.parts) ? [...new Set([...base.parts, ...raw.parts])] : base.parts,
    fresh: Array.isArray(raw.fresh) ? raw.fresh : [],
    contract: typeof raw.contract === "string" ? raw.contract : base.contract,
    territory: typeof raw.territory === "string" && getTerritory(raw.territory) ? raw.territory : base.territory,
    grounds: cleanGrounds(raw.grounds),
    done: Array.isArray(raw.done) ? raw.done.filter((id) => typeof id === "string") : [],
    loadout: {
      ...base.loadout,
      ...raw.loadout,
      mounts: { ...base.loadout.mounts, ...raw.loadout?.mounts },
    },
  };
  for (const id of base.parts) if (!save.parts.includes(id)) save.parts.push(id);
  grantMet(save);
  legalize(save);
  cleanArmory(save);
  if (!getContract(save.contract) || !contractOpen(save, save.contract)) save.contract = "bp-drache";
  return save;
}

function cleanGrounds(raw: unknown): Record<string, GroundMark> {
  const out: Record<string, GroundMark> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!getTerritory(id) || !value || typeof value !== "object") continue;
    const row = value as { patrols?: unknown; boss?: unknown };
    const patrols = typeof row.patrols === "number" && row.patrols > 0 ? Math.floor(row.patrols) : 0;
    out[id] = { patrols, boss: row.boss === true };
  }
  return out;
}

export function selectTerritory(save: Save, id: string) {
  if (!getTerritory(id)) return save;
  const next = structuredClone(save);
  next.territory = id;
  persist(next);
  return next;
}

export function loadSave(): Save {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    return sanitize(JSON.parse(raw) as Save);
  } catch {
    return blank();
  }
}

type PersistListener = (save: Save) => void;
let persistListener: PersistListener | null = null;

/** The account sync listens here. Local storage still happens first. */
export function onPersist(listener: PersistListener) {
  persistListener = listener;
  return () => {
    if (persistListener === listener) persistListener = null;
  };
}

export function persist(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* private mode */
  }
  persistListener?.(save);
}

function clone(save: Save) {
  return structuredClone(save);
}

export function withLegal(save: Save, edit: (draft: Save) => void) {
  const next = clone(save);
  edit(next);
  legalize(next);
  persist(next);
  return next;
}

export function contractOpen(save: Save, id: string) {
  const contract = getContract(id);
  if (!contract) return false;
  if (!eraUnlocked(save, contract.era)) return false;
  return partUnlocked(save, contract.unlock);
}

export function setContract(save: Save, id: string) {
  if (!contractOpen(save, id)) return save;
  const next = clone(save);
  next.contract = id;
  persist(next);
  return next;
}

export function setEra(save: Save, era: Era) {
  if (!eraUnlocked(save, era)) return save;
  return withLegal(save, (draft) => {
    draft.loadout.era = era;
    draft.loadout.frame = "";
    draft.loadout.wings = "";
    draft.loadout.engine = "";
    draft.loadout.mounts = {};
    legalize(draft);
    autofillDraft(draft);
  });
}

export function setPart(save: Save, kind: "frame" | "wings" | "engine", id: string) {
  return withLegal(save, (draft) => {
    if (kind === "frame") draft.loadout.frame = id;
    if (kind === "wings") draft.loadout.wings = id;
    if (kind === "engine") draft.loadout.engine = id;
    if (kind === "frame") {
      const frame = getFrame(id);
      const keep: Record<string, string | null> = {};
      if (frame) {
        for (const hp of frame.hardpoints) keep[hp.id] = draft.loadout.mounts[hp.id] ?? null;
      }
      draft.loadout.mounts = keep;
      legalize(draft);
      autofillDraft(draft);
    }
  });
}

export function setMount(save: Save, hardpointId: string, weaponId: string | null) {
  return withLegal(save, (draft) => {
    draft.loadout.mounts[hardpointId] = weaponId;
  });
}

export function upgradeWeapon(save: Save, weaponId: string) {
  const level = weaponLevel(save, weaponId);
  if (level >= MAX_WEAPON_LEVEL) return save;
  if (!owns(save, weaponId)) return save;
  const cost = upgradeCost(level);
  if (save.salvage < cost) return save;
  const next = clone(save);
  next.salvage -= cost;
  next.levels[weaponId] = level + 1;
  persist(next);
  return next;
}

export function addonOwned(save: Save, weaponId: string, addonId: string) {
  return save.ownedAddons.includes(addonKey(weaponId, addonId));
}

export function fittedAddon(save: Save, weaponId: string) {
  const id = save.fitted[weaponId];
  if (!id || !addonOwned(save, weaponId, id)) return null;
  return id;
}

export function buyAddon(save: Save, weaponId: string, addonId: string) {
  const weapon = getWeapon(weaponId);
  if (!weapon || !owns(save, weaponId) || !partUnlocked(save, weapon.unlock)) return save;
  if (!addonById(weapon.kind, addonId)) return save;
  if (addonOwned(save, weaponId, addonId)) return fitAddon(save, weaponId, addonId);
  const addon = addonById(weapon.kind, addonId)!;
  if (save.salvage < addon.cost) return save;
  const next = clone(save);
  next.salvage -= addon.cost;
  next.ownedAddons.push(addonKey(weaponId, addonId));
  next.fitted[weaponId] = addonId;
  persist(next);
  return next;
}

export function fitAddon(save: Save, weaponId: string, addonId: string | null) {
  const weapon = getWeapon(weaponId);
  if (!weapon || !owns(save, weaponId)) return save;
  if (addonId && (!addonById(weapon.kind, addonId) || !addonOwned(save, weaponId, addonId))) return save;
  const next = clone(save);
  if (addonId) next.fitted[weaponId] = addonId;
  else delete next.fitted[weaponId];
  persist(next);
  return next;
}

function cleanArmory(save: Save) {
  save.ownedAddons = save.ownedAddons.filter((key) => {
    const split = key.indexOf(":");
    if (split <= 0) return false;
    const weapon = getWeapon(key.slice(0, split));
    return !!weapon && !!addonById(weapon.kind, key.slice(split + 1));
  });
  for (const weaponId of Object.keys(save.fitted)) {
    const addonId = save.fitted[weaponId];
    const weapon = getWeapon(weaponId);
    if (!weapon || !addonById(weapon.kind, addonId) || !addonOwned(save, weaponId, addonId)) {
      delete save.fitted[weaponId];
    }
  }
  for (const id of Object.keys(save.levels)) {
    const level = save.levels[id];
    if (!getWeapon(id) || typeof level !== "number" || !Number.isFinite(level) || level <= 0) delete save.levels[id];
    else save.levels[id] = Math.min(MAX_WEAPON_LEVEL, Math.floor(level));
  }
}

function autofillDraft(draft: Save) {
  const frame = getFrame(draft.loadout.frame);
  if (!frame) return;
  const options = catalogOwned(draft, WEAPONS, frame.era);
  let cursor = 0;
  for (const hp of frame.hardpoints) {
    if (draft.loadout.mounts[hp.id]) continue;
    for (let n = 0; n < options.length; n++) {
      const weapon = options[(cursor + n) % options.length];
      if (!fitsCaliber(weapon.caliber, hp.max)) continue;
      draft.loadout.mounts[hp.id] = weapon.id;
      cursor = (cursor + n + 1) % options.length;
      break;
    }
  }
}

export function autofit(save: Save) {
  return withLegal(save, (draft) => {
    const frame = getFrame(draft.loadout.frame);
    if (!frame) return;
    for (const hp of frame.hardpoints) draft.loadout.mounts[hp.id] = null;
    autofillDraft(draft);
  });
}

export function clearFresh(save: Save) {
  if (save.fresh.length === 0) return save;
  const next = clone(save);
  next.fresh = [];
  persist(next);
  return next;
}

export function listFor<T extends { id: string; era: Era; unlock: Unlock }>(list: T[], era: Era) {
  return list.filter((item) => item.era === era);
}

export { eraGateLabel };
