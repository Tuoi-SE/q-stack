import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

export type Db = Pick<DatabaseSync, "prepare" | "exec">;

// Runs each migration once. Databases from before this release have version 0 and tables that 001 leaves alone.
export function openDb(file: string): DatabaseSync {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  const done = Number(db.prepare("PRAGMA user_version").get()!.user_version);
  for (const [i, name] of fs.readdirSync("migrations").sort().entries()) {
    if (i < done) continue;
    db.exec(`BEGIN; ${fs.readFileSync(path.join("migrations", name), "utf8")}; PRAGMA user_version = ${i + 1}; COMMIT;`);
  }
  return db;
}
