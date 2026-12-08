import mysql from "mysql2/promise";

let _pool = null;

function getPool(env) {
  if (_pool) return _pool;
  _pool = mysql.createPool({
    host:     env.TIDB_HOST,
    port:     Number(env.TIDB_PORT),
    user:     env.TIDB_USER,
    password: env.TIDB_PASS,
    database: "tracker",
    ssl:      { rejectUnauthorized: true },
    waitForConnections: true,
    connectionLimit: 5,
  });
  return _pool;
}

export async function insertLocation(env, row) {
  const pool = getPool(env);
  const [result] = await pool.execute(
    `INSERT INTO locations (label, latitude, longitude, accuracy, ip, city, country, user_agent, photo, video)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [row.label, row.latitude, row.longitude, row.accuracy,
     row.ip, row.city, row.country, row.user_agent,
     row.photo || null, row.video || null]
  );
  return { id: result.insertId, created_at: new Date().toISOString() };
}

export async function getAllLocations(env) {
  const pool = getPool(env);
  const [rows] = await pool.execute(
    `SELECT id, label, latitude, longitude, accuracy, ip, city, country, user_agent, photo, video, created_at
     FROM locations ORDER BY id DESC LIMIT 500`
  );
  return rows;
}

export async function deleteAllLocations(env) {
  const pool = getPool(env);
  await pool.execute("DELETE FROM locations");
}

export async function deleteLocationById(env, id) {
  const pool = getPool(env);
  await pool.execute("DELETE FROM locations WHERE id = ?", [id]);
}
