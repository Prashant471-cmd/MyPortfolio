import { drizzle, type DrizzleD1Database } from "drizzle-orm/d1";
import { getD1Binding } from "@/lib/cf-env";
import * as schema from "./schema";

export type AppDb = DrizzleD1Database<typeof schema>;

/**
 * Returns a Drizzle D1 handle bound to the current Worker invocation's `DB` binding.
 * Never caches binding objects at module scope across requests.
 */
export async function getDb(): Promise<AppDb> {
  return drizzle(getD1Binding(), { schema });
}
