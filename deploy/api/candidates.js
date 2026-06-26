// Revify — funzione serverless (Vercel) per REGISTRARE le candidature a revisore.
// POST  /api/candidates  → salva una candidatura
// GET   /api/candidates?key=LA_TUA_CHIAVE_ADMIN  → elenco candidature (solo redazione)
//
// PERSISTENZA: usa Vercel KV (Upstash Redis), gratis.
//   1. Su Vercel: Storage → Create → KV → collega al progetto (popola da solo le env KV_REST_API_URL / KV_REST_API_TOKEN)
//   2. Aggiungi una env  ADMIN_KEY  con una password a tua scelta (per leggere l'elenco)
//   3. Deploy. Fatto.
// Senza KV configurato, la funzione risponde comunque ok ma non persiste (l'app tiene la copia locale nel browser).

const KV_URL = process.env.KV_REST_API_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN;
const LIST = 'revify_candidates';

async function kv(cmd) {
  const r = await fetch(`${KV_URL}/${cmd.map(encodeURIComponent).join('/')}`, {
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
  });
  return r.json();
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }

  // Registra una nuova candidatura
  if (req.method === 'POST') {
    try {
      const c = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      c.ts = new Date().toISOString();
      if (KV_URL && KV_TOKEN) { await kv(['rpush', LIST, JSON.stringify(c)]); }
      res.status(200).json({ ok: true });
    } catch (e) { res.status(500).json({ error: String(e && e.message || e) }); }
    return;
  }

  // Elenco candidature (riservato alla redazione)
  if (req.method === 'GET') {
    if (!process.env.ADMIN_KEY || req.query.key !== process.env.ADMIN_KEY) { res.status(401).json({ error: 'Non autorizzato' }); return; }
    try {
      if (!(KV_URL && KV_TOKEN)) { res.status(200).json({ candidates: [] }); return; }
      const out = await kv(['lrange', LIST, '0', '-1']);
      const candidates = (out.result || []).map(s => { try { return JSON.parse(s); } catch (e) { return null; } }).filter(Boolean);
      res.status(200).json({ candidates });
    } catch (e) { res.status(500).json({ error: String(e && e.message || e) }); }
    return;
  }

  res.status(405).json({ error: 'Metodo non supportato' });
}
