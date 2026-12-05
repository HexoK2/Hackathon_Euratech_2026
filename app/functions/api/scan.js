// Cloudflare Pages Function : POST /api/scan
// Reçoit { image: <base64>, mime: "image/jpeg" } et renvoie les erreurs lues par Gemini.
// La clé reste côté serveur (variable GEMINI_API_KEY, dans .dev.vars en local).

// Sections du polycopié M11 (voir public/courses.js) : Gemini doit choisir dans cette liste fermée.
const SECTIONS = {
  "1.1": "Des entiers naturels aux nombres réels", "1.2": "Propriétés essentielles des nombres réels", "1.3": "Suites numériques",
  "2.1": "Complexes : définitions et opérations", "2.2": "Module et argument", "2.3": "Racines carrées d'un complexe",
  "2.4": "Équations du second degré", "2.5": "Racines n-ièmes", "3.1": "Notion de fonction (dont fonctions affines)",
  "3.2": "Monômes, exponentielle et logarithme", "3.3": "Fonctions trigonométriques et réciproques",
  "4.1": "Limite en un point", "4.2": "Limite à l'infini", "4.3": "Fonctions continues",
  "5.1": "Dérivabilité : définition et propriétés", "5.2": "Dérivées de fonctions usuelles", "5.3": "Théorèmes généraux (Rolle, accroissements finis)",
  "6.1": "Primitive d'une fonction", "6.2": "Primitive d'une fonction rationnelle", "6.3": "Primitive d'une fraction en sin x, cos x",
  "6.4": "Calcul intégral et sommes de Riemann", "7.1": "DL : notion et DL usuels en 0", "7.2": "Calculs de DL", "7.3": "Applications des DL",
  "8.1": "Équations différentielles du premier ordre", "8.2": "Équations différentielles du second ordre",
};
const COURS = Object.keys(SECTIONS);

const PROMPT = `Tu es professeur de mathématiques au lycée en France. On te donne la photo d'une copie d'élève (DS ou DM), faite ou non.
Repère chaque réponse fausse ET chaque question non traitée. Ignore les réponses justes.

Pour chaque problème trouvé :
- bbox : la zone de la réponse de l'élève sur la photo (ou la zone vide où la réponse devait être), au format [ymin, xmin, ymax, xmax] normalisé entre 0 et 1000.
- type : "erreur" ou "non_fait".
- exercice : ex. "Exercice 2".
- enonce : la question, recopiée brièvement.
- reponse_eleve : ce que l'élève a écrit (vide si non fait).
- visu : le type de visualisation qui colle à l'exercice :
  "fonction" si la réponse attendue est une fonction de x (dérivée, primitive, DL, expression de f…) ;
  "equation" si on demande de résoudre une équation ou une inéquation en x ;
  "valeur" si la réponse attendue est un nombre (limite, intégrale, image, calcul…) ;
  "aucun" sinon.
- Si visu = "equation" : gauche et droite = les deux membres de l'équation (syntaxe math.js en x, ex. "x^2 - 4*x" et "1"),
  solutions = toutes les solutions réelles exactes en décimal (ex. [-0.2360679, 4.2360679]), solutions_eleve = les valeurs trouvées par l'élève (ex. [1, 5]).
- Si visu = "valeur" : valeur_correcte = le bon nombre en syntaxe math.js (ex. "1/2", "pi/4"), valeur_eleve = celui de l'élève.
- expr_eleve : la fonction de l'élève, en syntaxe math.js avec la variable x ("*" explicite, "^" pour les puissances, exp(), log() pour ln, sqrt()). null si non fait ou si ce n'est pas une fonction de x.
- expr_correcte : la bonne fonction, même syntaxe. null si la réponse n'est pas une fonction de x.
- points_cles : 1 à 3 points (x, y) tirés de l'énoncé ou de la bonne réponse, qui montrent que la réponse de l'élève est fausse. label court (ex. "A(0;3)", "racine", "pente en 0").
- domaine : [xmin, xmax] où tracer les courbes pour bien voir l'erreur (pour une équation : englobe les solutions et celles de l'élève).
- pourquoi_faux : 1 à 2 phrases, tutoiement, qui expliquent pourquoi c'est faux SANS donner la bonne réponse.
- indice : 1 phrase pour aider l'élève à se corriger, sans donner la réponse.
- pourquoi_juste : 1 à 2 phrases qui expliquent la bonne réponse (montrées seulement quand l'élève a trouvé).
- expr_reference : (optionnel) une fonction de l'énoncé à tracer pour comparaison, ex. "cos(x)" pour un DL de cos x. Sinon null.
- ref_label : nom court de cette fonction, ex. "cos x".
- bloc : 1 (notion de base), 2 (calcul courant) ou 3 (cas difficile) selon le niveau de l'erreur.
- cours : la section du cours qui traite la notion, parmi : ${Object.entries(SECTIONS).map(([k, v]) => k + " " + v).join(" ; ")}.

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
          visu: { type: "STRING", enum: ["fonction", "equation", "valeur", "aucun"] },
          gauche: { type: "STRING", nullable: true },
          droite: { type: "STRING", nullable: true },
          solutions: { type: "ARRAY", items: num },
          solutions_eleve: { type: "ARRAY", items: num },
          valeur_correcte: { type: "STRING", nullable: true },
          valeur_eleve: { type: "STRING", nullable: true },
          expr_eleve: { type: "STRING", nullable: true },
          expr_correcte: { type: "STRING", nullable: true },
          points_cles: {
            type: "ARRAY",
            items: { type: "OBJECT", properties: { x: num, y: num, label: str }, required: ["x", "y", "label"] },
          },
          domaine: { type: "ARRAY", items: num },
          expr_reference: { type: "STRING", nullable: true },
          ref_label: { type: "STRING", nullable: true },
          pourquoi_faux: str,
          indice: str,
          pourquoi_juste: str,
          cours: { type: "STRING", enum: COURS },
          bloc: { type: "INTEGER" },
        },
        required: ["bbox", "type", "visu", "exercice", "enonce", "pourquoi_faux", "indice", "pourquoi_juste", "cours"],
      },
    },
  },
  required: ["erreurs"],
};

async function callGemini(model, key, image, mime, thinking) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  return fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ inline_data: { mime_type: mime, data: image } }, { text: PROMPT }] }],
      generationConfig: {
        responseMimeType: "application/json", responseSchema: SCHEMA, temperature: 0.2,
        // Raisonnement réduit : beaucoup plus rapide pour la démo.
        ...(thinking ? { thinkingConfig: { thinkingLevel: thinking } } : {}),
      },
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
  const thinking = env.GEMINI_THINKING === "off" ? null : env.GEMINI_THINKING || "low";
  for (const m of models) {
    res = await callGemini(m, env.GEMINI_API_KEY, image, mime, thinking);
    if (res.status === 400 && thinking) res = await callGemini(m, env.GEMINI_API_KEY, image, mime, null); // modèle sans thinkingLevel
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
