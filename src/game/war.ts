import type { Biome } from "./data";

export type WarBoss = "ace" | "blimp" | "dreadnought" | "fortress";

export interface Territory {
  id: string;
  front: string;
  name: string;
  /** One biome, or a pair that belongs together. Never a mix of seasons. */
  biomes: readonly Biome[];
  /** Sorties required before the objective unlocks. Also how hard the ground shoots back. */
  defense: number;
  /** An airfield answers with aircraft. Bare ground answers with guns and flak. */
  airbase: boolean;
  boss: WarBoss;
  bossName: string;
  blurb: string;
}

export interface GroundMark {
  patrols: number;
  boss: boolean;
}

export const FRONTS = [
  "Britain",
  "France",
  "The Low Countries",
  "Germany",
  "The North",
  "The East",
  "The South",
] as const;

export const TERRITORIES: Territory[] = [
  { id: "highlands", front: "Britain", name: "The Highlands", biomes: ["mountain", "snow"], defense: 2, airbase: false, boss: "fortress", bossName: "The Cairn", blurb: "Rock and late snow. Guns on the ridges, no field." },
  { id: "east-coast", front: "Britain", name: "The East Coast", biomes: ["farmland", "roads"], defense: 3, airbase: true, boss: "ace", bossName: "The Coastal Wing", blurb: "Fields, lanes, and a fighter strip behind the dunes." },
  { id: "london", front: "Britain", name: "London approaches", biomes: ["roads", "farmland"], defense: 5, airbase: true, boss: "ace", bossName: "The London Ace", blurb: "The densest roads on the island, and a wing to match." },
  { id: "channel", front: "Britain", name: "The Channel shore", biomes: ["farmland"], defense: 2, airbase: false, boss: "dreadnought", bossName: "The Channel Ship", blurb: "Open fields down to the water. The guns are on the ground and on the ship." },
  { id: "brittany", front: "France", name: "Brittany", biomes: ["farmland", "roads"], defense: 2, airbase: true, boss: "ace", bossName: "The Breton Flight", blurb: "A short coast of farms and a small field." },
  { id: "normandy", front: "France", name: "Normandy", biomes: ["farmland", "roads"], defense: 3, airbase: false, boss: "fortress", bossName: "The Beach Redoubt", blurb: "Hedgeless fields and lanes. Flak, not fighters." },
  { id: "paris", front: "France", name: "The Paris basin", biomes: ["farmland", "roads"], defense: 4, airbase: true, boss: "ace", bossName: "The Paris Ace", blurb: "Flat farmland and the roads that feed the city." },
  { id: "ardennes", front: "France", name: "The Ardennes", biomes: ["forest", "mountain"], defense: 3, airbase: false, boss: "fortress", bossName: "The Ardennes Keep", blurb: "Trees into rock. No strip. The guns sit in the timber." },
  { id: "flanders", front: "The Low Countries", name: "Flanders", biomes: ["farmland", "roads"], defense: 3, airbase: true, boss: "ace", bossName: "The Flanders Wing", blurb: "The same fields for miles, and a field of aircraft on them." },
  { id: "rhineland", front: "The Low Countries", name: "The Rhineland", biomes: ["roads", "farmland"], defense: 5, airbase: false, boss: "fortress", bossName: "The Flak Belt", blurb: "Roads and works. The answer is cannon, not a wing." },
  { id: "ruhr", front: "Germany", name: "The Ruhr", biomes: ["roads"], defense: 5, airbase: true, boss: "ace", bossName: "The Ruhr Wing", blurb: "A net of roads and the wing that covers them." },
  { id: "bavaria", front: "Germany", name: "Bavaria", biomes: ["forest", "mountain"], defense: 3, airbase: true, boss: "ace", bossName: "The Bavarian Staffel", blurb: "Forest up to the hills, with a strip cut in the trees." },
  { id: "berlin", front: "Germany", name: "Berlin", biomes: ["roads"], defense: 5, airbase: true, boss: "ace", bossName: "The Capital Wing", blurb: "The roads run in. The wing does not leave." },
  { id: "norway", front: "The North", name: "Norway", biomes: ["snow", "mountain"], defense: 3, airbase: true, boss: "blimp", bossName: "The Fjord Bag", blurb: "Snow on the rock, and a gasbag working the fjord." },
  { id: "baltic", front: "The North", name: "The Baltic shore", biomes: ["snow", "farmland"], defense: 3, airbase: false, boss: "dreadnought", bossName: "The Baltic Ship", blurb: "Frozen fields. Flak inland, a ship on the water." },
  { id: "poland", front: "The East", name: "Poland", biomes: ["farmland", "forest"], defense: 3, airbase: true, boss: "ace", bossName: "The Polish Wing", blurb: "Farmland broken by timber, and a strip between them." },
  { id: "belarus", front: "The East", name: "Belarus", biomes: ["forest", "snow"], defense: 4, airbase: false, boss: "fortress", bossName: "The Forest Line", blurb: "Snow in the trees. No field. Guns under the canopy." },
  { id: "ukraine", front: "The East", name: "The Ukraine", biomes: ["farmland"], defense: 3, airbase: true, boss: "ace", bossName: "The Steppe Wing", blurb: "One farmland, edge to edge, and the wing that owns it." },
  { id: "moscow", front: "The East", name: "Moscow approaches", biomes: ["snow", "forest"], defense: 5, airbase: true, boss: "ace", bossName: "The Winter Ace", blurb: "Snow and black timber. The wing flies in the weather." },
  { id: "caucasus", front: "The East", name: "The Caucasus", biomes: ["mountain"], defense: 4, airbase: false, boss: "fortress", bossName: "The Pass Fort", blurb: "Bare mountain. The guns hold the pass." },
  { id: "alps", front: "The South", name: "The Alps", biomes: ["mountain", "snow"], defense: 4, airbase: false, boss: "fortress", bossName: "The High Redoubt", blurb: "Rock first, snow on the high ground. Flak in the cols." },
  { id: "italy", front: "The South", name: "Italy", biomes: ["farmland", "mountain"], defense: 3, airbase: true, boss: "ace", bossName: "The Italian Wing", blurb: "Farms under the hills, and a strip on the flat." },
  { id: "balkans", front: "The South", name: "The Balkans", biomes: ["mountain", "forest"], defense: 3, airbase: false, boss: "fortress", bossName: "The Balkan Keep", blurb: "Mountain into forest. No airfield. Guns in both." },
  { id: "desert", front: "The South", name: "The Western Desert", biomes: ["desert"], defense: 4, airbase: true, boss: "ace", bossName: "The Desert Wing", blurb: "One desert. The strip is the only hard ground." },
];

const territoryMap = new Map(TERRITORIES.map((t) => [t.id, t]));

export const getTerritory = (id: string) => territoryMap.get(id);

export function blankMark(): GroundMark {
  return { patrols: 0, boss: false };
}

export function terrainLabel(t: Territory) {
  const names = t.biomes.map((b) => b.charAt(0).toUpperCase() + b.slice(1));
  if (names.length === 1) return names[0];
  return `${names[0]} and ${names[1].toLowerCase()}`;
}

export function threatLabel(t: Territory) {
  if (t.airbase) {
    return t.defense >= 4 ? "Airfield — fighters and bombers" : "Airfield — scouts and fighters";
  }
  return t.defense >= 4 ? "No field — flak cannons" : "No field — anti-air guns";
}

export function objectiveOpen(t: Territory, mark: GroundMark) {
  return mark.patrols >= t.defense && !mark.boss;
}

export interface WarOrders {
  boss: boolean;
  weights: { scout: number; fighter: number; bomber: number; turret: number; flak: number };
  clock: number;
  pace: number;
  cap: number;
  gap: number;
  hp: number;
  payoff: number;
  line: string;
}

/** What this ground sends, given how many patrols are already in the book. */
export function warOrders(t: Territory, mark: GroundMark): WarOrders {
  const boss = objectiveOpen(t, mark);
  const push = Math.min(mark.patrols, t.defense);
  const heat = t.defense + push;
  // An airfield answers with wings only. Bare ground answers with guns and flak only.
  const weights = t.airbase
    ? {
        scout: Math.max(0, 5 - t.defense),
        fighter: 1 + t.defense,
        bomber: Math.max(0, t.defense - 2),
        turret: 0,
        flak: 0,
      }
    : {
        scout: 0,
        fighter: 0,
        bomber: 0,
        turret: Math.max(1, 6 - t.defense),
        flak: t.defense,
      };
  const cap = Math.min(9, 4 + Math.ceil(heat / 2));
  const gap = Math.max(0.78, 1.75 - heat * 0.08);
  const hp = 1 + (t.defense - 1) * 0.08 + push * 0.04;
  const payoff = (boss ? 90 : 34) + t.defense * 18;
  let line = `Patrol ${Math.min(t.defense, mark.patrols + 1)} of ${t.defense}`;
  if (boss) line = `${t.bossName} is the objective`;
  else if (mark.boss) line = "Held ground";
  return {
    boss,
    weights,
    clock: boss ? 20 : 28 + t.defense * 4,
    pace: 98 + t.defense * 2,
    cap,
    gap,
    hp,
    payoff,
    line,
  };
}

export function warStatus(t: Territory, mark: GroundMark) {
  if (mark.boss) return "Held";
  if (objectiveOpen(t, mark)) return "Objective";
  return `${mark.patrols}/${t.defense}`;
}
