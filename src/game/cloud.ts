import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { sanitize, type Save } from "./store";

const MAX = 200_000;

function parseSave(input: unknown): Save {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("bad save");
  const text = JSON.stringify(input);
  if (text.length > MAX) throw new Error("save too large");
  return sanitize(input as Partial<Save>);
}

export const loadCloudSave = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<Save | null> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ payload: string }>`
      select payload from pilot_saves where user_id = ${context.userId}
    `;
    const raw = rows[0]?.payload;
    if (!raw) return null;
    try {
      return parseSave(JSON.parse(raw) as unknown);
    } catch {
      return null;
    }
  });

export const saveCloudSave = createServerFn({ method: "POST" })
  .validator(parseSave)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const payload = JSON.stringify(data);
    await sql`
      insert into pilot_saves (user_id, payload, updated_at)
      values (${context.userId}, ${payload}, now())
      on conflict (user_id) do update
      set payload = excluded.payload, updated_at = now()
    `;
    return { ok: true as const };
  });
