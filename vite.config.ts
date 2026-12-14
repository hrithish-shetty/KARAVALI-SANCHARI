import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const FORWARDED_ENV_KEYS = [
  'OPENAI_API_KEY',
  'OPENAI_MODEL',
  'RESEND_API_KEY',
  'BREVO_API_KEY',
  'OTP_FROM_EMAIL',
  'OTP_SECRET',
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'VITE_SUPABASE_URL',
];

function localApiPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'local-api-routes',
    configureServer(server) {
      const registerRoute = (routePath: string, modulePath: string) => {
        server.middlewares.use(routePath, (req, res, next) => {
          if (req.url && req.url !== '/' && req.url !== '') {
            next();
            return;
          }

          let rawBody = '';
          req.on('data', (chunk: Uint8Array) => {
            rawBody += Buffer.from(chunk).toString('utf8');
          });
          req.on('end', async () => {
            try {
              for (const key of FORWARDED_ENV_KEYS) {
                if (env[key] && !globalThis.process?.env?.[key]) {
                  globalThis.process.env[key] = env[key];
                }
              }

              const { default: handler } = await import(/* @vite-ignore */ modulePath);

              const mockRes = {
                statusCode: 200,
                setHeader(name: string, value: string) {
                  res.setHeader(name, value);
                },
                status(code: number) {
                  this.statusCode = code;
                  res.statusCode = code;
                  return this;
                },
                json(payload: unknown) {
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify(payload));
                  return this;
                },
              };

              await handler({ method: req.method, body: rawBody || '{}' }, mockRes);
            } catch (err) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Server error' }));
            }
          });
        });
      };

      registerRoute('/api/chat', './api/chat.js');
      registerRoute('/api/reset-otp', './api/reset-otp.js');

      const registerDevSyncRoute = (
        routePath: string,
        handlerName: 'handleAdminSyncCode' | 'handleAdminUploadImage'
      ) => {
        server.middlewares.use(routePath, (req, res, next) => {
          if (req.url && req.url !== '/' && req.url !== '') {
            next();
            return;
          }

          let rawBody = '';
          req.on('data', (chunk: Uint8Array) => {
            rawBody += Buffer.from(chunk).toString('utf8');
          });
          req.on('end', async () => {
            try {
              const mod = await import('./dev/adminCodeSync.mjs');
              const mockRes = {
                statusCode: 200,
                setHeader(name: string, value: string) {
                  res.setHeader(name, value);
                },
                status(code: number) {
                  this.statusCode = code;
                  res.statusCode = code;
                  return this;
                },
                json(payload: unknown) {
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify(payload));
                  return this;
                },
              };
              await mod[handlerName]({ method: req.method, body: rawBody || '{}' }, mockRes, __dirname);
            } catch (err) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(
                JSON.stringify({ error: err instanceof Error ? err.message : 'Code sync error' })
              );
            }
          });
        });
      };

      registerDevSyncRoute('/api/admin-sync-code', 'handleAdminSyncCode');
      registerDevSyncRoute('/api/admin-upload-image', 'handleAdminUploadImage');
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), localApiPlugin(env)],
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  };
});
