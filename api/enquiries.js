import { getPool, ensureSchema } from './_db.js';
import { sendJson, readJsonBody, isAuthorizedAdmin } from './_http.js';

export default async function handler(req, res) {
  try {
    const pool = await getPool();
    await ensureSchema();

    if (req.method === 'GET') {
      if (!isAuthorizedAdmin(req)) {
        return sendJson(res, 401, { error: 'Admin authorization required' });
      }
      const { rows } = await pool.query('SELECT * FROM enquiries ORDER BY created_at DESC');
      return sendJson(res, 200, {
        enquiries: rows.map(r => ({
          ...(r.payload || {}),
          id: r.id,
          name: r.name,
          mobile: r.mobile,
          requirement: r.requirement,
          propertyId: r.property_id,
          propertyTitle: r.property_title,
          source: r.source,
          createdAt: r.created_at ? new Date(r.created_at).toISOString() : undefined
        }))
      });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const id = String(body.id || 'ENQ-' + Math.floor(1000 + Math.random() * 9000));
      const createdAt = body.createdAt ? new Date(body.createdAt) : new Date();

      await pool.query(
        `INSERT INTO enquiries (id, name, mobile, requirement, property_id, property_title, source, payload, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (id) DO NOTHING`,
        [
          id,
          String(body.name || ''),
          String(body.mobile || body.phone || ''),
          String(body.requirement || body.notes || body.message || ''),
          String(body.propertyId || ''),
          String(body.propertyTitle || ''),
          String(body.source || 'website'),
          JSON.stringify(body),
          createdAt
        ]
      );

      return sendJson(res, 201, { ok: true, id });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 503, { ok: false, error: err.message });
  }
}
