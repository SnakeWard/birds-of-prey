import { n as createMiddleware } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/store-vUFrsH0Q.js
/**
* Auth middleware for server functions — the standard way to get the caller's
* verified user id. When deployed the session cookie is same-origin and rides
* along automatically. In the live preview the client also forwards the bearer
* token (partitioned cookies) via the `.client` hook below — call sites do not
* thread it themselves.
*
*   import { createServerFn } from "@tanstack/react-start";
*   import { getSql } from "@/lib/db";
*   import { authMiddleware } from "@/lib/auth/middleware";
*
*   export const listTodos = createServerFn({ method: "GET" })
*     .middleware([authMiddleware])
*     .handler(async ({ context }) => {
*       const sql = await getSql();
*       return sql`select * from todos where user_id = ${context.userId}`;
*     });
*
* Signed out with auth on (live preview included) -> throws `UnauthorizedError`
* (see `verify.server.ts`). With auth disabled (`VITE_AUTH_ENABLED=false`, the
* shipped default) it resolves the shared dev user — but throws instead when a
* `DATABASE_URL` is also set, so an app without sign-in must not use this at
* all. On the auth-on path, use it on every server function that touches
* per-user data and scope every query by `context.userId`.
*/
var authMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) => {
	const { getBearerToken } = await import("./client-IWHfIGH2.mjs").then((n) => n.n).then((n) => n.n);
	return next({ sendContext: { bearerToken: getBearerToken() ?? void 0 } });
}).server(async ({ next, context }) => {
	const { assertSameSiteRequest } = await import("./isolation.server-CGNg1r0B.mjs");
	const { requireUserId } = await import("./verify.server-CxL8gs83.mjs");
	assertSameSiteRequest();
	return next({ context: { userId: await requireUserId(context.bearerToken) } });
});
var CALIBER_RANK = {
	light: 0,
	medium: 1,
	heavy: 2
};
var ERA_ORDER = [
	"biplane",
	"single",
	"jet"
];
var ERA_META = {
	biplane: {
		label: "Biplane",
		plate: "1917 stock",
		look: "Black and white. Tell them by shape and shade."
	},
	single: {
		label: "Single engine",
		plate: "Prop war",
		look: "Color film. Grain, scratches, and faded dye."
	},
	jet: {
		label: "Jet",
		plate: "The next war",
		look: "Color comes up. The sight paints light."
	}
};
var THEME_NAME = {
	land: "Open fields",
	farmland: "Farmland",
	snow: "Snow",
	desert: "Desert",
	forest: "Forest",
	mountain: "Mountain",
	roads: "Roads",
	sea: "The narrow sea",
	cloud: "Overcast deck"
};
var BOSSES = {
	biplane: {
		name: "Red Drache",
		sub: "Triplane ace",
		hp: 1280
	},
	single: {
		name: "Eisenwerk",
		sub: "Four-engine fortress",
		hp: 1680
	},
	jet: {
		name: "Skyrake",
		sub: "Flying wing",
		hp: 1980
	}
};
var start = { type: "start" };
var score = (n) => ({
	type: "score",
	score: n
});
var boss = (era) => ({
	type: "boss",
	era
});
var nose = (max, oy = 18) => ({
	id: "nose",
	name: "Nose",
	max,
	ox: 0,
	oy,
	role: "fixed",
	bearing: 0,
	sweep: 0
});
var port = (max) => ({
	id: "wingL",
	name: "Port wing",
	max,
	ox: -18,
	oy: 2,
	role: "fixed",
	bearing: 0,
	sweep: 0
});
var star = (max) => ({
	id: "wingR",
	name: "Starboard",
	max,
	ox: 18,
	oy: 2,
	role: "fixed",
	bearing: 0,
	sweep: 0
});
var dorsal = (max) => ({
	id: "dorsal",
	name: "Backseat turret",
	max,
	ox: 0,
	oy: -10,
	role: "turret",
	bearing: Math.PI,
	sweep: Math.PI / 2 + .22
});
var beamL = (max) => ({
	id: "beamL",
	name: "Port beam",
	max,
	ox: -10,
	oy: -2,
	role: "turret",
	bearing: -Math.PI / 2,
	sweep: 1.15
});
var beamR = (max) => ({
	id: "beamR",
	name: "Starboard beam",
	max,
	ox: 10,
	oy: -2,
	role: "turret",
	bearing: Math.PI / 2,
	sweep: 1.15
});
var tail = (max) => ({
	id: "tail",
	name: "Tail gun",
	max,
	ox: 0,
	oy: -18,
	role: "turret",
	bearing: Math.PI,
	sweep: 1.35
});
var FRAMES = [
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
		unlock: start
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
		hardpoints: [
			nose("medium"),
			port("light"),
			star("light")
		],
		unlock: start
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
		maneuver: .78,
		speed: .9,
		rof: .88,
		weight: 4,
		airframe: "bomber",
		hardpoints: [
			nose("heavy", 22),
			beamL("medium"),
			beamR("medium"),
			tail("heavy")
		],
		unlock: boss("biplane")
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
		unlock: start
	},
	{
		id: "jug",
		era: "single",
		name: "Jug",
		material: "Stressed aluminum",
		livery: "bare",
		size: "medium",
		hp: 146,
		maneuver: .98,
		speed: 1.02,
		rof: 1,
		weight: 2.4,
		hardpoints: [
			nose("medium"),
			port("medium"),
			star("light")
		],
		unlock: start
	},
	{
		id: "invader",
		era: "single",
		name: "Invader",
		material: "Armor plate and alloy",
		livery: "olive",
		size: "large",
		hp: 214,
		maneuver: .76,
		speed: .9,
		rof: .86,
		weight: 4.4,
		airframe: "interceptor",
		hardpoints: [
			nose("heavy", 24),
			port("heavy"),
			star("medium"),
			dorsal("heavy")
		],
		unlock: boss("single")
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
		unlock: start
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
		hardpoints: [
			nose("medium"),
			port("medium"),
			star("light")
		],
		unlock: start
	},
	{
		id: "vindicator",
		era: "jet",
		name: "Vindicator",
		material: "Composite and plate",
		livery: "dazzle",
		size: "large",
		hp: 228,
		maneuver: .8,
		speed: .94,
		rof: .88,
		weight: 4.2,
		airframe: "interceptor",
		hardpoints: [
			nose("heavy", 26),
			port("heavy"),
			star("medium"),
			dorsal("medium")
		],
		unlock: score(7e3)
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
		weight: .8,
		hardpoints: [nose("light", 12)],
		unlock: score(600)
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
		unlock: score(1800)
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
		maneuver: .88,
		speed: .96,
		rof: .94,
		weight: 2.8,
		hardpoints: [
			nose("medium"),
			port("medium"),
			star("light"),
			dorsal("medium")
		],
		unlock: score(2600)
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
		hardpoints: [
			nose("medium"),
			port("medium"),
			star("medium")
		],
		unlock: score(2800)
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
		rof: .96,
		weight: 2.2,
		airframe: "interceptor",
		hardpoints: [
			nose("light", 18),
			port("heavy"),
			star("medium"),
			dorsal("medium")
		],
		unlock: score(4200)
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
		unlock: score(5200)
	},
	{
		id: "thunder",
		era: "jet",
		name: "Thunder",
		material: "Thick plate",
		livery: "olive",
		size: "large",
		hp: 246,
		maneuver: .74,
		speed: .92,
		rof: .84,
		weight: 4.8,
		airframe: "bomber",
		hardpoints: [
			nose("heavy", 28),
			beamL("heavy"),
			beamR("heavy"),
			tail("medium")
		],
		unlock: boss("jet")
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
		hardpoints: [
			nose("medium"),
			port("light"),
			star("light"),
			dorsal("medium")
		],
		unlock: start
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
		maneuver: .96,
		speed: 1.08,
		rof: .94,
		weight: 2.9,
		airframe: "interceptor",
		hardpoints: [
			nose("medium"),
			port("medium"),
			star("medium"),
			dorsal("heavy")
		],
		unlock: score(2e3)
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
		maneuver: .7,
		speed: .86,
		rof: .82,
		weight: 4.6,
		airframe: "bomber",
		hardpoints: [
			nose("medium"),
			beamL("light"),
			beamR("light"),
			tail("medium")
		],
		unlock: start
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
		maneuver: .64,
		speed: .82,
		rof: .78,
		weight: 5.2,
		airframe: "bomber",
		hardpoints: [
			nose("heavy", 20),
			beamL("heavy"),
			beamR("heavy"),
			tail("heavy")
		],
		unlock: score(3400)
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
		hardpoints: [
			nose("medium"),
			port("medium"),
			star("medium"),
			dorsal("medium")
		],
		unlock: start
	},
	{
		id: "fortress",
		era: "single",
		name: "Fortress",
		material: "Stressed skin and plate",
		livery: "olive",
		size: "large",
		hp: 260,
		maneuver: .66,
		speed: .84,
		rof: .8,
		weight: 5.4,
		airframe: "bomber",
		hardpoints: [
			nose("medium"),
			beamL("medium"),
			beamR("medium"),
			tail("heavy")
		],
		unlock: start
	},
	{
		id: "boxcar",
		era: "single",
		name: "Boxcar",
		material: "Bare transport plate",
		livery: "bare",
		size: "large",
		hp: 286,
		maneuver: .6,
		speed: .8,
		rof: .76,
		weight: 5.8,
		airframe: "bomber",
		hardpoints: [
			nose("heavy"),
			beamL("heavy"),
			beamR("heavy"),
			tail("heavy")
		],
		unlock: score(6200)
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
		hardpoints: [
			nose("medium"),
			port("light"),
			star("light"),
			dorsal("medium")
		],
		unlock: start
	},
	{
		id: "strato",
		era: "jet",
		name: "Strato",
		material: "High-altitude composite",
		livery: "dazzle",
		size: "large",
		hp: 274,
		maneuver: .68,
		speed: .9,
		rof: .82,
		weight: 5.2,
		airframe: "bomber",
		hardpoints: [
			nose("medium"),
			beamL("medium"),
			beamR("medium"),
			tail("heavy")
		],
		unlock: start
	}
];
var WINGS = [
	{
		id: "bp-clip",
		era: "biplane",
		name: "Clip wing",
		blurb: "Short tips. Snaps the bank, bleeds speed.",
		shape: "clip",
		span: .78,
		turn: 1.2,
		speed: .92,
		unlock: start
	},
	{
		id: "bp-patrol",
		era: "biplane",
		name: "Patrol wing",
		blurb: "Straight stock wing. The honest middle.",
		shape: "straight",
		span: 1,
		turn: 1,
		speed: 1,
		unlock: start
	},
	{
		id: "bp-gull",
		era: "biplane",
		name: "Gull wing",
		blurb: "Bent planform. Rolls in harder, a touch slower.",
		shape: "gull",
		span: 1.05,
		turn: 1.14,
		speed: .96,
		unlock: score(800)
	},
	{
		id: "bp-span",
		era: "biplane",
		name: "Long span",
		blurb: "Wide straight wing. Glides. Hates a snap roll.",
		shape: "straight",
		span: 1.32,
		turn: .82,
		speed: 1.14,
		unlock: score(1200)
	},
	{
		id: "bp-racer",
		era: "biplane",
		name: "Racer taper",
		blurb: "Pointed tips. Speed, and a lazy reverse.",
		shape: "taper",
		span: .92,
		turn: .9,
		speed: 1.18,
		unlock: score(2200)
	},
	{
		id: "sp-clip",
		era: "single",
		name: "Clipped wing",
		blurb: "Squared tips. Faster into the bank.",
		shape: "clip",
		span: .8,
		turn: 1.16,
		speed: .95,
		unlock: start
	},
	{
		id: "sp-laminar",
		era: "single",
		name: "Laminar wing",
		blurb: "Tapered and clean at speed.",
		shape: "taper",
		span: 1.04,
		turn: 1,
		speed: 1.06,
		unlock: start
	},
	{
		id: "sp-gull",
		era: "single",
		name: "Inverted gull",
		blurb: "The bent wing. Sharp bank, less top speed.",
		shape: "gull",
		span: 1.08,
		turn: 1.12,
		speed: .98,
		unlock: score(2400)
	},
	{
		id: "sp-span",
		era: "single",
		name: "Broad wing",
		blurb: "Wide and straight. Carries weight. Slow to reverse.",
		shape: "straight",
		span: 1.28,
		turn: .84,
		speed: 1.1,
		unlock: score(3200)
	},
	{
		id: "sp-sweep",
		era: "single",
		name: "Swept tip",
		blurb: "Tips raked back. Holds speed in a dive.",
		shape: "swept",
		span: 1.02,
		turn: .94,
		speed: 1.14,
		unlock: score(4800)
	},
	{
		id: "jt-stub",
		era: "jet",
		name: "Stub wing",
		blurb: "Tiny swept knife. Knife-edge banks.",
		shape: "swept",
		span: .7,
		turn: 1.2,
		speed: .94,
		unlock: start
	},
	{
		id: "jt-standard",
		era: "jet",
		name: "Standard wing",
		blurb: "Swept planform. Balanced.",
		shape: "swept",
		span: 1,
		turn: 1,
		speed: 1.04,
		unlock: start
	},
	{
		id: "jt-delta",
		era: "jet",
		name: "Delta",
		blurb: "One big triangle. Fast, slow to unload.",
		shape: "delta",
		span: 1.18,
		turn: .86,
		speed: 1.16,
		unlock: score(5600)
	},
	{
		id: "jt-span",
		era: "jet",
		name: "Extended wing",
		blurb: "Long swept wing. Holds a heavy store.",
		shape: "swept",
		span: 1.24,
		turn: .84,
		speed: 1.12,
		unlock: score(6500)
	},
	{
		id: "jt-crank",
		era: "jet",
		name: "Cranked arrow",
		blurb: "Dogtooth sweep. Lively in the bank.",
		shape: "gull",
		span: .96,
		turn: 1.14,
		speed: 1.02,
		unlock: score(7400)
	},
	{
		id: "bp-bomb",
		era: "biplane",
		name: "Bomb span",
		blurb: "Wide fabric wing. Lifts a bomber. Slow into the bank.",
		shape: "straight",
		span: 1.42,
		turn: .74,
		speed: 1.16,
		unlock: start
	},
	{
		id: "sp-davis",
		era: "single",
		name: "Davis wing",
		blurb: "Long high-aspect wing. Lift for a heavy ship.",
		shape: "taper",
		span: 1.36,
		turn: .78,
		speed: 1.12,
		unlock: start
	},
	{
		id: "jt-crescent",
		era: "jet",
		name: "Crescent wing",
		blurb: "Curved sweep. Steady with four pipes.",
		shape: "swept",
		span: 1.3,
		turn: .8,
		speed: 1.1,
		unlock: start
	}
];
var ENGINES = [
	{
		id: "bp-80",
		era: "biplane",
		name: "Rotary 80",
		blurb: "Light spinning cowling. Torque-happy.",
		look: "rotary",
		speed: .94,
		agility: 1.12,
		armor: 1,
		unlock: start
	},
	{
		id: "bp-110",
		era: "biplane",
		name: "Rotary 110",
		blurb: "Bigger disc, the sensible pull.",
		look: "rotary",
		speed: 1.05,
		agility: 1,
		armor: 1.04,
		unlock: start
	},
	{
		id: "bp-opposed",
		era: "biplane",
		name: "Opposed twin",
		blurb: "Two small props. Quick, thin-skinned.",
		look: "twin",
		speed: .98,
		agility: 1.16,
		armor: .96,
		unlock: score(900)
	},
	{
		id: "bp-inline",
		era: "biplane",
		name: "Inline 160",
		blurb: "Long nose, narrow prop, more mass.",
		look: "inline",
		speed: 1.14,
		agility: .9,
		armor: 1.1,
		unlock: score(1600)
	},
	{
		id: "bp-geared",
		era: "biplane",
		name: "Geared radial",
		blurb: "Cowled radial. Pulls hard, banks slower.",
		look: "radial",
		speed: 1.1,
		agility: .92,
		armor: 1.14,
		unlock: score(2400)
	},
	{
		id: "sp-radial",
		era: "single",
		name: "Radial 14",
		blurb: "Round cowling. Keeps turning when hit.",
		look: "radial",
		speed: .98,
		agility: 1.04,
		armor: 1.08,
		unlock: start
	},
	{
		id: "sp-merlin",
		era: "single",
		name: "Inline V12",
		blurb: "Long spinner, clean thrust.",
		look: "inline",
		speed: 1.1,
		agility: 1,
		armor: 1.02,
		unlock: start
	},
	{
		id: "sp-boost",
		era: "single",
		name: "Boosted radial",
		blurb: "Same cowling, more shove, less manners.",
		look: "radial",
		speed: 1.14,
		agility: .9,
		armor: 1.04,
		unlock: score(3e3)
	},
	{
		id: "sp-twin",
		era: "single",
		name: "Twin wasp",
		blurb: "Two radials. Heavy, hard to kill.",
		look: "twin",
		speed: 1.06,
		agility: .86,
		armor: 1.16,
		unlock: score(4500)
	},
	{
		id: "jt-turbo",
		era: "jet",
		name: "Turbojet",
		blurb: "Short pipe. Quick to spool.",
		look: "turbo",
		speed: 1.02,
		agility: 1.08,
		armor: 1,
		unlock: start
	},
	{
		id: "jt-after",
		era: "jet",
		name: "Afterburner",
		blurb: "Long flame. Speed over manners.",
		look: "burner",
		speed: 1.16,
		agility: .98,
		armor: 1.02,
		unlock: start
	},
	{
		id: "jt-bypass",
		era: "jet",
		name: "Bypass fan",
		blurb: "Wide cold nozzle. Smooth and quick to point.",
		look: "turbo",
		speed: 1.06,
		agility: 1.12,
		armor: 1.04,
		unlock: score(4800)
	},
	{
		id: "jt-ram",
		era: "jet",
		name: "Ram pipe",
		blurb: "A brick with a white-hot core.",
		look: "ram",
		speed: 1.22,
		agility: .84,
		armor: 1.12,
		unlock: score(8e3)
	},
	{
		id: "bp-gang",
		era: "biplane",
		name: "Ganged rotary",
		blurb: "A rotary meant to be mounted in numbers. Pulls a heavy wing.",
		look: "radial",
		speed: 1.08,
		agility: .9,
		armor: 1.12,
		unlock: start
	},
	{
		id: "sp-gang",
		era: "single",
		name: "Ganged radial",
		blurb: "One cowling, built to repeat down a wing. More shove, less manners.",
		look: "radial",
		speed: 1.08,
		agility: .86,
		armor: 1.16,
		unlock: start
	},
	{
		id: "jt-gang",
		era: "jet",
		name: "Ganged spool",
		blurb: "A pipe meant to be fitted four times. Even thrust, more mass.",
		look: "turbo",
		speed: 1.1,
		agility: .88,
		armor: 1.12,
		unlock: start
	}
];
var WEAPONS = [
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
		spread: .05,
		pellets: 1,
		range: 520,
		arc: 1.15,
		splash: 0,
		homing: 0,
		jumps: 0,
		unlock: start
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
		spread: .09,
		pellets: 1,
		range: 480,
		arc: 1.2,
		splash: 0,
		homing: 0,
		jumps: 0,
		unlock: score(700)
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
		spread: .42,
		pellets: 7,
		range: 270,
		arc: 1.05,
		splash: 0,
		homing: 0,
		jumps: 0,
		unlock: start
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
		spread: .015,
		pellets: 1,
		range: 700,
		arc: .55,
		splash: 0,
		homing: 0,
		jumps: 0,
		unlock: start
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
		spread: .06,
		pellets: 1,
		range: 540,
		arc: 1.15,
		splash: 0,
		homing: 0,
		jumps: 0,
		unlock: start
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
		spread: .045,
		pellets: 1,
		range: 600,
		arc: 1.05,
		splash: 0,
		homing: 0,
		jumps: 0,
		unlock: start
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
		spread: .03,
		pellets: 1,
		range: 560,
		arc: .7,
		splash: 26,
		homing: 0,
		jumps: 0,
		unlock: start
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
		spread: .04,
		pellets: 1,
		range: 520,
		arc: .6,
		splash: 40,
		homing: 0,
		jumps: 0,
		unlock: score(4500)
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
		spread: .08,
		pellets: 1,
		range: 500,
		arc: .85,
		splash: 62,
		homing: 0,
		jumps: 0,
		unlock: start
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
		spread: .02,
		pellets: 1,
		range: 560,
		arc: 1.05,
		splash: 0,
		homing: 0,
		jumps: 0,
		unlock: start
	},
	{
		id: "sidewinder",
		era: "jet",
		name: "Homing sparrow",
		kind: "missile",
		caliber: "medium",
		blurb: "Leaves the rail and bends toward a lock.",
		rof: .85,
		damage: 32,
		speed: 250,
		spread: .04,
		pellets: 1,
		range: 680,
		arc: 1.35,
		splash: 18,
		homing: 2.6,
		jumps: 0,
		unlock: start
	},
	{
		id: "arc",
		era: "jet",
		name: "Arc lightning",
		kind: "lightning",
		caliber: "heavy",
		blurb: "Jumps across a formation. Heavy mount.",
		rof: .72,
		damage: 22,
		speed: 0,
		spread: 0,
		pellets: 1,
		range: 460,
		arc: 1.25,
		splash: 0,
		homing: 0,
		jumps: 3,
		unlock: score(5500)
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
		spread: .36,
		pellets: 5,
		range: 230,
		arc: 1.1,
		splash: 0,
		homing: 0,
		jumps: 0,
		unlock: start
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
		spread: .11,
		pellets: 1,
		range: 440,
		arc: 1.25,
		splash: 0,
		homing: 0,
		jumps: 0,
		unlock: score(1100)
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
		spread: .012,
		pellets: 1,
		range: 760,
		arc: .48,
		splash: 0,
		homing: 0,
		jumps: 0,
		unlock: score(2e3)
	},
	{
		id: "m4",
		era: "single",
		name: "M4 37mm",
		kind: "cannon",
		caliber: "heavy",
		blurb: "A slow fist. Large frames only.",
		rof: .85,
		damage: 62,
		speed: 390,
		spread: .02,
		pellets: 1,
		range: 500,
		arc: .5,
		splash: 48,
		homing: 0,
		jumps: 0,
		unlock: score(5200)
	},
	{
		id: "tinytim",
		era: "single",
		name: "Tiny Tim",
		kind: "rocket",
		caliber: "heavy",
		blurb: "One huge rocket. Wide splash, long lead.",
		rof: .42,
		damage: 70,
		speed: 210,
		spread: .03,
		pellets: 1,
		range: 460,
		arc: .55,
		splash: 88,
		homing: 0,
		jumps: 0,
		unlock: score(6e3)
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
		spread: .01,
		pellets: 1,
		range: 600,
		arc: .72,
		splash: 0,
		homing: 0,
		jumps: 0,
		unlock: score(5e3)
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
		spread: .12,
		pellets: 1,
		range: 620,
		arc: 1.4,
		splash: 8,
		homing: 3.4,
		jumps: 0,
		unlock: score(4600)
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
		unlock: score(6400)
	}
];
var frameMap = new Map(FRAMES.map((f) => [f.id, f]));
var wingMap = new Map(WINGS.map((f) => [f.id, f]));
var engineMap = new Map(ENGINES.map((f) => [f.id, f]));
var weaponMap = new Map(WEAPONS.map((f) => [f.id, f]));
var getFrame = (id) => frameMap.get(id);
var getWing = (id) => wingMap.get(id);
var getEngine = (id) => engineMap.get(id);
var getWeapon = (id) => weaponMap.get(id);
var CONTRACTS = [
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
		weights: {
			scout: 5,
			fighter: 2,
			bomber: 0,
			turret: 1
		},
		unlock: start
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
		weights: {
			scout: 2,
			fighter: 3,
			bomber: 1,
			turret: 5
		},
		unlock: start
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
		weights: {
			scout: 3,
			fighter: 4,
			bomber: 2,
			turret: 0
		},
		unlock: score(800)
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
		weights: {
			scout: 2,
			fighter: 5,
			bomber: 1,
			turret: 1
		},
		unlock: start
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
		weights: {
			scout: 2,
			fighter: 3,
			bomber: 0,
			turret: 1
		},
		unlock: start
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
		weights: {
			scout: 1,
			fighter: 3,
			bomber: 1,
			turret: 2
		},
		unlock: start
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
		weights: {
			scout: 1,
			fighter: 2,
			bomber: 1,
			turret: 3
		},
		unlock: start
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
		weights: {
			scout: 1,
			fighter: 2,
			bomber: 5,
			turret: 2
		},
		unlock: score(1600)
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
		weights: {
			scout: 2,
			fighter: 6,
			bomber: 1,
			turret: 0
		},
		unlock: start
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
		weights: {
			scout: 2,
			fighter: 2,
			bomber: 3,
			turret: 4
		},
		unlock: start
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
		weights: {
			scout: 1,
			fighter: 4,
			bomber: 3,
			turret: 2
		},
		unlock: start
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
		weights: {
			scout: 1,
			fighter: 2,
			bomber: 3,
			turret: 5
		},
		unlock: score(3500)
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
		weights: {
			scout: 3,
			fighter: 6,
			bomber: 0,
			turret: 0
		},
		unlock: start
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
		weights: {
			scout: 2,
			fighter: 3,
			bomber: 3,
			turret: 2
		},
		unlock: start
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
		weights: {
			scout: 2,
			fighter: 5,
			bomber: 1,
			turret: 1
		},
		unlock: start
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
		weights: {
			scout: 1,
			fighter: 2,
			bomber: 3,
			turret: 5
		},
		unlock: score(8e3)
	}
];
var contractMap = new Map(CONTRACTS.map((c) => [c.id, c]));
var getContract = (id) => contractMap.get(id);
function frameLayout(frame) {
	if (frame.airframe === "bomber") return "quad";
	if (frame.airframe === "interceptor") return "twin";
	return "single";
}
function frameGunners(frame) {
	const ids = new Set(frame.hardpoints.map((h) => h.id));
	const spots = [];
	if (ids.has("dorsal")) spots.push("dorsal");
	if (ids.has("beamL") || ids.has("beamR")) spots.push("beams");
	if (ids.has("tail")) spots.push("tail");
	return spots;
}
function frameSilhouette(frame) {
	if (frame.airframe === "bomber") {
		if (frame.era === "jet") return "wing";
		if (frame.era === "single") return "fortress";
		return "biplane";
	}
	if (frame.era === "jet") return "jet";
	if (frame.era === "single") return "mono";
	return frame.size === "large" ? "triplane" : "biplane";
}
function airframeLabel(frame) {
	if (frame.airframe === "interceptor") return "Twin interceptor";
	if (frame.airframe === "bomber") return "Four-engine bomber";
	return "Fighter";
}
function fitsCaliber(caliber, max) {
	return CALIBER_RANK[caliber] <= CALIBER_RANK[max];
}
function unlockLabel(u) {
	if (u.type === "start") return "Issued";
	if (u.type === "score") return `Career score ${u.score.toLocaleString()}`;
	if (u.era === "biplane") return "Down the Red Drache";
	if (u.era === "single") return "Down the Eisenwerk";
	return "Down Skyrake";
}
function eraGateLabel(era) {
	if (era === "single") return "Down the Red Drache, or career score 5,000.";
	if (era === "jet") return "Down the Eisenwerk, or career score 12,000.";
	return "Open.";
}
var LIVERY_SHADE = {
	linen: "Pale linen",
	stripe: "Light wing, dark hull",
	olive: "Mid dope",
	night: "Night dope",
	bare: "Light wood",
	dazzle: "Dazzle blocks"
};
var PROFILE_WORD = {
	stubby: "Short hull",
	classic: "Straight hull",
	hump: "Humped deck",
	racer: "Slim hull",
	sesqui: "Short lower wing",
	box: "Bomber box",
	giant: "Three tails"
};
var CALIBER_WORD = {
	light: "Light",
	medium: "Medium",
	heavy: "Heavy"
};
var FRONTS = [
	"Britain",
	"France",
	"The Low Countries",
	"Germany",
	"The North",
	"The East",
	"The South"
];
var TERRITORIES = [
	{
		id: "highlands",
		front: "Britain",
		name: "The Highlands",
		biomes: ["mountain", "snow"],
		defense: 2,
		airbase: false,
		boss: "fortress",
		bossName: "The Cairn",
		blurb: "Rock and late snow. Guns on the ridges, no field."
	},
	{
		id: "east-coast",
		front: "Britain",
		name: "The East Coast",
		biomes: ["farmland", "roads"],
		defense: 3,
		airbase: true,
		boss: "ace",
		bossName: "The Coastal Wing",
		blurb: "Fields, lanes, and a fighter strip behind the dunes."
	},
	{
		id: "london",
		front: "Britain",
		name: "London approaches",
		biomes: ["roads", "farmland"],
		defense: 5,
		airbase: true,
		boss: "ace",
		bossName: "The London Ace",
		blurb: "The densest roads on the island, and a wing to match."
	},
	{
		id: "channel",
		front: "Britain",
		name: "The Channel shore",
		biomes: ["farmland"],
		defense: 2,
		airbase: false,
		boss: "dreadnought",
		bossName: "The Channel Ship",
		blurb: "Open fields down to the water. The guns are on the ground and on the ship."
	},
	{
		id: "brittany",
		front: "France",
		name: "Brittany",
		biomes: ["farmland", "roads"],
		defense: 2,
		airbase: true,
		boss: "ace",
		bossName: "The Breton Flight",
		blurb: "A short coast of farms and a small field."
	},
	{
		id: "normandy",
		front: "France",
		name: "Normandy",
		biomes: ["farmland", "roads"],
		defense: 3,
		airbase: false,
		boss: "fortress",
		bossName: "The Beach Redoubt",
		blurb: "Hedgeless fields and lanes. Flak, not fighters."
	},
	{
		id: "paris",
		front: "France",
		name: "The Paris basin",
		biomes: ["farmland", "roads"],
		defense: 4,
		airbase: true,
		boss: "ace",
		bossName: "The Paris Ace",
		blurb: "Flat farmland and the roads that feed the city."
	},
	{
		id: "ardennes",
		front: "France",
		name: "The Ardennes",
		biomes: ["forest", "mountain"],
		defense: 3,
		airbase: false,
		boss: "fortress",
		bossName: "The Ardennes Keep",
		blurb: "Trees into rock. No strip. The guns sit in the timber."
	},
	{
		id: "flanders",
		front: "The Low Countries",
		name: "Flanders",
		biomes: ["farmland", "roads"],
		defense: 3,
		airbase: true,
		boss: "ace",
		bossName: "The Flanders Wing",
		blurb: "The same fields for miles, and a field of aircraft on them."
	},
	{
		id: "rhineland",
		front: "The Low Countries",
		name: "The Rhineland",
		biomes: ["roads", "farmland"],
		defense: 5,
		airbase: false,
		boss: "fortress",
		bossName: "The Flak Belt",
		blurb: "Roads and works. The answer is cannon, not a wing."
	},
	{
		id: "ruhr",
		front: "Germany",
		name: "The Ruhr",
		biomes: ["roads"],
		defense: 5,
		airbase: true,
		boss: "ace",
		bossName: "The Ruhr Wing",
		blurb: "A net of roads and the wing that covers them."
	},
	{
		id: "bavaria",
		front: "Germany",
		name: "Bavaria",
		biomes: ["forest", "mountain"],
		defense: 3,
		airbase: true,
		boss: "ace",
		bossName: "The Bavarian Staffel",
		blurb: "Forest up to the hills, with a strip cut in the trees."
	},
	{
		id: "berlin",
		front: "Germany",
		name: "Berlin",
		biomes: ["roads"],
		defense: 5,
		airbase: true,
		boss: "ace",
		bossName: "The Capital Wing",
		blurb: "The roads run in. The wing does not leave."
	},
	{
		id: "norway",
		front: "The North",
		name: "Norway",
		biomes: ["snow", "mountain"],
		defense: 3,
		airbase: true,
		boss: "blimp",
		bossName: "The Fjord Bag",
		blurb: "Snow on the rock, and a gasbag working the fjord."
	},
	{
		id: "baltic",
		front: "The North",
		name: "The Baltic shore",
		biomes: ["snow", "farmland"],
		defense: 3,
		airbase: false,
		boss: "dreadnought",
		bossName: "The Baltic Ship",
		blurb: "Frozen fields. Flak inland, a ship on the water."
	},
	{
		id: "poland",
		front: "The East",
		name: "Poland",
		biomes: ["farmland", "forest"],
		defense: 3,
		airbase: true,
		boss: "ace",
		bossName: "The Polish Wing",
		blurb: "Farmland broken by timber, and a strip between them."
	},
	{
		id: "belarus",
		front: "The East",
		name: "Belarus",
		biomes: ["forest", "snow"],
		defense: 4,
		airbase: false,
		boss: "fortress",
		bossName: "The Forest Line",
		blurb: "Snow in the trees. No field. Guns under the canopy."
	},
	{
		id: "ukraine",
		front: "The East",
		name: "The Ukraine",
		biomes: ["farmland"],
		defense: 3,
		airbase: true,
		boss: "ace",
		bossName: "The Steppe Wing",
		blurb: "One farmland, edge to edge, and the wing that owns it."
	},
	{
		id: "moscow",
		front: "The East",
		name: "Moscow approaches",
		biomes: ["snow", "forest"],
		defense: 5,
		airbase: true,
		boss: "ace",
		bossName: "The Winter Ace",
		blurb: "Snow and black timber. The wing flies in the weather."
	},
	{
		id: "caucasus",
		front: "The East",
		name: "The Caucasus",
		biomes: ["mountain"],
		defense: 4,
		airbase: false,
		boss: "fortress",
		bossName: "The Pass Fort",
		blurb: "Bare mountain. The guns hold the pass."
	},
	{
		id: "alps",
		front: "The South",
		name: "The Alps",
		biomes: ["mountain", "snow"],
		defense: 4,
		airbase: false,
		boss: "fortress",
		bossName: "The High Redoubt",
		blurb: "Rock first, snow on the high ground. Flak in the cols."
	},
	{
		id: "italy",
		front: "The South",
		name: "Italy",
		biomes: ["farmland", "mountain"],
		defense: 3,
		airbase: true,
		boss: "ace",
		bossName: "The Italian Wing",
		blurb: "Farms under the hills, and a strip on the flat."
	},
	{
		id: "balkans",
		front: "The South",
		name: "The Balkans",
		biomes: ["mountain", "forest"],
		defense: 3,
		airbase: false,
		boss: "fortress",
		bossName: "The Balkan Keep",
		blurb: "Mountain into forest. No airfield. Guns in both."
	},
	{
		id: "desert",
		front: "The South",
		name: "The Western Desert",
		biomes: ["desert"],
		defense: 4,
		airbase: true,
		boss: "ace",
		bossName: "The Desert Wing",
		blurb: "One desert. The strip is the only hard ground."
	}
];
var territoryMap = new Map(TERRITORIES.map((t) => [t.id, t]));
var getTerritory = (id) => territoryMap.get(id);
function blankMark() {
	return {
		patrols: 0,
		boss: false
	};
}
function terrainLabel(t) {
	const names = t.biomes.map((b) => b.charAt(0).toUpperCase() + b.slice(1));
	if (names.length === 1) return names[0];
	return `${names[0]} and ${names[1].toLowerCase()}`;
}
function threatLabel(t) {
	if (t.airbase) return t.defense >= 4 ? "Airfield — fighters and bombers" : "Airfield — scouts and fighters";
	return t.defense >= 4 ? "No field — flak cannons" : "No field — anti-air guns";
}
function objectiveOpen(t, mark) {
	return mark.patrols >= t.defense && !mark.boss;
}
/** What this ground sends, given how many patrols are already in the book. */
function warOrders(t, mark) {
	const boss = objectiveOpen(t, mark);
	const push = Math.min(mark.patrols, t.defense);
	const heat = t.defense + push;
	const weights = t.airbase ? {
		scout: Math.max(0, 5 - t.defense),
		fighter: 1 + t.defense,
		bomber: Math.max(0, t.defense - 2),
		turret: 0,
		flak: 0
	} : {
		scout: 0,
		fighter: 0,
		bomber: 0,
		turret: Math.max(1, 6 - t.defense),
		flak: t.defense
	};
	const cap = Math.min(9, 4 + Math.ceil(heat / 2));
	const gap = Math.max(.78, 1.75 - heat * .08);
	const hp = 1 + (t.defense - 1) * .08 + push * .04;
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
		line
	};
}
function warStatus(t, mark) {
	if (mark.boss) return "Held";
	if (objectiveOpen(t, mark)) return "Objective";
	return `${mark.patrols}/${t.defense}`;
}
var KIND_WORD = {
	mg: "Machine gun",
	shotgun: "Scattergun",
	rifle: "Rifle",
	cannon: "Cannon",
	rocket: "Rockets",
	laser: "Beam",
	missile: "Seeker",
	lightning: "Arc"
};
var RANKS = {
	mg: [
		{
			name: "Synchronizer",
			line: "Tighter through the prop.",
			tune: { spread: .84 }
		},
		{
			name: "Belt feed",
			line: "The gun doesn't pause to change a drum.",
			tune: { rof: .12 }
		},
		{
			name: "Tracer mix",
			line: "The sight holds farther out.",
			tune: { range: .12 }
		},
		{
			name: "Hardened",
			line: "Heavier bullets, same hose.",
			tune: { dmg: .16 }
		}
	],
	shotgun: [
		{
			name: "Cylinder",
			line: "The pattern holds together.",
			tune: { spread: .8 }
		},
		{
			name: "Extra load",
			line: "Two more pellets in the cloud.",
			tune: { pellets: 2 }
		},
		{
			name: "Magnum",
			line: "Hotter powder. The shot gets there.",
			tune: {
				dmg: .14,
				spd: .08
			}
		},
		{
			name: "Extended",
			line: "A longer tube, a quicker follow-up.",
			tune: {
				range: .12,
				rof: .08
			}
		}
	],
	rifle: [
		{
			name: "Peep sight",
			line: "The gate opens a little, and the slug stays true.",
			tune: {
				arc: .1,
				spread: .75
			}
		},
		{
			name: "Spitzer",
			line: "A pointed slug. Flatter, farther.",
			tune: {
				spd: .14,
				range: .1
			}
		},
		{
			name: "Match barrel",
			line: "The shot lands where the sight said.",
			tune: { dmg: .16 }
		},
		{
			name: "Quick bolt",
			line: "The next round is already waiting.",
			tune: { rof: .18 }
		}
	],
	cannon: [
		{
			name: "Muzzle brake",
			line: "Less throw. The next shell is closer.",
			tune: { spread: .78 }
		},
		{
			name: "HE mix",
			line: "The burst grows.",
			tune: {
				splashMul: 1.18,
				dmg: .06
			}
		},
		{
			name: "Belted feed",
			line: "The cannon starts to keep up.",
			tune: { rof: .16 }
		},
		{
			name: "Mine shell",
			line: "Thin case, nasty fill.",
			tune: {
				splashMul: 1.12,
				dmg: .1
			}
		}
	],
	rocket: [
		{
			name: "Folding fins",
			line: "They fly where you pointed.",
			tune: { spread: .72 }
		},
		{
			name: "Faster grain",
			line: "Less time hanging in the lead.",
			tune: { spd: .16 }
		},
		{
			name: "Larger head",
			line: "A wider cloud when it arrives.",
			tune: {
				splashMul: 1.2,
				dmg: .08
			}
		},
		{
			name: "Ripple rack",
			line: "The next motor is already lit.",
			tune: { rof: .2 }
		}
	],
	laser: [
		{
			name: "Collimator",
			line: "The beam stays a line.",
			tune: {
				spread: .65,
				range: .08
			}
		},
		{
			name: "Capacitor bank",
			line: "The cell recovers sooner.",
			tune: { rof: .14 }
		},
		{
			name: "Overcharge",
			line: "A hotter pulse.",
			tune: { dmg: .18 }
		},
		{
			name: "Long focus",
			line: "It reaches, and it still cuts.",
			tune: {
				range: .14,
				dmg: .08
			}
		}
	],
	missile: [
		{
			name: "Wider seeker",
			line: "It turns harder off the rail.",
			tune: {
				homing: .45,
				arc: .1
			}
		},
		{
			name: "Boost motor",
			line: "Less time for the target to dodge.",
			tune: { spd: .14 }
		},
		{
			name: "Heavier nose",
			line: "More metal in the warhead.",
			tune: {
				dmg: .14,
				splashMul: 1.12
			}
		},
		{
			name: "Proximity",
			line: "A near miss still opens.",
			tune: { splashAdd: 16 }
		}
	],
	lightning: [
		{
			name: "Long arc",
			line: "The bolt stretches.",
			tune: { range: .12 }
		},
		{
			name: "Extra fork",
			line: "It finds another plane in the formation.",
			tune: { jumps: 1 }
		},
		{
			name: "Heavier current",
			line: "The stroke bites.",
			tune: { dmg: .16 }
		},
		{
			name: "Fast cycle",
			line: "The coil is ready sooner.",
			tune: { rof: .18 }
		}
	]
};
var ADDONS = {
	mg: [
		{
			id: "mg-drum",
			name: "Drum pan",
			line: "More rounds. The pattern opens up.",
			cost: 32,
			tune: {
				rof: .14,
				spread: 1.12
			}
		},
		{
			id: "mg-api",
			name: "API belt",
			line: "Burns on the way through. A touch slower.",
			cost: 44,
			tune: {
				dmg: .1,
				splashAdd: 10,
				rof: -.06
			}
		},
		{
			id: "mg-sync",
			name: "Sync cam",
			line: "Fires clean through the prop. Narrower gate.",
			cost: 36,
			tune: {
				spread: .72,
				arc: -.08
			}
		}
	],
	shotgun: [
		{
			id: "sg-choke",
			name: "Full choke",
			line: "A tight column. It falls short.",
			cost: 34,
			tune: {
				spread: .62,
				range: -.1
			}
		},
		{
			id: "sg-buck",
			name: "Buck-and-ball",
			line: "One heavy ball rides in the pattern.",
			cost: 40,
			tune: {
				pellets: 1,
				dmg: .12
			}
		},
		{
			id: "sg-fletch",
			name: "Flechettes",
			line: "Darts, not shot. Fewer, faster.",
			cost: 46,
			tune: {
				spd: .2,
				pellets: -1,
				spread: .8
			}
		}
	],
	rifle: [
		{
			id: "rf-scope",
			name: "Telescopic",
			line: "A mean glass. The sight is pickier.",
			cost: 42,
			tune: {
				spread: .55,
				arc: -.1
			}
		},
		{
			id: "rf-tip",
			name: "Explosive tip",
			line: "The slug opens. A little less punch.",
			cost: 50,
			tune: {
				splashAdd: 26,
				dmg: -.08
			}
		},
		{
			id: "rf-bolt",
			name: "Speed bolt",
			line: "Work it faster. The group opens.",
			cost: 34,
			tune: {
				rof: .18,
				spread: 1.15
			}
		}
	],
	cannon: [
		{
			id: "cn-mine",
			name: "Mine shell",
			line: "Thin walls, a big airburst, softer hit.",
			cost: 52,
			tune: {
				splashMul: 1.35,
				dmg: -.06
			}
		},
		{
			id: "cn-ap",
			name: "AP shot",
			line: "Solid shot. The burst almost goes away.",
			cost: 44,
			tune: {
				dmg: .2,
				splashMul: .4
			}
		},
		{
			id: "cn-brake",
			name: "Recoil buffer",
			line: "The barrel stays on the aim.",
			cost: 36,
			tune: {
				spread: .7,
				rof: .08
			}
		}
	],
	rocket: [
		{
			id: "rk-heat",
			name: "Shaped charge",
			line: "Punches a hole. The cloud shrinks.",
			cost: 48,
			tune: {
				dmg: .22,
				splashMul: .5
			}
		},
		{
			id: "rk-frag",
			name: "Frag head",
			line: "A wide cloud and a lighter punch.",
			cost: 42,
			tune: {
				splashMul: 1.32,
				dmg: -.08
			}
		},
		{
			id: "rk-rail",
			name: "Rail guide",
			line: "Leaves the rail straight, and quicker.",
			cost: 34,
			tune: {
				spread: .55,
				spd: .1
			}
		}
	],
	laser: [
		{
			id: "lz-cap",
			name: "Hot cell",
			line: "A harder pulse. The bank needs longer.",
			cost: 46,
			tune: {
				dmg: .22,
				rof: -.12
			}
		},
		{
			id: "lz-wide",
			name: "Wide aperture",
			line: "Easier to lay on. The cut is thinner.",
			cost: 38,
			tune: {
				arc: .22,
				dmg: -.1
			}
		},
		{
			id: "lz-focus",
			name: "Focus lens",
			line: "Longer, and it doesn't wander.",
			cost: 48,
			tune: {
				range: .16,
				spread: .55
			}
		}
	],
	missile: [
		{
			id: "ms-ir",
			name: "Wide seeker",
			line: "Holds a lock well off the nose.",
			cost: 44,
			tune: {
				homing: 1,
				arc: .12
			}
		},
		{
			id: "ms-prox",
			name: "Proximity fuze",
			line: "Bursts near the skin. Less steel.",
			cost: 48,
			tune: {
				splashAdd: 22,
				dmg: -.06
			}
		},
		{
			id: "ms-boost",
			name: "Loft motor",
			line: "Quicker, and it carries farther.",
			cost: 40,
			tune: {
				spd: .18,
				range: .08
			}
		}
	],
	lightning: [
		{
			id: "lt-fork",
			name: "Branch coil",
			line: "One more jump. The bolt is thinner.",
			cost: 52,
			tune: {
				jumps: 1,
				dmg: -.12
			}
		},
		{
			id: "lt-tight",
			name: "Tight bolt",
			line: "A mean single stroke. Shorter reach.",
			cost: 44,
			tune: {
				dmg: .2,
				range: -.08
			}
		},
		{
			id: "lt-drum",
			name: "Capacitor drum",
			line: "The arc strikes more often.",
			cost: 40,
			tune: { rof: .18 }
		}
	]
};
function addonKey(weaponId, addonId) {
	return `${weaponId}:${addonId}`;
}
function addonById(kind, id) {
	return ADDONS[kind].find((addon) => addon.id === id);
}
function currentRank(kind, level) {
	if (level <= 0) return {
		name: "Stock",
		line: "Issue pattern. No shop work yet.",
		tune: {}
	};
	return RANKS[kind][Math.min(level, 4) - 1];
}
function nextRank(kind, level) {
	if (level >= 4) return null;
	return RANKS[kind][level];
}
function fold(into, tune) {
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
function resolveWeapon(weapon, level, addonId) {
	const acc = {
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
		arc: 0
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
		damage: Math.max(.5, weapon.damage * (1 + acc.dmg)),
		rof: Math.max(.15, weapon.rof * (1 + acc.rof)),
		spread: Math.max(.004, weapon.spread * acc.spread),
		range: Math.max(80, weapon.range * (1 + acc.range)),
		speed: weapon.speed === 0 ? 0 : Math.max(40, weapon.speed * (1 + acc.spd)),
		pellets: Math.max(1, weapon.pellets + acc.pellets),
		splash: Math.max(0, weapon.splash * acc.splashMul + acc.splashAdd),
		homing: Math.max(0, weapon.homing + acc.homing),
		jumps: Math.max(0, weapon.jumps + acc.jumps),
		arc: Math.max(.22, weapon.arc + acc.arc)
	};
}
function trim(n) {
	const digits = n >= 10 ? 0 : 1;
	return n.toFixed(digits);
}
function spreadLabel(spread) {
	const deg = spread * (180 / Math.PI);
	if (deg < 3) return `±${deg.toFixed(1)}°`;
	return `±${Math.round(deg)}°`;
}
function weaponStats(weapon) {
	const bits = [
		`${trim(weapon.damage)} dmg`,
		`${trim(weapon.rof)}/s`,
		spreadLabel(weapon.spread)
	];
	if (weapon.pellets > 1) bits.push(`${weapon.pellets} shot`);
	if (weapon.splash >= 8) bits.push(`${Math.round(weapon.splash)} burst`);
	if (weapon.homing > .2) bits.push("seeks");
	if (weapon.jumps > 0) bits.push(`${weapon.jumps} jumps`);
	bits.push(`${Math.round(weapon.range)} reach`);
	return bits.join(" · ");
}
var KEY = "birds-of-prey-save-v1";
var STARTER_FRAMES = [
	"sparrow",
	"jenny",
	"hornet",
	"vimy",
	"wildcat",
	"jug",
	"dart",
	"sabre"
];
var STARTER_WINGS = [
	"bp-clip",
	"bp-patrol",
	"bp-bomb",
	"sp-clip",
	"sp-laminar",
	"sp-davis",
	"jt-stub",
	"jt-standard",
	"jt-crescent"
];
var STARTER_ENGINES = [
	"bp-80",
	"bp-110",
	"bp-gang",
	"sp-radial",
	"sp-merlin",
	"sp-gang",
	"jt-turbo",
	"jt-after",
	"jt-gang"
];
var STARTER_WEAPONS = [
	"vickers",
	"trench",
	"madsen",
	"lemat",
	"m30",
	"m50",
	"hispano",
	"hvar",
	"pulse",
	"sidewinder"
];
function blank() {
	return {
		version: 1,
		salvage: 0,
		best: 0,
		total: 0,
		sorties: 0,
		bosses: {
			biplane: 0,
			single: 0,
			jet: 0
		},
		clears: {
			biplane: 0,
			single: 0,
			jet: 0
		},
		parts: [
			...STARTER_FRAMES,
			...STARTER_WINGS,
			...STARTER_ENGINES,
			...STARTER_WEAPONS
		],
		levels: {},
		ownedAddons: [],
		fitted: {},
		loadout: {
			era: "biplane",
			frame: "jenny",
			wings: "bp-patrol",
			engine: "bp-110",
			mounts: {
				nose: "vickers",
				wingL: "madsen",
				wingR: "vickers"
			}
		},
		contract: "bp-drache",
		territory: "channel",
		grounds: {},
		done: [],
		fresh: [],
		ai: true,
		muted: false
	};
}
function eraUnlocked(save, era) {
	if (era === "biplane") return true;
	if (era === "single") return save.bosses.biplane > 0 || save.total >= 5e3;
	return save.bosses.single > 0 || save.total >= 12e3;
}
function partUnlocked(save, unlock) {
	if (unlock.type === "start") return true;
	if (unlock.type === "score") return save.total >= unlock.score || save.best >= unlock.score;
	return save.bosses[unlock.era] > 0;
}
function owns(save, id) {
	return save.parts.includes(id);
}
function catalogOwned(save, list, era) {
	return list.filter((item) => item.era === era && owns(save, item.id) && partUnlocked(save, item.unlock));
}
function upgradeCost(level) {
	return 30 + level * 28;
}
function weaponLevel(save, id) {
	return save.levels[id] ?? 0;
}
function derive(save) {
	const frame = getFrame(save.loadout.frame) ?? FRAMES[1];
	const wings = getWing(save.loadout.wings) ?? WINGS[1];
	const engine = getEngine(save.loadout.engine) ?? ENGINES[1];
	const guns = [];
	let weaponWeight = 0;
	const weightOf = {
		light: .45,
		medium: 1,
		heavy: 1.65
	};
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
			sweep: hp.sweep
		});
	}
	const maneuver = frame.maneuver * wings.turn * engine.agility * (1 / (1 + weaponWeight * .055));
	const speed = frame.speed * wings.speed * engine.speed * (1 / (1 + weaponWeight * .03));
	const hp = Math.round(frame.hp * engine.armor);
	return {
		frame,
		wings,
		engine,
		maneuver,
		speed,
		rof: frame.rof,
		hp,
		weaponWeight,
		guns
	};
}
function grantMet(save) {
	const notes = [];
	const pool = [
		...FRAMES.map((p) => ({
			id: p.id,
			name: p.name,
			unlock: p.unlock,
			era: p.era
		})),
		...WINGS.map((p) => ({
			id: p.id,
			name: p.name,
			unlock: p.unlock,
			era: p.era
		})),
		...ENGINES.map((p) => ({
			id: p.id,
			name: p.name,
			unlock: p.unlock,
			era: p.era
		})),
		...WEAPONS.map((p) => ({
			id: p.id,
			name: p.name,
			unlock: p.unlock,
			era: p.era
		}))
	];
	for (const era of [
		"biplane",
		"single",
		"jet"
	]) if (eraUnlocked(save, era)) for (const item of pool) {
		if (item.era !== era || item.unlock.type !== "start") continue;
		if (!save.parts.includes(item.id)) {
			save.parts.push(item.id);
			save.fresh.push(item.id);
			notes.push(`${item.name} issued`);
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
function settle(save, victory, score, era, contractId, territoryId = "") {
	const next = structuredClone(save);
	const contract = getContract(contractId);
	const ground = territoryId ? getTerritory(territoryId) : void 0;
	const mark = ground ? next.grounds[ground.id] ?? blankMark() : null;
	const orders = ground && mark ? warOrders(ground, mark) : null;
	next.total += score;
	next.best = Math.max(next.best, score);
	next.sorties += 1;
	const warBoss = Boolean(victory && orders?.boss);
	if (victory && (contract?.boss || warBoss)) {
		next.bosses[era] += 1;
		next.clears[era] += 1;
	} else if (victory) next.clears[era] += 1;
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
			notes.unshift(mark.patrols >= ground.defense ? `${ground.bossName} is waiting on ${ground.name}.` : `${ground.name}: patrol ${mark.patrols} of ${ground.defense}.`);
		}
		next.grounds[ground.id] = mark;
	} else if (victory && contract && !next.done.includes(contract.id)) {
		next.done.push(contract.id);
		notes.unshift(`${contract.name} stamped`);
	}
	const salvage = Math.round((victory ? 80 : 22) + score / (victory ? 6 : 12));
	const payoff = victory ? orders?.payoff ?? (contract ? contract.payoff : 0) : 0;
	next.salvage += salvage + payoff;
	persist(next);
	return {
		victory,
		score,
		era,
		salvage: salvage + payoff,
		notes: notes.slice(0, 6),
		bossName: warBoss ? ground.bossName : contract?.boss ? contract.name : "",
		contractName: ground?.name ?? contract?.name ?? "",
		contractBoss: warBoss || (contract?.boss ?? false),
		ground: Boolean(ground)
	};
}
function legalize(save) {
	if (!eraUnlocked(save, save.loadout.era)) save.loadout.era = "biplane";
	const era = save.loadout.era;
	const frames = catalogOwned(save, FRAMES, era);
	if (!frames.some((f) => f.id === save.loadout.frame)) save.loadout.frame = (frames[0] ?? FRAMES.find((f) => f.era === era)).id;
	const wings = catalogOwned(save, WINGS, era);
	if (!wings.some((w) => w.id === save.loadout.wings)) save.loadout.wings = (wings[0] ?? WINGS.find((w) => w.era === era)).id;
	const engines = catalogOwned(save, ENGINES, era);
	if (!engines.some((e) => e.id === save.loadout.engine)) save.loadout.engine = (engines[0] ?? ENGINES.find((e) => e.era === era)).id;
	const frame = getFrame(save.loadout.frame);
	const mounts = {};
	for (const hp of frame.hardpoints) {
		const id = save.loadout.mounts[hp.id];
		const weapon = id ? getWeapon(id) : void 0;
		if (weapon && weapon.era === era && owns(save, weapon.id) && fitsCaliber(weapon.caliber, hp.max)) mounts[hp.id] = weapon.id;
		else mounts[hp.id] = null;
	}
	save.loadout.mounts = mounts;
}
function sanitize(raw) {
	const base = blank();
	if (!raw || raw.version !== 1) return base;
	const save = {
		...base,
		...raw,
		version: 1,
		bosses: {
			...base.bosses,
			...raw.bosses
		},
		clears: {
			...base.clears,
			...raw.clears
		},
		levels: { ...raw.levels },
		ownedAddons: Array.isArray(raw.ownedAddons) ? raw.ownedAddons.filter((id) => typeof id === "string") : [],
		fitted: raw.fitted && typeof raw.fitted === "object" ? Object.fromEntries(Object.entries(raw.fitted).filter((entry) => typeof entry[1] === "string")) : {},
		parts: Array.isArray(raw.parts) ? [.../* @__PURE__ */ new Set([...base.parts, ...raw.parts])] : base.parts,
		fresh: Array.isArray(raw.fresh) ? raw.fresh : [],
		contract: typeof raw.contract === "string" ? raw.contract : base.contract,
		territory: typeof raw.territory === "string" && getTerritory(raw.territory) ? raw.territory : base.territory,
		grounds: cleanGrounds(raw.grounds),
		done: Array.isArray(raw.done) ? raw.done.filter((id) => typeof id === "string") : [],
		loadout: {
			...base.loadout,
			...raw.loadout,
			mounts: {
				...base.loadout.mounts,
				...raw.loadout?.mounts
			}
		}
	};
	for (const id of base.parts) if (!save.parts.includes(id)) save.parts.push(id);
	grantMet(save);
	legalize(save);
	cleanArmory(save);
	if (!getContract(save.contract) || !contractOpen(save, save.contract)) save.contract = "bp-drache";
	return save;
}
function cleanGrounds(raw) {
	const out = {};
	if (!raw || typeof raw !== "object") return out;
	for (const [id, value] of Object.entries(raw)) {
		if (!getTerritory(id) || !value || typeof value !== "object") continue;
		const row = value;
		out[id] = {
			patrols: typeof row.patrols === "number" && row.patrols > 0 ? Math.floor(row.patrols) : 0,
			boss: row.boss === true
		};
	}
	return out;
}
function selectTerritory(save, id) {
	if (!getTerritory(id)) return save;
	const next = structuredClone(save);
	next.territory = id;
	persist(next);
	return next;
}
function loadSave() {
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return blank();
		return sanitize(JSON.parse(raw));
	} catch {
		return blank();
	}
}
var persistListener = null;
/** The account sync listens here. Local storage still happens first. */
function onPersist(listener) {
	persistListener = listener;
	return () => {
		if (persistListener === listener) persistListener = null;
	};
}
function persist(save) {
	try {
		localStorage.setItem(KEY, JSON.stringify(save));
	} catch {}
	persistListener?.(save);
}
function clone(save) {
	return structuredClone(save);
}
function withLegal(save, edit) {
	const next = clone(save);
	edit(next);
	legalize(next);
	persist(next);
	return next;
}
function contractOpen(save, id) {
	const contract = getContract(id);
	if (!contract) return false;
	if (!eraUnlocked(save, contract.era)) return false;
	return partUnlocked(save, contract.unlock);
}
function setContract(save, id) {
	if (!contractOpen(save, id)) return save;
	const next = clone(save);
	next.contract = id;
	persist(next);
	return next;
}
function setEra(save, era) {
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
function setPart(save, kind, id) {
	return withLegal(save, (draft) => {
		if (kind === "frame") draft.loadout.frame = id;
		if (kind === "wings") draft.loadout.wings = id;
		if (kind === "engine") draft.loadout.engine = id;
		if (kind === "frame") {
			const frame = getFrame(id);
			const keep = {};
			if (frame) for (const hp of frame.hardpoints) keep[hp.id] = draft.loadout.mounts[hp.id] ?? null;
			draft.loadout.mounts = keep;
			legalize(draft);
			autofillDraft(draft);
		}
	});
}
function setMount(save, hardpointId, weaponId) {
	return withLegal(save, (draft) => {
		draft.loadout.mounts[hardpointId] = weaponId;
	});
}
function upgradeWeapon(save, weaponId) {
	const level = weaponLevel(save, weaponId);
	if (level >= 4) return save;
	if (!owns(save, weaponId)) return save;
	const cost = upgradeCost(level);
	if (save.salvage < cost) return save;
	const next = clone(save);
	next.salvage -= cost;
	next.levels[weaponId] = level + 1;
	persist(next);
	return next;
}
function addonOwned(save, weaponId, addonId) {
	return save.ownedAddons.includes(addonKey(weaponId, addonId));
}
function fittedAddon(save, weaponId) {
	const id = save.fitted[weaponId];
	if (!id || !addonOwned(save, weaponId, id)) return null;
	return id;
}
function buyAddon(save, weaponId, addonId) {
	const weapon = getWeapon(weaponId);
	if (!weapon || !owns(save, weaponId) || !partUnlocked(save, weapon.unlock)) return save;
	if (!addonById(weapon.kind, addonId)) return save;
	if (addonOwned(save, weaponId, addonId)) return fitAddon(save, weaponId, addonId);
	const addon = addonById(weapon.kind, addonId);
	if (save.salvage < addon.cost) return save;
	const next = clone(save);
	next.salvage -= addon.cost;
	next.ownedAddons.push(addonKey(weaponId, addonId));
	next.fitted[weaponId] = addonId;
	persist(next);
	return next;
}
function fitAddon(save, weaponId, addonId) {
	const weapon = getWeapon(weaponId);
	if (!weapon || !owns(save, weaponId)) return save;
	if (addonId && (!addonById(weapon.kind, addonId) || !addonOwned(save, weaponId, addonId))) return save;
	const next = clone(save);
	if (addonId) next.fitted[weaponId] = addonId;
	else delete next.fitted[weaponId];
	persist(next);
	return next;
}
function cleanArmory(save) {
	save.ownedAddons = save.ownedAddons.filter((key) => {
		const split = key.indexOf(":");
		if (split <= 0) return false;
		const weapon = getWeapon(key.slice(0, split));
		return !!weapon && !!addonById(weapon.kind, key.slice(split + 1));
	});
	for (const weaponId of Object.keys(save.fitted)) {
		const addonId = save.fitted[weaponId];
		const weapon = getWeapon(weaponId);
		if (!weapon || !addonById(weapon.kind, addonId) || !addonOwned(save, weaponId, addonId)) delete save.fitted[weaponId];
	}
	for (const id of Object.keys(save.levels)) {
		const level = save.levels[id];
		if (!getWeapon(id) || typeof level !== "number" || !Number.isFinite(level) || level <= 0) delete save.levels[id];
		else save.levels[id] = Math.min(4, Math.floor(level));
	}
}
function autofillDraft(draft) {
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
function autofit(save) {
	return withLegal(save, (draft) => {
		const frame = getFrame(draft.loadout.frame);
		if (!frame) return;
		for (const hp of frame.hardpoints) draft.loadout.mounts[hp.id] = null;
		autofillDraft(draft);
	});
}
function clearFresh(save) {
	if (save.fresh.length === 0) return save;
	const next = clone(save);
	next.fresh = [];
	persist(next);
	return next;
}
function listFor(list, era) {
	return list.filter((item) => item.era === era);
}
//#endregion
export { terrainLabel as $, fittedAddon as A, nextRank as B, contractOpen as C, eraUnlocked as D, eraGateLabel as E, getFrame as F, resolveWeapon as G, owns as H, getTerritory as I, setContract as J, sanitize as K, getWeapon as L, frameLayout as M, frameSilhouette as N, fitAddon as O, getContract as P, settle as Q, listFor as R, clearFresh as S, derive as T, partUnlocked as U, onPersist as V, persist as W, setMount as X, setEra as Y, setPart as Z, addonOwned as _, ENGINES as a, warStatus as at, autofit as b, FRAMES as c, LIVERY_SHADE as d, threatLabel as et, PROFILE_WORD as f, WINGS as g, WEAPONS as h, CONTRACTS as i, warOrders as it, frameGunners as j, fitsCaliber as k, FRONTS as l, THEME_NAME as m, BOSSES as n, upgradeCost as nt, ERA_META as o, weaponLevel as ot, TERRITORIES as p, selectTerritory as q, CALIBER_WORD as r, upgradeWeapon as rt, ERA_ORDER as s, weaponStats as st, ADDONS as t, unlockLabel as tt, KIND_WORD as u, airframeLabel as v, currentRank as w, buyAddon as x, authMiddleware as y, loadSave as z };
