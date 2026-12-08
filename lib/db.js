let initialized = false;

export async function ensureSchema(db) {
  if (!db) {
    throw new Error("D1 database binding 'DB' is not configured.");
  }
  if (initialized) return;

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS locations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        label TEXT DEFAULT '',
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        accuracy REAL DEFAULT 0,
        ip TEXT DEFAULT '',
        city TEXT DEFAULT '',
        country TEXT DEFAULT '',
        user_agent TEXT DEFAULT '',
        photo TEXT DEFAULT '',
        created_at TEXT NOT NULL
      )`
    )
    .run();

  try {
    await db.prepare(`ALTER TABLE locations ADD COLUMN photo TEXT DEFAULT ''`).run();
  } catch {
    // Column already exists
  }

  try {
    await db.prepare(`ALTER TABLE locations ADD COLUMN video TEXT DEFAULT ''`).run();
  } catch {
    // Column already exists
  }

  initialized = true;
}
