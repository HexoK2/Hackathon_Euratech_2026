// Cloudflare Pages Function : POST /api/scan
// Deux étapes (rapide) :
//   { mode: "lire", image: <base64>, mime }      -> { lignes: [{ texte, bbox }], titre, ms }   (transcription de la photo)
//   { mode: "analyser", lignes: ["...", ...] }    -> { erreurs: [...], ms }                     (erreurs sur la copie numérique)
// Ancien mode (sans "mode") : { image } -> { erreurs } en un seul appel sur l'image.
// La clé reste côté serveur (variable GEMINI_API_KEY, dans .dev.vars en local).
// Fiabilité : même entrée => même réponse (réglages déterministes + cache serveur par empreinte de l'entrée).
import { scanImage, lireImage, analyserTexte, texteNumerote, PROMPT_VERSION, LIRE_VERSION, ANALYSE_VERSION } from "../../lib/scan-core.mjs";

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...extra } });

async function sha256(text) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Sécurité de l'envoi : seuls des JPEG, PNG ou WebP (vérifiés par leurs premiers octets, pas par l'extension),
// 4,5 Mo au plus, depuis notre propre site, avec une limite de débit par adresse IP.
// Confidentialité : l'image n'est jamais stockée. Seul le résultat est gardé en cache, sous une empreinte
// (SHA-256) : 24 h pour la transcription, 7 jours pour l'analyse (texte seul), puis il expire tout seul.
const MAX_B64 = 6_000_000; // ≈ 4,5 Mo d'image
const TYPES = { "image/jpeg": [0xff, 0xd8, 0xff], "image/png": [0x89, 0x50, 0x4e, 0x47], "image/webp": [0x52, 0x49, 0x46, 0x46] };
const RETENTION = { lire: 86400, analyser: 604800, ancien: 86400 };
const LIMITE_MIN = 20; // appels à l'IA par minute et par IP (les réponses en cache ne comptent pas)

function imageValide(b64, mime) {
  const sig = TYPES[mime];
  if (!sig || typeof b64 !== "string" || !b64 || b64.length > MAX_B64 || !/^[A-Za-z0-9+/=\s]+$/.test(b64.slice(0, 4096))) return false;
  let tete;
  try { tete = atob(b64.slice(0, 16)); } catch { return false; }
  if (!sig.every((o, i) => tete.charCodeAt(i) === o)) return false;
  return mime !== "image/webp" || tete.slice(8, 12) === "WEBP";
}
function origineOK(request) {
  const o = request.headers.get("origin");
  if (!o) return true; // appels serveur à serveur (banc de test)
  try { const h = new URL(o).hostname, ici = new URL(request.url).hostname; return h === ici || h === "localhost" || h === "127.0.0.1" || h.endsWith(".axio-school.pages.dev"); } catch { return false; }
}
async function tropDAppels(request, cache) {
  if (!cache) return false;
  const ip = request.headers.get("cf-connecting-ip") || "local";
  const k = new Request(`https://cache.axio/debit/${await sha256(ip)}/${Math.floor(Date.now() / 60000)}`);
  const n = Number((await (await cache.match(k))?.text()) || 0) + 1;
  await cache.put(k, new Response(String(n), { headers: { "cache-control": "max-age=70" } }));
  return n > LIMITE_MIN;
}

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.GEMINI_API_KEY) return json({ error: "GEMINI_API_KEY manquante côté serveur" }, 500);
  if (!origineOK(request)) return json({ error: "Origine refusée" }, 403);
  if (Number(request.headers.get("content-length") || 0) > MAX_B64 + 100_000) return json({ error: "Envoi trop lourd (4,5 Mo au plus)" }, 413);
  let body;
  try { body = await request.json(); } catch { return json({ error: "JSON invalide" }, 400); }
  const { mode, image, mime = "image/jpeg" } = body || {};
  const key = String(env.GEMINI_API_KEY).replace(/^\uFEFF/, "").trim();

  let id, run;
  if (mode === "analyser") {
    const lignes = Array.isArray(body.lignes) ? body.lignes.map((t) => String(t ?? "")).slice(0, 120) : [];
    if (!lignes.length || lignes.join("").length > 20000) return json({ error: "Copie vide ou trop longue" }, 400);
    id = `${ANALYSE_VERSION}/${await sha256(texteNumerote(lignes))}`;
    run = () => analyserTexte({ key, lignes, model: env.GEMINI_MODEL_ANALYSE, thinking: env.GEMINI_THINKING_ANALYSE || "low" });
  } else {
    if (!imageValide(image, mime)) return json({ error: "Image refusée : JPEG, PNG ou WebP de 4,5 Mo au plus" }, 415);
    if (mode === "lire") {
      id = `${LIRE_VERSION}/${await sha256(image)}`;
      run = () => lireImage({ key, image, mime, model: env.GEMINI_MODEL_LIRE, thinking: env.GEMINI_THINKING_LIRE || "minimal" });
    } else {
      id = `${PROMPT_VERSION}/${await sha256(image)}`;
      run = () => scanImage({ key, image, mime, model: env.GEMINI_MODEL, thinking: env.GEMINI_THINKING === "off" ? null : env.GEMINI_THINKING || "low" });
    }
  }

  const cacheKey = new Request(`https://cache.axio/scan/${id}`);
  let cache = null;
  try { cache = caches.default; const hit = await cache.match(cacheKey); if (hit) return json({ ...(await hit.json()), cache: true }, 200, { "x-axio-cache": "hit" }); } catch { cache = null; }

  if (await tropDAppels(request, cache).catch(() => false)) return json({ error: "Trop de copies d'un coup : réessaie dans une minute" }, 429, { "retry-after": "60" });
  const r = await run();
  if (r.error) return json({ error: r.error, detail: r.detail }, r.status || 502);
  if (cache) {
    const put = cache.put(cacheKey, json(r.data, 200, { "cache-control": `public, max-age=${RETENTION[mode] || RETENTION.ancien}` }));
    waitUntil ? waitUntil(put) : await put;
  }
  return json(r.data, 200, { "x-axio-cache": "miss" });
}
