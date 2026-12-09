import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Mounts /api/* serverless handlers directly inside Vite dev server
 * so local development uses the exact same PostgreSQL API as Vercel production.
 */
function callTigerApiPlugin() {
  const routes = {
    '/api/health': () => import('./api/health.js'),
    '/api/bootstrap': () => import('./api/bootstrap.js'),
    '/api/properties': () => import('./api/properties.js'),
    '/api/areas': () => import('./api/areas.js'),
    '/api/enquiries': () => import('./api/enquiries.js'),
    '/api/settings': () => import('./api/settings.js')
  };

  return {
    name: 'call-tiger-api-dev-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '').split('?')[0];
        const loader = routes[pathname];
        if (!loader) return next();
        try {
          const mod = await loader();
          const urlObj = new URL(req.url, 'http://localhost');
          req.query = Object.fromEntries(urlObj.searchParams.entries());
          await mod.default(req, res);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, error: err.message }));
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), callTigerApiPlugin()],
  server: {
    port: 3000,
    host: '127.0.0.1'
  }
});
