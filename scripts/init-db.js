/**
 * Initialize PostgreSQL schema & seed default Call Tiger data (idempotent)
 * Run: node scripts/init-db.js
 * Pass --reset to restore default seed inventory cleanly.
 */
import 'dotenv/config';
import { getPool, ensureSchema, propertyToDbRow, DEFAULT_FOUNDER_LETTER } from '../api/_db.js';
import { DEFAULT_PROPERTIES } from '../src/data/defaultProperties.js';
import { DEFAULT_AREA_NAMES, PREMIUM_AREA_NAMES } from '../src/data/bangaloreAreas.js';

export async function seedDatabase({ forceReset = false } = {}) {
  const pool = await getPool();
  await ensureSchema();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    if (forceReset) {
      await client.query('DELETE FROM properties');
      await client.query('DELETE FROM areas');
    }

    // 1. Seed properties if empty (or forceReset)
    const { rows: propCountRows } = await client.query('SELECT COUNT(*)::int AS cnt FROM properties');
    let seededProps = 0;
    if (forceReset || propCountRows[0].cnt === 0) {
      for (const prop of DEFAULT_PROPERTIES) {
        const row = propertyToDbRow(prop, 'approved');
        await client.query(
          `INSERT INTO properties (
            id, status, form_type, primary_group, sub_category, mandate,
            title, area, sub_area, project_name, price_cr,
            hot_commercial, hot_residential,
            submitter_name, submitter_phone, submitter_role, payload, created_at
          ) VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18
          ) ON CONFLICT (id) DO NOTHING`,
          [
            row.id, row.status, row.form_type, row.primary_group, row.sub_category, row.mandate,
            row.title, row.area, row.sub_area, row.project_name, row.price_cr,
            row.hot_commercial, row.hot_residential,
            row.submitter_name, row.submitter_phone, row.submitter_role,
            JSON.stringify(row.payload), row.created_at
          ]
        );
        seededProps++;
      }
    }

    // 2. Seed areas if empty (or forceReset)
    const { rows: areaCountRows } = await client.query('SELECT COUNT(*)::int AS cnt FROM areas');
    let seededAreas = 0;
    if (forceReset || areaCountRows[0].cnt === 0) {
      const premiumSet = new Set(PREMIUM_AREA_NAMES.map(a => a.toLowerCase()));
      for (let i = 0; i < DEFAULT_AREA_NAMES.length; i++) {
        const name = DEFAULT_AREA_NAMES[i];
        await client.query(
          `INSERT INTO areas (name, is_premium, sort_order)
           VALUES ($1, $2, $3)
           ON CONFLICT (name) DO NOTHING`,
          [name, premiumSet.has(name.toLowerCase()), i]
        );
        seededAreas++;
      }
    }

    // 3. Seed founder_letter setting
    if (forceReset) {
      await client.query(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES ('founder_letter', $1::jsonb, NOW())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
        [JSON.stringify(DEFAULT_FOUNDER_LETTER)]
      );
    } else {
      await client.query(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES ('founder_letter', $1::jsonb, NOW())
         ON CONFLICT (key) DO NOTHING`,
        [JSON.stringify(DEFAULT_FOUNDER_LETTER)]
      );
    }

    await client.query('COMMIT');

    const summary = await client.query(`
      SELECT
        (SELECT COUNT(*)::int FROM properties WHERE status = 'approved') AS approved_properties,
        (SELECT COUNT(*)::int FROM properties WHERE status = 'pending') AS pending_properties,
        (SELECT COUNT(*)::int FROM areas) AS total_areas,
        (SELECT COUNT(*)::int FROM enquiries) AS total_enquiries
    `);

    return {
      seededProps,
      seededAreas,
      totals: summary.rows[0]
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// Direct CLI execution
if (process.argv[1] && process.argv[1].endsWith('init-db.js')) {
  const forceReset = process.argv.includes('--reset');
  seedDatabase({ forceReset })
    .then(async (res) => {
      const pool = await getPool();
      const ver = await pool.query('SELECT current_database() AS db, current_user AS usr, version()');
      console.log('Connected to PostgreSQL:', ver.rows[0].db, 'as', ver.rows[0].usr);
      console.log('PostgreSQL Version:', ver.rows[0].version.split(',')[0]);
      console.log('Seed Result:', JSON.stringify(res, null, 2));
      await pool.end();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Database initialization failed:', err);
      process.exit(1);
    });
}
