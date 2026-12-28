module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { message: 'Method not allowed' } });
  }

  const headerKeyRaw = req.headers['x-groq-api-key'];
  const headerKey = Array.isArray(headerKeyRaw) ? headerKeyRaw[0] : headerKeyRaw;
  const envKey = process.env.GROQ_API_KEY;
  const apiKey = (headerKey && headerKey.trim()) || (envKey && envKey.trim()) || '';

  if (!apiKey) {
    return res.status(400).json({
      error: {
        message:
          'Missing Groq API key. Add GROQ_API_KEY in Vercel Project Settings → Environment Variables (and redeploy), or paste your key in Groq AI & Settings.',
      },
    });
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({ error: { message: 'Invalid JSON request body.' } });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return res.status(400).json({ error: { message: 'Missing messages array.' } });
  }

  const payload = {
    model: typeof body.model === 'string' && body.model.trim() ? body.model.trim() : 'llama-3.3-70b-versatile',
    messages: body.messages,
  };
  if (typeof body.temperature === 'number') payload.temperature = body.temperature;
  if (typeof body.max_tokens === 'number') payload.max_tokens = body.max_tokens;
  if (body.response_format && typeof body.response_format === 'object') {
    payload.response_format = body.response_format;
  }

  try {
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    const text = await groqRes.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(groqRes.status).send(text);
  } catch (err) {
    return res.status(502).json({
      error: { message: err && err.message ? err.message : 'Failed to reach Groq API.' },
    });
  }
};
