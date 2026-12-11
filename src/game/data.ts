export type Era = "biplane" | "single" | "jet";
export type Caliber = "light" | "medium" | "heavy";
export type Size = "small" | "medium" | "large";
export type Biome = "snow" | "desert" | "forest" | "mountain" | "farmland" | "roads";
export type Theme = Biome | "land" | "sea" | "cloud";
export type WeaponKind =
  | "mg"
  | "shotgun"
  | "rifle"
  | "cannon"
  | "rocket"
  | "laser"
  | "missile"
  | "lightning";

export type Livery = "linen" | "olive" | "dazzle" | "night" | "bare" | "stripe";
export type WingShape = "straight" | "clip" | "gull" | "taper" | "swept" | "delta";
export type EngineLook = "rotary" | "inline" | "radial" | "twin" | "turbo" | "burner" | "ram";
/** Biplane hulls. Color eras ignore this and vary by livery hue instead. */
export type AirProfile = "stubby" | "classic" | "hump" | "racer" | "sesqui" | "box" | "giant";

export type Unlock =
  | { type: "start" }
  | { type: "score"; score: number }
  | { type: "boss"; era: Era };

export type Airframe = "fighter" | "interceptor" | "bomber";
export type HardpointRole = "fixed" | "turret";
export type GunnerSpot = "dorsal" | "beams" | "tail";
export type EngineLayout = "single" | "twin" | "quad";

export interface Hardpoint {
  id: string;
  name: string;
  max: Caliber;
  /** Local offsets. +x starboard, +y nose. */
  ox: number;
  oy: number;
  role: HardpointRole;
  /** Aim center, radians off the nose. 0 forward, π aft, ±π/2 to the beams. */
  bearing: number;
  /** Half-angle a turret can cover. Fixed mounts ignore this and use the weapon arc. */
  sweep: number;
}

export interface FrameDef {
  id: string;
  era: Era;
  name: string;
  material: string;
  livery: Livery;
  /** Biplane silhouette. Later eras leave this unset. */
  profile?: AirProfile;
  size: Size;
  hp: number;
  /** Higher turns and changes direction faster. */
  maneuver: number;
  speed: number;
  rof: number;
  weight: number;
  /** Fighter is one engine. Interceptor is a twin. Bomber is four, with beam and tail guns. */
  airframe?: Airframe;
  hardpoints: Hardpoint[];
  unlock: Unlock;
}

export interface WingDef {
  id: string;
  era: Era;
  name: string;
  blurb: string;
  shape: WingShape;
  /** Wing span relative to the stock planform. Wider is easier to see and usually slower to reverse. */
  span: number;
  turn: number;
  speed: number;
  unlock: Unlock;
}

export interface EngineDef {
  id: string;
  era: Era;
  name: string;
  blurb: string;
  look: EngineLook;
  speed: number;
  agility: number;
  armor: number;
  unlock: Unlock;
}

export interface WeaponDef {
  id: string;
  era: Era;
  name: string;
  kind: WeaponKind;
  caliber: Caliber;
  blurb: string;
  rof: number;
  damage: number;
  speed: number;
  spread: number;
  pellets: number;
  range: number;
  /** Half-angle, radians, around the nose. Wider = more forgiving autofire. */
  arc: number;
  splash: number;
  homing: number;
  jumps: number;
  unlock: Unlock;
}

export const CALIBER_RANK: Record<Caliber, number> = { light: 0, medium: 1, heavy: 2 };

export const ERA_ORDER: Era[] = ["biplane", "single", "jet"];

export const ERA_META: Record<Era, { label: string; plate: string; look: string }> = {
  biplane: {
    label: "Biplane",
    plate: "1917 stock",
    look: "Black and white. Tell them by shape and shade.",
  },
  single: {
    label: "Single engine",
    plate: "Prop war",
    look: "Color film. Grain, scratches, and faded dye.",
  },
  jet: {
    label: "Jet",
    plate: "The next war",
    look: "Color comes up. The sight paints light.",
  },
};

export const THEME_NAME: Record<Theme, string> = {
  land: "Open fields",
  farmland: "Farmland",
  snow: "Snow",
  desert: "Desert",
  forest: "Forest",
  mountain: "Mountain",
  roads: "Roads",
  sea: "The narrow sea",
  cloud: "Overcast deck",
};

export const BOSSES: Record<Era, { name: string; sub: string; hp: number }> = {
  biplane: { name: "Red Drache", sub: "Triplane ace", hp: 1280 },
  single: { name: "Eisenwerk", sub: "Four-engine fortress", hp: 1680 },
  jet: { name: "Skyrake", sub: "Flying wing", hp: 1980 },
};

const start: Unlock = { type: "start" };
const score = (n: number): Unlock => ({ type: "score", score: n });
const boss = (era: Era): Unlock => ({ type: "boss", era });

const nose = (max: Caliber, oy = 18): Hardpoint => ({
  id: "nose",
  name: "Nose",
  max,
  ox: 0,
  oy,
  role: "fixed",
  bearing: 0,
  sweep: 0,
});
const port = (max: Caliber): Hardpoint => ({
  id: "wingL",
  name: "Port wing",
  max,
  ox: -18,
  oy: 2,
  role: "fixed",
  bearing: 0,
  sweep: 0,
});
const star = (max: Caliber): Hardpoint => ({
  id: "wingR",
  name: "Starboard",
  max,
  ox: 18,
  oy: 2,
  role: "fixed",
  bearing: 0,
  sweep: 0,
});
const belly = (max: Caliber): Hardpoint => ({
  id: "belly",
  name: "Belly",
  max,
  ox: 0,
  oy: -6,
  role: "fixed",
  bearing: 0,
  sweep: 0,
});
const dorsal = (max: Caliber): Hardpoint => ({
  id: "dorsal",
  name: "Backseat turret",
  max,
  ox: 0,
  oy: -10,
  role: "turret",
  bearing: Math.PI,
  sweep: Math.PI / 2 + 0.22,
});
const beamL = (max: Caliber): Hardpoint => ({
  id: "beamL",
  name: "Port beam",
  max,
  ox: -10,
  oy: -2,
  role: "turret",
  bearing: -Math.PI / 2,
  sweep: 1.15,
});
const beamR = (max: Caliber): Hardpoint => ({
  id: "beamR",
  name: "Starboard beam",
  max,
  ox: 10,
  oy: -2,
  role: "turret",
  bearing: Math.PI / 2,
  sweep: 1.15,
});
const tail = (max: Caliber): Hardpoint => ({
  id: "tail",
  name: "Tail gun",
  max,
  ox: 0,
  oy: -18,
  role: "turret",
  bearing: Math.PI,
  sweep: 1.35,
});

export const FRAMES: FrameDef[] = [
  {
    id: "sparrow",
    era: "biplane",
    name: "Sparrow",
    material: "Spruce and linen",
    livery: "linen",
    profile: "racer",
    size: "small",
    hp: 86,
    maneuver: 1.34,
    speed: 1.12,
    rof: 1.22,
    weight: 1,
    hardpoints: [nose("light", 14), port("light")],
    unlock: start,
  },
  {
    id: "jenny",
    era: "biplane",
    name: "Jenny",
    material: "Spruce, wire, and dope",
    livery: "stripe",
    profile: "classic",
    size: "medium",
    hp: 124,
    maneuver: 1,
    speed: 1,
    rof: 1,
    weight: 2,
    hardpoints: [nose("medium"), port("light"), star("light")],
    unlock: start,
  },
  {
    id: "gotha",
    era: "biplane",
    name: "Gotha",
    material: "Steel tube and fabric",
    livery: "olive",
    profile: "box",
    size: "large",
    hp: 188,
    maneuver: 0.78,
    speed: 0.9,
    rof: 0.88,
    weight: 4,
    airframe: "bomber",
    hardpoints: [nose("heavy", 22), beamL("medium"), beamR("medium"), tail("heavy")],
    unlock: boss("biplane"),
  },
  {
    id: "wildcat",
    era: "single",
    name: "Wildcat",
    material: "Light alloy skin",
    livery: "olive",
    size: "small",
    hp: 100,
    maneuver: 1.3,
    speed: 1.14,
    rof: 1.18,
    weight: 1.2,
    hardpoints: [nose("light", 16), port("light")],
    unlock: start,
  },
  {
    id: "jug",
    era: "single",
    name: "Jug",
    material: "Stressed aluminum",
    livery: "bare",
    size: "medium",
    hp: 146,
    maneuver: 0.98,
    speed: 1.02,
    rof: 1,
    weight: 2.4,
    hardpoints: [nose("medium"), port("medium"), star("light")],
    unlock: start,
  },
  {
    id: "invader",
    era: "single",
    name: "Invader",
    material: "Armor plate and alloy",
    livery: "olive",
    size: "large",
    hp: 214,
    maneuver: 0.76,
    speed: 0.9,
    rof: 0.86,
    weight: 4.4,
    airframe: "interceptor",
    hardpoints: [nose("heavy", 24), port("heavy"), star("medium"), dorsal("heavy")],
    unlock: boss("single"),
  },
  {
    id: "dart",
    era: "jet",
    name: "Dart",
    material: "Thin titanium",
    livery: "night",
    size: "small",
    hp: 108,
    maneuver: 1.36,
    speed: 1.18,
    rof: 1.2,
    weight: 1.1,
    hardpoints: [nose("light", 18), port("light")],
    unlock: start,
  },
  {
    id: "sabre",
    era: "jet",
    name: "Sabre",
    material: "Milled alloy",
    livery: "stripe",
    size: "medium",
    hp: 156,
    maneuver: 1.02,
    speed: 1.08,
    rof: 1,
    weight: 2.2,
    hardpoints: [nose("medium"), port("medium"), star("light")],
    unlock: start,
  },
  {
    id: "vindicator",
    era: "jet",
    name: "Vindicator",
    material: "Composite and plate",
    livery: "dazzle",
    size: "large",
    hp: 228,
    maneuver: 0.8,
    speed: 0.94,
    rof: 0.88,
    weight: 4.2,
    airframe: "interceptor",
    hardpoints: [nose("heavy", 26), port("heavy"), star("medium"), dorsal("medium")],
    unlock: score(7000),
  },
  {
    id: "pup",
    era: "biplane",
    name: "Pup",
    material: "Wire and cotton",
    livery: "linen",
    profile: "stubby",
    size: "small",
    hp: 74,
    maneuver: 1.48,
    speed: 1.06,
    rof: 1.28,
    weight: 0.8,
    hardpoints: [nose("light", 12)],
    unlock: score(600),
  },
  {
    id: "camel",
    era: "biplane",
    name: "Camel",
    material: "Clerget and fabric",
    livery: "night",
    profile: "hump",
    size: "small",
    hp: 92,
    maneuver: 1.4,
    speed: 1.02,
    rof: 1.16,
    weight: 1.1,
    hardpoints: [nose("light", 15), port("light")],
    unlock: score(1800),
  },
  {
    id: "dh4",
    era: "biplane",
    name: "Two-seater",
    material: "Ash longerons",
    livery: "olive",
    profile: "sesqui",
    size: "medium",
    hp: 156,
    maneuver: 0.88,
    speed: 0.96,
    rof: 0.94,
    weight: 2.8,
    hardpoints: [nose("medium"), port("medium"), star("light"), dorsal("medium")],
    unlock: score(2600),
  },
  {
    id: "corsair",
    era: "single",
    name: "Corsair",
    material: "Folding alloy wing",
    livery: "dazzle",
    size: "medium",
    hp: 132,
    maneuver: 1.16,
    speed: 1.08,
    rof: 1.06,
    weight: 2.1,
    hardpoints: [nose("medium"), port("medium"), star("medium")],
    unlock: score(2800),
  },
  {
    id: "mosquito",
    era: "single",
    name: "Wooden twin",
    material: "Plywood monocoque",
    livery: "bare",
    size: "medium",
    hp: 128,
    maneuver: 1.08,
    speed: 1.18,
    rof: 0.96,
    weight: 2.2,
    airframe: "interceptor",
    hardpoints: [nose("light", 18), port("heavy"), star("medium"), dorsal("medium")],
    unlock: score(4200),
  },
  {
    id: "lancet",
    era: "jet",
    name: "Lancet",
    material: "Shaved alloy",
    livery: "night",
    size: "small",
    hp: 96,
    maneuver: 1.42,
    speed: 1.16,
    rof: 1.24,
    weight: 1,
    hardpoints: [nose("light", 20), port("light")],
    unlock: score(5200),
  },
  {
    id: "thunder",
    era: "jet",
    name: "Thunder",
    material: "Thick plate",
    livery: "olive",
    size: "large",
    hp: 246,
    maneuver: 0.74,
    speed: 0.92,
    rof: 0.84,
    weight: 4.8,
    airframe: "bomber",
    hardpoints: [nose("heavy", 28), beamL("heavy"), beamR("heavy"), tail("medium")],
    unlock: boss("jet"),
  },
  {
    id: "hornet",
    era: "biplane",
    name: "Hornet",
    material: "Twin booms and fabric",
    livery: "olive",
    profile: "classic",
    size: "medium",
    hp: 148,
    maneuver: 1.06,
    speed: 1.04,
    rof: 1.02,
    weight: 2.6,
    airframe: "interceptor",
    hardpoints: [nose("medium"), port("light"), star("light"), dorsal("medium")],
    unlock: start,
  },
  {
    id: "nighthawk",
    era: "biplane",
    name: "Nighthawk",
    material: "Doped night fabric",
    livery: "night",
    profile: "hump",
    size: "medium",
    hp: 164,
    maneuver: 0.96,
    speed: 1.08,
    rof: 0.94,
    weight: 2.9,
    airframe: "interceptor",
    hardpoints: [nose("medium"), port("medium"), star("medium"), dorsal("heavy")],
    unlock: score(2000),
  },
  {
    id: "vimy",
    era: "biplane",
    name: "Vimy",
    material: "Spruce lattice",
    livery: "linen",
    profile: "box",
    size: "large",
    hp: 210,
    maneuver: 0.7,
    speed: 0.86,
    rof: 0.82,
    weight: 4.6,
    airframe: "bomber",
    hardpoints: [nose("medium"), beamL("light"), beamR("light"), tail("medium")],
    unlock: start,
  },
  {
    id: "staaken",
    era: "biplane",
    name: "Staaken",
    material: "Steel and dope",
    livery: "dazzle",
    profile: "giant",
    size: "large",
    hp: 248,
    maneuver: 0.64,
    speed: 0.82,
    rof: 0.78,
    weight: 5.2,
    airframe: "bomber",
    hardpoints: [nose("heavy", 20), beamL("heavy"), beamR("heavy"), tail("heavy")],
    unlock: score(3400),
  },
  {
    id: "whirlwind",
    era: "single",
    name: "Whirlwind",
    material: "Twin-boom alloy",
    livery: "bare",
    size: "medium",
    hp: 154,
    maneuver: 1.1,
    speed: 1.12,
    rof: 1.04,
    weight: 2.5,
    airframe: "interceptor",
    hardpoints: [nose("medium"), port("medium"), star("medium"), dorsal("medium")],
    unlock: start,
  },
  {
    id: "fortress",
    era: "single",
    name: "Fortress",
    material: "Stressed skin and plate",
    livery: "olive",
    size: "large",
    hp: 260,
    maneuver: 0.66,
    speed: 0.84,
    rof: 0.8,
    weight: 5.4,
    airframe: "bomber",
    hardpoints: [nose("medium"), beamL("medium"), beamR("medium"), tail("heavy")],
    unlock: start,
  },
  {
    id: "boxcar",
    era: "single",
    name: "Boxcar",
    material: "Bare transport plate",
    livery: "bare",
    size: "large",
    hp: 286,
    maneuver: 0.6,
    speed: 0.8,
    rof: 0.76,
    weight: 5.8,
    airframe: "bomber",
    hardpoints: [nose("heavy"), beamL("heavy"), beamR("heavy"), tail("heavy")],
    unlock: score(6200),
  },
  {
    id: "scimitar",
    era: "jet",
    name: "Scimitar",
    material: "Twin-pipe alloy",
    livery: "night",
    size: "medium",
    hp: 168,
    maneuver: 1.08,
    speed: 1.14,
    rof: 1.02,
    weight: 2.4,
    airframe: "interceptor",
    hardpoints: [nose("medium"), port("light"), star("light"), dorsal("medium")],
    unlock: start,
  },
  {
    id: "strato",
    era: "jet",
    name: "Strato",
    material: "High-altitude composite",
    livery: "dazzle",
    size: "large",
    hp: 274,
    maneuver: 0.68,
    speed: 0.9,
    rof: 0.82,
    weight: 5.2,
    airframe: "bomber",
    hardpoints: [nose("medium"), beamL("medium"), beamR("medium"), tail("heavy")],
    unlock: start,
  },
];

export const WINGS: WingDef[] = [
  { id: "bp-clip", era: "biplane", name: "Clip wing", blurb: "Short tips. Snaps the bank, bleeds speed.", shape: "clip", span: 0.78, turn: 1.2, speed: 0.92, unlock: start },
  { id: "bp-patrol", era: "biplane", name: "Patrol wing", blurb: "Straight stock wing. The honest middle.", shape: "straight", span: 1, turn: 1, speed: 1, unlock: start },
  { id: "bp-gull", era: "biplane", name: "Gull wing", blurb: "Bent planform. Rolls in harder, a touch slower.", shape: "gull", span: 1.05, turn: 1.14, speed: 0.96, unlock: score(800) },
  { id: "bp-span", era: "biplane", name: "Long span", blurb: "Wide straight wing. Glides. Hates a snap roll.", shape: "straight", span: 1.32, turn: 0.82, speed: 1.14, unlock: score(1200) },
  { id: "bp-racer", era: "biplane", name: "Racer taper", blurb: "Pointed tips. Speed, and a lazy reverse.", shape: "taper", span: 0.92, turn: 0.9, speed: 1.18, unlock: score(2200) },
  { id: "sp-clip", era: "single", name: "Clipped wing", blurb: "Squared tips. Faster into the bank.", shape: "clip", span: 0.8, turn: 1.16, speed: 0.95, unlock: start },
  { id: "sp-laminar", era: "single", name: "Laminar wing", blurb: "Tapered and clean at speed.", shape: "taper", span: 1.04, turn: 1, speed: 1.06, unlock: start },
  { id: "sp-gull", era: "single", name: "Inverted gull", blurb: "The bent wing. Sharp bank, less top speed.", shape: "gull", span: 1.08, turn: 1.12, speed: 0.98, unlock: score(2400) },
  { id: "sp-span", era: "single", name: "Broad wing", blurb: "Wide and straight. Carries weight. Slow to reverse.", shape: "straight", span: 1.28, turn: 0.84, speed: 1.1, unlock: score(3200) },
  { id: "sp-sweep", era: "single", name: "Swept tip", blurb: "Tips raked back. Holds speed in a dive.", shape: "swept", span: 1.02, turn: 0.94, speed: 1.14, unlock: score(4800) },
  { id: "jt-stub", era: "jet", name: "Stub wing", blurb: "Tiny swept knife. Knife-edge banks.", shape: "swept", span: 0.7, turn: 1.2, speed: 0.94, unlock: start },
  { id: "jt-standard", era: "jet", name: "Standard wing", blurb: "Swept planform. Balanced.", shape: "swept", span: 1, turn: 1, speed: 1.04, unlock: start },
  { id: "jt-delta", era: "jet", name: "Delta", blurb: "One big triangle. Fast, slow to unload.", shape: "delta", span: 1.18, turn: 0.86, speed: 1.16, unlock: score(5600) },
  { id: "jt-span", era: "jet", name: "Extended wing", blurb: "Long swept wing. Holds a heavy store.", shape: "swept", span: 1.24, turn: 0.84, speed: 1.12, unlock: score(6500) },
  { id: "jt-crank", era: "jet", name: "Cranked arrow", blurb: "Dogtooth sweep. Lively in the bank.", shape: "gull", span: 0.96, turn: 1.14, speed: 1.02, unlock: score(7400) },
  { id: "bp-bomb", era: "biplane", name: "Bomb span", blurb: "Wide fabric wing. Lifts a bomber. Slow into the bank.", shape: "straight", span: 1.42, turn: 0.74, speed: 1.16, unlock: start },
  { id: "sp-davis", era: "single", name: "Davis wing", blurb: "Long high-aspect wing. Lift for a heavy ship.", shape: "taper", span: 1.36, turn: 0.78, speed: 1.12, unlock: start },
  { id: "jt-crescent", era: "jet", name: "Crescent wing", blurb: "Curved sweep. Steady with four pipes.", shape: "swept", span: 1.3, turn: 0.8, speed: 1.1, unlock: start },
];

export const ENGINES: EngineDef[] = [
  { id: "bp-80", era: "biplane", name: "Rotary 80", blurb: "Light spinning cowling. Torque-happy.", look: "rotary", speed: 0.94, agility: 1.12, armor: 1, unlock: start },
  { id: "bp-110", era: "biplane", name: "Rotary 110", blurb: "Bigger disc, the sensible pull.", look: "rotary", speed: 1.05, agility: 1, armor: 1.04, unlock: start },
  { id: "bp-opposed", era: "biplane", name: "Opposed twin", blurb: "Two small props. Quick, thin-skinned.", look: "twin", speed: 0.98, agility: 1.16, armor: 0.96, unlock: score(900) },
  { id: "bp-inline", era: "biplane", name: "Inline 160", blurb: "Long nose, narrow prop, more mass.", look: "inline", speed: 1.14, agility: 0.9, armor: 1.1, unlock: score(1600) },
  { id: "bp-geared", era: "biplane", name: "Geared radial", blurb: "Cowled radial. Pulls hard, banks slower.", look: "radial", speed: 1.1, agility: 0.92, armor: 1.14, unlock: score(2400) },
  { id: "sp-radial", era: "single", name: "Radial 14", blurb: "Round cowling. Keeps turning when hit.", look: "radial", speed: 0.98, agility: 1.04, armor: 1.08, unlock: start },
  { id: "sp-merlin", era: "single", name: "Inline V12", blurb: "Long spinner, clean thrust.", look: "inline", speed: 1.1, agility: 1, armor: 1.02, unlock: start },
  { id: "sp-boost", era: "single", name: "Boosted radial", blurb: "Same cowling, more shove, less manners.", look: "radial", speed: 1.14, agility: 0.9, armor: 1.04, unlock: score(3000) },
  { id: "sp-twin", era: "single", name: "Twin wasp", blurb: "Two radials. Heavy, hard to kill.", look: "twin", speed: 1.06, agility: 0.86, armor: 1.16, unlock: score(4500) },
  { id: "jt-turbo", era: "jet", name: "Turbojet", blurb: "Short pipe. Quick to spool.", look: "turbo", speed: 1.02, agility: 1.08, armor: 1, unlock: start },
  { id: "jt-after", era: "jet", name: "Afterburner", blurb: "Long flame. Speed over manners.", look: "burner", speed: 1.16, agility: 0.98, armor: 1.02, unlock: start },
  { id: "jt-bypass", era: "jet", name: "Bypass fan", blurb: "Wide cold nozzle. Smooth and quick to point.", look: "turbo", speed: 1.06, agility: 1.12, armor: 1.04, unlock: score(4800) },
  { id: "jt-ram", era: "jet", name: "Ram pipe", blurb: "A brick with a white-hot core.", look: "ram", speed: 1.22, agility: 0.84, armor: 1.12, unlock: score(8000) },
  { id: "bp-gang", era: "biplane", name: "Ganged rotary", blurb: "A rotary meant to be mounted in numbers. Pulls a heavy wing.", look: "radial", speed: 1.08, agility: 0.9, armor: 1.12, unlock: start },
  { id: "sp-gang", era: "single", name: "Ganged radial", blurb: "One cowling, built to repeat down a wing. More shove, less manners.", look: "radial", speed: 1.08, agility: 0.86, armor: 1.16, unlock: start },
  { id: "jt-gang", era: "jet", name: "Ganged spool", blurb: "A pipe meant to be fitted four times. Even thrust, more mass.", look: "turbo", speed: 1.1, agility: 0.88, armor: 1.12, unlock: start },
];

export const WEAPONS: WeaponDef[] = [
  {
    id: "vickers",
    era: "biplane",
    name: "Vickers .303",
    kind: "mg",
    caliber: "light",
    blurb: "Steady nose gun. The sight leads it.",
    rof: 9,
    damage: 7,
    speed: 540,
    spread: 0.05,
    pellets: 1,
    range: 520,
    arc: 1.15,
    splash: 0,
    homing: 0,
    jumps: 0,
    unlock: start,
  },
  {
    id: "lewis",
    era: "biplane",
    name: "Lewis twin",
    kind: "mg",
    caliber: "light",
    blurb: "Faster, lighter hits.",
    rof: 14,
    damage: 4.5,
    speed: 510,
    spread: 0.09,
    pellets: 1,
    range: 480,
    arc: 1.2,
    splash: 0,
    homing: 0,
    jumps: 0,
    unlock: score(700),
  },
  {
    id: "trench",
    era: "biplane",
    name: "Trench gun",
    kind: "shotgun",
    caliber: "medium",
    blurb: "Short reach. Wide pattern. Needs a medium mount.",
    rof: 1.25,
    damage: 5,
    speed: 400,
    spread: 0.42,
    pellets: 7,
    range: 270,
    arc: 1.05,
    splash: 0,
    homing: 0,
    jumps: 0,
    unlock: start,
  },
  {
    id: "madsen",
    era: "biplane",
    name: "Madsen rifle",
    kind: "rifle",
    caliber: "light",
    blurb: "Slow, long, and unkind to bombers.",
    rof: 2.1,
    damage: 24,
    speed: 780,
    spread: 0.015,
    pellets: 1,
    range: 700,
    arc: 0.55,
    splash: 0,
    homing: 0,
    jumps: 0,
    unlock: start,
  },
  {
    id: "m30",
    era: "single",
    name: ".30 Browning",
    kind: "mg",
    caliber: "light",
    blurb: "Wing gun for a small fighter.",
    rof: 12,
    damage: 6,
    speed: 580,
    spread: 0.06,
    pellets: 1,
    range: 540,
    arc: 1.15,
    splash: 0,
    homing: 0,
    jumps: 0,
    unlock: start,
  },
  {
    id: "m50",
    era: "single",
    name: ".50 M2",
    kind: "mg",
    caliber: "medium",
    blurb: "The heavy machine gun. Still a hose.",
    rof: 8,
    damage: 11,
    speed: 640,
    spread: 0.045,
    pellets: 1,
    range: 600,
    arc: 1.05,
    splash: 0,
    homing: 0,
    jumps: 0,
    unlock: start,
  },
  {
    id: "hispano",
    era: "single",
    name: "Hispano 20mm",
    kind: "cannon",
    caliber: "medium",
    blurb: "Slow shells with a small burst.",
    rof: 3.1,
    damage: 26,
    speed: 500,
    spread: 0.03,
    pellets: 1,
    range: 560,
    arc: 0.7,
    splash: 26,
    homing: 0,
    jumps: 0,
    unlock: start,
  },
  {
    id: "mk108",
    era: "single",
    name: "Mk 108 30mm",
    kind: "cannon",
    caliber: "heavy",
    blurb: "A hammer. Large frames only.",
    rof: 1.55,
    damage: 48,
    speed: 430,
    spread: 0.04,
    pellets: 1,
    range: 520,
    arc: 0.6,
    splash: 40,
    homing: 0,
    jumps: 0,
    unlock: score(4500),
  },
  {
    id: "hvar",
    era: "single",
    name: "HVAR rockets",
    kind: "rocket",
    caliber: "medium",
    blurb: "Slow, obvious lead, wide splash.",
    rof: 1.05,
    damage: 34,
    speed: 270,
    spread: 0.08,
    pellets: 1,
    range: 500,
    arc: 0.85,
    splash: 62,
    homing: 0,
    jumps: 0,
    unlock: start,
  },
  {
    id: "pulse",
    era: "jet",
    name: "Pulse laser",
    kind: "laser",
    caliber: "light",
    blurb: "Hits where the sight sits. No travel time.",
    rof: 11,
    damage: 6.5,
    speed: 0,
    spread: 0.02,
    pellets: 1,
    range: 560,
    arc: 1.05,
    splash: 0,
    homing: 0,
    jumps: 0,
    unlock: start,
  },
  {
    id: "sidewinder",
    era: "jet",
    name: "Homing sparrow",
    kind: "missile",
    caliber: "medium",
    blurb: "Leaves the rail and bends toward a lock.",
    rof: 0.85,
    damage: 32,
    speed: 250,
    spread: 0.04,
    pellets: 1,
    range: 680,
    arc: 1.35,
    splash: 18,
    homing: 2.6,
    jumps: 0,
    unlock: start,
  },
  {
    id: "arc",
    era: "jet",
    name: "Arc lightning",
    kind: "lightning",
    caliber: "heavy",
    blurb: "Jumps across a formation. Heavy mount.",
    rof: 0.72,
    damage: 22,
    speed: 0,
    spread: 0,
    pellets: 1,
    range: 460,
    arc: 1.25,
    splash: 0,
    homing: 0,
    jumps: 3,
    unlock: score(5500),
  },
  {
    id: "lemat",
    era: "biplane",
    name: "LeMat scatter",
    kind: "shotgun",
    caliber: "light",
    blurb: "A light pattern. Fits a small nose.",
    rof: 1.7,
    damage: 3.6,
    speed: 380,
    spread: 0.36,
    pellets: 5,
    range: 230,
    arc: 1.1,
    splash: 0,
    homing: 0,
    jumps: 0,
    unlock: start,
  },
  {
    id: "hotchkiss",
    era: "biplane",
    name: "Hotchkiss",
    kind: "mg",
    caliber: "light",
    blurb: "A hose. Thin hits, angry rate.",
    rof: 16,
    damage: 3.2,
    speed: 490,
    spread: 0.11,
    pellets: 1,
    range: 440,
    arc: 1.25,
    splash: 0,
    homing: 0,
    jumps: 0,
    unlock: score(1100),
  },
  {
    id: "martini",
    era: "biplane",
    name: "Martini",
    kind: "rifle",
    caliber: "medium",
    blurb: "One heavy slug. Needs a medium mount.",
    rof: 1.05,
    damage: 38,
    speed: 840,
    spread: 0.012,
    pellets: 1,
    range: 760,
    arc: 0.48,
    splash: 0,
    homing: 0,
    jumps: 0,
    unlock: score(2000),
  },
  {
    id: "m4",
    era: "single",
    name: "M4 37mm",
    kind: "cannon",
    caliber: "heavy",
    blurb: "A slow fist. Large frames only.",
    rof: 0.85,
    damage: 62,
    speed: 390,
    spread: 0.02,
    pellets: 1,
    range: 500,
    arc: 0.5,
    splash: 48,
    homing: 0,
    jumps: 0,
    unlock: score(5200),
  },
  {
    id: "tinytim",
    era: "single",
    name: "Tiny Tim",
    kind: "rocket",
    caliber: "heavy",
    blurb: "One huge rocket. Wide splash, long lead.",
    rof: 0.42,
    damage: 70,
    speed: 210,
    spread: 0.03,
    pellets: 1,
    range: 460,
    arc: 0.55,
    splash: 88,
    homing: 0,
    jumps: 0,
    unlock: score(6000),
  },
  {
    id: "lance",
    era: "jet",
    name: "Lance beam",
    kind: "laser",
    caliber: "medium",
    blurb: "A thicker instant cut. Medium mount.",
    rof: 4.2,
    damage: 16,
    speed: 0,
    spread: 0.01,
    pellets: 1,
    range: 600,
    arc: 0.72,
    splash: 0,
    homing: 0,
    jumps: 0,
    unlock: score(5000),
  },
  {
    id: "swarm",
    era: "jet",
    name: "Swarm rack",
    kind: "missile",
    caliber: "light",
    blurb: "Small seekers. Fast off the rail, light hits.",
    rof: 2.4,
    damage: 14,
    speed: 300,
    spread: 0.12,
    pellets: 1,
    range: 620,
    arc: 1.4,
    splash: 8,
    homing: 3.4,
    jumps: 0,
    unlock: score(4600),
  },
  {
    id: "fork",
    era: "jet",
    name: "Fork lightning",
    kind: "lightning",
    caliber: "medium",
    blurb: "Two jumps. Fits a medium hardpoint.",
    rof: 1.15,
    damage: 16,
    speed: 0,
    spread: 0,
    pellets: 1,
    range: 420,
    arc: 1.2,
    splash: 0,
    homing: 0,
    jumps: 2,
    unlock: score(6400),
  },
];

const frameMap = new Map(FRAMES.map((f) => [f.id, f]));
const wingMap = new Map(WINGS.map((f) => [f.id, f]));
const engineMap = new Map(ENGINES.map((f) => [f.id, f]));
const weaponMap = new Map(WEAPONS.map((f) => [f.id, f]));

export const getFrame = (id: string) => frameMap.get(id);
export const getWing = (id: string) => wingMap.get(id);
export const getEngine = (id: string) => engineMap.get(id);
export const getWeapon = (id: string) => weaponMap.get(id);

export interface ContractDef {
  id: string;
  era: Era;
  name: string;
  client: string;
  brief: string;
  theme: Theme;
  /** Scroll speed of the sortie. */
  pace: number;
  /** Seconds until the boss, or until a patrol is filled. */
  clock: number;
  boss: boolean;
  /** Set-piece boss. Absent means the era ace. */
  setpiece?: "blimp" | "dreadnought" | "fortress";
  payoff: number;
  weights: { scout: number; fighter: number; bomber: number; turret: number };
  unlock: Unlock;
}

export const CONTRACTS: ContractDef[] = [
  {
    id: "bp-photo",
    era: "biplane",
    name: "Glass-plate run",
    client: "Survey desk",
    brief: "Cross the overcast and bring the plates home. No ace on the card.",
    theme: "cloud",
    pace: 96,
    clock: 36,
    boss: false,
    payoff: 40,
    weights: { scout: 5, fighter: 2, bomber: 0, turret: 1 },
    unlock: start,
  },
  {
    id: "bp-trench",
    era: "biplane",
    name: "Wire and mud",
    client: "Infantry fund",
    brief: "Strafe the land guns. They answer from the ground.",
    theme: "land",
    pace: 100,
    clock: 40,
    boss: false,
    payoff: 55,
    weights: { scout: 2, fighter: 3, bomber: 1, turret: 5 },
    unlock: start,
  },
  {
    id: "bp-channel",
    era: "biplane",
    name: "Narrow sea",
    client: "Coast house",
    brief: "A wet patrol. Fighters off the water, then home.",
    theme: "sea",
    pace: 108,
    clock: 42,
    boss: false,
    payoff: 50,
    weights: { scout: 3, fighter: 4, bomber: 2, turret: 0 },
    unlock: score(800),
  },
  {
    id: "bp-drache",
    era: "biplane",
    name: "Red Drache",
    client: "The squadron",
    brief: "Hunt the triplane ace. He is the contract.",
    theme: "land",
    pace: 112,
    clock: 32,
    boss: true,
    payoff: 120,
    weights: { scout: 2, fighter: 5, bomber: 1, turret: 1 },
    unlock: start,
  },
  {
    id: "bp-gasbag",
    era: "biplane",
    name: "The Gasbag",
    client: "Admiralty observer",
    brief: "A zeppelin works down out of the overcast. Kill the engine cars and the gunners, then burn the cabin.",
    theme: "cloud",
    pace: 92,
    clock: 18,
    boss: true,
    setpiece: "blimp",
    payoff: 160,
    weights: { scout: 2, fighter: 3, bomber: 0, turret: 1 },
    unlock: start,
  },
  {
    id: "bp-dread",
    era: "biplane",
    name: "Dreadnought",
    client: "Harbor office",
    brief: "A battleship owns the channel. Silence the turrets and cut down the superstructure.",
    theme: "sea",
    pace: 96,
    clock: 18,
    boss: true,
    setpiece: "dreadnought",
    payoff: 180,
    weights: { scout: 1, fighter: 3, bomber: 1, turret: 2 },
    unlock: start,
  },
  {
    id: "bp-redoubt",
    era: "biplane",
    name: "The Redoubt",
    client: "Infantry fund",
    brief: "A land fortress. If the turrets or the keep still stand when you pass, the ground turns for another run.",
    theme: "land",
    pace: 100,
    clock: 16,
    boss: true,
    setpiece: "fortress",
    payoff: 200,
    weights: { scout: 1, fighter: 2, bomber: 1, turret: 3 },
    unlock: start,
  },
  {
    id: "bp-barn",
    era: "biplane",
    name: "Night barnstorm",
    client: "A quiet patron",
    brief: "Low and dark. Bombers in the lanes.",
    theme: "land",
    pace: 90,
    clock: 46,
    boss: false,
    payoff: 70,
    weights: { scout: 1, fighter: 2, bomber: 5, turret: 2 },
    unlock: score(1600),
  },
  {
    id: "sp-sweep",
    era: "single",
    name: "Fighter sweep",
    client: "Wing fund",
    brief: "Clear the cloud deck of escorts. Fast work.",
    theme: "cloud",
    pace: 118,
    clock: 38,
    boss: false,
    payoff: 70,
    weights: { scout: 2, fighter: 6, bomber: 1, turret: 0 },
    unlock: start,
  },
  {
    id: "sp-convoy",
    era: "single",
    name: "Convoy cut",
    client: "Harbor office",
    brief: "Ships and the guns on them. Stay over the water.",
    theme: "sea",
    pace: 104,
    clock: 44,
    boss: false,
    payoff: 80,
    weights: { scout: 2, fighter: 2, bomber: 3, turret: 4 },
    unlock: start,
  },
  {
    id: "sp-eisen",
    era: "single",
    name: "Eisenwerk",
    client: "The ministry",
    brief: "The four-engine fortress is the target. Everything else is escort.",
    theme: "land",
    pace: 110,
    clock: 34,
    boss: true,
    payoff: 150,
    weights: { scout: 1, fighter: 4, bomber: 3, turret: 2 },
    unlock: start,
  },
  {
    id: "sp-rail",
    era: "single",
    name: "Rail yard",
    client: "Partisan cell",
    brief: "A land raid. Turrets on the sheds, bombers overhead.",
    theme: "land",
    pace: 100,
    clock: 48,
    boss: false,
    payoff: 90,
    weights: { scout: 1, fighter: 2, bomber: 3, turret: 5 },
    unlock: score(3500),
  },
  {
    id: "jt-dawn",
    era: "jet",
    name: "Dawn intercept",
    client: "Early warning",
    brief: "Meet them in the color of morning. Fighters first.",
    theme: "cloud",
    pace: 128,
    clock: 36,
    boss: false,
    payoff: 90,
    weights: { scout: 3, fighter: 6, bomber: 0, turret: 0 },
    unlock: start,
  },
  {
    id: "jt-coast",
    era: "jet",
    name: "Coast screen",
    client: "Port authority",
    brief: "Hold the shoreline. Mixed plot, no flagship.",
    theme: "sea",
    pace: 120,
    clock: 42,
    boss: false,
    payoff: 100,
    weights: { scout: 2, fighter: 3, bomber: 3, turret: 2 },
    unlock: start,
  },
  {
    id: "jt-skyrake",
    era: "jet",
    name: "Skyrake",
    client: "The contract",
    brief: "The flying wing is on the board. Kill it.",
    theme: "cloud",
    pace: 124,
    clock: 30,
    boss: true,
    payoff: 180,
    weights: { scout: 2, fighter: 5, bomber: 1, turret: 1 },
    unlock: start,
  },
  {
    id: "jt-alley",
    era: "jet",
    name: "Missile alley",
    client: "A rival house",
    brief: "Dense flak and heavies. The pay matches the risk.",
    theme: "land",
    pace: 116,
    clock: 50,
    boss: false,
    payoff: 130,
    weights: { scout: 1, fighter: 2, bomber: 3, turret: 5 },
    unlock: score(8000),
  },
];

const contractMap = new Map(CONTRACTS.map((c) => [c.id, c]));

export const getContract = (id: string) => contractMap.get(id);

export function frameLayout(frame: FrameDef): EngineLayout {
  if (frame.airframe === "bomber") return "quad";
  if (frame.airframe === "interceptor") return "twin";
  return "single";
}

export function frameGunners(frame: FrameDef): GunnerSpot[] {
  const ids = new Set(frame.hardpoints.map((h) => h.id));
  const spots: GunnerSpot[] = [];
  if (ids.has("dorsal")) spots.push("dorsal");
  if (ids.has("beamL") || ids.has("beamR")) spots.push("beams");
  if (ids.has("tail")) spots.push("tail");
  return spots;
}

export function frameSilhouette(frame: FrameDef): "biplane" | "triplane" | "mono" | "fortress" | "jet" | "wing" {
  if (frame.airframe === "bomber") {
    if (frame.era === "jet") return "wing";
    if (frame.era === "single") return "fortress";
    return "biplane";
  }
  if (frame.era === "jet") return "jet";
  if (frame.era === "single") return "mono";
  return frame.size === "large" ? "triplane" : "biplane";
}

export function airframeLabel(frame: FrameDef) {
  if (frame.airframe === "interceptor") return "Twin interceptor";
  if (frame.airframe === "bomber") return "Four-engine bomber";
  return "Fighter";
}

export function fitsCaliber(caliber: Caliber, max: Caliber) {
  return CALIBER_RANK[caliber] <= CALIBER_RANK[max];
}

export function unlockLabel(u: Unlock): string {
  if (u.type === "start") return "Issued";
  if (u.type === "score") return `Career score ${u.score.toLocaleString()}`;
  if (u.era === "biplane") return "Down the Red Drache";
  if (u.era === "single") return "Down the Eisenwerk";
  return "Down Skyrake";
}

export function eraGateLabel(era: Era): string {
  if (era === "single") return "Down the Red Drache, or career score 5,000.";
  if (era === "jet") return "Down the Eisenwerk, or career score 12,000.";
  return "Open.";
}

export const LIVERY_SHADE: Record<Livery, string> = {
  linen: "Pale linen",
  stripe: "Light wing, dark hull",
  olive: "Mid dope",
  night: "Night dope",
  bare: "Light wood",
  dazzle: "Dazzle blocks",
};

export const PROFILE_WORD: Record<AirProfile, string> = {
  stubby: "Short hull",
  classic: "Straight hull",
  hump: "Humped deck",
  racer: "Slim hull",
  sesqui: "Short lower wing",
  box: "Bomber box",
  giant: "Three tails",
};

export const CALIBER_WORD: Record<Caliber, string> = {
  light: "Light",
  medium: "Medium",
  heavy: "Heavy",
};
