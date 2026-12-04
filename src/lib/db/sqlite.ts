import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";

export type StoredClaim = {
  id: number;
  reference: string;
  submittedOn: string;
  payload: string;
  createdAt: string;
};

type SqliteDatabase = InstanceType<typeof Database>;

const DEFAULT_DB_PATH = path.join(process.cwd(), "data", "claims.sqlite");

let connection: SqliteDatabase | null = null;

export function sqlitePath() {
  return process.env.CLAIM_SQLITE_PATH?.trim() || DEFAULT_DB_PATH;
}

export function getClaimDatabase(filePath = sqlitePath()) {
  if (connection && filePath === sqlitePath()) return connection;

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const db = new Database(filePath);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS claims (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT NOT NULL UNIQUE,
      submitted_on TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  if (filePath === sqlitePath()) connection = db;
  return db;
}

export function insertClaim(
  input: { reference: string; submittedOn: string; payload: unknown },
  filePath = sqlitePath(),
) {
  const db = getClaimDatabase(filePath);
  const payload =
    typeof input.payload === "string" ? input.payload : JSON.stringify(input.payload);
  const result = db
    .prepare(
      `INSERT INTO claims (reference, submitted_on, payload)
       VALUES (@reference, @submittedOn, @payload)`,
    )
    .run({
      reference: input.reference,
      submittedOn: input.submittedOn,
      payload,
    });

  return {
    id: Number(result.lastInsertRowid),
    reference: input.reference,
    submittedOn: input.submittedOn,
  };
}

export function getClaimByReference(reference: string, filePath = sqlitePath()) {
  const db = getClaimDatabase(filePath);
  const row = db
    .prepare(
      `SELECT id, reference, submitted_on AS submittedOn, payload, created_at AS createdAt
       FROM claims WHERE reference = ?`,
    )
    .get(reference) as StoredClaim | undefined;
  return row ?? null;
}
