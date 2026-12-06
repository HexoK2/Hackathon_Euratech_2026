// GET /api/config : la clé web Firebase, gardée hors du dépôt (variable FIREBASE_API_KEY).
// Elle reste une clé publique côté navigateur ; elle est restreinte aux domaines d'aXio dans Google Cloud.
export function onRequestGet({ env }) {
  const apiKey = String(env.FIREBASE_API_KEY || "").replace(/^\uFEFF/, "").trim() || null;
  return new Response(JSON.stringify({ apiKey }), {
    status: apiKey ? 200 : 404,
    headers: { "content-type": "application/json", "cache-control": "public, max-age=3600" },
  });
}
