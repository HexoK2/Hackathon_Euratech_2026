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

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.GEMINI_API_KEY) return json({ error: "GEMINI_API_KEY manquante côté serveur" }, 500);
  let body;
  try { body = await request.json(); } catch { return json({ error: "JSON invalide" }, 400); }
  const { mode, image, mime = "image/jpeg" } = body || {};
  const key = env.GEMINI_API_KEY;

  let id, run;
  if (mode === "analyser") {
    const lignes = Array.isArray(body.lignes) ? body.lignes.map((t) => String(t ?? "")).slice(0, 120) : [];
    if (!lignes.length || lignes.join("").length > 20000) return json({ error: "Copie vide ou trop longue" }, 400);
    id = `${ANALYSE_VERSION}/${await sha256(texteNumerote(lignes))}`;
    run = () => analyserTexte({ key, lignes, model: env.GEMINI_MODEL_ANALYSE, thinking: env.GEMINI_THINKING_ANALYSE || "low" });
  } else {
    if (!image || image.length > 8_000_000) return json({ error: "Image manquante ou trop lourde" }, 400);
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

  const r = await run();
  if (r.error) return json({ error: r.error, detail: r.detail }, r.status || 502);
  if (cache) {
    const put = cache.put(cacheKey, json(r.data, 200, { "cache-control": "public, max-age=2592000" }));
    waitUntil ? waitUntil(put) : await put;
  }
  return json(r.data, 200, { "x-axio-cache": "miss" });
}
