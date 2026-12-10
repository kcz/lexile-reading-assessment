import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { handleApiRequest } from './src/server/router.js';

function localApiPlugin(): Plugin {
  return {
    name: 'local-lscale-api',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      for (const [k, v] of Object.entries(env)) {
        if (!(k in process.env)) {
          process.env[k] = v;
        }
      }
      server.middlewares.use('/api', async (req: IncomingMessage, res: ServerResponse) => {
        const chunks: Buffer[] = [];
        req.on('data', (c: Buffer) => chunks.push(c));
        req.on('end', async () => {
          let parsedBody: unknown = undefined;
          const raw = Buffer.concat(chunks).toString('utf-8').trim();
          if (raw) {
            try {
              parsedBody = JSON.parse(raw);
            } catch {
              parsedBody = raw;
            }
          }
          const pathname = `/api${(req.url ?? '/').split('?')[0]}`;
          const result = await handleApiRequest({
            method: req.method ?? 'GET',
            pathname,
            authHeader:
              typeof req.headers.authorization === 'string'
                ? req.headers.authorization
                : undefined,
            body: parsedBody,
          });
          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(result.body));
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
});
