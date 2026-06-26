# Revify — pubblicazione online con funzioni AI

Questo pacchetto contiene tutto il necessario per mettere Revify online **con le funzioni AI attive** (analisi del tema, AI checker, antiplagio). La ricerca revisori, l'albo, le email (Europe PMC) e la candidatura funzionano comunque anche senza AI.

## Contenuto
- `index.html` — l'app Revify (file unico, già pronto)
- `api/claude.js` — funzione serverless che parla con Claude (la chiave resta sul server)
- `api/candidates.js` — registra le candidature a revisore in un database condiviso (Vercel KV)

## Registro candidature (registro centralizzato)
Di default l'app salva le candidature nel browser di chi si iscrive. Con `api/candidates.js` le registri in un **archivio condiviso** che la redazione può consultare:
1. Su Vercel: **Storage → Create → KV** e collega al progetto (imposta da solo `KV_REST_API_URL` e `KV_REST_API_TOKEN`).
2. Aggiungi una env **`ADMIN_KEY`** (una password tua).
3. Deploy. Le nuove candidature arrivano in automatico.
4. Per leggere l'elenco: apri `https://<tuo-sito>/api/candidates?key=LA_TUA_ADMIN_KEY`.

## Password dei report (protezione email) — LATO SERVER
Questo `index.html` è in **modalità protetta**: l'albo dei revisori con le email **non è nel file pubblico**. Viene servito solo da `/api/reviewers` dopo il login. La password è verificata dal server e non è visibile nel codice.
1. Aggiungi le Environment Variables su Vercel:
   - `REVIFY_PASSWORD` = la password della redazione (quella che digiti nell'app)
   - `REVIFY_SECRET` = una stringa lunga e casuale (firma il token di sessione)
2. Deploy. All'apertura dei risultati l'app chiede la password, la verifica su `/api/login` e poi carica l'albo protetto.

File coinvolti: `api/login.js`, `api/reviewers.js`, `api/_albo.js` (i dati dell'albo, dentro la funzione, non accessibili pubblicamente).

> Versione alternativa senza backend: il file `Revify.html` (scaricato a parte) include l'albo ed usa una password client-side — comoda per demo, ma le email sono nel file. Per la pubblicazione vera usa QUESTA cartella `deploy/`.

## Come è fatta (sicurezza)
La chiave API **non** è dentro `index.html` (che è pubblico). Vive solo come variabile d'ambiente sul tuo hosting. L'app chiama `/api/claude`, che inoltra la richiesta a Claude usando la chiave.

---

## Deploy su Vercel (consigliato, gratis)

1. Crea un account su **vercel.com**.
2. Installa la CLI: `npm i -g vercel` (oppure usa l'interfaccia web).
3. Metti questa cartella in un progetto e lancia `vercel` dalla cartella (oppure trascina la cartella su vercel.com → "Add New → Project").
4. In **Project → Settings → Environment Variables** aggiungi:
   - Nome: `ANTHROPIC_API_KEY`
   - Valore: la tua chiave API Anthropic (da console.anthropic.com)
5. Rilancia il deploy. Fatto: l'app è online e l'endpoint `/api/claude` è attivo.

La struttura attesa da Vercel è esattamente questa:
```
/index.html
/api/claude.js
```
Vercel pubblica automaticamente `index.html` e trasforma `api/claude.js` in un endpoint serverless. Nessuna configurazione extra.

---

## Deploy su Netlify (alternativa)

Netlify usa una cartella diversa per le funzioni:
1. Sposta `api/claude.js` in `netlify/functions/claude.js`.
2. Cambia la prima riga della funzione: invece di `export default async function handler(req,res)`, Netlify usa `exports.handler = async (event) => {...}`. (Posso fornirti la versione Netlify se preferisci questa strada.)
3. Imposta la variabile `ANTHROPIC_API_KEY` in Site settings → Environment.
4. L'endpoint diventa `/.netlify/functions/claude`: in tal caso, prima del tag dell'app aggiungi
   `<script>window.REVIFY_AI_ENDPOINT='/.netlify/functions/claude'</script>`.

(Su Vercel non serve: l'app punta già a `/api/claude` di default.)

---

## Costi
- Hosting: gratis (piani free di Vercel/Netlify).
- AI: paghi solo le chiamate a Claude in base all'uso (modello economico `claude-3-5-haiku`). Puoi cambiare modello nella funzione.

## Privacy albo revisori
`index.html` include l'albo dei 347 revisori con le email reali. Se pubblichi l'app **apertamente**, valuta di proteggere quella parte (accesso riservato alla redazione). Chiedi e lo predispongo.
