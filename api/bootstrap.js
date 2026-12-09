import { getPool, dbRowToProperty, DEFAULT_FOUNDER_LETTER } from './_db.js';
import { seedDatabase } from '../scripts/init-db.js';
import { sendJson, isAuthorizedAdmin } from './_http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const pool = await getPool();
    // Auto-initialize schema & default seed on first boot if tables don't exist yet
    await seedDatabase({ forceReset: false });

    const isAdmin = isAuthorizedAdmin(req);

    const [approvedRes, areasRes, letterRes] = await Promise.all([
      pool.query(
        `SELECT * FROM properties WHERE status = 'approved' ORDER BY created_at DESC`
      ),
      pool.query(
        `SELECT name FROM areas ORDER BY sort_order ASC, name ASC`
      ),
      pool.query(
        `SELECT value FROM site_settings WHERE key = 'founder_letter' LIMIT 1`
      )
    ]);

    const responseData = {
      connected: true,
      properties: approvedRes.rows.map(r => dbRowToProperty(r, isAdmin)),
      areas: areasRes.rows.map(r => r.name),
      founderLetter: letterRes.rows[0]?.value
        ? { ...DEFAULT_FOUNDER_LETTER, ...letterRes.rows[0].value }
        : DEFAULT_FOUNDER_LETTER
    };

    if (isAdmin) {
      const [pendingRes, enquiriesRes] = await Promise.all([
        pool.query(
          `SELECT * FROM properties WHERE status = 'pending' ORDER BY created_at DESC`
        ),
        pool.query(
          `SELECT * FROM enquiries ORDER BY created_at DESC`
        )
      ]);

      responseData.pendingSubmissions = pendingRes.rows.map(r => dbRowToProperty(r, true));
      responseData.enquiries = enquiriesRes.rows.map(r => ({
        ...(r.payload || {}),
        id: r.id,
        name: r.name,
        mobile: r.mobile,
        requirement: r.requirement,
        propertyId: r.property_id,
        propertyTitle: r.property_title,
        source: r.source,
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : undefined
      }));
    }

    return sendJson(res, 200, responseData);
  } catch (err) {
    return sendJson(res, 503, {
      connected: false,
      error: err.message
    });
  }
}
