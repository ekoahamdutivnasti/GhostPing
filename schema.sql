CREATE TABLE IF NOT EXISTS locations (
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
  video TEXT DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_locations_created_at ON locations (created_at DESC);
