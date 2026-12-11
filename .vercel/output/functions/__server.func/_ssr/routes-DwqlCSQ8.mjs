import { o as __toESM } from "../_runtime.mjs";
import { b as require_jsx_runtime, q as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as signOut, r as signIn, t as authClient } from "./client-IWHfIGH2.mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { $ as terrainLabel, A as fittedAddon, B as nextRank, C as contractOpen, D as eraUnlocked, E as eraGateLabel, F as getFrame, G as resolveWeapon, H as owns, I as getTerritory, J as setContract, K as sanitize, L as getWeapon, M as frameLayout, N as frameSilhouette, O as fitAddon, P as getContract, Q as settle, R as listFor, S as clearFresh, T as derive, U as partUnlocked, V as onPersist, W as persist, X as setMount, Y as setEra, Z as setPart, _ as addonOwned, a as ENGINES, at as warStatus, b as autofit, c as FRAMES, d as LIVERY_SHADE, et as threatLabel, f as PROFILE_WORD, g as WINGS, h as WEAPONS, i as CONTRACTS, it as warOrders, j as frameGunners, k as fitsCaliber, l as FRONTS, m as THEME_NAME, n as BOSSES, nt as upgradeCost, o as ERA_META, ot as weaponLevel, p as TERRITORIES, q as selectTerritory, r as CALIBER_WORD, rt as upgradeWeapon, s as ERA_ORDER, st as weaponStats, t as ADDONS, tt as unlockLabel, u as KIND_WORD, v as airframeLabel, w as currentRank, x as buyAddon, y as authMiddleware, z as loadSave } from "./store-vUFrsH0Q.mjs";
import { a as hasGateSessionMarker, t as GROK_PROVIDERS } from "./server-CekltdG2.mjs";
import { t as SignInScreen } from "./sign-in-CLMPECdA.mjs";
import { a as Lock, i as Pause, n as Volume2, t as VolumeX } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DwqlCSQ8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function resolveSignInGateState(input) {
	if (input.isPending) return "pending";
	return input.hasUser ? "signed_in" : "signed_out";
}
/**
* Current user + loading state. Same behavior in live preview and when deployed:
*   - Auth enabled -> the real signed-in user; `user` is `null` while
*                            the session resolves (`isPending: true`) and when
*                            signed out (`isPending: false`). Session comes from
*                            Better Auth `useSession()` → `/api/auth/get-session`
*                            (cookie when deployed; bearer in live preview).
*   - Auth disabled (`VITE_AUTH_ENABLED=false`) -> `DEV_USER`, never pending.
*
* Protect a route by waiting out `isPending` before acting on `user` —
* redirecting on `user: null` alone bounces signed-in visitors to sign-in on
* every hard reload:
*
*   import { RedirectToSignIn } from "@/lib/auth/gates";
*   const { user, isPending } = useCurrentUserState();
*   if (isPending) return null;              // still resolving — don't redirect yet
*   if (!user) return <RedirectToSignIn />;  // definitely signed out
*
* `authEnabled` is a module-level constant fixed at load, so the guarded hook
* call keeps a stable hook order across every render of a given component.
*/
function useCurrentUserState() {
	return useSessionUserState();
}
function useSessionUserState() {
	const { data, isPending } = authClient.useSession();
	const id = data?.user.id;
	const displayName = data?.user.name ?? null;
	const primaryEmail = data?.user.email ?? null;
	const profileImageUrl = data?.user.image ?? null;
	const user = (0, import_react.useMemo)(() => id ? {
		id,
		displayName,
		primaryEmail,
		profileImageUrl,
		isDevFallback: false
	} : null, [
		id,
		displayName,
		primaryEmail,
		profileImageUrl
	]);
	return (0, import_react.useMemo)(() => ({
		user,
		isPending
	}), [user, isPending]);
}
/**
* Convenience view of `useCurrentUserState().user` for display (e.g.
* `user?.displayName ?? "Guest"`). NOTE: `null` means *loading OR signed out* —
* for redirects/guards use `useCurrentUserState()` and check `isPending`.
*/
function useCurrentUser() {
	return useCurrentUserState().user;
}
var subscribeToNothing = () => () => {};
var noGateSessionOnServer = () => false;
function SignInGate({ children, fallback }) {
	const { user, isPending } = useCurrentUserState();
	const state = resolveSignInGateState({
		isPending,
		hasUser: user !== null
	});
	if (state === "pending") return null;
	if (state === "signed_in") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: fallback ?? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInButtons, {}) });
}
function SignInButtons() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex w-full max-w-sm flex-col gap-2",
		children: GROK_PROVIDERS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => signIn(p.providerId, { callbackURL: "/" }),
			className: "w-full cursor-pointer rounded-md border border-neutral-300 px-4 py-2 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900",
			children: ["Continue with ", p.label]
		}, p.providerId))
	});
}
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of) and the session is not
* gate-materialized — behind the gate the next request signs the viewer
* straight back in, so a sign-out control there is a broken loop.
*/
function UserButton() {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const gateSession = (0, import_react.useSyncExternalStore)(subscribeToNothing, hasGateSessionMarker, noGateSessionOnServer);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			!gateSession && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: signingOut,
				onClick: () => {
					setSigningOut(true);
					signOut().catch(() => setSigningOut(false));
				},
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline",
				children: signingOut ? "Signing out…" : "Sign out"
			})
		]
	});
}
var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
var moveToward = (v, to, max) => {
	const d = to - v;
	if (Math.abs(d) <= max) return to;
	return v + Math.sign(d) * max;
};
var wrapAngle = (a) => {
	let x = a;
	while (x > Math.PI) x -= Math.PI * 2;
	while (x < -Math.PI) x += Math.PI * 2;
	return x;
};
/** North-facing angle: 0 is +Y (up-screen), positive is toward +X (right). */
var aimAngle = (dx, dy) => Math.atan2(dx, dy);
function hash01(ix, iy, seed) {
	let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed | 0, 1442695041);
	n = Math.imul(n ^ n >>> 13, 1274126177);
	return ((n ^ n >>> 16) >>> 0) / 4294967296;
}
function jag(ax, ay, bx, by, steps, amp) {
	const pts = [{
		x: ax,
		y: ay
	}];
	const dx = bx - ax;
	const dy = by - ay;
	const len = Math.hypot(dx, dy) || 1;
	const nx = -dy / len;
	const ny = dx / len;
	const n = Math.max(2, steps);
	for (let i = 1; i < n; i++) {
		const t = i / n;
		const envelope = Math.sin(t * Math.PI);
		const wobble = (Math.random() - .5) * 2 * amp * envelope;
		pts.push({
			x: ax + dx * t + nx * wobble,
			y: ay + dy * t + ny * wobble
		});
	}
	pts.push({
		x: bx,
		y: by
	});
	return pts;
}
/** One discharge from A to B: a jagged trunk, side forks, and a crackle at the hit. */
function forkSegment(ax, ay, bx, by, heavy) {
	const len = Math.hypot(bx - ax, by - ay) || 1;
	const amp = Math.min(heavy ? 38 : 24, Math.max(10, len * .18));
	const main = jag(ax, ay, bx, by, Math.max(4, Math.min(heavy ? 10 : 8, Math.round(len / 42))), amp);
	const bolts = [{
		pts: main,
		rank: 0
	}];
	const forks = heavy ? 2 : 1;
	const base = Math.atan2(by - ay, bx - ax);
	for (let f = 0; f < forks; f++) {
		const i = 1 + Math.floor(Math.random() * Math.max(1, main.length - 3));
		const origin = main[Math.min(i, main.length - 2)];
		const side = f % 2 === 0 ? 1 : -1;
		const ang = base + side * (.5 + Math.random() * .7);
		const reach = Math.max(16, Math.min(heavy ? 96 : 62, len * (.22 + Math.random() * .2)));
		const ex = origin.x + Math.cos(ang) * reach;
		const ey = origin.y + Math.sin(ang) * reach;
		const branch = jag(origin.x, origin.y, ex, ey, heavy ? 5 : 4, amp * .45);
		bolts.push({
			pts: branch,
			rank: 1
		});
		if (Math.random() < (heavy ? .75 : .45)) {
			const j = 1 + Math.floor(Math.random() * Math.max(1, branch.length - 2));
			const o = branch[Math.min(j, branch.length - 1)];
			const ang2 = ang + side * (.55 + Math.random() * .55);
			const reach2 = 12 + Math.random() * (heavy ? 28 : 18);
			bolts.push({
				pts: jag(o.x, o.y, o.x + Math.cos(ang2) * reach2, o.y + Math.sin(ang2) * reach2, 3, 7),
				rank: 2
			});
		}
	}
	const hit = main[main.length - 1];
	const cracks = heavy ? 3 : 2;
	for (let k = 0; k < cracks; k++) {
		const ang = base + (k - (cracks - 1) / 2) * .7 + (Math.random() - .5) * .4;
		const reach = 8 + Math.random() * (heavy ? 20 : 14);
		bolts.push({
			pts: jag(hit.x, hit.y, hit.x + Math.cos(ang) * reach, hit.y + Math.sin(ang) * reach, 3, 5),
			rank: 2
		});
	}
	return bolts;
}
/** Two shapes of the same strike, so the bolt can jump between them. */
function buildLightning(pts, heavy) {
	const build = () => {
		const all = [];
		for (let i = 0; i < pts.length - 1; i++) all.push(...forkSegment(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, heavy));
		return all;
	};
	if (pts.length < 2) return [];
	return [build(), build()];
}
function beamWidth(caliber) {
	if (caliber === "heavy") return 5;
	if (caliber === "medium") return 3.6;
	return 2.3;
}
function strokePts(ctx, pts, color, width) {
	if (pts.length < 2) return;
	ctx.beginPath();
	ctx.moveTo(pts[0].x, pts[0].y);
	for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
	ctx.strokeStyle = color;
	ctx.lineWidth = width;
	ctx.stroke();
}
/** Straight, even shaft. No jag, no fork. */
function paintBeam(ctx, a, b, width, fade) {
	const alpha = Math.max(0, Math.min(1, fade));
	if (alpha <= 0) return;
	ctx.save();
	ctx.lineCap = "butt";
	ctx.lineJoin = "miter";
	ctx.globalAlpha = .22 * alpha;
	ctx.strokeStyle = "#f3ead2";
	ctx.lineWidth = width * 3.4;
	ctx.beginPath();
	ctx.moveTo(a.x, a.y);
	ctx.lineTo(b.x, b.y);
	ctx.stroke();
	ctx.globalAlpha = .8 * alpha;
	ctx.strokeStyle = "#fff8ea";
	ctx.lineWidth = width;
	ctx.stroke();
	ctx.globalAlpha = alpha;
	ctx.strokeStyle = "#fff";
	ctx.lineWidth = Math.max(1, width * .34);
	ctx.stroke();
	ctx.globalAlpha = alpha;
	ctx.fillStyle = "#fff";
	ctx.beginPath();
	ctx.arc(a.x, a.y, width * .55, 0, Math.PI * 2);
	ctx.fill();
	ctx.beginPath();
	ctx.arc(b.x, b.y, width * .85, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}
/** Jagged trunk plus forks. `bolts` are already in screen space. */
function paintLightning(ctx, bolts, fade, strobe) {
	const alpha = Math.max(0, Math.min(1, fade)) * strobe;
	if (alpha <= 0 || !bolts.length) return;
	ctx.save();
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	for (const bolt of bolts) {
		const sheath = bolt.rank === 0 ? 6.2 : bolt.rank === 1 ? 3.4 : 1.8;
		const core = bolt.rank === 0 ? 1.8 : bolt.rank === 1 ? 1.15 : .75;
		const rankAlpha = bolt.rank === 0 ? 1 : bolt.rank === 1 ? .82 : .62;
		strokePts(ctx, bolt.pts, `rgba(150, 190, 255, ${.38 * alpha * rankAlpha})`, sheath);
		strokePts(ctx, bolt.pts, `rgba(246, 250, 255, ${alpha * rankAlpha})`, core);
	}
	ctx.restore();
}
function rankOf(caliber) {
	return caliber === "heavy" ? 2 : caliber === "medium" ? 1 : 0;
}
function shellSpec(kind, caliber) {
	const rank = rankOf(caliber);
	if (kind === "shotgun") return {
		len: 0,
		girth: 2.8 + rank * .75,
		sleek: 0,
		tracer: 0
	};
	if (kind === "rifle") return {
		len: 22 + rank * 4,
		girth: 1.85 + rank * .32,
		sleek: .96,
		tracer: 16 + rank * 4
	};
	if (kind === "cannon") return {
		len: 16 + rank * 3.4,
		girth: 4.2 + rank * 1.4,
		sleek: .46,
		tracer: 2
	};
	return {
		len: 9 + rank * 2.2,
		girth: 3.2 + rank * .6,
		sleek: .16,
		tracer: 5
	};
}
function storeSpec(kind, caliber) {
	const rank = rankOf(caliber);
	if (kind === "rocket") return {
		len: 18 + rank * 4,
		girth: 5.2 + rank * 1.55,
		flame: 12 + rank * 3,
		flameGirth: 3.8 + rank * .95,
		trailWidth: 1.4
	};
	return {
		len: 24 + rank * 3,
		girth: 2.35 + rank * .4,
		flame: 15 + rank * 2,
		flameGirth: 1.35 + rank * .18,
		trailWidth: .95
	};
}
function forward(vx, vy) {
	const sp = Math.hypot(vx, vy);
	if (sp < .001) return {
		fx: 0,
		fy: -1,
		px: -1,
		py: 0
	};
	const fx = vx / sp;
	const fy = -vy / sp;
	return {
		fx,
		fy,
		px: -fy,
		py: fx
	};
}
/** vx/vy are world velocity (screen up is -vy). Trail points are already on screen, oldest first. */
function paintProjectile(ctx, x, y, vx, vy, kind, caliber, trail, time, friendly) {
	if (kind === "rocket" || kind === "missile") {
		paintStore(ctx, x, y, vx, vy, kind, caliber, trail, time);
		return;
	}
	paintShell(ctx, x, y, vx, vy, kind, caliber, friendly);
}
function paintStore(ctx, x, y, vx, vy, kind, caliber, trail, time) {
	const spec = storeSpec(kind, caliber);
	const { fx, fy, px, py } = forward(vx, vy);
	const at = (along, side) => ({
		x: x + fx * along + px * side,
		y: y + fy * along + py * side
	});
	const tail = -spec.len * .5;
	const nose = spec.len * .5;
	const tailPt = at(tail, 0);
	ctx.save();
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	if (trail.length) {
		const pts = trail.concat([tailPt]);
		for (let i = 1; i < pts.length; i++) {
			ctx.strokeStyle = `rgba(228, 224, 214, ${.12 + i / (pts.length - 1) * .55})`;
			ctx.lineWidth = spec.trailWidth;
			ctx.beginPath();
			ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
			ctx.lineTo(pts[i].x, pts[i].y);
			ctx.stroke();
		}
	}
	const flick = .7 + .3 * Math.abs(Math.sin(time * 38 + x * .07 + y * .03));
	const flameLen = spec.flame * flick;
	const tip = at(tail - flameLen, 0);
	const fl = at(tail - .5, -spec.flameGirth);
	const fr = at(tail - .5, spec.flameGirth);
	ctx.beginPath();
	ctx.moveTo(tip.x, tip.y);
	ctx.lineTo(fl.x, fl.y);
	ctx.lineTo(fr.x, fr.y);
	ctx.closePath();
	ctx.fillStyle = kind === "rocket" ? "#ff5a14" : "#ffb04a";
	ctx.fill();
	const tip2 = at(tail - flameLen * .55, 0);
	const cl = at(tail - .5, -spec.flameGirth * .38);
	const cr = at(tail - .5, spec.flameGirth * .38);
	ctx.beginPath();
	ctx.moveTo(tip2.x, tip2.y);
	ctx.lineTo(cl.x, cl.y);
	ctx.lineTo(cr.x, cr.y);
	ctx.closePath();
	ctx.fillStyle = "#fff6df";
	ctx.fill();
	const g = spec.girth * .5;
	const shoulder = kind === "missile" ? nose - spec.len * .2 : nose - spec.len * .36;
	const n = at(nose, 0);
	const sr = at(shoulder, g);
	const sl = at(shoulder, -g);
	const tr = at(tail, g * (kind === "missile" ? .82 : .96));
	const tl = at(tail, -g * (kind === "missile" ? .82 : .96));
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
	const root = tail + spec.len * .16;
	ctx.fillStyle = "#7c7366";
	for (const side of [-1, 1]) {
		ctx.beginPath();
		const a = at(root, side * g * .7);
		const c = at(tail + .5, side * (g + fin));
		const d = at(tail - .4, side * g * .3);
		ctx.moveTo(a.x, a.y);
		ctx.lineTo(c.x, c.y);
		ctx.lineTo(d.x, d.y);
		ctx.closePath();
		ctx.fill();
	}
	ctx.restore();
}
function paintShell(ctx, x, y, vx, vy, kind, caliber, friendly) {
	const spec = shellSpec(kind, caliber);
	const { fx, fy, px, py } = forward(vx, vy);
	const at = (along, side) => ({
		x: x + fx * along + px * side,
		y: y + fy * along + py * side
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
		const tail = at(-spec.len * .5, 0);
		const back = at(-spec.len * .5 - spec.tracer, 0);
		ctx.strokeStyle = kind === "rifle" ? "rgba(255,252,245,0.7)" : "rgba(247,244,238,0.45)";
		ctx.lineWidth = kind === "rifle" ? 1 : 1.25;
		ctx.lineCap = "round";
		ctx.beginPath();
		ctx.moveTo(back.x, back.y);
		ctx.lineTo(tail.x, tail.y);
		ctx.stroke();
	}
	const nose = spec.len * .5;
	const tail = -spec.len * .5;
	const g = spec.girth * .5;
	const shoulder = nose - spec.len * (.16 + spec.sleek * .62);
	const tailG = g * (1 - spec.sleek * .12);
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
		const bandA = at(tail + spec.len * .22, tailG * .92);
		const bandB = at(tail + spec.len * .22, -tailG * .92);
		const bandC = at(tail + spec.len * .38, -g);
		const bandD = at(tail + spec.len * .38, g);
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
var GROUND_VARIANTS = {
	field: [
		"meadow",
		"plowed",
		"fallow",
		"ditch"
	],
	wood: [
		"copse",
		"pine",
		"hedge",
		"orchard"
	],
	road: [
		"dirt",
		"lane",
		"paved",
		"junction"
	],
	farm: [
		"cottage",
		"barn",
		"chapel",
		"hamlet"
	],
	swell: [
		"swell",
		"chop",
		"foam",
		"cross"
	],
	island: [
		"turf",
		"rock",
		"sandbar",
		"wooded"
	],
	vessel: [
		"coaster",
		"lugger",
		"destroyer",
		"barge"
	],
	deck: [
		"puff",
		"stratus",
		"cumulus",
		"anvil"
	],
	cloud: [
		"bank",
		"streak",
		"puffs",
		"thunder"
	],
	snow: [
		"drift",
		"crust",
		"ribs",
		"scrub"
	],
	desert: [
		"dune",
		"pan",
		"scrub",
		"wadi"
	],
	forest: [
		"thicket",
		"pine",
		"canopy",
		"glade"
	],
	mountain: [
		"scree",
		"ridge",
		"strata",
		"boulders"
	]
};
var SALT = {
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
	mountain: 103
};
function variantCount(kind) {
	return GROUND_VARIANTS[kind].length;
}
function variantIndex(kind, ix, iy, seed) {
	const n = variantCount(kind);
	return Math.floor(hash01(ix, iy, seed + SALT[kind]) * n) % n;
}
var film = false;
/** Biplane sorties paint the country in value, not hue. */
function setFilm(on) {
	film = on;
}
function parseColor(input) {
	const hex = input.trim();
	if (hex[0] === "#") {
		const h = hex.slice(1);
		const n = h.length === 3 ? h.split("").map((c) => parseInt(c + c, 16)) : [
			parseInt(h.slice(0, 2), 16),
			parseInt(h.slice(2, 4), 16),
			parseInt(h.slice(4, 6), 16)
		];
		if (n.some((v) => Number.isNaN(v))) return null;
		return {
			r: n[0],
			g: n[1],
			b: n[2],
			a: 1
		};
	}
	const m = hex.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
	if (!m) return null;
	return {
		r: +m[1],
		g: +m[2],
		b: +m[3],
		a: m[4] != null ? +m[4] : 1
	};
}
function filmGray(input) {
	const c = parseColor(input);
	if (!c) return input;
	const y = (.2126 * c.r + .7152 * c.g + .0722 * c.b) / 255;
	let v = y;
	if (c.g > c.r + 8 && y < .42) v = y * .48;
	else if (c.g > c.r + 8) v = .36 + (y - .35) * .9;
	else if (c.r > c.g + 12 && y > .4) v = Math.min(1, .8 + (y - .4) * .35);
	else if (c.r > c.g + 8) v = y * .7;
	v = Math.max(0, Math.min(1, v));
	const n = Math.round(v * 255);
	return `rgba(${n},${n},${n},${c.a})`;
}
function asFilm(ctx) {
	if (!film) return ctx;
	return new Proxy(ctx, {
		get(target, prop) {
			const v = Reflect.get(target, prop, target);
			return typeof v === "function" ? v.bind(target) : v;
		},
		set(target, prop, value) {
			if ((prop === "fillStyle" || prop === "strokeStyle") && typeof value === "string") {
				Reflect.set(target, prop, filmGray(value), target);
				return true;
			}
			Reflect.set(target, prop, value, target);
			return true;
		}
	});
}
function jitter(cell, salt) {
	return {
		x: (hash01(cell.ix + salt, cell.iy, cell.seed + 2) - .5) * cell.w * .28,
		y: (hash01(cell.ix, cell.iy + salt, cell.seed + 3) - .5) * cell.h * .28
	};
}
function axis(cell) {
	return hash01(Math.floor(cell.ix / 2), Math.floor(cell.iy / 2), cell.seed + 21) > .5;
}
function meadow(ctx, cell) {
	const greens = film ? [
		"#d8d8d0",
		"#8c8c84",
		"#b4b4aa",
		"#5c5c56"
	] : [
		"#6a7a48",
		"#7d8b56",
		"#5e6c42",
		"#4f6544"
	];
	const i = Math.floor(hash01(cell.ix, cell.iy, cell.seed + 8) * greens.length) % greens.length;
	ctx.globalAlpha = film ? .94 : .55;
	ctx.fillStyle = greens[i];
	ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
}
function plowed(ctx, cell) {
	ctx.globalAlpha = film ? .96 : .78;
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
function fallow(ctx, cell) {
	ctx.globalAlpha = film ? .96 : .62;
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
function ditch(ctx, cell) {
	ctx.globalAlpha = film ? .96 : .66;
	ctx.fillStyle = film ? "#2a2e2c" : "#3e5a46";
	ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
	ctx.globalAlpha = 1;
	ctx.strokeStyle = film ? "rgba(12,14,16,0.85)" : "rgba(22,64,86,0.7)";
	ctx.lineWidth = 4;
	ctx.beginPath();
	ctx.moveTo(cell.x, cell.y + cell.h * .28);
	ctx.bezierCurveTo(cell.cx - 20, cell.cy - 10, cell.cx + 16, cell.cy + 18, cell.x + cell.w, cell.y + cell.h * .62);
	ctx.stroke();
	ctx.strokeStyle = "rgba(196,186,150,0.45)";
	ctx.lineWidth = 1;
	ctx.stroke();
	ctx.fillStyle = "#2a4030";
	for (let i = 0; i < 5; i++) {
		const t = (i + .5) / 5;
		const x = cell.x + cell.w * t;
		const y = cell.y + cell.h * (.28 + t * .34);
		ctx.fillRect(x, y - 7, 2, 6);
	}
}
function copse(ctx, cell) {
	const j = jitter(cell, 1);
	ctx.fillStyle = film ? "#141816" : "#24382c";
	ctx.beginPath();
	ctx.ellipse(cell.cx + j.x, cell.cy + j.y, 26 + cell.roll * 18, 16 + cell.roll * 6, cell.roll * 2, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = film ? "#0c0e0c" : "#1a2c22";
	ctx.beginPath();
	ctx.ellipse(cell.cx + j.x - 10, cell.cy + j.y - 3, 12, 8, .5, 0, Math.PI * 2);
	ctx.fill();
}
function pine(ctx, cell) {
	const j = jitter(cell, 2);
	const base = cell.cy + j.y + 12;
	for (let i = 0; i < 5; i++) {
		const x = cell.cx + j.x + (i - 2) * 11;
		const ht = 18 + i % 2 * 10;
		ctx.fillStyle = film ? i % 2 ? "#101412" : "#1c221e" : i % 2 ? "#1c3228" : "#2c4a36";
		ctx.beginPath();
		ctx.moveTo(x, base - ht);
		ctx.lineTo(x + 7, base);
		ctx.lineTo(x - 7, base);
		ctx.closePath();
		ctx.fill();
	}
}
function hedge(ctx, cell) {
	const vertical = axis(cell);
	ctx.fillStyle = film ? "#121614" : "#1e3226";
	if (vertical) ctx.fillRect(cell.cx - 7, cell.y + 8, 14, cell.h - 16);
	else ctx.fillRect(cell.x + 8, cell.cy - 7, cell.w - 16, 14);
	ctx.fillStyle = film ? "#2a302c" : "#3a5a34";
	const n = 6;
	for (let i = 0; i < n; i++) {
		const t = (i + .5) / n;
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
function orchard(ctx, cell) {
	const j = jitter(cell, 4);
	for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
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
function band(ctx, cell, vertical, breadth, color) {
	ctx.fillStyle = color;
	if (vertical) ctx.fillRect(cell.cx - breadth / 2, cell.y, breadth, cell.h);
	else ctx.fillRect(cell.x, cell.cy - breadth / 2, cell.w, breadth);
}
function verge(ctx, cell) {
	ctx.globalAlpha = 1;
	ctx.fillStyle = film ? "#6e6a62" : "#8d7b56";
	ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
}
function dirt(ctx, cell) {
	verge(ctx, cell);
	band(ctx, cell, axis(cell), 16, film ? "#4a4844" : "#c6b48a");
}
function lane(ctx, cell) {
	const vertical = axis(cell);
	verge(ctx, cell);
	band(ctx, cell, vertical, 26, film ? "#3a3a36" : "#2a4030");
	band(ctx, cell, vertical, 12, film ? "#5a5854" : "#c6b48a");
}
function paved(ctx, cell) {
	const vertical = axis(cell);
	verge(ctx, cell);
	band(ctx, cell, vertical, 18, film ? "#2e2e2c" : "#5a564c");
	ctx.fillStyle = "rgba(232,224,200,0.75)";
	if (vertical) for (let y = cell.y + 6; y < cell.y + cell.h - 6; y += 18) ctx.fillRect(cell.cx - 1, y, 2, 8);
	else for (let x = cell.x + 6; x < cell.x + cell.w - 6; x += 18) ctx.fillRect(x, cell.cy - 1, 8, 2);
}
function junction(ctx, cell) {
	verge(ctx, cell);
	ctx.fillStyle = film ? "#3e3e3a" : "#b7a078";
	ctx.fillRect(cell.x, cell.cy - 9, cell.w, 18);
	ctx.fillRect(cell.cx - 9, cell.y, 18, cell.h);
	ctx.fillStyle = "#8c734c";
	ctx.fillRect(cell.cx - 9, cell.cy - 9, 18, 18);
}
function cottage(ctx, cell) {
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
function barn(ctx, cell) {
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
function chapel(ctx, cell) {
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
function hamlet(ctx, cell) {
	for (const [dx, dy] of [
		[-16, 4],
		[6, -8],
		[14, 10]
	]) {
		const x = cell.cx + dx;
		const y = cell.cy + dy;
		ctx.fillStyle = "#6b5344";
		ctx.fillRect(x - 7, y - 4, 14, 10);
		ctx.fillStyle = dx < 0 ? "#7a3a32" : "#3e342c";
		ctx.fillRect(x - 8, y - 8, 16, 4);
	}
}
function swell(ctx, cell) {
	ctx.strokeStyle = "rgba(214,232,236,0.28)";
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.moveTo(cell.x + 8, cell.cy);
	ctx.bezierCurveTo(cell.cx - 24, cell.cy - 8, cell.cx + 12, cell.cy + 8, cell.x + cell.w - 8, cell.cy);
	ctx.stroke();
}
function chop(ctx, cell) {
	ctx.strokeStyle = "rgba(214,232,236,0.34)";
	ctx.lineWidth = 1.25;
	for (let i = 0; i < 3; i++) {
		const y = cell.y + cell.h * (.28 + i * .22);
		const x = cell.x + 18 + i * 12;
		ctx.beginPath();
		ctx.moveTo(x, y);
		ctx.quadraticCurveTo(x + 18, y - 6, x + 36, y + 1);
		ctx.stroke();
	}
}
function foam(ctx, cell) {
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
function crossSea(ctx, cell) {
	ctx.strokeStyle = "rgba(214,232,236,0.3)";
	ctx.lineWidth = 1.4;
	ctx.beginPath();
	ctx.moveTo(cell.x + 6, cell.cy - 8);
	ctx.quadraticCurveTo(cell.cx, cell.cy + 6, cell.x + cell.w - 6, cell.cy - 4);
	ctx.moveTo(cell.x + 10, cell.cy + 12);
	ctx.quadraticCurveTo(cell.cx + 8, cell.cy - 4, cell.x + cell.w - 14, cell.cy + 10);
	ctx.stroke();
}
function turf(ctx, cell) {
	const j = jitter(cell, 3);
	ctx.fillStyle = "#6d7c4e";
	ctx.beginPath();
	ctx.ellipse(cell.cx + j.x, cell.cy + j.y, 36, 16, .4, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#5a6a40";
	ctx.beginPath();
	ctx.ellipse(cell.cx + j.x + 8, cell.cy + j.y - 2, 14, 7, .2, 0, Math.PI * 2);
	ctx.fill();
}
function rock(ctx, cell) {
	const j = jitter(cell, 3);
	ctx.fillStyle = "#6a6258";
	ctx.beginPath();
	for (let i = 0; i < 6; i++) {
		const a = i / 6 * Math.PI * 2 - .5;
		const r = i % 2 ? 22 : 13;
		const x = cell.cx + j.x + Math.cos(a) * r;
		const y = cell.cy + j.y + Math.sin(a) * r * .55;
		if (i === 0) ctx.moveTo(x, y);
		else ctx.lineTo(x, y);
	}
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#4e4840";
	ctx.beginPath();
	ctx.ellipse(cell.cx + j.x - 4, cell.cy + j.y, 6, 3, .6, 0, Math.PI * 2);
	ctx.fill();
}
function sandbar(ctx, cell) {
	const j = jitter(cell, 3);
	ctx.fillStyle = "#d4c4a0";
	ctx.beginPath();
	ctx.ellipse(cell.cx + j.x, cell.cy + j.y, 42, 8, -.25, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(255,250,240,0.45)";
	ctx.beginPath();
	ctx.ellipse(cell.cx + j.x - 8, cell.cy + j.y - 1, 16, 3, -.25, 0, Math.PI * 2);
	ctx.fill();
}
function woodedIsle(ctx, cell) {
	const j = jitter(cell, 3);
	ctx.fillStyle = "#6d7c4e";
	ctx.beginPath();
	ctx.ellipse(cell.cx + j.x, cell.cy + j.y, 30, 14, .2, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#24382c";
	for (const [dx, dy, r] of [
		[
			-8,
			-2,
			8
		],
		[
			6,
			-4,
			7
		],
		[
			0,
			3,
			6
		]
	]) {
		ctx.beginPath();
		ctx.arc(cell.cx + j.x + dx, cell.cy + j.y + dy, r, 0, Math.PI * 2);
		ctx.fill();
	}
}
function coaster(ctx, cell) {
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
function lugger(ctx, cell) {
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
function destroyer(ctx, cell) {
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
function barge(ctx, cell) {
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
function puff(ctx, cell) {
	ctx.fillStyle = `rgba(255,255,255,${.18 + cell.roll * .28})`;
	ctx.beginPath();
	ctx.ellipse(cell.cx, cell.cy, 50 + cell.roll * 36, 18 + cell.roll * 8, cell.roll, 0, Math.PI * 2);
	ctx.fill();
}
function stratus(ctx, cell) {
	ctx.fillStyle = `rgba(255,255,255,${.16 + cell.roll * .16})`;
	const h = 14 + cell.roll * 10;
	ctx.beginPath();
	ctx.ellipse(cell.cx, cell.cy, cell.w * .42, h, 0, 0, Math.PI * 2);
	ctx.fill();
}
function cumulus(ctx, cell) {
	ctx.fillStyle = `rgba(255,255,255,${.22 + cell.roll * .25})`;
	ctx.beginPath();
	ctx.arc(cell.cx - 18, cell.cy + 4, 16, 0, Math.PI * 2);
	ctx.arc(cell.cx, cell.cy - 6, 22, 0, Math.PI * 2);
	ctx.arc(cell.cx + 20, cell.cy + 2, 14, 0, Math.PI * 2);
	ctx.fill();
}
function anvil(ctx, cell) {
	ctx.fillStyle = `rgba(236,240,244,${.2 + cell.roll * .22})`;
	ctx.beginPath();
	ctx.ellipse(cell.cx, cell.cy - 8, 58, 14, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = `rgba(120,136,148,${.18 + cell.roll * .12})`;
	ctx.beginPath();
	ctx.moveTo(cell.cx - 10, cell.cy - 4);
	ctx.lineTo(cell.cx + 12, cell.cy - 2);
	ctx.lineTo(cell.cx + 4, cell.cy + 28);
	ctx.lineTo(cell.cx - 6, cell.cy + 26);
	ctx.closePath();
	ctx.fill();
}
function cloudBank(ctx, x, y, roll, alpha) {
	ctx.fillStyle = `rgba(255,255,255,${alpha + roll * .2})`;
	ctx.beginPath();
	ctx.ellipse(x, y, 70 + roll * 50, 22 + roll * 12, roll * 2, 0, Math.PI * 2);
	ctx.ellipse(x + 30, y + 6, 40, 16, 0, 0, Math.PI * 2);
	ctx.fill();
}
function cloudStreak(ctx, x, y, roll, alpha) {
	ctx.fillStyle = `rgba(255,255,255,${alpha * .85 + roll * .12})`;
	ctx.beginPath();
	ctx.ellipse(x, y, 110 + roll * 40, 10 + roll * 6, -.15, 0, Math.PI * 2);
	ctx.fill();
}
function cloudPuffs(ctx, x, y, roll, alpha) {
	ctx.fillStyle = `rgba(255,255,255,${alpha + roll * .15})`;
	ctx.beginPath();
	ctx.arc(x - 28, y + 4, 16 + roll * 8, 0, Math.PI * 2);
	ctx.arc(x, y - 6, 22 + roll * 8, 0, Math.PI * 2);
	ctx.arc(x + 26, y + 2, 14 + roll * 6, 0, Math.PI * 2);
	ctx.fill();
}
function cloudThunder(ctx, x, y, roll, alpha) {
	ctx.fillStyle = `rgba(255,255,255,${alpha + .08})`;
	ctx.beginPath();
	ctx.ellipse(x, y - 8, 78, 20, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = `rgba(90,104,116,${.16 + roll * .1})`;
	ctx.beginPath();
	ctx.moveTo(x - 8, y);
	ctx.lineTo(x + 16, y + 2);
	ctx.lineTo(x + 4, y + 36);
	ctx.lineTo(x - 10, y + 30);
	ctx.closePath();
	ctx.fill();
}
function fillCell(ctx, cell, color) {
	ctx.globalAlpha = 1;
	ctx.fillStyle = color;
	ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
}
function snowDrift(ctx, cell) {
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
function snowCrust(ctx, cell) {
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
function snowRibs(ctx, cell) {
	fillCell(ctx, cell, film ? "#ecece8" : "#f3efe8");
	ctx.fillStyle = film ? "rgba(70,70,66,0.28)" : "rgba(150,158,166,0.35)";
	for (let y = cell.y + 8; y < cell.y + cell.h; y += 14) ctx.fillRect(cell.x, y, cell.w, 3);
}
function snowScrub(ctx, cell) {
	fillCell(ctx, cell, film ? "#d8d8d4" : "#e6e1d8");
	ctx.fillStyle = film ? "#2a2c2a" : "#3d4a3c";
	for (let i = 0; i < 7; i++) {
		const u = hash01(cell.ix + i, cell.iy, cell.seed + 4);
		const v = hash01(cell.ix, cell.iy + i, cell.seed + 6);
		ctx.fillRect(cell.x + 10 + u * (cell.w - 24), cell.y + 10 + v * (cell.h - 24), 7, 3);
	}
}
function dune(ctx, cell) {
	fillCell(ctx, cell, film ? "#c2bbae" : "#d2b072");
	ctx.fillStyle = film ? "rgba(70,66,58,0.28)" : "rgba(140,96,48,0.35)";
	ctx.beginPath();
	ctx.ellipse(cell.cx, cell.cy - 8, cell.w * .42, 16, .2, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = film ? "rgba(40,38,34,0.2)" : "rgba(120,78,36,0.28)";
	ctx.beginPath();
	ctx.ellipse(cell.cx + 10, cell.cy + 18, cell.w * .36, 12, -.15, 0, Math.PI * 2);
	ctx.fill();
}
function pan(ctx, cell) {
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
function desertScrub(ctx, cell) {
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
function wadi(ctx, cell) {
	fillCell(ctx, cell, film ? "#c8c0b0" : "#d4b06a");
	ctx.strokeStyle = film ? "#3a3834" : "#8a6238";
	ctx.lineWidth = 8;
	ctx.beginPath();
	ctx.moveTo(cell.x, cell.y + cell.h * .3);
	ctx.bezierCurveTo(cell.cx - 16, cell.cy, cell.cx + 12, cell.cy + 8, cell.x + cell.w, cell.y + cell.h * .7);
	ctx.stroke();
	ctx.strokeStyle = film ? "#8e8a82" : "#edd7a4";
	ctx.lineWidth = 2;
	ctx.stroke();
}
function forestFloor(ctx, cell, light = false) {
	fillCell(ctx, cell, film ? light ? "#4a4e48" : "#2e322e" : light ? "#3d5a40" : "#1e3328");
}
function thicket(ctx, cell) {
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
function forestPine(ctx, cell) {
	forestFloor(ctx, cell);
	ctx.fillStyle = film ? "#101412" : "#14281e";
	for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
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
function canopy(ctx, cell) {
	forestFloor(ctx, cell);
	ctx.fillStyle = film ? "#1c201c" : "#1a3828";
	ctx.beginPath();
	ctx.ellipse(cell.cx - 20, cell.cy, 28, 20, .2, 0, Math.PI * 2);
	ctx.ellipse(cell.cx + 18, cell.cy + 6, 26, 18, -.1, 0, Math.PI * 2);
	ctx.fill();
}
function glade(ctx, cell) {
	forestFloor(ctx, cell, true);
	ctx.fillStyle = film ? "#161a16" : "#14281c";
	for (const [dx, dy] of [
		[-34, -28],
		[30, -24],
		[-28, 26],
		[32, 28]
	]) {
		ctx.beginPath();
		ctx.ellipse(cell.cx + dx, cell.cy + dy, 12, 9, 0, 0, Math.PI * 2);
		ctx.fill();
	}
}
function scree(ctx, cell) {
	fillCell(ctx, cell, film ? "#6a6864" : "#7a7268");
	ctx.fillStyle = film ? "#3a3a38" : "#4e4840";
	for (let i = 0; i < 18; i++) {
		const u = hash01(cell.ix + i, cell.iy, cell.seed + 7);
		const v = hash01(cell.ix, cell.iy + i, cell.seed + 8);
		ctx.fillRect(cell.x + u * (cell.w - 8), cell.y + v * (cell.h - 6), 4, 3);
	}
}
function ridge(ctx, cell) {
	fillCell(ctx, cell, film ? "#5e5c58" : "#6e665c");
	ctx.strokeStyle = film ? "#2a2a28" : "#3e3832";
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.moveTo(cell.x, cell.y + cell.h * .75);
	ctx.lineTo(cell.x + cell.w, cell.y + cell.h * .22);
	ctx.stroke();
	ctx.strokeStyle = film ? "#8a8884" : "#a3988c";
	ctx.lineWidth = 2;
	ctx.stroke();
}
function strata(ctx, cell) {
	fillCell(ctx, cell, film ? "#64625e" : "#72685c");
	(film ? [
		"#3e3e3c",
		"#7a7874",
		"#2e2e2c",
		"#8e8c88"
	] : [
		"#5a5048",
		"#8a7e70",
		"#4a4038",
		"#a09080"
	]).forEach((color, i) => {
		ctx.fillStyle = color;
		ctx.fillRect(cell.x, cell.y + i * (cell.h / 4), cell.w, cell.h / 4 - 2);
	});
}
function boulders(ctx, cell) {
	fillCell(ctx, cell, film ? "#5a5854" : "#6a6258");
	ctx.fillStyle = film ? "#2c2c2a" : "#3a342e";
	for (let i = 0; i < 5; i++) {
		const u = hash01(cell.ix + i * 4, cell.iy, cell.seed + 15);
		const v = hash01(cell.ix, cell.iy + i * 4, cell.seed + 16);
		ctx.beginPath();
		ctx.ellipse(cell.x + 20 + u * (cell.w - 40), cell.y + 18 + v * (cell.h - 36), 10 + i % 3 * 3, 7, 0, 0, Math.PI * 2);
		ctx.fill();
	}
}
var PAINT = {
	field: [
		meadow,
		plowed,
		fallow,
		ditch
	],
	wood: [
		copse,
		pine,
		hedge,
		orchard
	],
	road: [
		dirt,
		lane,
		paved,
		junction
	],
	farm: [
		cottage,
		barn,
		chapel,
		hamlet
	],
	swell: [
		swell,
		chop,
		foam,
		crossSea
	],
	island: [
		turf,
		rock,
		sandbar,
		woodedIsle
	],
	vessel: [
		coaster,
		lugger,
		destroyer,
		barge
	],
	deck: [
		puff,
		stratus,
		cumulus,
		anvil
	],
	cloud: [],
	snow: [
		snowDrift,
		snowCrust,
		snowRibs,
		snowScrub
	],
	desert: [
		dune,
		pan,
		desertScrub,
		wadi
	],
	forest: [
		thicket,
		forestPine,
		canopy,
		glade
	],
	mountain: [
		scree,
		ridge,
		strata,
		boulders
	]
};
var SKY = [
	cloudBank,
	cloudStreak,
	cloudPuffs,
	cloudThunder
];
function paintGroundVariant(ctx, kind, variant, cell) {
	if (kind === "cloud") return;
	if (![
		cell.x,
		cell.y,
		cell.w,
		cell.h
	].every(Number.isFinite)) return;
	const list = PAINT[kind];
	const paint = list[(variant % list.length + list.length) % list.length];
	if (!paint) return;
	try {
		paint(ctx, cell);
	} catch {}
}
/** One biome per cell. A pair splits the map between those two only. */
function featuresFor(theme, roll) {
	if (theme === "sea") {
		const out = ["swell"];
		if (roll > .84) out.push("island");
		else if (roll < .12) out.push("vessel");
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
function paintGroundCell(ctx, theme, cell, biomes) {
	if (!(cell.w > 0) || !(cell.h > 0)) return;
	const palette = biomes && biomes.length > 0 ? biomes : [theme];
	const chosen = palette.length < 2 || cell.roll < .64 ? palette[0] : palette[1];
	const g = asFilm(ctx);
	g.save();
	try {
		for (const kind of featuresFor(chosen, cell.roll)) paintGroundVariant(g, kind, variantIndex(kind, cell.ix, cell.iy, cell.seed), cell);
		if (chosen === "farmland" && hash01(cell.ix, cell.iy, cell.seed + 33) > .72) paintGroundVariant(g, "farm", variantIndex("farm", cell.ix, cell.iy, cell.seed), cell);
	} finally {
		g.restore();
	}
}
function paintSkyCloud(ctx, x, y, variant, roll, alpha) {
	const g = asFilm(ctx);
	g.save();
	try {
		SKY[(variant % SKY.length + SKY.length) % SKY.length]?.(g, x, y, roll, alpha);
	} catch {} finally {
		g.restore();
	}
}
function createSim() {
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
		spawnIn: .4,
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
			parts: []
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
		contractMix: {
			scout: 2,
			fighter: 4,
			bomber: 2,
			turret: 2
		},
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
		acked: false
	};
}
function silhouetteFor(era, kind, size) {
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
function playerSil(frame) {
	return frameSilhouette(frame);
}
function beginSortie(sim, save, source = "contract") {
	const d = derive(save);
	const territory = source === "war" ? getTerritory(save.territory) : void 0;
	const mark = territory ? save.grounds[territory.id] ?? {
		patrols: 0,
		boss: false
	} : null;
	const orders = territory && mark ? warOrders(territory, mark) : null;
	const contract = orders ? void 0 : getContract(save.contract);
	const themeRoll = Math.floor(Math.random() * 3);
	const theme = orders ? territory.biomes[0] : contract?.theme ?? [
		"land",
		"sea",
		"cloud"
	][themeRoll];
	sim.mode = "fly";
	sim.time = 0;
	sim.rail = 0;
	sim.seed = Math.floor(Math.random() * 1e9);
	sim.era = save.loadout.era;
	sim.look = save.loadout.era;
	sim.theme = theme;
	sim.biomes = orders ? [...territory.biomes] : [theme];
	sim.mission = orders?.pace ?? contract?.pace ?? 108;
	sim.contractId = orders ? "" : contract?.id ?? "";
	sim.territoryId = territory?.id ?? "";
	sim.contractBoss = orders ? orders.boss : contract?.boss ?? true;
	sim.contractClock = orders?.clock ?? contract?.clock ?? 44;
	sim.contractMix = orders?.weights ?? contract?.weights ?? {
		scout: 2,
		fighter: 4,
		bomber: 2,
		turret: 2
	};
	sim.threatCap = orders?.cap ?? 7;
	sim.threatGap = orders?.gap ?? 0;
	sim.threatHp = orders?.hp ?? 1;
	sim.setpiece = orders ? territory.boss : contract?.setpiece ?? "ace";
	sim.bossName = orders ? territory.bossName : contract?.name ?? BOSSES[save.loadout.era].name;
	sim.pass = 1;
	sim.turn = 0;
	sim.score = 0;
	sim.bossState = "pending";
	sim.exit = 0;
	sim.spawnIn = .35;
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
		t: 2.4
	};
	const size = d.frame.size;
	const layout = d.frame.airframe ?? "fighter";
	const scale = (size === "small" ? .86 : size === "large" ? 1.22 : 1) * (layout === "bomber" ? 1.12 : layout === "interceptor" ? 1.05 : 1);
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
		parts: makeShipParts(d, scale)
	};
	sim.guns = d.guns.map((g) => ({
		weapon: g.weapon,
		ox: g.ox,
		oy: g.oy,
		cd: .2,
		level: g.level,
		addon: g.addon,
		role: g.role,
		bearing: g.bearing,
		sweep: g.sweep
	}));
	placePlayer(sim);
}
function enterAttract(sim) {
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
function placePlayer(sim) {
	sim.player.x = sim.player.relX;
	sim.player.y = sim.rail + sim.player.relY;
}
function readAxes(sim, keys) {
	let steer = 0;
	let fore = 0;
	const source = sim.probeKeys ?? [...keys];
	const has = (code) => sim.probeKeys ? sim.probeKeys.includes(code) : source.includes(code);
	if (has("KeyA") || has("ArrowLeft")) steer += 1;
	if (has("KeyD") || has("ArrowRight")) steer -= 1;
	if (has("KeyW") || has("ArrowUp")) fore += 1;
	if (has("KeyS") || has("ArrowDown")) fore -= 1;
	if (sim.probeSteer != null) steer = sim.probeSteer;
	if (!sim.probeKeys && sim.probeSteer == null && sim.stickOn) {
		steer = clamp(-sim.stickX, -1, 1);
		fore = clamp(sim.stickY, -1, 1);
	}
	const focus = sim.focusHeld || !sim.probeKeys && keys.has("Space");
	return {
		steer: clamp(steer, -1, 1),
		fore: clamp(fore, -1, 1),
		focus
	};
}
function eraMul(era) {
	if (era === "jet") return 1.26;
	if (era === "single") return 1.12;
	return 1;
}
function spawnEnemy(sim, kind) {
	const mul = eraMul(sim.era);
	const spec = {
		scout: {
			hp: 32,
			r: 15,
			score: 90,
			scale: .78,
			fire: 1.45
		},
		fighter: {
			hp: 68,
			r: 17,
			score: 140,
			scale: .92,
			fire: 1.15
		},
		bomber: {
			hp: 150,
			r: 26,
			score: 220,
			scale: 1.28,
			fire: 1.8
		},
		turret: {
			hp: 52,
			r: 16,
			score: 80,
			scale: .9,
			fire: 1.55
		},
		boss: {
			hp: BOSSES[sim.era].hp,
			r: 42,
			score: 1e3,
			scale: 2.05,
			fire: 1.05
		}
	}[kind];
	const yAhead = sim.rail + sim.h * .56 + 70 + Math.random() * 40;
	const flank = (kind === "fighter" || kind === "scout") && Math.random() < .34;
	const y = flank ? sim.rail + (Math.random() * .35 - .12) * sim.h : yAhead;
	const x = kind === "boss" ? 0 : flank ? (Math.random() < .5 ? -1 : 1) * sim.w * .46 : (Math.random() * 2 - 1) * sim.w * .32;
	const enemy = {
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
		fire: .4 + Math.random() * spec.fire,
		boss: kind === "boss",
		score: spec.score,
		flash: 0,
		scale: kind === "boss" ? sim.era === "single" ? 2.3 : 2 : spec.scale
	};
	sim.enemies.push(enemy);
	return enemy;
}
function makePart(id, kind, ox, oy, hp, r, sealed = false) {
	return {
		id,
		kind,
		ox,
		oy,
		hp,
		maxHp: hp,
		r,
		alive: true,
		sealed
	};
}
function blimpParts() {
	return [
		makePart("eng-port-a", "engine", -78, 100, 80, 26),
		makePart("eng-stbd-a", "engine", 78, 100, 80, 26),
		makePart("eng-port-b", "engine", -78, -30, 80, 26),
		makePart("eng-stbd-b", "engine", 78, -30, 80, 26),
		makePart("gun-fore", "turret", 0, 36, 70, 22),
		makePart("gun-aft", "turret", 0, -8, 70, 22),
		makePart("cabin", "hull", 0, 16, 280, 32, true)
	];
}
function dreadParts() {
	return [
		makePart("bow", "turret", 0, -108, 120, 24),
		makePart("stern", "turret", 0, 108, 120, 24),
		makePart("port", "turret", -48, 8, 100, 22),
		makePart("stbd", "turret", 48, 8, 100, 22),
		makePart("bridge", "super", 0, 28, 170, 28),
		makePart("funnel", "super", 0, 68, 140, 22)
	];
}
function fortParts() {
	return [
		makePart("nw", "turret", -74, 74, 100, 24),
		makePart("ne", "turret", 74, 74, 100, 24),
		makePart("sw", "turret", -74, -74, 100, 24),
		makePart("se", "turret", 74, -74, 100, 24),
		makePart("keep", "hull", 0, 0, 340, 36)
	];
}
function spawnSetpiece(sim) {
	const kind = sim.setpiece;
	const parts = kind === "blimp" ? blimpParts() : kind === "dreadnought" ? dreadParts() : fortParts();
	const max = parts.reduce((sum, part) => sum + part.maxHp, 0);
	const enemy = {
		id: sim.nextId++,
		alive: true,
		kind: "boss",
		sil: "fortress",
		x: 0,
		y: sim.rail + sim.h * .96,
		vx: 0,
		vy: 0,
		hp: max,
		maxHp: max,
		r: 18,
		phase: 0,
		fire: .6,
		boss: true,
		score: 1200,
		flash: 0,
		scale: 1,
		setpiece: kind === "ace" ? "blimp" : kind,
		parts
	};
	sim.enemies.push(enemy);
	const sub = kind === "blimp" ? "Engines first" : kind === "dreadnought" ? "Turrets, then the works" : "Pass 1";
	sim.banner = {
		text: sim.bossName,
		sub,
		t: 2.4
	};
	sim.audio?.boom(true);
}
function enginesLeft(e) {
	return !!e.parts?.some((part) => part.kind === "engine" && part.alive);
}
function openParts(e) {
	if (!e.parts) return [];
	const sealed = enginesLeft(e);
	return e.parts.filter((part) => part.alive && !(part.sealed && sealed && part.kind === "hull"));
}
function aimPoint(e, ox, oy) {
	const open = openParts(e);
	if (!open.length) return {
		x: e.x,
		y: e.y
	};
	let best = open[0];
	let bestD = 1e9;
	for (const part of open) {
		const d = Math.hypot(e.x + part.ox - ox, e.y + part.oy - oy);
		if (d < bestD) {
			best = part;
			bestD = d;
		}
	}
	return {
		x: e.x + best.ox,
		y: e.y + best.oy
	};
}
function syncBoss(e) {
	if (!e.parts) return;
	e.hp = e.parts.reduce((sum, part) => sum + Math.max(0, part.hp), 0);
	e.maxHp = e.parts.reduce((sum, part) => sum + part.maxHp, 0);
}
function destroyPart(sim, e, part) {
	if (!part.alive && part.hp <= 0) return;
	part.alive = false;
	part.hp = 0;
	const x = e.x + part.ox;
	const y = e.y + part.oy;
	boom(sim, x, y, .55);
	sim.audio?.boom(false);
	const word = part.kind === "engine" ? "Engine" : part.kind === "turret" ? "Turret" : part.kind === "super" ? "Works" : "Hull";
	sim.floaters.push({
		x,
		y,
		text: word,
		life: .9
	});
	if (part.kind === "engine" && e.parts && !enginesLeft(e)) sim.banner = {
		text: "Hull exposed",
		sub: "Burn the cabin",
		t: 1.8
	};
	if (part.kind === "hull" && part.sealed && e.parts) for (const other of e.parts) {
		other.alive = false;
		other.hp = 0;
	}
	syncBoss(e);
}
function hurtPart(sim, e, x, y, r, damage) {
	if (!e.parts) return false;
	let best = null;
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
	e.flash = .08;
	if (best.hp <= 0) destroyPart(sim, e, best);
	else syncBoss(e);
	return true;
}
function localToWorld(ox, oy, yaw, px, py) {
	const c = Math.cos(yaw);
	const s = Math.sin(yaw);
	return {
		x: px + c * ox - s * oy,
		y: py + s * ox + c * oy
	};
}
function worldToLocal(wx, wy, yaw, px, py) {
	const dx = wx - px;
	const dy = wy - py;
	const c = Math.cos(yaw);
	const s = Math.sin(yaw);
	return {
		ox: c * dx + s * dy,
		oy: -s * dx + c * dy
	};
}
function intercept(ox, oy, tx, ty, vx, vy, speed) {
	const rx = tx - ox;
	const ry = ty - oy;
	const a = vx * vx + vy * vy - speed * speed;
	const b = 2 * (rx * vx + ry * vy);
	const c = rx * rx + ry * ry;
	let t = -1;
	if (Math.abs(a) < .001) {
		if (Math.abs(b) < .001) return null;
		t = -c / b;
	} else {
		const disc = b * b - 4 * a * c;
		if (disc < 0) return null;
		const s = Math.sqrt(disc);
		const cands = [(-b - s) / (2 * a), (-b + s) / (2 * a)].filter((n) => n > .02 && n < 3.4);
		if (!cands.length) return null;
		t = Math.min(...cands);
	}
	if (!(t > 0)) return null;
	return {
		x: tx + vx * t,
		y: ty + vy * t,
		t
	};
}
function pickTarget(sim, ox, oy, weapon, center, arc) {
	let best = null;
	for (const e of sim.enemies) {
		if (!e.alive) continue;
		const aimAt = e.parts ? aimPoint(e, ox, oy) : {
			x: e.x,
			y: e.y
		};
		let point = null;
		if (weapon.kind === "laser" || weapon.kind === "lightning") {
			const dx = aimAt.x - ox;
			const dy = aimAt.y - oy;
			if (Math.hypot(dx, dy) > weapon.range) continue;
			point = {
				x: aimAt.x,
				y: aimAt.y,
				t: 0
			};
		} else {
			point = intercept(ox, oy, aimAt.x, aimAt.y, e.vx, e.vy, weapon.speed);
			if (!point) continue;
			if (point.t * weapon.speed > weapon.range) continue;
		}
		const ang = aimAngle(point.x - ox, point.y - oy);
		if (Math.abs(wrapAngle(ang - center)) > arc) continue;
		const d = Math.hypot(point.x - ox, point.y - oy);
		if (!best || d < best.d) best = {
			e,
			x: point.x,
			y: point.y,
			d
		};
	}
	return best;
}
function pushBullet(sim, b) {
	if (sim.bullets.length > 220) sim.bullets.shift();
	sim.bullets.push(b);
}
function damageEnemy(e, amount) {
	if (!e.alive) return;
	e.hp -= amount;
	e.flash = .07;
}
function killEnemy(sim, e) {
	if (!e.alive) return;
	e.alive = false;
	sim.score += e.score;
	sim.floaters.push({
		x: e.x,
		y: e.y,
		text: String(e.score),
		life: .8
	});
	boom(sim, e.x, e.y, e.boss ? 1 : e.kind === "bomber" ? .7 : .45);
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
					x: e.x + (Math.random() - .5) * 160,
					y: e.y + (Math.random() - .5) * 200,
					vx: Math.cos(a) * s,
					vy: Math.sin(a) * s - 20,
					life: .5 + Math.random() * .7,
					max: 1,
					kind: i % 3 === 0 ? "smoke" : "fire",
					r: 4 + Math.random() * 8
				});
			}
			sim.banner = {
				text: e.setpiece === "blimp" ? "She's burning" : "Structure down",
				sub: sim.bossName,
				t: 2
			};
		} else sim.banner = {
			text: "Bandit down",
			sub: BOSSES[sim.era].name,
			t: 1.6
		};
	} else sim.shake = Math.max(sim.shake, 2.2);
}
function boom(sim, x, y, scale) {
	const n = Math.round(8 + scale * 10);
	for (let i = 0; i < n; i++) {
		const a = Math.random() * Math.PI * 2;
		const s = 30 + Math.random() * 120 * scale;
		sim.particles.push({
			x,
			y,
			vx: Math.cos(a) * s,
			vy: Math.sin(a) * s,
			life: .35 + Math.random() * .35,
			max: .6,
			kind: i % 4 === 0 ? "smoke" : "spark",
			r: 2 + Math.random() * 3 * scale
		});
	}
	sim.particles.push({
		x,
		y,
		vx: 0,
		vy: 0,
		life: .28,
		max: .28,
		kind: "ring",
		r: 10 + 18 * scale
	});
	if (sim.particles.length > 140) sim.particles.splice(0, sim.particles.length - 140);
}
function burstFlak(sim, b) {
	boom(sim, b.x, b.y, .45);
	const p = sim.player;
	if (p.iframes > 0 || sim.bossState === "dying") return;
	const reach = b.splash + p.r;
	const d = Math.hypot(b.x - p.x, b.y - p.y);
	if (d >= reach) return;
	strikePlayer(sim, b.damage * (1 - d / reach), b.x, b.y);
}
function splash(sim, x, y, radius, damage) {
	if (radius <= 0) return;
	for (const e of sim.enemies) {
		if (!e.alive) continue;
		const d = Math.hypot(e.x - x, e.y - y);
		if (d < radius + e.r) damageEnemy(e, damage * (1 - d / (radius + e.r)));
	}
	sim.particles.push({
		x,
		y,
		vx: 0,
		vy: 0,
		life: .22,
		max: .22,
		kind: "ring",
		r: radius * .4
	});
}
function backseat(gun) {
	return gun.role === "turret" && Math.abs(wrapAngle(gun.bearing - Math.PI)) < .25 && gun.oy > -14;
}
function tryFire(sim, gun) {
	const p = sim.player;
	const origin = localToWorld(gun.ox, gun.oy, p.yaw, p.x, p.y);
	const nose = -p.yaw;
	const weapon = resolveWeapon(gun.weapon, gun.level, gun.addon);
	const center = nose + (gun.role === "turret" ? gun.bearing : 0);
	const arc = gun.role === "turret" ? gun.sweep : weapon.arc;
	const damage = weapon.damage;
	const target = pickTarget(sim, origin.x, origin.y, weapon, center, arc);
	if (!target) return false;
	sim.sight = {
		x: target.x,
		y: target.y,
		locked: true
	};
	if (weapon.kind === "lightning") {
		const pts = [{
			x: origin.x,
			y: origin.y
		}];
		let x = target.e.x;
		let y = target.e.y;
		const used = /* @__PURE__ */ new Set([target.e.id]);
		damageEnemy(target.e, damage);
		pts.push({
			x,
			y
		});
		for (let i = 1; i < weapon.jumps; i++) {
			let best = null;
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
			damageEnemy(best, damage * .85);
			x = best.x;
			y = best.y;
			pts.push({
				x,
				y
			});
		}
		sim.arcs.push({
			frames: buildLightning(pts, weapon.caliber === "heavy"),
			life: .22,
			max: .22
		});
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
			life: .1,
			max: .1,
			width: beamWidth(weapon.caliber)
		});
		sim.shotQueued = weapon.kind;
		return true;
	}
	const base = aimAngle(target.x - origin.x, target.y - origin.y);
	const pellets = weapon.pellets;
	for (let i = 0; i < pellets; i++) {
		const ang = base + (Math.random() - .5) * weapon.spread;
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
			trail: []
		});
	}
	sim.particles.push({
		x: origin.x,
		y: origin.y,
		vx: 0,
		vy: 0,
		life: .05,
		max: .05,
		kind: "spark",
		r: 4
	});
	sim.shotQueued = weapon.kind;
	return true;
}
function enemyShoot(sim, e) {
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
				life: Math.min(2.2, dist / spd + .4),
				kind: "mg",
				caliber: "light",
				splash: 0,
				homing: 0,
				target: -1,
				trail: []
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
		const aimX = p.x + p.vx * t * .5;
		const aimY = p.y + p.vy * t * .5;
		const ang = aimAngle(aimX - e.x, aimY - e.y);
		pushBullet(sim, {
			x: e.x,
			y: e.y - 6,
			vx: Math.sin(ang) * spd,
			vy: Math.cos(ang) * spd,
			damage: 12,
			r: 5.2,
			friendly: false,
			life: Math.min(1.55, Math.max(.35, dist / spd)),
			kind: "cannon",
			caliber: "heavy",
			splash: 42,
			homing: 0,
			target: -1,
			trail: []
		});
		return;
	}
	const spd = e.boss ? 176 : 158;
	const t = dist / spd;
	const aimX = p.x + p.vx * t * .72;
	const aimY = p.y + p.vy * t * .72;
	const base = aimAngle(aimX - e.x, aimY - e.y);
	const phase = e.boss ? e.hp < e.maxHp * .33 ? 3 : e.hp < e.maxHp * .66 ? 2 : 1 : 1;
	const count = e.boss ? phase === 3 ? 5 : phase === 2 ? 3 : 1 : 1;
	const fan = e.boss ? .18 * phase : .12;
	for (let i = 0; i < count; i++) {
		const ang = base + (count === 1 ? (Math.random() - .5) * fan : (i - (count - 1) / 2) * fan);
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
			trail: []
		});
	}
	if (e.boss && phase === 3 && Math.random() < .45) for (let i = 0; i < 8; i++) {
		const ang = i / 8 * Math.PI * 2;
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
			trail: []
		});
	}
}
function rollKind(sim) {
	const mix = sim.contractMix;
	const bag = [
		{
			kind: "scout",
			w: mix.scout
		},
		{
			kind: "fighter",
			w: mix.fighter
		},
		{
			kind: "bomber",
			w: mix.bomber
		},
		{
			kind: "turret",
			w: mix.turret
		},
		{
			kind: "flak",
			w: mix.flak ?? 0
		}
	];
	const total = bag.reduce((sum, item) => sum + item.w, 0) || 1;
	let roll = Math.random() * total;
	for (const item of bag) {
		roll -= item.w;
		if (roll <= 0) return item.kind;
	}
	return "fighter";
}
function steerEnemies(sim, dt) {
	for (const e of sim.enemies) {
		if (!e.alive) continue;
		if (e.setpiece === "blimp" || e.setpiece === "dreadnought") {
			const park = sim.rail + sim.h * (e.setpiece === "blimp" ? .24 : .14);
			e.vx = Math.sin(sim.time * .32 + e.phase) * 20;
			e.vy = clamp((park - e.y) * .7, -36, 70);
		} else if (e.setpiece === "fortress") {
			e.vx = 0;
			e.vy = 0;
		} else if (e.boss) {
			const holdY = sim.rail + Math.min(sim.h * .28, 230);
			e.vx = clamp((Math.sin(sim.time * (e.hp < e.maxHp * .5 ? 1.15 : .75)) * sim.w * .26 - e.x) * 1.6, -180, 180);
			e.vy = clamp((holdY - e.y) * 2.1, -220, 260);
		} else if (e.kind === "turret") {
			e.vx = 0;
			e.vy = 0;
		} else if (e.kind === "fighter") {
			e.vx = clamp((sim.player.x - e.x) * 1.15, -150, 150);
			e.vy = sim.mission * .22 + Math.sin(sim.time * 1.4 + e.phase) * 24;
		} else if (e.kind === "bomber") {
			e.vx = Math.sin(sim.time * .55 + e.phase) * 36;
			e.vy = sim.mission * .08;
		} else {
			e.vx = Math.sin(sim.time * 2 + e.phase) * 70;
			e.vy = -36;
		}
		if (!e.boss && e.kind !== "turret") for (const o of sim.enemies) {
			if (o === e || !o.alive) continue;
			const dx = e.x - o.x;
			const dy = e.y - o.y;
			const d = Math.hypot(dx, dy);
			if (d > .1 && d < 46) {
				e.vx += dx / d * 50;
				e.vy += dy / d * 24;
			}
		}
		e.x += e.vx * dt;
		e.y += e.vy * dt;
		e.fire -= dt;
		e.flash = Math.max(0, e.flash - dt);
		const onScreen = e.y - sim.rail < sim.h * .58 && e.y - sim.rail > -sim.h * .55;
		if (e.fire <= 0 && onScreen && sim.bossState !== "dying") {
			const phase = e.boss ? e.hp < e.maxHp * .33 ? .5 : e.hp < e.maxHp * .66 ? .72 : 1.05 : 0;
			e.fire = e.boss ? phase : e.battery === "flak" ? 2.2 : e.kind === "scout" ? 1.45 : e.kind === "fighter" ? 1.15 : e.kind === "bomber" ? 1.85 : 1.6;
			enemyShoot(sim, e);
		}
	}
}
function ageFx(sim, dt) {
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
function screenY(sim, y) {
	return sim.h * .52 - (y - sim.rail);
}
function autopilot(sim) {
	const p = sim.player;
	let ix = 0;
	let iy = .42;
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
	if (threat > .12) {
		ix += clamp(evade * 1.8, -1, 1);
		iy -= .12;
		call = "Evade";
	}
	let best = null;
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
		const want = clamp(((best.parts ? aimPoint(best, p.x, p.y) : {
			x: best.x,
			y: best.y
		}).x - p.x) / 120, -.9, .9);
		ix = ix * .45 + want * .7;
		if (call !== "Evade") call = "Line up";
	}
	ix -= clamp(p.relX / (sim.w * .34), -1, 1) * .55;
	const desiredRel = sim.h * .52 - sim.h * .64;
	iy += clamp((desiredRel - p.relY) / 90, -.55, .75);
	if (sim.bossState === "active") {
		ix += Math.sin(sim.time * 1.25) * .42;
		call = threat > .2 ? "Boss weave" : "Press boss";
	}
	return {
		ix: clamp(ix, -1, 1),
		iy: clamp(iy, -.4, 1),
		focus: threat > .55,
		call
	};
}
function makeShipParts(d, scale) {
	const layout = frameLayout(d.frame);
	const n = layout === "quad" ? 4 : layout === "twin" || d.engine.look === "twin" ? 2 : 1;
	const s = scale;
	const eHp = Math.max(28, Math.round(d.hp * (n === 1 ? .55 : n === 2 ? .4 : .3)));
	const parts = (n === 4 ? [
		{
			mount: "port",
			ox: -8.6 * s,
			oy: 3.2 * s,
			r: 4.4 * s
		},
		{
			mount: "port",
			ox: -3.6 * s,
			oy: 4.4 * s,
			r: 4.2 * s
		},
		{
			mount: "starboard",
			ox: 3.6 * s,
			oy: 4.4 * s,
			r: 4.2 * s
		},
		{
			mount: "starboard",
			ox: 8.6 * s,
			oy: 3.2 * s,
			r: 4.4 * s
		}
	] : n === 2 ? [{
		mount: "port",
		ox: -6.4 * s,
		oy: 3.6 * s,
		r: 5.6 * s
	}, {
		mount: "starboard",
		ox: 6.4 * s,
		oy: 3.6 * s,
		r: 5.6 * s
	}] : [{
		mount: "nose",
		ox: 0,
		oy: 5.2 * s,
		r: 8 * s
	}]).map((spot, i) => ({
		id: `eng-${i}`,
		kind: "engine",
		mount: spot.mount,
		ox: spot.ox,
		oy: spot.oy,
		r: spot.r,
		hp: eHp,
		maxHp: eHp,
		stage: 0
	}));
	const gHp = Math.max(24, Math.round(d.hp * .36));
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
			stage: 0
		});
	}
	return parts;
}
/** Mean engine integrity, 1 when the ship has no motors tracked. */
function engineOutput(sim) {
	const engines = sim.player.parts?.filter((p) => p.kind === "engine") ?? [];
	if (!engines.length) return 1;
	let sum = 0;
	for (const part of engines) sum += part.maxHp > 0 ? clamp(part.hp / part.maxHp, 0, 1) : 1;
	return sum / engines.length;
}
function sputterMul(sim) {
	if (!(sim.player.parts ?? []).some((p) => p.kind === "engine" && p.maxHp > 0 && p.hp < p.maxHp * .7)) return 1;
	const w = Math.sin(sim.time * 16.5);
	const w2 = Math.sin(sim.time * 5.2 + 1.3);
	if (w > .55 && w2 > 0) return .7;
	if (w > .2) return .86;
	return 1;
}
/** Positive pulls to port. A dead motor on that side drags the nose. */
function enginePull(sim) {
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
function gunnerFactor(sim, gun) {
	if (gun.role !== "turret") return 1;
	let best = null;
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
	return .28 + .72 * clamp(best.hp / best.maxHp, 0, 1);
}
function damageLine(sim) {
	const bits = [];
	const groups = /* @__PURE__ */ new Map();
	for (const part of sim.player.parts ?? []) {
		if (part.kind !== "engine" || part.maxHp <= 0) continue;
		const t = part.hp / part.maxHp;
		const prev = groups.get(part.mount);
		groups.set(part.mount, prev === void 0 ? t : Math.min(prev, t));
	}
	const label = {
		nose: "Nose",
		port: "Port",
		starboard: "Stbd"
	};
	for (const [mount, t] of groups) {
		if (t >= .62) continue;
		const name = label[mount] ?? "Engine";
		bits.push(t <= 0 ? `${name} out` : t < .28 ? `${name} fire` : `${name} smoke`);
	}
	const guns = (sim.player.parts ?? []).filter((p) => p.kind === "gunner");
	if (guns.some((g) => g.hp <= 0)) bits.push("Gunner down");
	else if (guns.some((g) => g.maxHp > 0 && g.hp / g.maxHp < .62)) bits.push("Gunner slow");
	return bits.join(" · ");
}
function partWord(part, stage) {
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
function notePart(sim, part) {
	const t = part.maxHp > 0 ? part.hp / part.maxHp : 0;
	const stage = t <= 0 ? 3 : t < .28 ? 2 : t < .62 ? 1 : 0;
	if (stage <= part.stage) return;
	part.stage = stage;
	const at = localToWorld(part.ox, part.oy, sim.player.yaw, sim.player.x, sim.player.y);
	sim.floaters.push({
		x: at.x,
		y: at.y + 16,
		text: partWord(part, stage),
		life: 1.15
	});
	if (stage >= 2) for (let i = 0; i < 5; i++) sim.particles.push({
		x: at.x,
		y: at.y,
		vx: (Math.random() - .5) * 40,
		vy: (Math.random() - .5) * 40,
		life: .28,
		max: .28,
		kind: i % 2 === 0 ? "fire" : "spark",
		r: 3 + i
	});
}
function strikePlayer(sim, amount, wx, wy, punch = 6) {
	const p = sim.player;
	p.hp -= amount;
	p.iframes = .78;
	p.hurt = .18;
	sim.shake = Math.max(sim.shake, punch);
	sim.flash = .45;
	sim.freeze = .04;
	sim.audio?.hit();
	const local = worldToLocal(wx, wy, p.yaw, p.x, p.y);
	let best = null;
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
	sim.particles.push({
		x: at.x,
		y: at.y,
		vx: 0,
		vy: 8,
		life: .12,
		max: .12,
		kind: "spark",
		r: 5
	});
}
function ventShip(sim, dt) {
	if (sim.mode !== "fly" || sim.bossState === "dying") return;
	const p = sim.player;
	const aft = localToWorld(0, -1, p.yaw, 0, 0);
	const wear = p.maxHp > 0 ? 1 - clamp(p.hp / p.maxHp, 0, 1) : 0;
	const rate = sim.reduce ? .45 : 1;
	for (const part of p.parts ?? []) {
		if (part.kind !== "engine" || part.maxHp <= 0) continue;
		const hurt = 1 - clamp(part.hp / part.maxHp, 0, 1);
		if (hurt < .2) continue;
		const chance = (hurt > .68 ? 9 : 4.2) * dt * rate;
		if (Math.random() > chance) continue;
		const at = localToWorld(part.ox, part.oy, p.yaw, p.x, p.y);
		const fire = hurt > .68;
		sim.particles.push({
			x: at.x + (Math.random() - .5) * 3,
			y: at.y + (Math.random() - .5) * 3,
			vx: p.vx * (fire ? .55 : .08) + aft.x * (fire ? 8 : 14) + (Math.random() - .5) * 12,
			vy: p.vy * (fire ? .55 : .08) + aft.y * (fire ? 8 : 14) + (Math.random() - .5) * 10,
			life: fire ? .32 : .75,
			max: fire ? .32 : .75,
			kind: fire && Math.random() < .7 ? "fire" : "smoke",
			r: fire ? 3.4 : 4.2 + hurt * 3
		});
	}
	if (wear > .42 && Math.random() < wear * 3.2 * dt * rate) sim.particles.push({
		x: p.x + (Math.random() - .5) * 8,
		y: p.y + (Math.random() - .5) * 6,
		vx: p.vx * .05 + aft.x * 10,
		vy: p.vy * .05 + aft.y * 10,
		life: .6,
		max: .6,
		kind: "smoke",
		r: 3.2 + wear * 2.4
	});
}
function step(sim, dt, keys) {
	if (sim.mode === "pause" || sim.mode === "debrief" || sim.mode === "hangar") return;
	sim.time += dt;
	if (sim.mode === "attract") {
		sim.rail += 86 * dt;
		sim.player.yaw = -Math.sin(sim.time * .65) * .28;
		sim.player.bank = Math.sin(sim.time * .65) * .95;
		sim.player.bankVel = Math.cos(sim.time * .65) * .4;
		sim.player.relX = Math.sin(sim.time * .37) * 36;
		sim.player.relY = -10;
		sim.player.speed = 70;
		placePlayer(sim);
		sim.audio?.engine(.35, "biplane");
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
	const drive = (.5 + .5 * power) * cough;
	const handling = maneuver * (.62 + .38 * power);
	const auto = autopilot(sim);
	const probed = sim.probeKeys != null || sim.probeSteer != null;
	const axes = readAxes(sim, keys);
	let ix = auto.ix;
	let iy = auto.iy;
	let focus = auto.focus;
	sim.pilotCall = auto.call;
	if (probed) {
		ix = clamp(-axes.steer, -1, 1);
		iy = axes.fore === 0 ? .42 : axes.fore;
		focus = axes.focus;
		sim.pilotCall = "Stick";
	} else if (power < .34) sim.pilotCall = "Engines failing";
	else if (power < .72) sim.pilotCall = "Engine rough";
	const foreTarget = iy > .2 ? iy : iy < -.15 ? .12 : .4;
	sim.player.speed = moveToward(sim.player.speed, (48 + 168 * foreTarget) * speedStat * drive, (power < .85 ? 80 : 220) * dt);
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
	const yawTarget = -sim.player.bank * .46 + pull * .22;
	sim.player.yaw = moveToward(sim.player.yaw, yawTarget, (1.1 + handling * 1.5) * dt);
	const mag = Math.hypot(ix, iy);
	if (mag > 1) {
		ix /= mag;
		iy /= mag;
	}
	const focusScale = focus ? .62 : 1;
	const maxMove = (188 + 36 * handling) * focusScale;
	const agility = (3.2 + 9 * handling) * maxMove;
	sim.player.mvx = moveToward(sim.player.mvx, ix * maxMove, agility * dt);
	sim.player.mvy = moveToward(sim.player.mvy, iy * maxMove * .92, agility * dt);
	sim.player.mvx -= pull * 36 * dt;
	sim.player.relX += sim.player.mvx * dt;
	sim.player.relY += sim.player.mvy * dt;
	if (sim.turn > 0 && sim.turn < Math.PI) {
		const before = Math.cos(sim.turn);
		sim.turn = Math.min(Math.PI, sim.turn + dt * 1.7);
		if (before > 0 && Math.cos(sim.turn) <= 0) {
			const fort = sim.enemies.find((e) => e.setpiece === "fortress" && e.alive);
			if (fort) fort.y = sim.rail + sim.h * .98;
		}
		if (sim.turn >= Math.PI - .001) sim.turn = 0;
	} else {
		sim.rail += sim.mission * dt * drive;
		const fort = sim.enemies.find((e) => e.setpiece === "fortress" && e.alive);
		if (fort && fort.parts?.some((part) => part.alive) && screenY(sim, fort.y) > sim.h + 40) {
			sim.pass += 1;
			sim.turn = .02;
			sim.banner = {
				text: `Pass ${sim.pass}`,
				sub: "The ground turns",
				t: 1.8
			};
		}
	}
	const top = 76;
	const bottom = Math.max(166, sim.h - 168);
	const anchor = sim.h * .52;
	const maxRel = anchor - top;
	const minRel = anchor - bottom;
	sim.player.relY = clamp(sim.player.relY, Math.min(minRel, maxRel), Math.max(minRel, maxRel));
	sim.player.relX = clamp(sim.player.relX, -sim.w * .4, sim.w * .4);
	placePlayer(sim);
	sim.player.vx = sim.player.mvx;
	sim.player.vy = sim.player.mvy + sim.mission;
	sim.player.iframes = Math.max(0, sim.player.iframes - dt);
	sim.player.hurt = Math.max(0, sim.player.hurt - dt);
	if (sim.bossState === "pending") {
		sim.spawnIn -= dt;
		const alive = sim.enemies.filter((e) => e.alive).length;
		if (sim.spawnIn <= 0 && alive < (sim.threatCap || 7)) {
			sim.spawnIn = sim.threatGap > 0 ? sim.threatGap : Math.max(.95, 1.85 - sim.time * .018);
			const rolled = rollKind(sim);
			const grounded = rolled === "turret" || rolled === "flak";
			const kind = sim.theme === "cloud" && grounded ? "fighter" : rolled === "flak" ? "turret" : rolled;
			const enemy = spawnEnemy(sim, kind);
			if (rolled === "flak" && kind === "turret") {
				enemy.battery = "flak";
				enemy.hp = Math.round(enemy.hp * 1.35);
				enemy.maxHp = enemy.hp;
				enemy.r = 22;
				enemy.scale = 1.15;
				enemy.score = 110;
			} else if (kind === "turret") enemy.battery = "gun";
		}
		if (sim.time > sim.contractClock) {
			if (sim.contractBoss) {
				if (sim.setpiece !== "ace") spawnSetpiece(sim);
				else spawnEnemy(sim, "boss");
				sim.bossState = "active";
				sim.banner = {
					text: sim.bossName || BOSSES[sim.era].name,
					sub: sim.setpiece === "ace" ? BOSSES[sim.era].sub : sim.banner?.sub ?? "",
					t: 2.4
				};
				sim.audio?.boom(true);
			} else {
				sim.bossState = "dying";
				sim.exit = 1.35;
				sim.banner = {
					text: sim.territoryId ? "Patrol filled" : "Contract filled",
					sub: sim.banner?.sub ?? (sim.territoryId ? "The ground holds" : "Paid"),
					t: 1.8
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
					want = clamp(wrapAngle(aimAngle(tracked.x - origin.x, tracked.y - origin.y) - center), -gun.sweep, gun.sweep);
					tracking = true;
				}
			}
			gun.cd -= dt;
			if (gun.cd > 0) continue;
			const crew = gunnerFactor(sim, gun);
			const rof = resolveWeapon(gun.weapon, gun.level, gun.addon).rof * rofMod * (focus ? .85 : 1) * crew;
			if (tryFire(sim, gun)) {
				gun.cd = 1 / Math.max(.2, rof);
				if (backseat(gun)) sim.gunnerFlash = .1;
			}
		}
		const dorsal = (sim.player.parts ?? []).find((part) => part.kind === "gunner" && part.mount === "dorsal");
		const swing = dorsal && dorsal.maxHp > 0 ? .32 + .68 * clamp(dorsal.hp / dorsal.maxHp, 0, 1) : 1;
		sim.gunner = moveToward(sim.gunner, tracking ? want : 0, (tracking ? 3.4 : 1.5) * swing * dt);
	}
	if (sim.shotQueued) sim.audio?.shot(sim.shotQueued);
	if (!sim.sight && sim.guns.length) {
		const nose = localToWorld(0, 150, sim.player.yaw, sim.player.x, sim.player.y);
		sim.sight = {
			x: nose.x,
			y: nose.y,
			locked: false
		};
	}
	for (const b of sim.bullets) {
		if (b.homing > 0) {
			let target = sim.enemies.find((e) => e.alive && e.id === b.target);
			if (!target) {
				let best = null;
				let bestD = 1e9;
				for (const e of sim.enemies) {
					if (!e.alive) continue;
					const d = Math.hypot(e.x - b.x, e.y - b.y);
					if (d < bestD) {
						best = e;
						bestD = d;
					}
				}
				target = best ?? void 0;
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
			b.trail.push({
				x: b.x,
				y: b.y
			});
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
				strikePlayer(sim, b.damage, b.x - b.vx / sp * 4, b.y - b.vy / sp * 4);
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
							part.hp -= b.damage * .4 * (1 - d / (b.splash + part.r));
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
				if (b.splash > 0) splash(sim, b.x, b.y, b.splash, b.damage * .45);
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
	if (sim.bossState !== "dying") for (const e of sim.enemies) {
		if (!e.alive || p.iframes > 0) continue;
		if (Math.hypot(e.x - p.x, e.y - p.y) < e.r * .7 + p.r) {
			strikePlayer(sim, e.boss ? 18 : 14, e.x, e.y, 7);
			if (!e.boss) damageEnemy(e, 20);
		}
	}
	for (const e of sim.enemies) if (e.alive && e.hp <= 0) killEnemy(sim, e);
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
function grade(era) {
	if (era === "biplane") return "grayscale(1) contrast(1.22)";
	if (era === "single") return "saturate(0.82) contrast(1.08) sepia(0.18)";
	return "saturate(0.95) contrast(1.04)";
}
function worldToScreen(sim, x, y) {
	return {
		x: sim.w / 2 + x + sim.shakeX,
		y: sim.h * .52 - (y - sim.rail) + sim.shakeY
	};
}
var buffer = null;
var noise = null;
var coarseGrain = null;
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
		const v = n < .07 ? 18 : n > .93 ? 245 : 96 + Math.random() * 48;
		img.data[i] = v;
		img.data[i + 1] = v;
		img.data[i + 2] = v;
		img.data[i + 3] = n < .07 || n > .93 ? 210 : 70;
	}
	c.putImageData(img, 0, 0);
	return coarseGrain;
}
var TONE = {
	player: {
		body: "#4a4036",
		wing: "#f3efe4",
		accent: "#c6a15b"
	},
	enemy: {
		body: "#2a3342",
		wing: "#d5dbe2",
		accent: "#14181d"
	},
	boss: {
		body: "#1a120e",
		wing: "#efe6d6",
		accent: "#f4f0e6"
	}
};
var LIVERY = {
	linen: {
		body: "#4a4036",
		wing: "#f3efe4",
		accent: "#c6a15b"
	},
	olive: {
		body: "#3c4634",
		wing: "#6e7c54",
		accent: "#c6a15b"
	},
	dazzle: {
		body: "#2c3338",
		wing: "#d9d3c5",
		accent: "#b5523a"
	},
	night: {
		body: "#241e1a",
		wing: "#3a342c",
		accent: "#c6a15b"
	},
	bare: {
		body: "#6a6258",
		wing: "#cfc6b6",
		accent: "#8c6e32"
	},
	stripe: {
		body: "#3a342c",
		wing: "#f3efe4",
		accent: "#b5523a"
	}
};
/** Values chosen so they still separate after the film grade. No hue. */
var MONO = {
	linen: {
		body: "#7a756c",
		wing: "#f4f1ea",
		accent: "#1a1814"
	},
	stripe: {
		body: "#1c1a18",
		wing: "#f7f4ee",
		accent: "#f7f4ee"
	},
	olive: {
		body: "#3a3a36",
		wing: "#8e8e86",
		accent: "#161614"
	},
	night: {
		body: "#121110",
		wing: "#2a2826",
		accent: "#efece4"
	},
	bare: {
		body: "#9a948c",
		wing: "#d4cfc6",
		accent: "#242220"
	},
	dazzle: {
		body: "#101010",
		wing: "#f2f2ee",
		accent: "#6a6a66"
	}
};
function mix(hex, amt) {
	const n = parseInt(hex.slice(1), 16);
	const toward = amt < 0 ? 0 : 255;
	const k = Math.min(1, Math.abs(amt));
	const ch = (c) => Math.round(c + (toward - c) * k);
	return `rgb(${ch(n >> 16 & 255)},${ch(n >> 8 & 255)},${ch(n & 255)})`;
}
function halfPlan(shape, span, sign) {
	const H = 32 * span;
	const s = sign;
	if (shape === "delta") return [
		{
			x: 0,
			z: -16
		},
		{
			x: s * H,
			z: 14
		},
		{
			x: 0,
			z: 4
		}
	];
	if (shape === "swept") return [
		{
			x: 0,
			z: -7
		},
		{
			x: s * H * .28,
			z: -4
		},
		{
			x: s * H,
			z: 12
		},
		{
			x: s * H * .5,
			z: 7
		},
		{
			x: 0,
			z: 3
		}
	];
	if (shape === "taper") return [
		{
			x: 0,
			z: -7
		},
		{
			x: s * H * .98,
			z: -1.5
		},
		{
			x: s * H * .86,
			z: 3.5
		},
		{
			x: 0,
			z: 5
		}
	];
	if (shape === "clip") {
		const h = H * .72;
		return [
			{
				x: 0,
				z: -6.2
			},
			{
				x: s * h,
				z: -5.4
			},
			{
				x: s * h,
				z: 5
			},
			{
				x: 0,
				z: 5.4
			}
		];
	}
	if (shape === "gull") {
		const k = H * .4;
		return [
			{
				x: 0,
				z: -6,
				y: 0
			},
			{
				x: s * k,
				z: -8,
				y: 1.2
			},
			{
				x: s * H,
				z: 1,
				y: 6
			},
			{
				x: s * H,
				z: 6.2,
				y: 6
			},
			{
				x: s * k,
				z: 3,
				y: 1.2
			},
			{
				x: 0,
				z: 5,
				y: 0
			}
		];
	}
	return [
		{
			x: 0,
			z: -6
		},
		{
			x: s * H,
			z: -4.2
		},
		{
			x: s * H * .96,
			z: 5
		},
		{
			x: 0,
			z: 5.2
		}
	];
}
function hullMetrics(profile, sil, motor) {
	let bodyW = sil === "fortress" ? 8.2 : sil === "wing" ? 6.2 : 5.6;
	let bodyL = sil === "fortress" ? 28 : motor === "inline" ? 22 : 19;
	let gap = 1;
	let stagger = 1;
	let lower = 1;
	if (sil === "biplane" || sil === "triplane") {
		if (profile === "stubby") {
			bodyW *= 1.28;
			bodyL *= .7;
			gap = .78;
			stagger = .48;
		} else if (profile === "hump") {
			bodyW *= 1.16;
			bodyL *= .82;
			gap = .88;
			stagger = .72;
		} else if (profile === "racer") {
			bodyW *= .76;
			bodyL *= 1.22;
			gap = .84;
			stagger = .9;
		} else if (profile === "sesqui") {
			bodyW *= .92;
			bodyL *= 1.24;
			gap = 1.05;
			stagger = 1.18;
			lower = .56;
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
	return {
		bodyW,
		bodyL,
		gap,
		stagger,
		lower
	};
}
function wingInk(hex) {
	const n = parseInt(hex.slice(1), 16);
	const r = n >> 16 & 255;
	const g = n >> 8 & 255;
	const b = n & 255;
	return (.2126 * r + .7152 * g + .0722 * b) / 255 > .55 ? {
		mark: "#161410",
		paper: "#f4f1ea"
	} : {
		mark: "#f4f1ea",
		paper: "#161410"
	};
}
function paintSolid(ctx, sil, tone, time, bank, shape, span, motor, paint, livery, layout = "single", gunners = [], simple = false, turretSwing = 0, turretHot = false, wounds, mono = false, profile = "classic") {
	const camY = 72;
	const camZ = 26;
	const focal = 74;
	const c = Math.cos(bank);
	const s = Math.sin(bank);
	const fl = Math.hypot(camY, camZ);
	const Fy = -72 / fl;
	const Fz = -26 / fl;
	const Uy = -Fz;
	const Uz = Fy;
	const P = (x, y, z) => {
		const xr = x * c + y * s;
		const yr = -x * s + y * c;
		const vy = yr - camY;
		const vz = z - camZ;
		const depth = vy * Fy + vz * Fz;
		const f = focal / Math.max(16, depth);
		const sy = vy * Uy + vz * Uz;
		return {
			x: xr * f,
			y: -sy * f,
			lit: yr
		};
	};
	const fill = (pts, color, stroke = false) => {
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
	const loop = (local) => local.map((p) => P(p.x, p.y, p.z));
	const { bodyW, bodyL, gap, stagger, lower } = hullMetrics(profile, sil, motor);
	const stacks = shape === "delta" ? [{
		y: .4,
		z: 0,
		mul: 1
	}] : sil === "triplane" ? [
		{
			y: 8 * gap,
			z: -11 * stagger,
			mul: 1
		},
		{
			y: 3 * gap,
			z: -2 * stagger,
			mul: 1
		},
		{
			y: -2.4 * gap,
			z: 7 * stagger,
			mul: lower
		}
	] : sil === "biplane" ? [{
		y: 6.2 * gap,
		z: -8 * stagger,
		mul: 1
	}, {
		y: -2.2 * gap,
		z: 5 * stagger,
		mul: lower
	}] : [{
		y: sil === "jet" ? .2 : -.4,
		z: 0,
		mul: 1
	}];
	ctx.save();
	ctx.translate(Math.sin(bank) * 12, 16);
	ctx.fillStyle = "rgba(0,0,0,0.22)";
	ctx.beginPath();
	const shadeWing = (sign, z0, mul) => {
		const plan = halfPlan(shape, span * mul, sign);
		ctx.moveTo(plan[0].x * c, (plan[0].z + z0) * .85);
		for (const p of plan) ctx.lineTo(p.x * c, (p.z + z0) * .85);
	};
	for (const st of stacks) {
		shadeWing(-1, st.z, st.mul);
		shadeWing(1, st.z, st.mul);
	}
	ctx.ellipse(0, 2, bodyW * Math.abs(c) + 2, bodyL * .72, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
	const surfs = [];
	const reach = 32 * span * (shape === "clip" ? .72 : 1);
	const count = layout === "quad" ? 4 : layout === "twin" || motor === "twin" ? 2 : 1;
	const wingMid = stacks.reduce((sum, st) => sum + st.y, 0) / stacks.length;
	const boomX = reach * .4;
	const boomY = stacks.length > 1 ? wingMid : -.2;
	for (const st of stacks) for (const sign of [-1, 1]) {
		const plan = halfPlan(shape, span * st.mul, sign);
		const top = plan.map((p) => P(p.x, st.y + (p.y ?? 0) + 2.4, p.z + st.z));
		const bot = plan.map((p) => P(p.x, st.y + (p.y ?? 0) - 2.2, p.z + st.z));
		const lit = top.reduce((a, p) => a + p.lit, 0) / top.length;
		surfs.push({
			depth: lit,
			draw: () => {
				if (!simple) {
					ctx.fillStyle = mix(paint.wing, -.62);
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
				const lift = Math.max(-.2, Math.min(.42, lit / 18));
				fill(bot, mix(paint.wing, belly ? -.35 : -.62));
				fill(top, mix(paint.wing, belly ? -.5 : .02 + lift), true);
				if (livery === "dazzle") {
					const a = top[0];
					const b = top[Math.min(2, top.length - 1)];
					const mid = top[Math.min(1, top.length - 1)];
					fill([
						a,
						mid,
						{
							x: (a.x + b.x) / 2,
							y: (a.y + b.y) / 2 + 3,
							lit: 0
						}
					], paint.accent);
				}
				if (Math.abs(st.y) >= Math.max(...stacks.map((q) => q.y)) - .2) {
					const mx = sign * reach * st.mul * .62;
					const mz = st.z - 1;
					const my = st.y + 1.3;
					if (mono) {
						const ink = wingInk(paint.wing);
						if (tone === "enemy" || tone === "boss") {
							const c0 = P(mx, my, mz);
							const hx = P(mx + 5.4, my, mz);
							const hz = P(mx, my + .15, mz + 3.8);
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
							const ring = (rad, color) => {
								const disc = [];
								for (let i = 0; i < 10; i++) {
									const a = i / 10 * Math.PI * 2;
									disc.push(P(mx + Math.cos(a) * rad, my, mz + Math.sin(a) * rad * .72));
								}
								fill(disc, color);
							};
							ring(4.6, ink.mark);
							ring(2.8, ink.paper);
							ring(1.15, ink.mark);
						}
					} else {
						const disc = [];
						for (let i = 0; i < 8; i++) {
							const a = i / 8 * Math.PI * 2;
							disc.push(P(mx + Math.cos(a) * 3.1, my, mz + Math.sin(a) * 2.4));
						}
						fill(disc, tone === "enemy" ? "#1c2128" : "#f4f0e6");
						const dot = [];
						for (let i = 0; i < 7; i++) {
							const a = i / 7 * Math.PI * 2;
							dot.push(P(mx + Math.cos(a) * 1.4, my + .1, mz + Math.sin(a) * 1.1));
						}
						fill(dot, tone === "enemy" ? "#d5dbe2" : "#1a1814");
					}
				}
			}
		});
	}
	if (stacks.length > 1) {
		const spanCut = count === 2 ? 1 : Math.min(1, lower);
		const xs = (count === 2 ? [.68] : profile === "giant" ? [.3, .58] : profile === "box" ? [.28, .55] : profile === "stubby" ? [.34] : [.48]).flatMap((f) => [-reach * f * spanCut, reach * f * spanCut]);
		for (const x of xs) for (let i = 0; i < stacks.length - 1; i++) {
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
				}
			});
		}
	}
	const seg = simple ? 5 : 6;
	const pushHull = (ox, oy, rings, segs = seg) => {
		const ringPts = rings.map((ring) => {
			const pts = [];
			for (let i = 0; i < segs; i++) {
				const a = i / segs * Math.PI * 2 - Math.PI / 2;
				pts.push(P(ox + Math.cos(a) * ring.rx, oy + Math.sin(a) * ring.ry, ring.z));
			}
			return pts;
		});
		for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < segs; i++) {
			const j = (i + 1) % segs;
			const quad = [
				ringPts[r][i],
				ringPts[r][j],
				ringPts[r + 1][j],
				ringPts[r + 1][i]
			];
			const depth = quad.reduce((sum, p) => sum + p.lit, 0) / 4;
			surfs.push({
				depth: 34 + depth * .04,
				draw: () => {
					const lift = Math.max(-.45, Math.min(.4, depth / 10));
					fill(quad, mix(paint.body, lift));
				}
			});
		}
	};
	const noseZ = -bodyL - 6;
	const tailTip = bodyL + 7;
	const nacelleY = stacks.length > 1 ? wingMid : wingMid - 1.6;
	const nacelleZ = stacks[0].z;
	if (count === 2) {
		pushHull(0, boomY + 1.6, [
			{
				z: -bodyL * .42,
				rx: 2.1,
				ry: 2
			},
			{
				z: -bodyL * .08,
				rx: bodyW * .7,
				ry: bodyW * .58
			},
			{
				z: bodyL * .2,
				rx: bodyW * .5,
				ry: bodyW * .42
			},
			{
				z: bodyL * .4,
				rx: 1.5,
				ry: 1.4
			}
		]);
		for (const sign of [-1, 1]) pushHull(sign * boomX, boomY, [
			{
				z: noseZ,
				rx: 2.4,
				ry: 2.2
			},
			{
				z: -bodyL * .2,
				rx: 4.15,
				ry: 3.55
			},
			{
				z: bodyL * .15,
				rx: 3.9,
				ry: 3.3
			},
			{
				z: bodyL * .85,
				rx: 2.5,
				ry: 2.2
			},
			{
				z: tailTip,
				rx: 1.2,
				ry: 1.45
			}
		]);
	} else {
		const sharp = profile === "racer" || profile === "sesqui" || motor === "inline";
		const blunt = profile === "stubby" || profile === "hump";
		pushHull(0, 0, [
			{
				z: -bodyL,
				rx: sharp ? 1.05 : blunt ? 3.1 : 2.4,
				ry: sharp ? 1.25 : blunt ? 3.3 : 2.6
			},
			{
				z: -bodyL * .55,
				rx: bodyW * (sharp ? .68 : .92),
				ry: bodyW * (profile === "hump" ? 1.02 : sharp ? .7 : .82)
			},
			{
				z: -1,
				rx: bodyW * (blunt ? 1.08 : 1),
				ry: bodyW * (profile === "hump" ? 1.12 : .95)
			},
			{
				z: bodyL * .4,
				rx: bodyW * (profile === "stubby" ? .95 : .7),
				ry: bodyW * (profile === "stubby" ? .9 : .72)
			},
			{
				z: bodyL * .95,
				rx: profile === "stubby" ? 3.4 : sharp ? 1.7 : 2.4,
				ry: profile === "stubby" ? 3.2 : 2.8
			}
		]);
		if (count === 4) {
			const podSeg = simple ? 4 : 5;
			for (const frac of [
				-.64,
				-.34,
				.34,
				.64
			]) pushHull(frac * reach, nacelleY, [
				{
					z: nacelleZ - 18,
					rx: 1.9,
					ry: 1.75
				},
				{
					z: nacelleZ - 9,
					rx: 3.35,
					ry: 3
				},
				{
					z: nacelleZ + 1,
					rx: 3.05,
					ry: 2.7
				},
				{
					z: nacelleZ + 12,
					rx: 2.1,
					ry: 1.9
				},
				{
					z: nacelleZ + 20,
					rx: .95,
					ry: 1.05
				}
			], podSeg);
			if (stacks.length > 1) {
				const keel = [
					P(-bodyW * .9, -1.1, -bodyL * .5),
					P(bodyW * .9, -1.1, -bodyL * .5),
					P(bodyW * .42, -bodyW * .9, bodyL * .08),
					P(-bodyW * .42, -bodyW * .9, bodyL * .08)
				];
				const step = [
					P(-bodyW * .42, -bodyW * .9, bodyL * .08),
					P(bodyW * .42, -bodyW * .9, bodyL * .08),
					P(bodyW * .18, -1.5, bodyL * .82),
					P(-bodyW * .18, -1.5, bodyL * .82)
				];
				surfs.push({
					depth: -28,
					draw: () => {
						fill(keel, mix(paint.body, -.32), true);
						fill(step, mix(paint.body, -.46), true);
					}
				});
			}
		}
	}
	if (profile === "hump" && count !== 2) {
		const hump = [
			P(-2.4, bodyW * .72, -bodyL * .78),
			P(2.4, bodyW * .72, -bodyL * .78),
			P(1.8, bodyW * 1.22, -bodyL * .22),
			P(-1.8, bodyW * 1.22, -bodyL * .22)
		];
		surfs.push({
			depth: 42,
			draw: () => fill(hump, mix(paint.body, .22), true)
		});
	}
	const tailZ = bodyL * .62;
	if (count === 2) {
		for (const sign of [-1, 1]) {
			const x = sign * boomX;
			const face = [
				P(x, boomY + 1.2, tailTip - 11),
				P(x, boomY + 13, tailTip - 6),
				P(x + sign * 1.6, boomY + 11, tailTip + 2),
				P(x, boomY + .6, tailTip)
			];
			const shade = face.reduce((sum, p) => sum + p.lit, 0) / face.length;
			surfs.push({
				depth: shade + 46,
				draw: () => fill(face, mix(paint.body, shade > 0 ? .08 : -.25), true)
			});
		}
		const stabTop = [
			P(-boomX, boomY + 1.6, tailTip - 8),
			P(boomX, boomY + 1.6, tailTip - 8),
			P(boomX * .94, boomY + .4, tailTip + 1),
			P(-boomX * .94, boomY + .4, tailTip + 1)
		];
		surfs.push({
			depth: 58,
			draw: () => fill(stabTop, mix(paint.wing, -.08), true)
		});
	} else {
		for (const sign of [-1, 1]) {
			const plan = halfPlan("straight", span * (profile === "stubby" ? .22 : profile === "racer" ? .24 : profile === "giant" ? .46 : profile === "box" ? .4 : .34), sign).map((p) => ({
				...p,
				z: p.z * .65
			}));
			const top = plan.map((p) => P(p.x, 1.8, p.z + tailZ));
			const bot = plan.map((p) => P(p.x, .40000000000000013, p.z + tailZ));
			const lit = top.reduce((sum, p) => sum + p.lit, 0) / top.length;
			surfs.push({
				depth: lit,
				draw: () => {
					fill(bot, mix(paint.wing, -.4));
					fill(top, mix(paint.wing, -.05 + Math.max(-.2, Math.min(.25, lit / 20))), true);
				}
			});
		}
		const finFace = (x, top) => [
			P(x, 2.2, bodyL * .18),
			P(x, top, bodyL * .42),
			P(x === 0 ? .7 : x * 1.15, top * .86, bodyL * 1.02),
			P(x, 2, bodyL)
		];
		const fins = profile === "giant" ? [
			-3.3,
			0,
			3.3
		] : profile === "box" ? [-1.8, 1.8] : [-.55, .55];
		const finTop = profile === "stubby" ? 8.5 : profile === "giant" ? 15.5 : profile === "hump" ? 10 : 14;
		for (const x of fins) {
			const face = finFace(x, finTop);
			const depth = face.reduce((sum, p) => sum + p.lit, 0) / face.length;
			surfs.push({
				depth,
				draw: () => fill(face, mix(paint.body, depth > 0 ? .08 : -.25), true)
			});
		}
	}
	if (livery === "stripe" || !livery && tone === "player") {
		const band = [
			P(-1.3, bodyW * .78, -bodyL * .2),
			P(1.3, bodyW * .78, -bodyL * .2),
			P(1.1, bodyW * .42, bodyL * .45),
			P(-1.1, bodyW * .42, bodyL * .45)
		];
		surfs.push({
			depth: 40,
			draw: () => fill(band, paint.accent)
		});
	}
	const canopy = loop([
		{
			x: 0,
			y: 2.4,
			z: -12
		},
		{
			x: 2.5,
			y: 3.3,
			z: -8
		},
		{
			x: 2.3,
			y: 4.8,
			z: -4.5
		},
		{
			x: 0,
			y: 5.4,
			z: -5.2
		},
		{
			x: -2.3,
			y: 4.8,
			z: -4.5
		},
		{
			x: -2.5,
			y: 3.3,
			z: -8
		}
	]);
	surfs.push({
		depth: 48,
		draw: () => {
			fill(canopy, "rgba(186,214,220,0.92)");
			ctx.beginPath();
			const g = P(.8 * s, 5.1, -6);
			ctx.arc(g.x, g.y, 1.3, 0, Math.PI * 2);
			ctx.fillStyle = "rgba(255,255,255,0.65)";
			ctx.fill();
			const wear = wounds?.wear ?? 0;
			if (wear > .4) {
				const a = P(-1.4, 4.7, -7.2);
				const b = P(1.5, 3.5, -4.2);
				ctx.strokeStyle = `rgba(18,14,10,${.35 + wear * .5})`;
				ctx.lineWidth = 1.1;
				ctx.beginPath();
				ctx.moveTo(a.x, a.y);
				ctx.lineTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 1.2);
				ctx.lineTo(b.x, b.y);
				ctx.stroke();
			}
		}
	});
	if (gunners.includes("dorsal")) {
		const limit = Math.PI / 2 + .22;
		const swing = Math.max(-limit, Math.min(limit, turretSwing));
		const hurt = wounds?.dorsal ?? 0;
		const dx = -Math.sin(swing);
		const dz = Math.cos(swing);
		const px = dz;
		const pz = -dx;
		const y0 = (count === 2 ? boomY + 4.4 : bodyW * .7 + 2.2) - hurt * 1.3;
		const z0 = count === 2 ? bodyL * .16 : bodyL * .22;
		const ring = [];
		for (let i = 0; i < 10; i++) {
			const a = i / 10 * Math.PI * 2;
			ring.push(P(Math.cos(a) * 2.7, y0, z0 + Math.sin(a) * 2.15));
		}
		const head = [];
		for (let i = 0; i < 8; i++) {
			const a = i / 8 * Math.PI * 2;
			head.push(P(-dx * .8 + Math.cos(a) * 1.05, y0 + 2.15 - hurt * .8, z0 - dz * .7 + Math.sin(a) * .85));
		}
		surfs.push({
			depth: 90,
			draw: () => {
				fill(ring, hurt > .45 ? mix("#2a211c", -.2) : mix(paint.accent, -.15), true);
				fill(head, hurt > .75 ? "#0c0a08" : "#1c1916", true);
				if (hurt > .3) {
					const sc = P(.4, y0 + .4, z0);
					ctx.fillStyle = `rgba(12,8,6,${.35 + hurt * .45})`;
					ctx.beginPath();
					ctx.arc(sc.x, sc.y, 2.2 + hurt * 1.6, 0, Math.PI * 2);
					ctx.fill();
				}
			}
		});
		for (const side of [-.85, .85]) {
			const x1 = side * px;
			const z1 = z0 + side * pz;
			const y1 = y0 + 1.15;
			const len = 8.2;
			const w = .42;
			const barrel = [
				P(x1 + px * w, y1, z1 + pz * w),
				P(x1 - px * w, y1, z1 - pz * w),
				P(x1 + dx * len - px * w * .65, y1 + .4, z1 + dz * len - pz * w * .65),
				P(x1 + dx * len + px * w * .65, y1 + .4, z1 + dz * len + pz * w * .65)
			];
			surfs.push({
				depth: 96,
				draw: () => {
					fill(barrel, "#14110e", true);
					if (!turretHot) return;
					const tip = [];
					for (let i = 0; i < 6; i++) {
						const a = i / 6 * Math.PI * 2;
						tip.push(P(x1 + dx * 9 + Math.cos(a) * 1.1, y1 + .5 + Math.sin(a) * .7, z1 + dz * 9));
					}
					fill(tip, "#e7d7a4");
				}
			});
		}
	}
	if (gunners.includes("beams")) {
		const hurts = [wounds?.beamL ?? 0, wounds?.beamR ?? 0];
		for (const side of [-1, 1]) {
			const hurt = hurts[side < 0 ? 0 : 1];
			const cup = [];
			for (let i = 0; i < 7; i++) {
				const a = i / 7 * Math.PI * 2;
				cup.push(P(side * (bodyW + 1.4) + Math.cos(a) * 2.1, Math.sin(a) * 2.1, 2));
			}
			const depth = cup.reduce((a, p) => a + p.lit, 0) / cup.length;
			surfs.push({
				depth,
				draw: () => {
					fill(cup, mix(paint.body, hurt > .4 ? -.55 : -.05), true);
					if (hurt <= .25) return;
					const sc = P(side * (bodyW + 1.4), .2, 2.4);
					ctx.fillStyle = `rgba(12,8,6,${.3 + hurt * .5})`;
					ctx.beginPath();
					ctx.arc(sc.x, sc.y, 1.8 + hurt, 0, Math.PI * 2);
					ctx.fill();
				}
			});
		}
	}
	if (gunners.includes("tail")) {
		const hurt = wounds?.tail ?? 0;
		const sting = [
			P(-1.3, 1.6, bodyL * .82),
			P(1.3, 1.6, bodyL * .82),
			P(.5, 1.1, bodyL + 8),
			P(-.5, 1.1, bodyL + 8)
		];
		surfs.push({
			depth: 18,
			draw: () => {
				fill(sting, mix(paint.body, hurt > .4 ? -.5 : -.1), true);
				if (hurt <= .25) return;
				const sc = P(0, 1.3, bodyL * .95);
				ctx.fillStyle = `rgba(12,8,6,${.35 + hurt * .45})`;
				ctx.beginPath();
				ctx.arc(sc.x, sc.y, 1.6 + hurt * 1.4, 0, Math.PI * 2);
				ctx.fill();
			}
		});
	}
	const spin = motor === "rotary" ? 28 : 20;
	const drawProp = (cx, cy, cz, radius, blades, hurt = 0) => {
		const hub = P(cx, cy, cz);
		const pulse = Math.sin(time * 19 + cx * .7);
		const wind = hurt >= .98 ? .08 : hurt > .5 && pulse > .25 ? .18 : Math.max(.12, 1 - hurt * .62);
		const rate = spin * wind;
		surfs.push({
			depth: 78,
			draw: () => {
				if (simple) {
					const disc = [];
					for (let i = 0; i < 7; i++) {
						const a = i / 7 * Math.PI * 2;
						disc.push(P(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, cz - .6));
					}
					fill(disc, "#1a1612");
					const cap = [];
					for (let i = 0; i < 6; i++) {
						const a = i / 6 * Math.PI * 2;
						cap.push(P(cx + Math.cos(a) * 1.6, cy + Math.sin(a) * 1.6, cz - 1.2));
					}
					fill(cap, paint.accent);
					return;
				}
				ctx.fillStyle = hurt > .45 ? "rgba(8,6,4,0.92)" : "rgba(18,16,12,0.9)";
				for (let i = 0; i < blades; i++) {
					const a = time * rate + i * Math.PI * 2 / blades;
					const ca = Math.cos(a);
					const sa = Math.sin(a);
					const px = -sa * 1.15;
					const py = ca * 1.15;
					const blade = [
						P(cx + ca * 2 + px, cy + sa * 2 + py, cz - .8),
						P(cx + ca * radius + px * .35, cy + sa * radius + py * .35, cz - .8),
						P(cx + ca * radius - px * .35, cy + sa * radius - py * .35, cz - .8),
						P(cx + ca * 2 - px, cy + sa * 2 - py, cz - .8)
					];
					fill(blade, hurt > .55 ? "#0c0a08" : "#1a1612");
				}
				const cap = [];
				for (let i = 0; i < 8; i++) {
					const a = i / 8 * Math.PI * 2;
					cap.push(P(cx + Math.cos(a) * 2.1, cy + Math.sin(a) * 2.1, cz - 1.4));
				}
				fill(cap, hurt > .4 ? mix(paint.accent, -.45) : paint.accent);
				if (hurt > .22) {
					ctx.fillStyle = `rgba(16,10,8,${.25 + hurt * .45})`;
					ctx.beginPath();
					ctx.arc(hub.x, hub.y, 3.2 + hurt * 2.4, 0, Math.PI * 2);
					ctx.fill();
				}
			}
		});
	};
	const drawPlume = (x, y, z, len, hurt = 0) => {
		const hot = motor === "ram" ? "#d5e6ea" : "#b5523a";
		const core = motor === "ram" ? "#f4f0e6" : "#e7d7a4";
		const reachLen = len * (hurt > .45 ? .45 + Math.abs(Math.sin(time * 30 + x)) * .7 : 1) * (hurt >= .98 ? .15 : 1 - hurt * .35);
		const wob = Math.sin(time * 34 + x) * (1.1 + hurt * 2);
		const flameA = [
			P(x - 2.2, y, z),
			P(x + 2.2, y, z),
			P(x + wob, y, z + reachLen)
		];
		const flameB = [
			P(x, y - 2, z),
			P(x, y + 2.2, z),
			P(x, y + wob * .4, z + reachLen * .85)
		];
		surfs.push({
			depth: 74 + y,
			draw: () => {
				fill(flameA, hurt > .5 ? "#6a3a28" : hot);
				fill(flameB, core);
			}
		});
	};
	const drawBurn = (x, y, z, hurt) => {
		if (hurt < .62) return;
		const flick = .55 + Math.abs(Math.sin(time * 28 + x * 2)) * .55;
		const len = (2.4 + hurt * 5.5) * flick;
		const wob = Math.sin(time * 42 + y) * 1.1;
		const hot = [
			P(x - 1.5, y, z + .4),
			P(x + 1.5, y, z + .4),
			P(x + wob, y + .3, z + len)
		];
		const core = [
			P(x - .55, y, z + .6),
			P(x + .55, y, z + .6),
			P(x + wob * .3, y, z + len * .62)
		];
		surfs.push({
			depth: 86,
			draw: () => {
				fill(hot, "#e07a32");
				fill(core, "#f4f0e6");
			}
		});
	};
	const jet = motor === "turbo" || motor === "burner" || motor === "ram";
	const stations = count === 4 ? [
		-.64,
		-.34,
		.34,
		.64
	].map((frac) => ({
		x: frac * reach,
		y: nacelleY,
		nose: nacelleZ - 18,
		aft: nacelleZ + 20
	})) : count === 2 ? [-1, 1].map((sign) => ({
		x: sign * boomX,
		y: boomY,
		nose: noseZ,
		aft: tailTip
	})) : [{
		x: 0,
		y: 0,
		nose: -bodyL - .4,
		aft: bodyL * .7
	}];
	for (let si = 0; si < stations.length; si++) {
		const station = stations[si];
		const hurt = wounds?.engines[si] ?? 0;
		const pod = count > 1;
		const scale = count === 4 ? .72 : count === 2 ? .88 : 1;
		if (jet) {
			const len = (motor === "burner" ? 14 : motor === "ram" ? 10 : 7) * (count === 1 ? 1.15 : scale);
			if (hurt < .98) drawPlume(station.x, station.y, station.aft, len, hurt);
			drawBurn(station.x, station.y, station.aft - 1, hurt);
			continue;
		}
		const radius = (motor === "inline" ? 3.2 : motor === "radial" ? 5.6 : 4.6) * (pod ? 1 : 1.6) * (.85 + scale * .2);
		if (motor === "radial" || motor === "rotary" || pod) {
			const face = [];
			const r = (pod ? 3.6 : motor === "radial" ? 6.4 : 5) * (count === 4 ? .85 : 1);
			for (let i = 0; i < 9; i++) {
				const a = i / 9 * Math.PI * 2;
				face.push(P(station.x + Math.cos(a) * r, station.y + Math.sin(a) * r, station.nose + .8));
			}
			surfs.push({
				depth: 72,
				draw: () => fill(face, mix(paint.body, hurt > .35 ? -.55 : -.18), true)
			});
		}
		drawProp(station.x, station.y, station.nose - .6, pod ? 7.2 * scale + 3.4 : radius, motor === "radial" || count > 1 ? 3 : 2, hurt);
		drawBurn(station.x, station.y, station.nose + 1.2, hurt);
	}
	const wear = wounds?.wear ?? 0;
	if (!simple && wear > .1) {
		const n = Math.min(8, Math.ceil(wear * 8));
		for (let i = 0; i < n; i++) {
			const u = hash01(i + 2, 5, 17);
			const v = hash01(i + 2, 11, 17);
			const blob = P((u - .5) * reach * 1.05, 2.5, (v - .42) * bodyL * 1.35);
			const rad = 1.15 + hash01(i, 1, 8) * (1.1 + wear * 2.2);
			const alpha = .22 + wear * .5;
			surfs.push({
				depth: 64 + i * .01,
				draw: () => {
					ctx.fillStyle = `rgba(16,10,8,${alpha})`;
					ctx.beginPath();
					ctx.ellipse(blob.x, blob.y, rad * (.65 + u * .7), rad * .5, u * 4, 0, Math.PI * 2);
					ctx.fill();
					if (wear > .48 && i % 2 === 0) {
						ctx.strokeStyle = `rgba(10,8,6,${.3 + wear * .4})`;
						ctx.lineWidth = 1;
						ctx.beginPath();
						ctx.moveTo(blob.x - rad, blob.y - .4);
						ctx.lineTo(blob.x + rad * .35, blob.y + rad * .45);
						ctx.stroke();
					}
				}
			});
		}
		if (wear > .32) {
			const a = P(.5, 2.6, -bodyL * .35);
			const b = P(1.1, 1.5, bodyL * .55);
			surfs.push({
				depth: 63,
				draw: () => {
					ctx.strokeStyle = `rgba(12,8,6,${.2 + wear * .45})`;
					ctx.lineWidth = 2;
					ctx.beginPath();
					ctx.moveTo(a.x, a.y);
					ctx.lineTo(b.x, b.y);
					ctx.stroke();
				}
			});
		}
	}
	surfs.sort((a, b) => a.depth - b.depth);
	for (const surf of surfs) surf.draw();
}
function drawCraft(ctx, sil, x, y, yaw, scale, tone, time, look) {
	const bank = look?.bank ?? 0;
	const mono = look?.mono ?? false;
	const book = mono ? MONO : LIVERY;
	const paint = look?.livery ? book[look.livery] : mono ? MONO[tone === "player" ? "linen" : tone === "boss" ? "night" : "olive"] : TONE[tone];
	const shape = look?.wing ?? (sil === "jet" ? "swept" : sil === "wing" ? "delta" : sil === "mono" ? "taper" : "straight");
	const span = look?.span ?? (sil === "fortress" || sil === "wing" ? 1.35 : sil === "jet" ? .92 : 1);
	const motor = look?.engine ?? (sil === "jet" || sil === "wing" ? "burner" : sil === "fortress" ? "twin" : sil === "mono" ? "inline" : "rotary");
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
	const layout = look?.layout ?? (sil === "fortress" ? "quad" : sil === "wing" ? "twin" : motor === "twin" ? "twin" : "single");
	const gunners = look?.gunners ?? (sil === "fortress" ? ["beams", "tail"] : []);
	const simple = tone !== "player";
	const profile = look?.profile ?? "classic";
	paintSolid(ctx, sil, tone, time, bank, shape, span, motor, paint, look?.livery, layout, gunners, simple, look?.turret ?? 0, look?.turretHot ?? false, look?.wounds, mono, profile);
	ctx.restore();
}
function groundBase(theme, film) {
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
function paintTerrain(ctx, sim) {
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
	const yTop = sim.rail + sim.h * .7;
	const yBot = sim.rail - sim.h * .7;
	const ix0 = Math.floor(-sim.w * .7 / cell) - 1;
	const ix1 = Math.floor(sim.w * .7 / cell) + 1;
	const iy0 = Math.floor(yBot / cell) - 1;
	const iy1 = Math.floor(yTop / cell) + 1;
	for (let iy = iy0; iy <= iy1; iy++) for (let ix = ix0; ix <= ix1; ix++) {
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
			roll
		}, sim.biomes);
	}
	paintClouds(ctx, sim, theme === "cloud" ? .55 : theme === "desert" ? .06 : theme === "snow" || theme === "mountain" ? .26 : .16);
}
function paintClouds(ctx, sim, alpha) {
	const cell = 240;
	const rail = sim.rail * .38;
	const yTop = rail + sim.h;
	const yBot = rail - sim.h;
	const ix0 = Math.floor(-sim.w / cell) - 1;
	const ix1 = Math.floor(sim.w / cell) + 1;
	const iy0 = Math.floor(yBot / cell) - 1;
	const iy1 = Math.floor(yTop / cell) + 1;
	for (let iy = iy0; iy <= iy1; iy++) for (let ix = ix0; ix <= ix1; ix++) {
		const roll = hash01(ix + 19, iy - 7, sim.seed + 3);
		if (roll < .45) continue;
		const wx = ix * cell + 40;
		const wy = iy * cell;
		paintSkyCloud(ctx, sim.w / 2 + wx + sim.shakeX, sim.h * .52 - (wy - rail) + sim.shakeY, variantIndex("cloud", ix, iy, sim.seed), roll, alpha);
	}
}
function paintWorld(ctx, sim) {
	const flip = sim.turn > .05 && sim.turn < Math.PI - .05;
	if (flip) {
		ctx.save();
		ctx.translate(sim.w / 2, sim.h * .52);
		ctx.scale(Math.cos(sim.turn), 1);
		ctx.translate(-sim.w / 2, -sim.h * .52);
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
			const grow = p.kind === "smoke" ? 1 + (1 - t) * .85 : 1;
			ctx.arc(s.x, s.y, p.r * grow, 0, Math.PI * 2);
			ctx.fill();
			if (p.kind === "fire") {
				ctx.fillStyle = "#f4f0e6";
				ctx.beginPath();
				ctx.arc(s.x, s.y, p.r * .38, 0, Math.PI * 2);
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
		const strobe = Math.sin(sim.time * 62) > 0 ? 1 : .55;
		paintLightning(ctx, frame.map((bolt) => ({
			rank: bolt.rank,
			pts: bolt.pts.map((pt) => worldToScreen(sim, pt.x, pt.y))
		})), fade, strobe);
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
		if (p.hurt > 0) ctx.globalAlpha = .55;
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
		const s = worldToScreen(sim, f.x, f.y - (.8 - f.life) * 30);
		ctx.globalAlpha = Math.max(0, f.life);
		ctx.fillStyle = "#f4f0e6";
		ctx.font = "600 14px 'Source Sans 3', sans-serif";
		ctx.textAlign = "center";
		ctx.fillText(f.text, s.x, s.y);
		ctx.globalAlpha = 1;
	}
	if (flip) ctx.restore();
}
function playerLook(sim) {
	const bank = (sim.reduce ? .45 : 1) * sim.player.bank;
	const d = sim.derived;
	const engines = (sim.player.parts ?? []).filter((part) => part.kind === "engine").map((part) => part.maxHp > 0 ? 1 - Math.max(0, part.hp) / part.maxHp : 0);
	const wound = (mount) => {
		const part = (sim.player.parts ?? []).find((p) => p.mount === mount);
		if (!part || part.maxHp <= 0) return 0;
		return 1 - Math.max(0, part.hp) / part.maxHp;
	};
	const wounds = {
		wear: sim.player.maxHp > 0 ? 1 - Math.max(0, sim.player.hp) / sim.player.maxHp : 0,
		engines,
		dorsal: wound("dorsal"),
		beamL: wound("beamL"),
		beamR: wound("beamR"),
		tail: wound("tail")
	};
	if (!d) return {
		bank,
		wing: "straight",
		span: 1,
		engine: "rotary",
		livery: "linen",
		layout: "single",
		wounds,
		profile: "classic",
		mono: sim.look === "biplane"
	};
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
		mono: sim.look === "biplane"
	};
}
var TEX_URL = {
	fabric: "/textures/airship-fabric.jpg",
	steel: "/textures/hull-steel.jpg",
	wood: "/textures/deck-wood.jpg",
	stone: "/textures/fort-stone.jpg",
	earth: "/textures/courtyard-earth.jpg"
};
var texImg = {};
function bossTex(name) {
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
function makeAxis(a, b) {
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const len = Math.hypot(dx, dy) || 1;
	return {
		x: a.x,
		y: a.y,
		ux: dx / len,
		uy: dy / len,
		px: -dy / len,
		py: dx / len,
		len,
		ang: Math.atan2(dy, dx)
	};
}
function along(ax, t, w) {
	return {
		x: ax.x + ax.ux * ax.len * t + ax.px * w,
		y: ax.y + ax.uy * ax.len * t + ax.py * w
	};
}
function fillMaterial(ctx, name, fallback, trace, ax, ay, cover, rotation, shade) {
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
function strokeShape(ctx, trace, width, color) {
	ctx.beginPath();
	trace();
	ctx.lineWidth = width;
	ctx.strokeStyle = color;
	ctx.stroke();
}
function traceLocalRound(ctx, x, y, w, h, r) {
	const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
	ctx.moveTo(x + rr, y);
	ctx.arcTo(x + w, y, x + w, y + h, rr);
	ctx.arcTo(x + w, y + h, x, y + h, rr);
	ctx.arcTo(x, y + h, x, y, rr);
	ctx.arcTo(x, y, x + w, y, rr);
	ctx.closePath();
}
function scorch(ctx, x, y, r) {
	const g = ctx.createRadialGradient(x, y, r * .15, x, y, r);
	g.addColorStop(0, "rgba(18,10,8,0.9)");
	g.addColorStop(.45, "rgba(48,28,16,0.55)");
	g.addColorStop(1, "rgba(48,28,16,0)");
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.arc(x, y, r, 0, Math.PI * 2);
	ctx.fill();
}
function gunCup(ctx, x, y, r, ang) {
	fillMaterial(ctx, "steel", "#3a4046", () => ctx.arc(x, y, r, 0, Math.PI * 2), x, y, r * 5.5, ang);
	ctx.beginPath();
	ctx.arc(x, y, r, 0, Math.PI * 2);
	ctx.lineWidth = 2;
	ctx.strokeStyle = "rgba(16,14,12,0.8)";
	ctx.stroke();
	ctx.beginPath();
	ctx.arc(x, y, r * .42, 0, Math.PI * 2);
	ctx.fillStyle = "rgba(12,10,8,0.55)";
	ctx.fill();
}
function gunBarrel(ctx, x, y, dx, dy, len, thick, twin) {
	const ang = Math.atan2(-dy, dx);
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(ang);
	const offs = twin ? [-thick * .7, thick * .7] : [0];
	for (const off of offs) {
		ctx.fillStyle = "#241e1a";
		ctx.fillRect(rStart(len), off - thick / 2, len, thick);
		ctx.fillStyle = "#4a4036";
		ctx.fillRect(len * .15, off - thick / 2, len * .7, thick);
		ctx.fillStyle = "#14110e";
		ctx.fillRect(len - 2, off - thick / 2 - 1.2, 5, thick + 2.4);
	}
	ctx.restore();
}
function rStart(len) {
	return Math.max(4, len * .12);
}
function paintSetpiece(ctx, sim, e) {
	const parts = e.parts ?? [];
	const enginesAlive = parts.some((part) => part.kind === "engine" && part.alive);
	let aim = 0;
	if (e.setpiece === "blimp") {
		const ax = makeAxis(worldToScreen(sim, e.x, e.y - 140), worldToScreen(sim, e.x, e.y + 160));
		aim = ax.ang;
		paintBlimp(ctx, ax);
	} else if (e.setpiece === "dreadnought") {
		const ax = makeAxis(worldToScreen(sim, e.x, e.y - 150), worldToScreen(sim, e.x, e.y + 140));
		aim = ax.ang;
		paintDreadnought(ctx, ax);
	} else paintFortress(ctx, sim, e);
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
			ctx.moveTo(hub.x + (s.x - hub.x) * .55, hub.y + (s.y - hub.y) * .55);
			ctx.lineTo(s.x, s.y);
			ctx.stroke();
			fillMaterial(ctx, "steel", "#2c3136", () => ctx.ellipse(s.x, s.y, 18, 10, aim, 0, Math.PI * 2), s.x, s.y, 70, aim);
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
				fillMaterial(ctx, "stone", "#6d5c48", () => ctx.arc(s.x, s.y, 24, 0, Math.PI * 2), s.x, s.y, 120, 0);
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
				fillMaterial(ctx, "steel", "#2a3036", () => ctx.ellipse(s.x, s.y, 13, 18, aim, 0, Math.PI * 2), s.x, s.y, 90, aim);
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
				fillMaterial(ctx, "steel", "#2a3036", () => traceLocalRound(ctx, -24, -15, 48, 30, 4), 0, 0, 150, 0);
				ctx.fillStyle = "rgba(198,214,220,0.8)";
				for (let i = -1; i <= 1; i++) ctx.fillRect(i * 13 - 3, -3, 6, 6);
				ctx.restore();
			}
		} else if (e.setpiece === "fortress") {
			fillMaterial(ctx, "stone", "#5c4e40", () => ctx.rect(s.x - 32, s.y - 32, 64, 64), s.x, s.y, 160, 0);
			fillMaterial(ctx, "wood", "#5a4636", () => ctx.rect(s.x - 24, s.y - 24, 48, 48), s.x, s.y, 110, -Math.PI / 2);
			ctx.strokeStyle = "rgba(24,16,10,0.75)";
			ctx.lineWidth = 2;
			ctx.strokeRect(s.x - 32, s.y - 32, 64, 64);
			ctx.beginPath();
			ctx.moveTo(s.x, s.y - 24);
			ctx.lineTo(s.x, s.y + 24);
			ctx.stroke();
		} else {
			const exposed = part.sealed && !enginesAlive;
			const glow = exposed ? .55 + Math.sin(sim.time * 9) * .25 : 0;
			ctx.save();
			ctx.translate(s.x, s.y);
			ctx.rotate(aim);
			fillMaterial(ctx, exposed ? "steel" : "wood", exposed ? "#6a4034" : "#4a3c30", () => traceLocalRound(ctx, -22, -13, 44, 26, 5), 0, 0, 130, -Math.PI / 2);
			ctx.fillStyle = exposed ? `rgba(226,120,48,${.55 + glow * .4})` : "rgba(120,156,170,0.85)";
			ctx.fillRect(-12, -4, 24, 8);
			if (exposed) {
				ctx.fillStyle = `rgba(181,82,58,${.28 + glow * .25})`;
				ctx.fillRect(-22, -13, 44, 26);
			}
			ctx.restore();
		}
	}
	if (e.flash > 0) {
		ctx.save();
		ctx.globalAlpha = Math.min(.45, e.flash * 3);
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
function paintBlimp(ctx, ax) {
	const beam = 112;
	const mid = along(ax, .5, 0);
	const cover = Math.hypot(ax.len, 224) * 1.55;
	ctx.fillStyle = "rgba(0,0,0,0.2)";
	ctx.beginPath();
	ctx.ellipse(mid.x + 16, mid.y + 20, ax.len * .46, beam * .82, ax.ang, 0, Math.PI * 2);
	ctx.fill();
	const bag = () => ctx.ellipse(mid.x, mid.y, ax.len / 2, beam, ax.ang, 0, Math.PI * 2);
	fillMaterial(ctx, "fabric", "#d5d0c4", bag, mid.x, mid.y, cover, ax.ang, () => {
		const left = along(ax, .5, -112);
		const right = along(ax, .5, beam);
		const g = ctx.createLinearGradient(left.x, left.y, right.x, right.y);
		g.addColorStop(0, "rgba(20,24,28,0.42)");
		g.addColorStop(.38, "rgba(255,255,255,0.2)");
		g.addColorStop(1, "rgba(20,24,28,0.38)");
		ctx.fillStyle = g;
		ctx.fillRect(mid.x - ax.len, mid.y - ax.len, ax.len * 2, ax.len * 2);
		const nose = along(ax, 0, 0);
		const tail = along(ax, 1, 0);
		const g2 = ctx.createLinearGradient(nose.x, nose.y, tail.x, tail.y);
		g2.addColorStop(0, "rgba(16,18,20,0.28)");
		g2.addColorStop(.12, "rgba(0,0,0,0)");
		g2.addColorStop(.82, "rgba(0,0,0,0)");
		g2.addColorStop(1, "rgba(16,18,20,0.32)");
		ctx.fillStyle = g2;
		ctx.fillRect(mid.x - ax.len, mid.y - ax.len, ax.len * 2, ax.len * 2);
		ctx.strokeStyle = "rgba(48,56,60,0.35)";
		ctx.lineWidth = 1;
		for (let i = 1; i <= 8; i++) {
			const a = along(ax, i / 9, -112);
			const b = along(ax, i / 9, beam);
			ctx.beginPath();
			ctx.moveTo(a.x, a.y);
			ctx.lineTo(b.x, b.y);
			ctx.stroke();
		}
		const seamA = along(ax, .04, 0);
		const seamB = along(ax, .96, 0);
		ctx.beginPath();
		ctx.moveTo(seamA.x, seamA.y);
		ctx.lineTo(seamB.x, seamB.y);
		ctx.stroke();
	});
	strokeShape(ctx, bag, 2, "rgba(36,40,44,0.55)");
	const fin = along(ax, .96, 0);
	ctx.save();
	ctx.translate(fin.x, fin.y);
	ctx.rotate(ax.ang);
	fillMaterial(ctx, "fabric", "#b7b3a8", () => {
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
	}, 10, 0, 180, 0, () => {
		ctx.fillStyle = "rgba(20,24,28,0.12)";
		ctx.fillRect(-20, -110, 60, 220);
	});
	ctx.restore();
	const cap = along(ax, .045, 0);
	fillMaterial(ctx, "steel", "#3c444c", () => ctx.ellipse(cap.x, cap.y, 16, beam * .34, ax.ang, 0, Math.PI * 2), cap.x, cap.y, 80, ax.ang);
	const cabin = along(ax, .52, 0);
	ctx.strokeStyle = "rgba(42,36,30,0.4)";
	ctx.lineWidth = 1;
	for (const w of [
		-78,
		-40,
		40,
		78
	]) {
		const p = along(ax, .52, w);
		ctx.beginPath();
		ctx.moveTo(cabin.x, cabin.y);
		ctx.lineTo(p.x, p.y);
		ctx.stroke();
	}
}
function traceHull(ctx, ax, beam) {
	const profile = [
		[0, 0],
		[.05, .16],
		[.12, .42],
		[.22, .74],
		[.38, 1],
		[.66, 1],
		[.82, .9],
		[.93, .7],
		[1, .42]
	];
	const pts = profile.map(([t, k]) => along(ax, t, k * beam));
	for (let i = profile.length - 2; i >= 0; i--) pts.push(along(ax, profile[i][0], -profile[i][1] * beam));
	ctx.moveTo(pts[0].x, pts[0].y);
	for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
	ctx.closePath();
}
function paintDreadnought(ctx, ax) {
	const beam = 58;
	const mid = along(ax, .5, 0);
	const cover = Math.hypot(ax.len, 116) * 1.25;
	ctx.fillStyle = "rgba(0,0,0,0.28)";
	ctx.beginPath();
	traceHull(ctx, {
		...ax,
		x: ax.x + 12,
		y: ax.y + 16
	}, beam);
	ctx.fill();
	ctx.strokeStyle = "rgba(214,232,236,0.38)";
	ctx.lineWidth = 2;
	for (const side of [-1, 1]) {
		const a = along(ax, -.01, side * 6);
		const c = along(ax, .22, side * 84);
		const d = along(ax, .62, side * 68);
		ctx.beginPath();
		ctx.moveTo(a.x, a.y);
		ctx.quadraticCurveTo(c.x, c.y, d.x, d.y);
		ctx.stroke();
	}
	const hull = () => traceHull(ctx, ax, beam);
	fillMaterial(ctx, "steel", "#3c4650", hull, mid.x, mid.y, cover, ax.ang, () => {
		const left = along(ax, .5, -58);
		const right = along(ax, .5, beam);
		const g = ctx.createLinearGradient(left.x, left.y, right.x, right.y);
		g.addColorStop(0, "rgba(8,10,14,0.35)");
		g.addColorStop(.5, "rgba(255,255,255,0.08)");
		g.addColorStop(1, "rgba(8,10,14,0.4)");
		ctx.fillStyle = g;
		ctx.fillRect(mid.x - ax.len, mid.y - ax.len, ax.len * 2, ax.len * 2);
	});
	strokeShape(ctx, hull, 5, "rgba(10,14,18,0.8)");
	const deck = () => traceHull(ctx, ax, beam * .62);
	fillMaterial(ctx, "wood", "#5c4a3a", deck, mid.x, mid.y, cover * .85, ax.ang - Math.PI / 2);
	strokeShape(ctx, deck, 1.5, "rgba(28,20,14,0.55)");
}
function paintFortress(ctx, sim, e) {
	const s = worldToScreen(sim, e.x, e.y);
	const o = 100;
	const inn = 72;
	ctx.fillStyle = "rgba(0,0,0,0.24)";
	ctx.fillRect(s.x - o + 12, s.y - o + 16, 200, 200);
	fillMaterial(ctx, "earth", "#8b7a52", () => ctx.rect(s.x - o - 18, s.y - o - 14, 236, 232), s.x, s.y, 340, 0);
	fillMaterial(ctx, "stone", "#6d5c48", () => ctx.rect(s.x - o, s.y - o, 200, 200), s.x, s.y, 280, 0, () => {
		const g = ctx.createLinearGradient(s.x - o, s.y, s.x + o, s.y);
		g.addColorStop(0, "rgba(20,16,12,0.22)");
		g.addColorStop(.4, "rgba(255,255,255,0.05)");
		g.addColorStop(1, "rgba(20,16,12,0.18)");
		ctx.fillStyle = g;
		ctx.fillRect(s.x - o, s.y - o, 200, 200);
	});
	fillMaterial(ctx, "earth", "#7a6848", () => ctx.rect(s.x - inn, s.y - inn, 144, 144), s.x, s.y, 220, .15);
	ctx.fillStyle = "rgba(36,28,20,0.78)";
	const step = 22;
	for (let i = -84; i < 84; i += step) {
		ctx.fillRect(s.x + i, s.y - o, 8, 10);
		ctx.fillRect(s.x + i, s.y + o - 10, 8, 10);
		ctx.fillRect(s.x - o, s.y + i, 10, 8);
		ctx.fillRect(s.x + o - 10, s.y + i, 10, 8);
	}
	ctx.fillStyle = "#16120e";
	ctx.fillRect(s.x - 12, s.y + inn - 4, 24, 32);
	ctx.strokeStyle = "rgba(90,70,48,0.9)";
	ctx.lineWidth = 3;
	ctx.strokeRect(s.x - 12, s.y + o - 16, 24, 10);
	ctx.strokeStyle = "rgba(28,22,16,0.85)";
	ctx.lineWidth = 4;
	ctx.strokeRect(s.x - o, s.y - o, 200, 200);
	ctx.lineWidth = 3;
	ctx.strokeRect(s.x - inn, s.y - inn, 144, 144);
}
function biplaneFoe(e) {
	const a = hash01(e.id, 4, 11);
	const b = hash01(e.id, 9, 2);
	if (e.boss) return { look: {
		mono: true,
		livery: "night",
		profile: "classic",
		wing: "straight",
		span: 1.08,
		engine: "rotary",
		layout: "single"
	} };
	if (e.kind === "turret") return { look: {
		mono: true,
		livery: a > .5 ? "night" : "bare",
		profile: "classic"
	} };
	if (e.kind === "bomber") return { look: {
		mono: true,
		livery: a > .55 ? "dazzle" : "linen",
		profile: b > .45 ? "giant" : "box",
		wing: "straight",
		span: 1.22 + a * .2,
		engine: "rotary",
		layout: "quad",
		gunners: ["beams", "tail"]
	} };
	if (e.kind === "scout") return { look: {
		mono: true,
		livery: b > .5 ? "bare" : "linen",
		profile: "stubby",
		wing: a > .5 ? "clip" : "straight",
		span: .72 + b * .1,
		engine: "rotary",
		layout: "single"
	} };
	const profiles = [
		"classic",
		"hump",
		"racer",
		"sesqui"
	];
	const livers = [
		"night",
		"olive",
		"stripe",
		"bare"
	];
	const wings = [
		"straight",
		"gull",
		"taper",
		"clip"
	];
	const tri = a > .78;
	return {
		sil: tri ? "triplane" : void 0,
		look: {
			mono: true,
			livery: livers[Math.floor(a * 4) % 4],
			profile: tri ? "hump" : profiles[Math.floor(b * 4) % 4],
			wing: wings[Math.floor((a + b) * 4) % 4],
			span: .88 + b * .22,
			engine: a > .62 ? "inline" : "rotary",
			layout: "single",
			gunners: b > .84 ? ["dorsal"] : []
		}
	};
}
function paintEnemy(ctx, sim, e) {
	if (!e.alive) return;
	if (e.setpiece) {
		paintSetpiece(ctx, sim, e);
		return;
	}
	const s = worldToScreen(sim, e.x, e.y);
	const face = Math.PI - Math.max(-.4, Math.min(.4, e.vx * .0025));
	const bank = Math.max(-.9, Math.min(.9, e.vx / 160));
	const foe = sim.look === "biplane" && !e.setpiece ? biplaneFoe(e) : null;
	const drawScale = e.scale * (foe && !e.boss ? .88 + hash01(e.id, 5, 5) * .26 : 1);
	drawCraft(ctx, foe?.sil ?? e.sil, s.x, s.y, e.boss ? Math.PI + Math.sin(sim.time * .8) * .18 : face, drawScale, e.boss ? "boss" : "enemy", sim.time, {
		bank: e.boss ? Math.sin(sim.time * 1.1) * .55 : bank,
		...foe?.look,
		battery: e.battery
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
function paintFilmStock(ctx, era, time, w, h, reduce) {
	if (reduce) return;
	const color = era === "single";
	const tile = color ? coarseGrainTile() : noiseTile();
	const grain = era === "biplane" ? .2 : color ? .72 : .045;
	if (grain > .02) {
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
	const hairs = color ? 3 + tick % 2 : 2 + Math.floor(time * 3) % 2;
	ctx.save();
	ctx.lineWidth = color ? 1.35 : 1;
	for (let i = 0; i < hairs; i++) {
		const x = hash01(tick, i, 9) * w;
		const lean = (color ? 10 : 6) + hash01(tick, i, 4) * (color ? 28 : 18);
		ctx.strokeStyle = color ? i % 2 === 0 ? "rgba(255,246,230,0.5)" : "rgba(22,14,8,0.4)" : "rgba(255,255,255,0.18)";
		ctx.beginPath();
		ctx.moveTo(x, hash01(tick, i, 2) * h * .2);
		ctx.lineTo(x + lean, h * (.55 + hash01(i, tick, 6) * .45));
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
function colorFilmBlit(ctx, width, height) {
	ctx.save();
	try {
		ctx.globalCompositeOperation = "soft-light";
		ctx.globalAlpha = .42;
		ctx.fillStyle = "#c4a06a";
		ctx.fillRect(0, 0, width, height);
		ctx.globalCompositeOperation = "multiply";
		ctx.globalAlpha = .14;
		ctx.fillStyle = "#8d6240";
		ctx.fillRect(0, 0, width, height);
	} catch {}
	ctx.restore();
}
var hudInk = "#ebe4d6";
function hudText(ctx, text, x, y, size, align, font) {
	ctx.font = `${size}px ${font}`;
	ctx.textAlign = align;
	ctx.lineWidth = 3;
	ctx.strokeStyle = "rgba(8,6,4,0.7)";
	ctx.strokeText(text, x, y);
	ctx.fillStyle = hudInk;
	ctx.fillText(text, x, y);
}
function paintOverlay(ctx, sim) {
	hudInk = sim.look === "biplane" ? "#e4e4e2" : "#ebe4d6";
	const g = ctx.createRadialGradient(sim.w / 2, sim.h / 2, sim.w * .2, sim.w / 2, sim.h / 2, sim.w * .72);
	g.addColorStop(0, "rgba(0,0,0,0)");
	g.addColorStop(1, sim.look === "biplane" ? "rgba(0,0,0,0.55)" : sim.look === "single" ? "rgba(42,28,16,0.46)" : "rgba(0,0,0,0.38)");
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, sim.w, sim.h);
	paintFilmStock(ctx, sim.look, sim.time, sim.w, sim.h, sim.reduce);
	if (sim.flash > 0) {
		ctx.fillStyle = sim.look === "biplane" ? `rgba(255,255,255,${sim.flash * .28})` : `rgba(181,82,58,${sim.flash * .35})`;
		ctx.fillRect(0, 0, sim.w, sim.h);
	}
	if (sim.mode === "attract") return;
	const display = "'Oswald', 'Arial Narrow', sans-serif";
	const sans = "'Source Sans 3', 'Segoe UI', sans-serif";
	hudText(ctx, String(sim.score).padStart(6, "0"), 16, 28, 18, "left", display);
	hudText(ctx, sim.era === "biplane" ? "BIPLANE" : sim.era === "single" ? "SINGLE ENGINE" : "JET", 92, 28, 16, "left", display);
	const hpT = sim.player.maxHp > 0 ? Math.max(0, sim.player.hp / sim.player.maxHp) : 0;
	ctx.fillStyle = "rgba(0,0,0,0.45)";
	ctx.fillRect(16, 40, 120, 6);
	ctx.fillStyle = sim.look === "biplane" ? hpT < .35 ? "#f4f0e6" : "#c8c8c2" : hpT < .35 ? "#b5523a" : "#c6a15b";
	ctx.fillRect(16, 40, 120 * hpT, 6);
	const hurtLine = sim.mode === "fly" ? damageLine(sim) : "";
	if (hurtLine) hudText(ctx, hurtLine.toUpperCase(), 16, 62, 12, "left", sans);
	const guns = sim.guns.map((g) => g.weapon.name).join("  ·  ");
	if (guns) hudText(ctx, guns, 16, hurtLine ? 78 : 64, 12, "left", sans);
	const boss = sim.enemies.find((e) => e.boss && e.alive);
	if (boss) {
		hudText(ctx, (sim.bossName || BOSSES[sim.era].name).toUpperCase(), sim.w / 2, 86, 16, "center", display);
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
			if (engines.some((part) => part.alive)) hint = `Engines ${engines.filter((part) => part.alive).length}`;
			else if (hull?.sealed && hull.alive) hint = "Hull exposed";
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
		ctx.globalAlpha = Math.min(1, sim.banner.t);
		hudText(ctx, sim.banner.text.toUpperCase(), sim.w / 2, sim.h * .36, 28, "center", display);
		hudText(ctx, sim.banner.sub, sim.w / 2, sim.h * .36 + 22, 14, "center", sans);
		ctx.globalAlpha = 1;
	}
}
function useCanvasFilter() {
	if (typeof window === "undefined") return false;
	const narrow = window.innerWidth < 760;
	const coarse = window.matchMedia?.("(pointer: coarse)").matches;
	return !narrow && !coarse;
}
function applyGrade(ctx, era) {
	if (!useCanvasFilter()) return false;
	try {
		ctx.filter = grade(era);
		return true;
	} catch {
		return false;
	}
}
function clearGrade(ctx, applied) {
	if (!applied) return;
	try {
		ctx.filter = "none";
	} catch {}
}
/** Phone WebKit dies if ctx.filter is touched. `color` keeps the picture's shade and drops the hue. */
function gradeBlit(ctx, width, height) {
	ctx.save();
	try {
		ctx.globalCompositeOperation = "color";
		ctx.fillStyle = "#808080";
		ctx.fillRect(0, 0, width, height);
	} catch {}
	ctx.restore();
}
function draw(canvas, sim) {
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
function paintPreview(canvas, save, time) {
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
	drawCraft(ctx, sil, w / 2, h / 2 + 6, -Math.sin(time * 1.35) * .28, scale, "player", time, {
		bank: Math.sin(time * 1.35) * .95,
		wing: d.wings.shape,
		span: d.wings.span,
		engine: d.engine.look,
		livery: d.frame.livery,
		layout: frameLayout(d.frame),
		gunners: frameGunners(d.frame),
		turret: frameGunners(d.frame).includes("dorsal") ? Math.sin(time * .85) * (Math.PI / 2) : 0,
		profile: d.frame.profile ?? "classic",
		mono: save.loadout.era === "biplane"
	});
	clearGrade(ctx, graded);
	if (!graded && save.loadout.era === "biplane") gradeBlit(ctx, w, h);
	if (!graded && save.loadout.era === "single") colorFilmBlit(ctx, w, h);
	const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
	paintFilmStock(ctx, save.loadout.era, time, w, h, reduce);
}
function createAudio() {
	let ctx = null;
	let osc = null;
	let engineGain = null;
	let muted = false;
	let dead = false;
	let lastShot = 0;
	function ensure() {
		if (dead || ctx) return;
		const Ctx = window.AudioContext || window.webkitAudioContext;
		if (!Ctx) {
			dead = true;
			return;
		}
		ctx = new Ctx();
		osc = ctx.createOscillator();
		osc.type = "sawtooth";
		osc.frequency.value = 62;
		const filter = ctx.createBiquadFilter();
		filter.type = "lowpass";
		filter.frequency.value = 220;
		engineGain = ctx.createGain();
		engineGain.gain.value = 0;
		osc.connect(filter);
		filter.connect(engineGain);
		engineGain.connect(ctx.destination);
		osc.start();
	}
	function guard(run) {
		if (dead || muted) return;
		try {
			run();
		} catch {
			dead = true;
			ctx = null;
		}
	}
	function burst(freq, dur, type, gain, slide = 0) {
		if (!ctx || muted) return;
		const o = ctx.createOscillator();
		const g = ctx.createGain();
		o.type = type;
		o.frequency.setValueAtTime(freq, ctx.currentTime);
		if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
		g.gain.setValueAtTime(gain, ctx.currentTime);
		g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + dur);
		o.connect(g);
		g.connect(ctx.destination);
		o.start();
		o.stop(ctx.currentTime + dur + .02);
	}
	function noise(dur, gain, cutoff) {
		if (!ctx || muted) return;
		const n = Math.floor(ctx.sampleRate * dur);
		const buf = ctx.createBuffer(1, n, ctx.sampleRate);
		const data = buf.getChannelData(0);
		for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
		const src = ctx.createBufferSource();
		src.buffer = buf;
		const filter = ctx.createBiquadFilter();
		filter.type = "bandpass";
		filter.frequency.value = cutoff;
		const g = ctx.createGain();
		g.gain.value = gain;
		src.connect(filter);
		filter.connect(g);
		g.connect(ctx.destination);
		src.start();
	}
	return {
		resume() {
			guard(() => {
				ensure();
				if (ctx && ctx.state === "suspended") ctx.resume();
			});
		},
		setMuted(next) {
			muted = next;
			try {
				if (next && engineGain && ctx) engineGain.gain.setTargetAtTime(0, ctx.currentTime, .05);
			} catch {
				dead = true;
				ctx = null;
			}
		},
		engine(level, era) {
			guard(() => {
				if (!ctx || !engineGain || !osc) return;
				const base = era === "jet" ? 96 : era === "single" ? 74 : 58;
				const span = era === "jet" ? 90 : 36;
				engineGain.gain.setTargetAtTime(Math.max(0, level) * .028, ctx.currentTime, .12);
				osc.frequency.setTargetAtTime(base + level * span, ctx.currentTime, .12);
			});
		},
		shot(kind) {
			guard(() => {
				if (!ctx) return;
				const now = ctx.currentTime;
				if (now - lastShot < .045) return;
				lastShot = now;
				if (kind === "laser") burst(880, .05, "square", .03, -400);
				else if (kind === "lightning") burst(220, .12, "sawtooth", .04, 300);
				else if (kind === "rocket" || kind === "missile") noise(.18, .05, 400);
				else if (kind === "shotgun" || kind === "cannon") noise(.09, .06, 900);
				else if (kind === "rifle") burst(180, .07, "square", .04, -80);
				else noise(.04, .035, 1800);
			});
		},
		hit() {
			guard(() => burst(320, .05, "square", .03, -180));
		},
		boom(big) {
			guard(() => {
				noise(big ? .4 : .18, big ? .08 : .05, big ? 180 : 320);
				burst(big ? 70 : 110, big ? .3 : .14, "sine", big ? .06 : .03, -40);
			});
		},
		silence() {
			guard(() => {
				if (!ctx || !engineGain) return;
				engineGain.gain.setTargetAtTime(0, ctx.currentTime, .08);
			});
		}
	};
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var MAX = 2e5;
function parseSave(input) {
	if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("bad save");
	if (JSON.stringify(input).length > MAX) throw new Error("save too large");
	return sanitize(input);
}
var loadCloudSave = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("78a21480128bf73554467b33061f780d4bfc457bf78475043194fc60cf7a676e"));
var saveCloudSave = createServerFn({ method: "POST" }).validator(parseSave).middleware([authMiddleware]).handler(createSsrRpc("11cff954c271ff75d269b8f8dbeae43666f72efc8f0b727524423f699e4ff28b"));
var OWNER = "birds-of-prey-owner-v1";
var btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 font-stencil text-sm tracking-widest uppercase";
var primary = `${btn} bg-brass text-bg hover:opacity-90`;
var quiet = `${btn} border border-line bg-surface text-fg`;
function feel(maneuver) {
	if (maneuver >= 1.15) return "Quick";
	if (maneuver >= .95) return "Balanced";
	if (maneuver >= .8) return "Heavy";
	return "Sluggish";
}
function BirdsOfPrey() {
	const [save, setSave] = (0, import_react.useState)(() => sanitize(null));
	const [screen, setScreen] = (0, import_react.useState)("title");
	const [result, setResult] = (0, import_react.useState)(null);
	const [live, setLive] = (0, import_react.useState)("");
	const [book, setBook] = (0, import_react.useState)("wait");
	const [cloudNote, setCloudNote] = (0, import_react.useState)("");
	const canvasRef = (0, import_react.useRef)(null);
	const previewRef = (0, import_react.useRef)(null);
	const simRef = (0, import_react.useRef)(null);
	const saveRef = (0, import_react.useRef)(save);
	const screenRef = (0, import_react.useRef)(screen);
	const keysRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const audioRef = (0, import_react.useRef)(null);
	const onDebriefRef = (0, import_react.useRef)(() => {});
	const pendingFly = (0, import_react.useRef)(false);
	const pendingSource = (0, import_react.useRef)("contract");
	const cloudReady = (0, import_react.useRef)(false);
	const cloudTimer = (0, import_react.useRef)(0);
	const { user, isPending } = useCurrentUserState();
	saveRef.current = save;
	screenRef.current = screen;
	(0, import_react.useEffect)(() => {
		const loaded = loadSave();
		saveRef.current = loaded;
		setSave(loaded);
		const sim = createSim();
		sim.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		sim.ai = loaded.ai;
		sim.muted = loaded.muted;
		simRef.current = sim;
		const audio = createAudio();
		audio.setMuted(loaded.muted);
		audioRef.current = audio;
		sim.audio = audio;
		const canvas = canvasRef.current;
		if (!canvas) return;
		const resize = () => {
			const rect = canvas.getBoundingClientRect();
			sim.w = Math.max(1, rect.width);
			sim.h = Math.max(1, rect.height);
			const coarse = window.matchMedia("(pointer: coarse)").matches || rect.width < 760;
			sim.dpr = coarse ? 1 : Math.min(1.5, window.devicePixelRatio || 1);
			const nextW = Math.floor(sim.w * sim.dpr);
			const nextH = Math.floor(sim.h * sim.dpr);
			if (canvas.width !== nextW || canvas.height !== nextH) {
				canvas.width = nextW;
				canvas.height = nextH;
			}
		};
		resize();
		const observer = new ResizeObserver(resize);
		observer.observe(canvas);
		const keys = keysRef.current;
		const onDown = (event) => {
			keys.add(event.code);
			if ((sim.mode === "fly" || sim.mode === "pause") && (event.code.startsWith("Arrow") || event.code === "Space")) event.preventDefault();
			if (event.code === "Escape") {
				if (sim.mode === "fly") {
					sim.mode = "pause";
					setScreen("pause");
				} else if (sim.mode === "pause") {
					sim.mode = "fly";
					setScreen("fly");
				}
			}
		};
		const onUp = (event) => keys.delete(event.code);
		const onBlur = () => keys.clear();
		window.addEventListener("keydown", onDown);
		window.addEventListener("keyup", onUp);
		window.addEventListener("blur", onBlur);
		if (new URLSearchParams(window.location.search).has("qa")) window.__controlsTest = {
			getYaw: () => sim.player.yaw,
			getSpeed: () => sim.player.speed,
			getBank: () => sim.player.bank,
			setSteer: (v) => {
				sim.probeSteer = v;
			},
			setKeys: (codes) => {
				sim.probeKeys = codes.length ? codes.slice() : null;
			}
		};
		if (pendingFly.current) {
			pendingFly.current = false;
			beginSortie(sim, saveRef.current, pendingSource.current);
			setScreen("fly");
		}
		let raf = 0;
		let last = performance.now();
		let acc = 0;
		let hudAt = 0;
		const loop = (now) => {
			raf = requestAnimationFrame(loop);
			try {
				let dt = (now - last) / 1e3;
				last = now;
				if (dt > .1) dt = .1;
				if (dt < 0) dt = 0;
				acc += dt;
				let steps = 0;
				while (acc >= 1 / 60 && steps < 5) {
					step(sim, 1 / 60, keys);
					acc -= 1 / 60;
					steps += 1;
				}
				if (steps === 5) acc = 0;
				if (sim.mode === "debrief" && !sim.acked) {
					sim.acked = true;
					onDebriefRef.current(sim.bossState === "dead");
				}
				if (screenRef.current === "hangar") {
					const preview = previewRef.current;
					if (preview) paintPreview(preview, saveRef.current, sim.time);
				} else draw(canvas, sim);
				if (sim.mode === "fly" && now - hudAt > 500) {
					hudAt = now;
					const line = damageLine(sim);
					setLive(`Score ${Math.floor(sim.score)}. Armor ${Math.max(0, Math.ceil(sim.player.hp))}.${line ? ` ${line}.` : ""}`);
				}
			} catch (err) {
				const msg = err instanceof Error ? `${err.message}\n${err.stack ?? ""}` : String(err);
				const box = window;
				if (box.__bopFault !== msg) {
					box.__bopFault = msg;
					console.error(err);
				}
			}
		};
		try {
			draw(canvas, sim);
		} catch (err) {
			const msg = err instanceof Error ? `${err.message}\n${err.stack ?? ""}` : String(err);
			const box = window;
			box.__bopFault = msg;
			console.error(err);
		}
		raf = requestAnimationFrame(loop);
		return () => {
			cancelAnimationFrame(raf);
			observer.disconnect();
			window.removeEventListener("keydown", onDown);
			window.removeEventListener("keyup", onUp);
			window.removeEventListener("blur", onBlur);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		return onPersist((next) => {
			if (!cloudReady.current) return;
			window.clearTimeout(cloudTimer.current);
			cloudTimer.current = window.setTimeout(() => {
				saveCloudSave({ data: next }).catch(() => {
					setCloudNote("The book did not leave this device. It will try again on the next change.");
				});
			}, 500);
		});
	}, []);
	(0, import_react.useEffect)(() => {
		if (isPending || !user) return;
		let cancel = false;
		cloudReady.current = false;
		const id = user.id;
		(async () => {
			try {
				const remote = await loadCloudSave();
				if (cancel) return;
				const owner = localStorage.getItem(OWNER);
				if (remote) adopt(remote);
				else if (!owner || owner === id) await saveCloudSave({ data: saveRef.current });
				else adopt(sanitize(null));
				localStorage.setItem(OWNER, id);
				if (cancel) return;
				cloudReady.current = true;
				setCloudNote("");
				setBook("open");
			} catch {
				if (cancel) return;
				cloudReady.current = false;
				setCloudNote("The book could not be reached. This device will keep the sortie until it can.");
				setBook("open");
			}
		})();
		return () => {
			cancel = true;
			cloudReady.current = false;
			window.clearTimeout(cloudTimer.current);
		};
	}, [isPending, user?.id]);
	function adopt(next) {
		persist(next);
		saveRef.current = next;
		setSave(next);
		const sim = simRef.current;
		if (sim) {
			sim.ai = next.ai;
			sim.muted = next.muted;
		}
		audioRef.current?.setMuted(next.muted);
	}
	onDebriefRef.current = (victory) => {
		const sim = simRef.current;
		const current = saveRef.current;
		if (!sim) return;
		const sortie = settle(current, victory, Math.floor(sim.score), sim.era, sim.contractId, sim.territoryId);
		const next = loadSave();
		saveRef.current = next;
		setSave(next);
		setResult(sortie);
		setScreen("debrief");
	};
	function commit(next) {
		saveRef.current = next;
		setSave(next);
		const sim = simRef.current;
		if (sim) {
			sim.ai = next.ai;
			sim.muted = next.muted;
		}
		audioRef.current?.setMuted(next.muted);
	}
	function fly(current = saveRef.current, source = "contract") {
		audioRef.current?.resume();
		audioRef.current?.setMuted(current.muted);
		const next = clearFresh(current);
		commit(next);
		const sim = simRef.current;
		if (!sim) {
			pendingFly.current = true;
			pendingSource.current = source;
			return;
		}
		beginSortie(sim, next, source);
		setScreen("fly");
	}
	function openHangar() {
		const sim = simRef.current;
		if (sim) enterAttract(sim);
		setScreen("hangar");
	}
	function openContracts() {
		const sim = simRef.current;
		if (sim) enterAttract(sim);
		setScreen("contracts");
	}
	function openWar() {
		const sim = simRef.current;
		if (sim) enterAttract(sim);
		setScreen("war");
	}
	function flyContract(current = saveRef.current) {
		const contract = getContract(current.contract);
		fly(contract && current.loadout.era !== contract.era ? setEra(current, contract.era) : current);
	}
	function backToTitle() {
		const sim = simRef.current;
		if (sim) enterAttract(sim);
		setScreen("title");
	}
	function toggleMute() {
		const next = {
			...saveRef.current,
			muted: !saveRef.current.muted
		};
		persist(next);
		commit(next);
	}
	const d = derive(save);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 overflow-hidden bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: canvasRef,
				className: "absolute inset-0 z-0 h-full w-full touch-none",
				"aria-hidden": true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sr-only",
				"aria-live": "polite",
				children: live
			}),
			book === "wait" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 z-30 grid place-items-center bg-bg",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-stencil text-sm tracking-widest text-brass",
					children: "Opening the book"
				})
			}),
			screen === "title" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Title, {
				save,
				cloudNote,
				onWar: openWar,
				onContracts: openContracts,
				onHangar: openHangar,
				onMute: toggleMute
			}),
			screen === "hangar" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hangar, {
				save,
				previewRef,
				onChange: commit,
				onWar: openWar,
				onContracts: openContracts,
				onBack: backToTitle
			}),
			screen === "war" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WarMap, {
				save,
				onChange: commit,
				onFly: () => fly(saveRef.current, "war"),
				onHangar: openHangar,
				onBack: backToTitle
			}),
			screen === "contracts" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Contracts, {
				save,
				onChange: commit,
				onFly: flyContract,
				onHangar: openHangar,
				onBack: backToTitle
			}),
			screen === "fly" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlyChrome, {
				save,
				onPause: () => {
					const sim = simRef.current;
					if (!sim) return;
					sim.mode = "pause";
					setScreen("pause");
				},
				onMute: toggleMute
			}),
			screen === "pause" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Overlay, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-stencil text-xs tracking-widest text-brass",
					children: "Hold"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-stencil text-4xl tracking-wide",
					children: "Paused"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted",
					children: "The sight stays caged until you fly."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-col gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: primary,
						onClick: () => {
							const sim = simRef.current;
							if (sim) sim.mode = "fly";
							setScreen("fly");
						},
						children: "Resume"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: quiet,
						onClick: backToTitle,
						children: "Abort sortie"
					})]
				})
			] }),
			screen === "debrief" && result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Overlay, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-stencil text-xs tracking-widest text-brass",
					children: result.victory ? result.contractBoss ? `${result.bossName || "Objective"} down` : "Paid" : "Return to field"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-stencil text-4xl tracking-wide",
					children: result.victory ? result.contractBoss ? "Sortie complete" : result.ground ? "Patrol filled" : "Contract filled" : "Shot down"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-muted",
					children: [
						result.contractName ? `${result.contractName}. ` : "",
						"Score ",
						result.score.toLocaleString(),
						" · Salvage +",
						result.salvage,
						" · Best ",
						save.best.toLocaleString()
					]
				}),
				result.notes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 space-y-1 text-left text-sm",
					children: result.notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "border-t border-line py-2",
						children: note
					}, note))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-col gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: primary,
							onClick: () => fly(save, result.ground ? "war" : "contract"),
							children: result.ground ? "Same ground" : "Same contract"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: quiet,
							onClick: openWar,
							children: "War map"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: quiet,
							onClick: openContracts,
							children: "Contract board"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: quiet,
							onClick: openHangar,
							children: "Hangar"
						})
					]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "sr-only",
				children: [
					d.frame.name,
					" maneuver ",
					d.maneuver.toFixed(2)
				]
			})
		]
	});
}
function Title({ save, cloudNote, onWar, onContracts, onHangar, onMute }) {
	const ground = getTerritory(save.territory) ?? TERRITORIES[0];
	const mark = save.grounds[ground.id] ?? {
		patrols: 0,
		boss: false
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute inset-0 z-20 flex flex-col justify-end",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-0 bottom-0 h-[78%] bg-gradient-to-t from-bg via-bg/80 to-transparent" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto flex w-full max-w-md flex-col gap-4 px-5 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "min-w-0 [&_span.font-medium]:block [&_span.font-medium]:max-w-40 [&_span.font-medium]:truncate",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "grid h-11 w-11 shrink-0 place-items-center rounded-md border border-line bg-surface text-fg",
						onClick: onMute,
						"aria-label": save.muted ? "Unmute" : "Mute",
						children: save.muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "size-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-stencil text-xs tracking-widest text-brass",
						children: "European theater"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 font-stencil text-5xl leading-none tracking-wide sm:text-6xl",
						children: "Birds of Prey"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-sm text-base leading-relaxed text-muted",
						children: "Pick the airframe, then pick the ground. The book stays with this account."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `${primary} w-full`,
					onClick: onWar,
					children: "War map"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: `${quiet} flex-1`,
						onClick: onHangar,
						children: "Hangar"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: `${quiet} flex-1`,
						onClick: onContracts,
						children: "Contracts"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted",
					children: [
						"On the map: ",
						ground.name,
						". ",
						warStatus(ground, mark),
						". Career score ",
						save.total.toLocaleString(),
						".",
						save.best > 0 ? ` Best ${save.best.toLocaleString()}.` : "",
						cloudNote ? ` ${cloudNote}` : ""
					]
				})
			]
		})]
	});
}
function WarMap({ save, onChange, onFly, onHangar, onBack }) {
	const selected = getTerritory(save.territory) ?? TERRITORIES[0];
	const mark = save.grounds[selected.id] ?? {
		patrols: 0,
		boss: false
	};
	const orders = warOrders(selected, mark);
	const armed = derive(save).guns.length > 0;
	const flyLabel = !armed ? "Mount a gun" : orders.boss ? `Fly ${selected.bossName}` : mark.boss ? `Fly ${selected.name}` : `Patrol ${mark.patrols + 1} of ${selected.defense}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute inset-0 z-20 flex flex-col bg-bg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between gap-3 border-b border-line px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "min-h-11 text-sm text-muted",
						onClick: onBack,
						children: "Back"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-stencil text-xl tracking-widest",
						children: "War map"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "min-h-11 text-sm text-brass",
						onClick: onHangar,
						children: "Hangar"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-h-0 flex-1 overflow-y-auto px-4 py-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-3xl flex-col gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-relaxed text-muted",
						children: "Britain to the desert, by way of France, Germany, and the east. A ground is one terrain, or a pair that belongs together. An airfield sends aircraft. Bare ground sends flak. Higher defense means more patrols, and a harder answer, before the objective opens."
					}), FRONTS.map((front) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "flex flex-col gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-stencil text-sm tracking-widest text-brass",
							children: front
						}), TERRITORIES.filter((t) => t.front === front).map((t) => {
							const row = save.grounds[t.id] ?? {
								patrols: 0,
								boss: false
							};
							const on = t.id === selected.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								"aria-pressed": on,
								onClick: () => onChange(selectTerritory(save, t.id)),
								className: `rounded-md border px-3 py-3 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-baseline justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium",
											children: t.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs tracking-wide text-brass uppercase",
											children: warStatus(t, row)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "mt-1 block text-sm text-muted",
										children: [
											terrainLabel(t),
											" · defense ",
											t.defense
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "mt-1 block text-xs text-muted",
										children: [
											threatLabel(t),
											" · ",
											t.bossName
										]
									})
								]
							}, t.id);
						})]
					}, front))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-t border-line bg-surface px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mb-2 text-sm text-muted",
					children: [
						selected.blurb,
						" ",
						threatLabel(selected),
						"."
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `${primary} w-full`,
					disabled: !armed,
					onClick: onFly,
					children: flyLabel
				})]
			})
		]
	});
}
function Contracts({ save, onChange, onFly, onHangar, onBack }) {
	const selected = getContract(save.contract) ?? CONTRACTS[0];
	const [era, setEraTab] = (0, import_react.useState)(selected.era);
	const jobs = CONTRACTS.filter((job) => job.era === era);
	const open = contractOpen(save, selected.id);
	const armed = derive(save).guns.length > 0 || selected.era !== save.loadout.era;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute inset-0 z-20 flex flex-col bg-bg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between gap-3 border-b border-line px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "min-h-11 text-sm text-muted",
						onClick: onBack,
						children: "Back"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-stencil text-xl tracking-widest",
						children: "Mercenaries"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "min-h-11 text-sm text-brass",
						onClick: onHangar,
						children: "Hangar"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-h-0 flex-1 overflow-y-auto px-4 py-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-3xl flex-col gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm leading-relaxed text-muted",
							children: "Take the job you want. Patrols pay when the clock runs out. Named contracts end on the ace. A mismatched era switches the hangar when you launch."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-3 gap-2",
							children: ERA_ORDER.map((id) => {
								const unlocked = eraUnlocked(save, id);
								const on = era === id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									disabled: !unlocked,
									"aria-pressed": on,
									onClick: () => setEraTab(id),
									className: `min-h-11 rounded-md border px-2 py-2 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"} ${unlocked ? "" : "opacity-60"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-stencil text-sm tracking-wide",
										children: ERA_META[id].label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-xs text-muted",
										children: unlocked ? "Open book" : "Locked"
									})]
								}, id);
							})
						}),
						jobs.map((job) => {
							const available = contractOpen(save, job.id);
							const on = save.contract === job.id;
							const paid = save.done.includes(job.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								disabled: !available,
								"aria-pressed": on,
								onClick: () => onChange(setContract(save, job.id)),
								className: `rounded-md border px-3 py-3 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"} ${available ? "" : "opacity-60"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-baseline justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-medium",
											children: [!available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
												className: "mr-1 inline size-3.5",
												"aria-hidden": true
											}), job.name]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs tracking-wide text-brass uppercase",
											children: paid ? "Paid" : job.setpiece ? "Boss" : job.boss ? "Ace" : "Patrol"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block text-sm text-muted",
										children: available ? job.brief : unlockLabel(job.unlock)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "mt-2 block text-xs text-muted",
										children: [
											job.client,
											" · ",
											THEME_NAME[job.theme],
											" · ",
											job.payoff,
											" salv.",
											job.boss ? " · boss" : ` · ${job.clock}s`
										]
									})
								]
							}, job.id);
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-t border-line bg-surface px-4 py-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `${primary} w-full`,
					disabled: !open || !armed,
					onClick: () => onFly(save),
					children: !open ? "Locked" : !armed ? "Mount a gun" : `Fly ${selected.name}`
				})
			})
		]
	});
}
function Hangar({ save, previewRef, onChange, onWar, onContracts, onBack }) {
	const d = derive(save);
	const era = save.loadout.era;
	const frame = getFrame(save.loadout.frame);
	const mounted = [...new Set(d.guns.map((g) => g.weapon.id))];
	const canFly = d.guns.length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute inset-0 z-20 flex flex-col bg-bg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between gap-3 border-b border-line px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "min-h-11 text-sm text-muted",
						onClick: onBack,
						children: "Back"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-stencil text-xl tracking-widest",
						children: "The hangar"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "min-w-16 text-right text-sm text-brass",
						children: [save.salvage, " salv."]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hangar min-h-0 flex-1 overflow-y-auto px-4 py-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-3xl flex-col gap-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-3 gap-2",
							children: ERA_ORDER.map((id) => {
								const open = eraUnlocked(save, id);
								const on = era === id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									disabled: !open,
									"aria-pressed": on,
									onClick: () => onChange(setEra(save, id)),
									className: `min-h-11 rounded-md border px-2 py-2 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"} ${open ? "" : "opacity-60"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-stencil text-sm tracking-wide",
										children: ERA_META[id].label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-xs text-muted",
										children: open ? ERA_META[id].plate : "Locked"
									})]
								}, id);
							})
						}),
						!eraUnlocked(save, era) ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: ERA_META[era].look
						}),
						ERA_ORDER.filter((id) => !eraUnlocked(save, id)).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								ERA_META[id].label,
								": ",
								eraGateLabel(id)
							]
						}, id)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
							ref: previewRef,
							className: "h-40 w-full rounded-md border border-line bg-surface"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Maneuver",
									value: feel(d.maneuver),
									detail: d.maneuver.toFixed(2)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Speed",
									value: d.speed.toFixed(2),
									detail: "Airframe"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Armor",
									value: String(d.hp),
									detail: frame?.material ?? ""
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm leading-relaxed text-muted",
							children: "Fighters carry one hull and one engine. Twin interceptors are a biplane Lightning: a boom hull and a tail for each motor, cockpit pod in the middle. Four-engine ships keep the center hull and hang a nacelle on every engine, the DH.86 and NC-4 way. Turrets traverse. Fixed guns stay on the nose line. Wings and engines still change the planform, the pull, and how hard the pilot banks."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picker, {
							label: "Frame",
							items: listFor(FRAMES, era).map((item) => ({
								id: item.id,
								name: item.name,
								detail: item.era === "biplane" ? `${airframeLabel(item)} · ${PROFILE_WORD[item.profile ?? "classic"]} · ${LIVERY_SHADE[item.livery]}` : `${airframeLabel(item)} · ${item.size}`,
								unlock: item.unlock,
								fresh: save.fresh.includes(item.id)
							})),
							selected: save.loadout.frame,
							save,
							onPick: (id) => onChange(setPart(save, "frame", id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picker, {
							label: "Wings",
							items: listFor(WINGS, era).map((item) => ({
								id: item.id,
								name: item.name,
								detail: item.blurb,
								unlock: item.unlock,
								fresh: save.fresh.includes(item.id)
							})),
							selected: save.loadout.wings,
							save,
							onPick: (id) => onChange(setPart(save, "wings", id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picker, {
							label: "Engine",
							items: listFor(ENGINES, era).map((item) => ({
								id: item.id,
								name: item.name,
								detail: item.blurb,
								unlock: item.unlock,
								fresh: save.fresh.includes(item.id)
							})),
							selected: save.loadout.engine,
							save,
							onPick: (id) => onChange(setPart(save, "engine", id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-stencil tracking-widest",
								children: "Hardpoints"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "min-h-11 text-sm text-brass",
								onClick: () => onChange(autofit(save)),
								children: "Auto-fit"
							})]
						}),
						frame?.hardpoints.map((hp) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardpointRow, {
							hp,
							era,
							save,
							onChange
						}, hp.id)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-stencil tracking-widest",
							children: "Armory"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Armory, {
							save,
							era,
							mounted,
							onChange
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-t border-line bg-surface px-4 py-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-3xl gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: `${primary} flex-1`,
						disabled: !canFly,
						onClick: onWar,
						children: canFly ? "War map" : "Mount a gun"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: `${quiet} flex-1`,
						disabled: !canFly,
						onClick: onContracts,
						children: "Contracts"
					})]
				})
			})
		]
	});
}
function Armory({ save, era, mounted, onChange }) {
	const owned = listFor(WEAPONS, era).filter((weapon) => owns(save, weapon.id) && partUnlocked(save, weapon.unlock));
	const locked = listFor(WEAPONS, era).length - owned.length;
	const [held, setHeld] = (0, import_react.useState)(mounted[0] ?? null);
	const pick = owned.some((weapon) => weapon.id === held) ? held : mounted[0] ?? owned[0]?.id ?? null;
	const weapon = pick ? getWeapon(pick) : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-relaxed text-muted",
				children: "Ranks stack on the gun you already own. One fitting sits on it, and that fitting is a trade. Salvage from contracts pays the shop."
			}),
			owned.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No guns issued for this era yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2 overflow-x-auto pb-1",
				children: owned.map((item) => {
					const on = item.id === pick;
					const level = weaponLevel(save, item.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						"aria-pressed": on,
						onClick: () => setHeld(item.id),
						className: `w-36 shrink-0 rounded-md border px-3 py-2 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm",
							children: item.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block text-xs text-muted",
							children: [
								"Mk ",
								level + 1,
								mounted.includes(item.id) ? " · mounted" : ""
							]
						})]
					}, item.id);
				})
			}),
			weapon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeaponCard, {
				save,
				weaponId: weapon.id,
				onWing: mounted.includes(weapon.id),
				onChange
			}),
			locked > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					locked,
					" more ",
					locked === 1 ? "gun is" : "guns are",
					" still in the crate."
				]
			})
		]
	});
}
function WeaponCard({ save, weaponId, onWing, onChange }) {
	const weapon = getWeapon(weaponId);
	if (!weapon) return null;
	const level = weaponLevel(save, weaponId);
	const fitted = fittedAddon(save, weaponId);
	const live = resolveWeapon(weapon, level, fitted);
	const rank = currentRank(weapon.kind, level);
	const upcoming = nextRank(weapon.kind, level);
	const cost = upgradeCost(level);
	const topped = level >= 4;
	const addons = ADDONS[weapon.kind];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-md border border-line bg-surface px-3 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: weapon.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							KIND_WORD[weapon.kind],
							" · Mk ",
							level + 1,
							" ",
							rank.name,
							onWing ? " · mounted" : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm",
						children: weaponStats(live)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: rank.line
					}),
					upcoming && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted",
						children: [
							"Next, ",
							upcoming.name,
							". ",
							upcoming.line
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: `${quiet} shrink-0 disabled:opacity-50`,
				disabled: topped || save.salvage < cost,
				onClick: () => onChange(upgradeWeapon(save, weaponId)),
				children: topped ? "Topped" : `Raise ${cost}`
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				"aria-pressed": fitted == null,
				onClick: () => onChange(fitAddon(save, weaponId, null)),
				className: `min-h-11 rounded-md border px-3 py-2 text-left text-sm ${fitted == null ? "border-brass bg-surface-2" : "border-line bg-bg"}`,
				children: "Bare"
			}), addons.map((addon) => {
				const owned = addonOwned(save, weaponId, addon.id);
				const on = fitted === addon.id;
				const afford = save.salvage >= addon.cost;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					"aria-pressed": on,
					disabled: !owned && !afford,
					onClick: () => onChange(owned ? fitAddon(save, weaponId, addon.id) : buyAddon(save, weaponId, addon.id)),
					className: `min-h-11 max-w-full rounded-md border px-3 py-2 text-left disabled:opacity-50 ${on ? "border-brass bg-surface-2" : "border-line bg-bg"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block text-sm",
						children: [addon.name, on ? " · fitted" : owned ? " · owned" : ` · ${addon.cost}`]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs text-muted",
						children: addon.line
					})]
				}, addon.id);
			})]
		})]
	});
}
function Stat({ label, value, detail }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-md border border-line bg-surface px-2 py-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs tracking-wide text-muted uppercase",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-stencil text-lg",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "truncate text-xs text-muted",
				children: detail
			})
		]
	});
}
function Picker({ label, items, selected, save, onPick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
		className: "mb-2 font-stencil tracking-widest",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex gap-2 overflow-x-auto pb-1",
		children: items.map((item) => {
			const open = owns(save, item.id) && partUnlocked(save, item.unlock);
			const on = selected === item.id;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				disabled: !open,
				"aria-pressed": on,
				onClick: () => onPick(item.id),
				className: `w-40 shrink-0 rounded-md border px-3 py-3 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"} ${open ? "" : "opacity-60"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-1 font-medium",
					children: [
						!open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
							className: "size-3.5",
							"aria-hidden": true
						}),
						item.name,
						item.fresh && open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-brass",
							children: "New"
						}) : null
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-1 block text-xs text-muted",
					children: open ? item.detail : unlockLabel(item.unlock)
				})]
			}, item.id);
		})
	})] });
}
function HardpointRow({ hp, era, save, onChange }) {
	const current = save.loadout.mounts[hp.id] ?? null;
	const options = listFor(WEAPONS, era);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-2 flex items-baseline justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
			className: "font-medium",
			children: hp.name
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "text-xs tracking-wide text-muted uppercase",
			children: [
				CALIBER_WORD[hp.max],
				" max",
				hp.id === "dorsal" ? " · side to rear" : hp.role === "turret" ? " · traverses" : ""
			]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex gap-2 overflow-x-auto pb-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			"aria-pressed": current == null,
			onClick: () => onChange(setMount(save, hp.id, null)),
			className: `shrink-0 rounded-md border px-3 py-2 text-left text-sm ${current == null ? "border-brass bg-surface-2" : "border-line bg-surface"}`,
			children: "Empty"
		}), options.map((weapon) => {
			const owned = owns(save, weapon.id) && partUnlocked(save, weapon.unlock);
			const fit = fitsCaliber(weapon.caliber, hp.max);
			const on = current === weapon.id;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				disabled: !owned || !fit,
				"aria-pressed": on,
				onClick: () => onChange(setMount(save, hp.id, weapon.id)),
				className: `w-36 shrink-0 rounded-md border px-3 py-2 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"} ${owned && fit ? "" : "opacity-50"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-sm",
					children: weapon.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-xs text-muted",
					children: !fit ? `Needs ${weapon.caliber}` : !owned ? unlockLabel(weapon.unlock) : weapon.blurb
				})]
			}, weapon.id);
		})]
	})] });
}
function FlyChrome({ save, onPause, onMute }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-end gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			className: "pointer-events-auto grid h-11 w-11 place-items-center rounded-md border border-line bg-surface/90 text-fg",
			onClick: onMute,
			"aria-label": save.muted ? "Unmute" : "Mute",
			children: save.muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "size-5" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			className: "pointer-events-auto grid h-11 w-11 place-items-center rounded-md border border-line bg-surface/90 text-fg",
			onClick: onPause,
			"aria-label": "Pause",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-5" })
		})]
	});
}
function Overlay({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "absolute inset-0 z-20 flex items-end justify-center bg-bg/55 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "w-full max-w-md rounded-lg border border-line bg-surface px-5 py-5 text-center",
			children
		})
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 bg-bg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
			fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInScreen, {}),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BirdsOfPrey, {})
		})
	});
}
//#endregion
export { Home as component };
