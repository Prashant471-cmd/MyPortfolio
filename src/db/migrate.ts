import { readFileSync } from "node:fs";
import path from "node:path";
import { getDbState } from "./index";

async function main() {
  const direction = process.argv[2] === "down" ? "down" : "up";
  const filePath =
    direction === "down"
      ? path.resolve(process.cwd(), "drizzle", "rollbacks", "0001_init_down.sql")
      : path.resolve(process.cwd(), "drizzle", "0001_init.sql");

  const state = getDbState();
  await state.ready;

  let sqlText = readFileSync(filePath, "utf8");
  if (state.kind === "pglite") {
    sqlText = sqlText.replace(/CREATE EXTENSION IF NOT EXISTS pgcrypto;\s*/gi, "");
  }

  await state.execSql(sqlText);
  console.log(`[db:migrate:${direction}] Executed ${path.relative(process.cwd(), filePath)} (${state.kind})`);
  await state.close();
}

main().catch((err) => {
  console.error("[db:migrate] Failed:", err);
  process.exit(1);
});
