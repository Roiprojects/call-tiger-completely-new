import { getPool, ensureSchema, propertyToDbRow, dbRowToProperty } from './_db.js';
import { sendJson, readJsonBody, isAuthorizedAdmin } from './_http.js';

export default async function handler(req, res) {
  try {
    const pool = await getPool();
    await ensureSchema();
    const isAdmin = isAuthorizedAdmin(req);

    // GET /api/properties
    if (req.method === 'GET') {
      const status = isAdmin && req.query?.status === 'pending' ? 'pending' : 'approved';
      const { rows } = await pool.query(
        'SELECT * FROM properties WHERE status = $1 ORDER BY created_at DESC',
        [status]
      );
      return sendJson(res, 200, {
        properties: rows.map(r => dbRowToProperty(r, isAdmin))
      });
    }

    // POST /api/properties (either public Broker/Owner submission -> status='pending', or Admin direct publish -> status='approved')
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const isPendingSubmission = body.mode === 'pending' || !isAdmin;
      const targetStatus = isPendingSubmission ? 'pending' : 'approved';
      const row = propertyToDbRow(body.property || body, targetStatus);

      await pool.query(
        `INSERT INTO properties (
          id, status, form_type, primary_group, sub_category, mandate,
          title, area, sub_area, project_name, price_cr,
          hot_commercial, hot_residential,
          submitter_name, submitter_phone, submitter_role, payload, created_at, updated_at
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          status = EXCLUDED.status,
          form_type = EXCLUDED.form_type,
          primary_group = EXCLUDED.primary_group,
          sub_category = EXCLUDED.sub_category,
          mandate = EXCLUDED.mandate,
          title = EXCLUDED.title,
          area = EXCLUDED.area,
          sub_area = EXCLUDED.sub_area,
          project_name = EXCLUDED.project_name,
          price_cr = EXCLUDED.price_cr,
          hot_commercial = EXCLUDED.hot_commercial,
          hot_residential = EXCLUDED.hot_residential,
          submitter_name = EXCLUDED.submitter_name,
          submitter_phone = EXCLUDED.submitter_phone,
          submitter_role = EXCLUDED.submitter_role,
          payload = EXCLUDED.payload,
          updated_at = NOW()`,
        [
          row.id, row.status, row.form_type, row.primary_group, row.sub_category, row.mandate,
          row.title, row.area, row.sub_area, row.project_name, row.price_cr,
          row.hot_commercial, row.hot_residential,
          row.submitter_name, row.submitter_phone, row.submitter_role,
          JSON.stringify(row.payload), row.created_at
        ]
      );

      return sendJson(res, 201, { ok: true, id: row.id, status: row.status });
    }

    // PUT /api/properties (Admin only: update property or approve pending submission)
    if (req.method === 'PUT') {
      if (!isAdmin) return sendJson(res, 401, { error: 'Admin authorization required' });
      const body = await readJsonBody(req);
      const prop = body.property || body;
      const targetStatus = body.approve ? 'approved' : (prop.status || 'approved');
      const row = propertyToDbRow(prop, targetStatus);

      await pool.query(
        `UPDATE properties SET
          status = $2,
          form_type = $3,
          primary_group = $4,
          sub_category = $5,
          mandate = $6,
          title = $7,
          area = $8,
          sub_area = $9,
          project_name = $10,
          price_cr = $11,
          hot_commercial = $12,
          hot_residential = $13,
          submitter_name = $14,
          submitter_phone = $15,
          submitter_role = $16,
          payload = $17,
          updated_at = NOW()
        WHERE id = $1`,
        [
          row.id, row.status, row.form_type, row.primary_group, row.sub_category, row.mandate,
          row.title, row.area, row.sub_area, row.project_name, row.price_cr,
          row.hot_commercial, row.hot_residential,
          row.submitter_name, row.submitter_phone, row.submitter_role,
          JSON.stringify(row.payload)
        ]
      );

      return sendJson(res, 200, { ok: true, id: row.id, status: row.status });
    }

    // DELETE /api/properties?id=... (Admin only: delete live or reject pending)
    if (req.method === 'DELETE') {
      if (!isAdmin) return sendJson(res, 401, { error: 'Admin authorization required' });
      const urlObj = new URL(req.url, 'http://localhost');
      const body = await readJsonBody(req);
      const id = urlObj.searchParams.get('id') || body.id;
      if (!id) return sendJson(res, 400, { error: 'Missing property id' });

      await pool.query('DELETE FROM properties WHERE id = $1', [String(id)]);
      return sendJson(res, 200, { ok: true, deletedId: id });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 503, { ok: false, error: err.message });
  }
}
