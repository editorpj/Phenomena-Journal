// Revify — albo revisori protetto. Restituisce le email SOLO con token valido (post login).
// GET /api/reviewers   header  x-revify-token: <token da /api/login>
import crypto from 'crypto';
import albo from './_albo.js';

function expectedToken() {
  const secret = process.env.REVIFY_SECRET || 'cambia-questo-secret';
  return crypto.createHmac('sha256', secret).update('revify-editorial').digest('hex');
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-revify-token');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }
  const tok = req.headers['x-revify-token'];
  if (!tok || tok !== expectedToken()) { res.status(401).json({ error: 'Non autorizzato' }); return; }
  res.status(200).json({ reviewers: albo });
}
