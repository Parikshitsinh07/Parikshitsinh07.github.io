import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { ContactSubmission } from "./types.js";

const DEFAULT_DB_PATH = path.resolve(process.cwd(), "server/data/portfolio.db");

export function initDatabase(dbPath?: string): DatabaseSync {
  const resolvedPath =
    dbPath || process.env.CONTACT_DB_PATH || DEFAULT_DB_PATH;

  if (resolvedPath !== ":memory:") {
    const parentDir = path.dirname(resolvedPath);
    fs.mkdirSync(parentDir, { recursive: true });
  }

  const db = new DatabaseSync(resolvedPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL,
      email_sent INTEGER NOT NULL DEFAULT 0,
      ip_hash TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_contact_ip_created
      ON contact_submissions (ip_hash, created_at);
  `);

  return db;
}

export interface ContactRepository {
  countRecentByIpHash: (ipHash: string, sinceIso: string) => number;
  getOldestRecentTimestamp: (ipHash: string, sinceIso: string) => string | null;
  insertSubmission: (submission: ContactSubmission) => void;
}

export function createContactRepository(db: DatabaseSync): ContactRepository {
  const countStmt = db.prepare(
    `SELECT COUNT(*) AS count
     FROM contact_submissions
     WHERE ip_hash = ? AND created_at >= ?`
  );

  const oldestStmt = db.prepare(
    `SELECT created_at
     FROM contact_submissions
     WHERE ip_hash = ? AND created_at >= ?
     ORDER BY created_at ASC
     LIMIT 1`
  );

  const insertStmt = db.prepare(
    `INSERT INTO contact_submissions (
       id, name, email, subject, message, created_at, email_sent, ip_hash
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );

  return {
    countRecentByIpHash(ipHash: string, sinceIso: string): number {
      const row = countStmt.get(ipHash, sinceIso) as
        | { count: number }
        | undefined;
      return row ? Number(row.count) : 0;
    },

    getOldestRecentTimestamp(ipHash: string, sinceIso: string): string | null {
      const row = oldestStmt.get(ipHash, sinceIso) as
        | { created_at: string }
        | undefined;
      return row ? row.created_at : null;
    },

    insertSubmission(submission: ContactSubmission): void {
      insertStmt.run(
        submission.id,
        submission.name,
        submission.email,
        submission.subject,
        submission.message,
        submission.createdAt,
        submission.emailSent ? 1 : 0,
        submission.ipHash
      );
    },
  };
}
