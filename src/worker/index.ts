import { createD1Storage } from './db.js';
import { handleWorkerRequest } from './router.js';

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('Origin') ?? '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Cache-Control': 'no-store',
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const headers = corsHeaders(request);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    try {
      if (!env.JWT_SECRET) {
        console.error(JSON.stringify({ message: 'missing_jwt_secret' }));
        return Response.json({ error: 'Server auth secret is not configured' }, { status: 500, headers });
      }

      const url = new URL(request.url);
      let body: unknown = undefined;
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        const contentType = request.headers.get('Content-Type') ?? '';
        if (contentType.includes('application/json')) {
          try {
            body = await request.json();
          } catch {
            return Response.json({ error: 'Invalid JSON request body' }, { status: 400, headers });
          }
        }
      }

      const result = await handleWorkerRequest(
        {
          method: request.method,
          pathname: url.pathname,
          authHeader: request.headers.get('Authorization') ?? undefined,
          body,
        },
        {
          storage: createD1Storage(env.DB),
          jwtSecret: env.JWT_SECRET,
        },
      );

      return Response.json(result.body, { status: result.status, headers });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Internal server error';
      console.error(JSON.stringify({ message: 'unhandled_worker_error', error: message }));
      return Response.json({ error: 'Internal server error' }, { status: 500, headers });
    }
  },
} satisfies ExportedHandler<Env>;
