import { i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { K as sanitize, y as authMiddleware } from "./store-vUFrsH0Q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/cloud-HhpoafM8.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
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
var loadCloudSave_createServerFn_handler = createServerRpc({
	id: "78a21480128bf73554467b33061f780d4bfc457bf78475043194fc60cf7a676e",
	name: "loadCloudSave",
	filename: "src/game/cloud.ts"
}, (opts) => loadCloudSave.__executeServer(opts));
var loadCloudSave = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(loadCloudSave_createServerFn_handler, async ({ context }) => {
	const { getSql } = await import("./db-DJraP1vR.mjs").then((n) => n.t).then((n) => n.t);
	const raw = (await (await getSql())`
      select payload from pilot_saves where user_id = ${context.userId}
    `)[0]?.payload;
	if (!raw) return null;
	try {
		return parseSave(JSON.parse(raw));
	} catch {
		return null;
	}
});
var saveCloudSave_createServerFn_handler = createServerRpc({
	id: "11cff954c271ff75d269b8f8dbeae43666f72efc8f0b727524423f699e4ff28b",
	name: "saveCloudSave",
	filename: "src/game/cloud.ts"
}, (opts) => saveCloudSave.__executeServer(opts));
var saveCloudSave = createServerFn({ method: "POST" }).validator(parseSave).middleware([authMiddleware]).handler(saveCloudSave_createServerFn_handler, async ({ context, data }) => {
	const { getSql } = await import("./db-DJraP1vR.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const payload = JSON.stringify(data);
	await sql`
      insert into pilot_saves (user_id, payload, updated_at)
      values (${context.userId}, ${payload}, now())
      on conflict (user_id) do update
      set payload = excluded.payload, updated_at = now()
    `;
	return { ok: true };
});
//#endregion
export { loadCloudSave_createServerFn_handler, saveCloudSave_createServerFn_handler };
