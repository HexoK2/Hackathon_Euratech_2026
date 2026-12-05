// Cloudflare Pages Function : POST /api/scan
// Reçoit { image: <base64>, mime: "image/jpeg" } et renvoie les erreurs lues par Gemini.
// La clé reste côté serveur (variable GEMINI_API_KEY, dans .dev.vars en local).

const COURS = ["affine", "second_degre", "derivee", "autre"];

const PROMPT = `Tu es professeur de mathématiques au lycée en France. On te donne la photo d'une copie d'élève (DS ou DM), faite ou non.
Repère chaque réponse fausse ET chaque question non traitée. Ignore les réponses justes.

Pour chaque problème trouvé :
- bbox : la zone de la réponse de l'élève sur la photo (ou la zone vide où la réponse devait être), au format [ymin, xmin, ymax, xmax] normalisé entre 0 et 1000.
- type : "erreur" ou "non_fait".
- exercice : ex. "Exercice 2".
- enonce : la question, recopiée brièvement.
- reponse_eleve : ce que l'élève a écrit (vide si non fait).
- expr_eleve : la fonction de l'élève, en syntaxe math.js avec la variable x ("*" explicite, "^" pour les puissances, exp(), log() pour ln, sqrt()). null si non fait ou si ce n'est pas une fonction de x.
- expr_correcte : la bonne fonction, même syntaxe. null si la réponse n'est pas une fonction de x.
- points_cles : 1 à 3 points (x, y) tirés de l'énoncé ou de la bonne réponse, qui montrent que la réponse de l'élève est fausse. label court (ex. "A(0;3)", "racine", "pente en 0").
- domaine : [xmin, xmax] où tracer les courbes pour bien voir l'erreur.
- pourquoi_faux : 1 à 2 phrases, tutoiement, qui expliquent pourquoi c'est faux SANS donner la bonne réponse.
- indice : 1 phrase pour aider l'élève à se corriger, sans donner la réponse.
- pourquoi_juste : 1 à 2 phrases qui expliquent la bonne réponse (montrées seulement quand l'élève a trouvé).
- cours : un de ${COURS.join(", ")}.

Réponds en français, uniquement en JSON.`;

const num = { type: "NUMBER" };
const str = { type: "STRING" };
const SCHEMA = {
  type: "OBJECT",
  properties: {
    titre: str,
    erreurs: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          bbox: { type: "ARRAY", items: num },
          type: { type: "STRING", enum: ["erreur", "non_fait"] },
          exercice: str,
          enonce: str,
          reponse_eleve: str,
          expr_eleve: { type: "STRING", nullable: true },
          expr_correcte: { type: "STRING", nullable: true },
          points_cles: {
            type: "ARRAY",
            items: { type: "OBJECT", properties: { x: num, y: num, label: str }, required: ["x", "y", "label"] },
          },
          domaine: { type: "ARRAY", items: num },
          pourquoi_faux: str,
          indice: str,
          pourquoi_juste: str,
          cours: { type: "STRING", enum: COURS },
        },
        required: ["bbox", "type", "exercice", "enonce", "pourquoi_faux", "indice", "pourquoi_juste", "cours"],
      },
    },
  },
  required: ["erreurs"],
};

async function callGemini(model, key, image, mime) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  return fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ inline_data: { mime_type: mime, data: image } }, { text: PROMPT }] }],
      generationConfig: { responseMimeType: "application/json", responseSchema: SCHEMA, temperature: 0.2 },
    }),
  });
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export async function onRequestPost({ request, env }) {
  if (!env.GEMINI_API_KEY) return json({ error: "GEMINI_API_KEY manquante côté serveur" }, 500);
  let body;
  try { body = await request.json(); } catch { return json({ error: "JSON invalide" }, 400); }
  const { image, mime = "image/jpeg" } = body || {};
  if (!image || image.length > 8_000_000) return json({ error: "Image manquante ou trop lourde" }, 400);

  // Modèle configurable ; repli sur l'alias "latest" si le modèle épinglé n'existe pas.
  const models = [env.GEMINI_MODEL || "gemini-3.6-flash", "gemini-flash-latest"];
  let res;
  for (const m of models) {
    res = await callGemini(m, env.GEMINI_API_KEY, image, mime);
    if (res.status !== 404) break;
  }
  if (!res.ok) return json({ error: `Gemini ${res.status}`, detail: (await res.text()).slice(0, 500) }, 502);

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  try {
    return json(JSON.parse(text));
  } catch {
    return json({ error: "Réponse Gemini illisible", detail: text.slice(0, 500) }, 502);
  }
}
