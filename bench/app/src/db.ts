import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

export type Db = Pick<DatabaseSync, "prepare" | "exec">;

export function openDb(file: string): DatabaseSync {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  for (const name of fs.readdirSync("migrations").sort()) db.exec(fs.readFileSync(path.join("migrations", name), "utf8"));
  return db;
}
