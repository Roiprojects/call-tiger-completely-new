/**
 * Shared PostgreSQL Connection Pool & Schema Initializer for Call Tiger
 * Works in:
 *  - Local Node scripts & Vite dev server API middleware
 *  - Vercel Serverless Functions (/api/*)
 */
import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

let poolInstance = null;

function createPool(useSsl) {
  const connectionString = process.env.DATABASE_URL;
  const password = process.env.PGPASSWORD || '';

  if (!connectionString && !password) {
    throw new Error('PostgreSQL not configured (set DATABASE_URL or PGPASSWORD in environment variables).');
  }

  const baseConfig = connectionString
    ? { connectionString }
    : {
        host: process.env.PGHOST || '168.119.64.101',
        port: Number(process.env.PGPORT || 5432),
        database: process.env.PGDATABASE || 'callt67',
        user: process.env.PGUSER || 'callt67',
        password
      };

  return new Pool({
    ...baseConfig,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
    max: 5,
    idleTimeoutMillis: 15000,
    connectionTimeoutMillis: 3000
  });
}

/**
 * Returns an active pg Pool, auto-detecting SSL vs non-SSL on first connect
 */
export async function getPool() {
  if (poolInstance) return poolInstance;

  const preferSsl = String(process.env.PGSSL || 'auto').toLowerCase();
  if (preferSsl === 'true') {
    poolInstance = createPool(true);
    return poolInstance;
  }
  if (preferSsl === 'false') {
    poolInstance = createPool(false);
    return poolInstance;
  }

  // Auto-detect: try SSL first, fall back to plain TCP if server has SSL disabled
  const sslPool = createPool(true);
  try {
    const client = await sslPool.connect();
    client.release();
    poolInstance = sslPool;
    return poolInstance;
  } catch (sslErr) {
    try {
      await sslPool.end();
    } catch {
      // ignore
    }
    const plainPool = createPool(false);
    const client = await plainPool.connect();
    client.release();
    poolInstance = plainPool;
    return poolInstance;
  }
}

export async function ensureSchema() {
  const pool = await getPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS properties (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL DEFAULT 'approved',
      form_type TEXT DEFAULT '',
      primary_group TEXT DEFAULT 'Residential',
      sub_category TEXT DEFAULT '',
      mandate TEXT DEFAULT 'Direct',
      title TEXT DEFAULT '',
      area TEXT NOT NULL DEFAULT '',
      sub_area TEXT DEFAULT '',
      project_name TEXT DEFAULT '',
      price_cr NUMERIC(12, 2) DEFAULT 0,
      hot_commercial BOOLEAN DEFAULT FALSE,
      hot_residential BOOLEAN DEFAULT FALSE,
      submitter_name TEXT DEFAULT '',
      submitter_phone TEXT DEFAULT '',
      submitter_role TEXT DEFAULT '',
      payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_properties_status ON properties (status);
    CREATE INDEX IF NOT EXISTS idx_properties_area ON properties (area);
    CREATE INDEX IF NOT EXISTS idx_properties_primary_group ON properties (primary_group);

    CREATE TABLE IF NOT EXISTS areas (
      name TEXT PRIMARY KEY,
      is_premium BOOLEAN NOT NULL DEFAULT FALSE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      name TEXT DEFAULT '',
      mobile TEXT DEFAULT '',
      requirement TEXT DEFAULT '',
      property_id TEXT DEFAULT '',
      property_title TEXT DEFAULT '',
      source TEXT DEFAULT 'website',
      payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

/**
 * Convert a frontend property object into DB columns + JSONB payload
 */
export function propertyToDbRow(prop, statusOverride) {
  const status = statusOverride || prop.status || 'approved';
  const cleanPayload = { ...prop, status };
  return {
    id: String(prop.id),
    status,
    form_type: String(prop.formType || ''),
    primary_group: String(prop.primaryGroup || 'Residential'),
    sub_category: String(prop.subCategory || ''),
    mandate: String(prop.mandate || 'Direct'),
    title: String(prop.title || ''),
    area: String(prop.area || ''),
    sub_area: String(prop.subArea || ''),
    project_name: String(prop.projectName || ''),
    price_cr: Number(prop.priceCr) || 0,
    hot_commercial: Boolean(prop.hotCommercial),
    hot_residential: Boolean(prop.hotResidential),
    submitter_name: String(prop.submitterName || ''),
    submitter_phone: String(prop.submitterPhone || ''),
    submitter_role: String(prop.submitterRole || ''),
    payload: cleanPayload,
    created_at: prop.createdAt ? new Date(prop.createdAt) : new Date()
  };
}

/**
 * Convert a DB row back to frontend property object.
 * When includePrivate=false, strips submitterPhone/submitterName for public privacy!
 */
export function dbRowToProperty(row, includePrivate = false) {
  const base = {
    ...(row.payload || {}),
    id: row.id,
    status: row.status,
    formType: row.form_type || row.payload?.formType || '',
    primaryGroup: row.primary_group || row.payload?.primaryGroup || 'Residential',
    subCategory: row.sub_category || row.payload?.subCategory || '',
    mandate: row.mandate || row.payload?.mandate || 'Direct',
    title: row.title || row.payload?.title || '',
    area: row.area || row.payload?.area || '',
    subArea: row.sub_area ?? row.payload?.subArea ?? '',
    projectName: row.project_name ?? row.payload?.projectName ?? '',
    priceCr: Number(row.price_cr ?? row.payload?.priceCr ?? 0),
    hotCommercial: Boolean(row.hot_commercial),
    hotResidential: Boolean(row.hot_residential),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : row.payload?.createdAt
  };

  if (includePrivate) {
    base.submitterName = row.submitter_name || row.payload?.submitterName || '';
    base.submitterPhone = row.submitter_phone || row.payload?.submitterPhone || '';
    base.submitterRole = row.submitter_role || row.payload?.submitterRole || '';
  } else {
    delete base.submitterPhone;
    delete base.submitterName;
    delete base.submitterRole;
  }

  return base;
}

export const DEFAULT_FOUNDER_LETTER = {
  badge: 'CONSULTANT COLLABORATION & MANDATE NETWORK',
  title: "Subject: Let's collaborate and grow our business together",
  salutation: 'Dear fellow real estate consultant,',
  body: `Instead of relying only on Magicbricks and 99acres, let’s team up and share property listings to grow our business.

How it works:
• Listing on Call Tiger: If you share a property with me, I will post it on my website (Call Tiger) as an "Indirect listing." Properties coming straight from an owner will be marked as a "Direct listing."
• Protecting your privacy: I will promote your properties to agents across Bangalore (especially in your target area in and around) using only basic details—no photos and no exact location will be shared.
• Connecting with buyers: If another agent has a serious buyer, I will share your mobile number with them so you can close the deal.

Commission & Requirements:
• 3-way split: The commission will be divided equally between three parties: Call Tiger, the owner's agent, and the buyer's agent.
• Your benefit: We work on your behalf and close it for you.
• 1% minimum: Please only share owners and buyers who agree to pay at least a 1% commission.

With a little trust between us, we can both close many more deals. Let's get started!`,
  signoffClosing: 'Best regards,',
  signoffName: 'Manjunath T R',
  signoffTitle: 'Founder, Call Tiger Real Estate Network',
  conciergePhone: '+91 97404 02975',
  whatsappNumber: '919740402975',
  leadWhatsAppNumber: '919740402975'
};
