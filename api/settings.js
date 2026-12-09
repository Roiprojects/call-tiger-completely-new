import { getPool, ensureSchema } from './_db.js';
import { seedDatabase } from '../scripts/init-db.js';
import { sendJson, readJsonBody, isAuthorizedAdmin } from './_http.js';

export default async function handler(req, res) {
  try {
    const pool = await getPool();
    await ensureSchema();

    if (!isAuthorizedAdmin(req)) {
      return sendJson(res, 401, { error: 'Admin authorization required' });
    }

    // PUT /api/settings -> Update Founder's Letter
    if (req.method === 'PUT') {
      const body = await readJsonBody(req);
      const value = body.founderLetter || body.value || body;
      await pool.query(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES ('founder_letter', $1::jsonb, NOW())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
        [JSON.stringify(value)]
      );
      return sendJson(res, 200, { ok: true });
    }

    // POST /api/settings?action=reset -> Reset Demo Inventory
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      if (body.action === 'reset') {
        const result = await seedDatabase({ forceReset: true });
        return sendJson(res, 200, { ok: true, ...result });
      }
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 503, { ok: false, error: err.message });
  }
}
