import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createMemoryStorage } from './src/worker/db.js';
import { handleWorkerRequest } from './src/worker/router.js';

function localApiPlugin(): Plugin {
  const memoryStorage = createMemoryStorage();
  const devSecret = 'local-dev-secret-change-in-production';

  return {
    name: 'local-lscale-worker-api',
    configureServer(server) {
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
          const result = await handleWorkerRequest(
            {
              method: req.method ?? 'GET',
              pathname,
              authHeader:
                typeof req.headers.authorization === 'string'
                  ? req.headers.authorization
                  : undefined,
              body: parsedBody,
            },
            { storage: memoryStorage, jwtSecret: devSecret },
          );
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
