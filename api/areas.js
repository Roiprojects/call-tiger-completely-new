import { getPool, ensureSchema } from './_db.js';
import { sendJson, readJsonBody, isAuthorizedAdmin } from './_http.js';

export default async function handler(req, res) {
  try {
    const pool = await getPool();
    await ensureSchema();

    if (req.method === 'GET') {
      const { rows } = await pool.query('SELECT name, is_premium FROM areas ORDER BY sort_order ASC, name ASC');
      return sendJson(res, 200, { areas: rows.map(r => r.name) });
    }

    if (!isAuthorizedAdmin(req)) {
      return sendJson(res, 401, { error: 'Admin authorization required' });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const name = String(body.name || '').trim();
      if (!name) return sendJson(res, 400, { error: 'Area name required' });

      await pool.query(
        `INSERT INTO areas (name, is_premium, sort_order)
         VALUES ($1, $2, -1)
         ON CONFLICT (name) DO NOTHING`,
        [name, Boolean(body.isPremium)]
      );
      return sendJson(res, 201, { ok: true, name });
    }

    if (req.method === 'DELETE') {
      const urlObj = new URL(req.url, 'http://localhost');
      const body = await readJsonBody(req);
      const name = urlObj.searchParams.get('name') || body.name;
      if (!name) return sendJson(res, 400, { error: 'Area name required' });

      await pool.query('DELETE FROM areas WHERE name = $1', [String(name)]);
      return sendJson(res, 200, { ok: true, deleted: name });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 503, { ok: false, error: err.message });
  }
}
