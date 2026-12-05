// Cloudflare Pages Function : POST /api/scan
// Reçoit { image: <base64>, mime: "image/jpeg" } et renvoie les erreurs lues par Gemini.
// La clé reste côté serveur (variable GEMINI_API_KEY, dans .dev.vars en local).
// Fiabilité : même image => même réponse (réglages déterministes + cache serveur par empreinte de l'image).
import { scanImage, PROMPT_VERSION } from "../../lib/scan-core.mjs";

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
  const { image, mime = "image/jpeg" } = body || {};
  if (!image || image.length > 8_000_000) return json({ error: "Image manquante ou trop lourde" }, 400);

  // Cache serveur : clé = hash de l'image reçue. Rescanner la même copie renvoie exactement le même résultat.
  const cacheKey = new Request(`https://cache.axio/scan/${PROMPT_VERSION}/${await sha256(image)}`);
  let cache = null;
  try { cache = caches.default; const hit = await cache.match(cacheKey); if (hit) return json(await hit.json(), 200, { "x-axio-cache": "hit" }); } catch { cache = null; }

  const r = await scanImage({
    key: env.GEMINI_API_KEY, image, mime,
    model: env.GEMINI_MODEL, thinking: env.GEMINI_THINKING === "off" ? null : env.GEMINI_THINKING || "low",
  });
  if (r.error) return json({ error: r.error, detail: r.detail }, r.status || 502);
  if (cache) {
    const put = cache.put(cacheKey, json(r.data, 200, { "cache-control": "public, max-age=2592000" }));
    waitUntil ? waitUntil(put) : await put;
  }
  return json(r.data, 200, { "x-axio-cache": "miss" });
}
