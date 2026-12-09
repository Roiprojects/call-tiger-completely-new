import { getPool } from './_db.js';
import { sendJson } from './_http.js';

export default async function handler(req, res) {
  try {
    const pool = await getPool();
    const { rows } = await pool.query(
      'SELECT current_database() AS database, current_user AS user, NOW() AS server_time'
    );
    return sendJson(res, 200, {
      ok: true,
      connected: true,
      host: process.env.PGHOST || '168.119.64.101',
      port: Number(process.env.PGPORT || 5432),
      ...rows[0]
    });
  } catch (err) {
    return sendJson(res, 503, {
      ok: false,
      connected: false,
      host: process.env.PGHOST || '168.119.64.101',
      port: Number(process.env.PGPORT || 5432),
      error: err.message
    });
  }
}
