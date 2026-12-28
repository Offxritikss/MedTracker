module.exports = function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ error: { message: 'Method not allowed' } });
  }
  const hasEnvKey = Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim());
  return res.status(200).json({ proxy: true, hasEnvKey });
};
