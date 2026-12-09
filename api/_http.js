/**
 * Shared HTTP helpers for Call Tiger API routes (Vercel Serverless + Vite Dev)
 */
export function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

export function isAuthorizedAdmin(req) {
  const expectedUser = (process.env.VITE_ADMIN_USER || 'admin').toLowerCase();
  const expectedPass = process.env.VITE_ADMIN_PASS || 'calltiger2026';
  const authHeader = req.headers['x-admin-auth'] || '';
  if (!authHeader) return false;
  try {
    const decoded = Buffer.from(String(authHeader), 'base64').toString('utf8');
    const sepIdx = decoded.indexOf(':');
    if (sepIdx === -1) return false;
    const u = decoded.slice(0, sepIdx).trim().toLowerCase();
    const p = decoded.slice(sepIdx + 1).trim();
    return u === expectedUser && p === expectedPass;
  } catch {
    return false;
  }
}
