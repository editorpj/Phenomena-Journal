// Revify — funzione serverless (Vercel) che fa da ponte verso l'API di Claude.
// La chiave API resta SOLO qui come variabile d'ambiente, mai nel file pubblico.
//
// Deploy su Vercel:
//   1. metti questo file in  /api/claude.js  del progetto
//   2. Project Settings → Environment Variables → aggiungi  ANTHROPIC_API_KEY  = la tua chiave
//   3. deploy. L'endpoint sarà  https://<tuo-sito>/api/claude

export default async function handler(req, res) {
  // CORS (così funziona anche se il front-end è su un dominio diverso)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'Use POST' }); return; }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const prompt = body.prompt || '';
    if (!prompt) { res.status(400).json({ error: 'Missing prompt' }); return; }
    if (!process.env.ANTHROPIC_API_KEY) { res.status(500).json({ error: 'ANTHROPIC_API_KEY non configurata' }); return; }

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-latest',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const j = await r.json();
    if (!r.ok) { res.status(r.status).json({ error: (j && j.error && j.error.message) || 'Errore API' }); return; }
    const text = (j.content && j.content[0] && j.content[0].text) || '';
    res.status(200).json({ completion: text });
  } catch (e) {
    res.status(500).json({ error: String(e && e.message || e) });
  }
}
