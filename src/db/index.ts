import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { Pool } from "pg";
import { PGlite } from "@electric-sql/pglite";
import * as schema from "./schema";

export type AppDb = NodePgDatabase<typeof schema>;

type DbState = {
  db: AppDb;
  kind: "pg" | "pglite";
  ready: Promise<void>;
  close: () => Promise<void>;
  execSql: (sqlText: string) => Promise<void>;
};

const globalForDb = globalThis as unknown as { __portfolioDbState?: DbState };

function getDatabaseUrl(): string {
  return process.env.DATABASE_URL?.trim() || "pglite://.local-data/pg";
}

function getMigrationSql(): string {
  const migrationPath = path.resolve(process.cwd(), "drizzle", "0001_init.sql");
  const raw = readFileSync(migrationPath, "utf8");
  // PGlite ships pgcrypto behavior natively via gen_random_uuid() in PG13+, strip CREATE EXTENSION if needed
  return raw;
}

function createDbState(url: string): DbState {
  if (url.startsWith("pglite://") || url === ":memory:") {
    const isMemory = url === ":memory:";
    let dataDir: string | undefined;
    if (!isMemory) {
      const rel = url.replace("pglite://", "");
      dataDir = path.resolve(process.cwd(), rel);
      mkdirSync(dataDir, { recursive: true });
    }
    const client = isMemory ? new PGlite() : new PGlite(dataDir);
    const db = drizzlePglite(client, { schema }) as unknown as AppDb;

    const ready = (async () => {
      await client.waitReady;
      // Ensure schema exists automatically for local zero-config dev & memory tests
      const sql = getMigrationSql().replace(/CREATE EXTENSION IF NOT EXISTS pgcrypto;\s*/gi, "");
      await client.exec(sql);
    })();

    return {
      db,
      kind: "pglite",
      ready,
      close: async () => {
        await client.close();
      },
      execSql: async (sqlText: string) => {
        await client.exec(sqlText);
      },
    };
  }

  const pool = new Pool({
    connectionString: url,
    max: process.env.NODE_ENV === "production" ? 5 : 10,
    ssl:
      url.includes("localhost") || url.includes("127.0.0.1") || url.includes("sslmode=disable")
        ? undefined
        : { rejectUnauthorized: true },
  });
  const db = drizzlePg(pool, { schema });

  return {
    db,
    kind: "pg",
    ready: Promise.resolve(),
    close: async () => {
      await pool.end();
    },
    execSql: async (sqlText: string) => {
      await pool.query(sqlText);
    },
  };
}

export function getDbState(): DbState {
  if (!globalForDb.__portfolioDbState) {
    globalForDb.__portfolioDbState = createDbState(getDatabaseUrl());
  }
  return globalForDb.__portfolioDbState;
}

export async function getDb(): Promise<AppDb> {
  const state = getDbState();
  await state.ready;
  return state.db;
}

/** Test helper: swap DB instance to an isolated in-memory PGlite database */
export async function resetDbForTests(url = ":memory:"): Promise<AppDb> {
  if (globalForDb.__portfolioDbState) {
    await globalForDb.__portfolioDbState.close().catch(() => {});
  }
  const state = createDbState(url);
  globalForDb.__portfolioDbState = state;
  await state.ready;
  return state.db;
}
