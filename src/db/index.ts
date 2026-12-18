import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// One pool per process: Next bundles server code into several chunks (and reloads it in dev),
// each of which would otherwise create its own pool.
const g = globalThis as unknown as { pg?: ReturnType<typeof postgres> };
// fetch_types off: no custom array types are used, and the PGlite dev server (npm run db:local) breaks on that lookup.
const client = g.pg ?? postgres(process.env.DATABASE_URL!, { max: Number(process.env.DB_POOL_MAX ?? 10), fetch_types: false });
g.pg = client;

export const db = drizzle(client, { schema });
