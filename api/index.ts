import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleApiRequest } from '../src/server/router.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const url = new URL(req.url ?? '/api/health', 'http://localhost');
  const authHeader =
    typeof req.headers.authorization === 'string' ? req.headers.authorization : undefined;

  const result = await handleApiRequest({
    method: req.method ?? 'GET',
    pathname: url.pathname,
    authHeader,
    body: req.body,
  });

  res.setHeader('Cache-Control', 'no-store');
  return res.status(result.status).json(result.body);
}
