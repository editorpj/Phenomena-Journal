// Revify — login lato server. La password NON è nel file pubblico.
// POST /api/login  { password }  → { token }  se corretta, altrimenti 401.
//
// Deploy (Vercel): aggiungi le Environment Variables:
//   REVIFY_PASSWORD  = la password della redazione (quella che digiti nell'app)
//   REVIFY_SECRET    = una stringa lunga e casuale (firma il token; tienila segreta)
import crypto from 'crypto';

export function makeToken() {
  const secret = process.env.REVIFY_SECRET || 'cambia-questo-secret';
  return crypto.createHmac('sha256', secret).update('revify-editorial').digest('hex');
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'Use POST' }); return; }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const ok = process.env.REVIFY_PASSWORD && body.password === process.env.REVIFY_PASSWORD;
    if (!ok) { res.status(401).json({ error: 'Password non corretta' }); return; }
    res.status(200).json({ token: makeToken() });
  } catch (e) { res.status(500).json({ error: String(e && e.message || e) }); }
}
