const crypto = require('crypto');

function getRedisConfig() {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  if (!url || !token) return null;
  return { url, token };
}

function getSyncKey(syncCode) {
  const hash = crypto.createHash('sha256').update(syncCode.trim()).digest('hex');
  return `medcheck:v1:${hash}`;
}

async function redisCommand(config, args) {
  const res = await fetch(config.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-json response
  }
  if (!res.ok) {
    throw new Error((json && json.error) || text || `Redis REST error ${res.status}`);
  }
  if (json && json.error) {
    throw new Error(json.error);
  }
  return json ? json.result : null;
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const config = getRedisConfig();

  // Lightweight status check (no sync code needed)
  if (req.method === 'GET' && req.query && (req.query.status === '1' || req.query.status === 'true')) {
    return res.status(200).json({ configured: Boolean(config) });
  }

  if (!config) {
    return res.status(200).json({
      configured: false,
      error: {
        message:
          'Cloud storage is not connected yet. Add Upstash Redis in Vercel Storage (or set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN) and redeploy.',
      },
    });
  }

  const rawCode = req.headers['x-sync-code'];
  const syncCode = (Array.isArray(rawCode) ? rawCode[0] : rawCode || '').trim();
  if (syncCode.length < 6 || syncCode.length > 128) {
    return res.status(400).json({
      error: { message: 'Please enter a private Sync Code between 6 and 128 characters.' },
    });
  }

  const redisKey = getSyncKey(syncCode);

  try {
    if (req.method === 'GET') {
      const raw = await redisCommand(config, ['GET', redisKey]);
      if (!raw) {
        return res.status(200).json({ configured: true, exists: false, data: null });
      }
      let data = null;
      try {
        data = typeof raw === 'string' ? JSON.parse(raw) : raw;
      } catch {
        data = null;
      }
      return res.status(200).json({ configured: true, exists: Boolean(data), data });
    }

    if (req.method === 'POST') {
      let body;
      try {
        body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      } catch {
        return res.status(400).json({ error: { message: 'Invalid JSON body.' } });
      }

      if (!Array.isArray(body.medicines) || typeof body.logs !== 'object' || body.logs === null) {
        return res.status(400).json({ error: { message: 'Invalid sync payload.' } });
      }

      const payload = {
        medicines: body.medicines,
        logs: body.logs,
        deletedIds: body.deletedIds && typeof body.deletedIds === 'object' ? body.deletedIds : {},
        updatedAt: typeof body.updatedAt === 'string' ? body.updatedAt : new Date().toISOString(),
      };

      const serialized = JSON.stringify(payload);
      if (serialized.length > 1000000) {
        return res.status(413).json({ error: { message: 'Sync data exceeds 1 MB limit.' } });
      }

      await redisCommand(config, ['SET', redisKey, serialized]);
      return res.status(200).json({ configured: true, ok: true, updatedAt: payload.updatedAt });
    }

    return res.status(405).json({ error: { message: 'Method not allowed' } });
  } catch (err) {
    return res.status(502).json({
      error: { message: err && err.message ? err.message : 'Cloud sync request failed.' },
    });
  }
};
