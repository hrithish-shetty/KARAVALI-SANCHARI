import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function localApiChatPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'local-api-chat',
    configureServer(server) {
      server.middlewares.use('/api/chat', (req, res, next) => {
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
            if (env.OPENAI_API_KEY && !globalThis.process?.env?.OPENAI_API_KEY) {
              Object.assign(globalThis.process.env, {
                OPENAI_API_KEY: env.OPENAI_API_KEY,
                ...(env.OPENAI_MODEL ? { OPENAI_MODEL: env.OPENAI_MODEL } : {}),
              });
            }

            // @ts-expect-error untyped JS serverless handler
            const { default: handler } = await import('./api/chat.js');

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

            const mockReq = {
              method: req.method,
              body: rawBody || '{}',
            };

            await handler(mockReq, mockRes);
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Server error' }));
          }
        });
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), localApiChatPlugin(env)],
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  };
});
