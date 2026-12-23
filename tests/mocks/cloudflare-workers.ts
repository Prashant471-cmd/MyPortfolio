import { DatabaseSync, type SQLInputValue } from "node:sqlite";

interface SqlResult<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: {
    duration: number;
    changes: number;
    last_row_id: number;
  };
}

function normalizeParam(p: unknown): SQLInputValue {
  if (p === undefined || p === null) return null;
  if (typeof p === "boolean") return p ? 1 : 0;
  if (p instanceof Date) return p.getTime();
  if (
    typeof p === "string" ||
    typeof p === "number" ||
    typeof p === "bigint" ||
    p instanceof Uint8Array
  ) {
    return p;
  }
  return JSON.stringify(p);
}

class MockD1PreparedStatement {
  private bound: SQLInputValue[] = [];

  constructor(
    private readonly sqlite: DatabaseSync,
    private readonly query: string
  ) {}

  bind(...values: unknown[]): MockD1PreparedStatement {
    const next = new MockD1PreparedStatement(this.sqlite, this.query);
    next.bound = values.map(normalizeParam);
    return next;
  }

  private executeAll(): SqlResult {
    const stmt = this.sqlite.prepare(this.query);
    const trimmed = this.query.trimStart().toUpperCase();
    const isSelect =
      trimmed.startsWith("SELECT") ||
      trimmed.startsWith("PRAGMA") ||
      trimmed.startsWith("WITH") ||
      /\bRETURNING\b/i.test(this.query);

    if (isSelect) {
      const rows = stmt.all(...this.bound) as Array<Record<string, unknown>>;
      return {
        results: rows.map((r) => ({ ...r })),
        success: true,
        meta: { duration: 0, changes: 0, last_row_id: 0 },
      };
    }

    const res = stmt.run(...this.bound);
    return {
      results: [],
      success: true,
      meta: {
        duration: 0,
        changes: Number(res.changes ?? 0),
        last_row_id: Number(res.lastInsertRowid ?? 0),
      },
    };
  }

  async all<T = Record<string, unknown>>(): Promise<SqlResult<T>> {
    return this.executeAll() as SqlResult<T>;
  }

  async run(): Promise<SqlResult> {
    return this.executeAll();
  }

  async first<T = unknown>(colName?: string): Promise<T | null> {
    const { results } = this.executeAll();
    if (results.length === 0) return null;
    if (colName) return (results[0][colName] ?? null) as T | null;
    return results[0] as T;
  }

  async raw<T = unknown[]>(options?: { columnNames?: boolean }): Promise<T[]> {
    const stmt = this.sqlite.prepare(this.query);
    const rows = stmt.all(...this.bound) as Array<Record<string, unknown>>;
    if (rows.length === 0) return [];
    const cols = Object.keys(rows[0]);
    const values = rows.map((r) => cols.map((c) => r[c]));
    if (options?.columnNames) {
      return [cols, ...values] as T[];
    }
    return values as T[];
  }

  /** Synchronous helper used by batch() */
  _execSync(): SqlResult {
    return this.executeAll();
  }
}

export class MockD1Database {
  readonly sqlite: DatabaseSync;

  constructor(filename = ":memory:") {
    this.sqlite = new DatabaseSync(filename);
    this.sqlite.exec("PRAGMA foreign_keys = ON;");
  }

  prepare(query: string): MockD1PreparedStatement {
    return new MockD1PreparedStatement(this.sqlite, query);
  }

  async exec(query: string): Promise<{ count: number; duration: number }> {
    this.sqlite.exec(query);
    return { count: 1, duration: 0 };
  }

  async batch(statements: MockD1PreparedStatement[]): Promise<SqlResult[]> {
    this.sqlite.exec("BEGIN;");
    try {
      const results = statements.map((s) => s._execSync());
      this.sqlite.exec("COMMIT;");
      return results;
    } catch (err) {
      this.sqlite.exec("ROLLBACK;");
      throw err;
    }
  }

  close(): void {
    this.sqlite.close();
  }
}

export class MockKvNamespace {
  private readonly store = new Map<
    string,
    { value: ArrayBuffer | string; metadata: unknown }
  >();

  async get(key: string, type?: "text" | "arrayBuffer" | "json"): Promise<unknown> {
    const item = this.store.get(key);
    if (!item) return null;
    if (type === "arrayBuffer") {
      return item.value instanceof ArrayBuffer
        ? item.value
        : new TextEncoder().encode(item.value).buffer;
    }
    const text =
      typeof item.value === "string"
        ? item.value
        : new TextDecoder().decode(item.value);
    if (type === "json") return JSON.parse(text);
    return text;
  }

  async getWithMetadata<M = unknown>(
    key: string,
    type?: "text" | "arrayBuffer" | "json"
  ): Promise<{ value: unknown; metadata: M | null }> {
    const item = this.store.get(key);
    if (!item) return { value: null, metadata: null };
    return {
      value: await this.get(key, type),
      metadata: (item.metadata ?? null) as M | null,
    };
  }

  async put(
    key: string,
    value: string | ArrayBuffer | ArrayBufferView,
    options?: { metadata?: unknown }
  ): Promise<void> {
    let stored: string | ArrayBuffer;
    if (typeof value === "string") {
      stored = value;
    } else if (value instanceof ArrayBuffer) {
      stored = value.slice(0);
    } else {
      const copy = new Uint8Array(new ArrayBuffer(value.byteLength));
      copy.set(new Uint8Array(value.buffer, value.byteOffset, value.byteLength));
      stored = copy.buffer;
    }
    this.store.set(key, { value: stored, metadata: options?.metadata ?? null });
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }
}

export const env: Record<string, unknown> = {};

export function resetMockCloudflareEnv(overrides: Record<string, unknown> = {}): {
  db: MockD1Database;
  mediaKv: MockKvNamespace;
} {
  for (const key of Object.keys(env)) {
    delete env[key];
  }
  const db = new MockD1Database(":memory:");
  const mediaKv = new MockKvNamespace();
  Object.assign(env, {
    DB: db,
    MEDIA_KV: mediaKv,
    NODE_ENV: "test",
    ...overrides,
  });
  return { db, mediaKv };
}
