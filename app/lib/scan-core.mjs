// Cœur du scan, partagé par la Pages Function (functions/api/scan.js) et le banc de test (tools/eval-scan.mjs).
// Objectif : même copie => mêmes réponses. Température 0, graine fixe, schéma strict, post-traitement déterministe.

export const PROMPT_VERSION = "scan-v4";

// Sections du polycopié M11 (voir public/courses.js) : Gemini doit choisir dans cette liste fermée.
export const SECTIONS = {
  "1.1": "Des entiers naturels aux nombres réels", "1.2": "Propriétés essentielles des nombres réels", "1.3": "Suites numériques",
  "2.1": "Complexes : définitions et opérations", "2.2": "Module et argument", "2.3": "Racines carrées d'un complexe",
  "2.4": "Équations du second degré (discriminant)", "2.5": "Racines n-ièmes", "3.1": "Notion de fonction (dont fonctions affines, sens de variation)",
  "3.2": "Monômes, exponentielle et logarithme", "3.3": "Fonctions trigonométriques et réciproques",
  "4.1": "Limite en un point", "4.2": "Limite à l'infini", "4.3": "Fonctions continues",
  "5.1": "Dérivabilité : définition, tangente, règles de calcul", "5.2": "Dérivées de fonctions usuelles", "5.3": "Théorèmes généraux (Rolle, accroissements finis, extremums)",
  "6.1": "Primitive d'une fonction", "6.2": "Primitive d'une fonction rationnelle", "6.3": "Primitive d'une fraction en sin x, cos x",
  "6.4": "Calcul intégral et sommes de Riemann", "7.1": "DL : notion et DL usuels en 0", "7.2": "Calculs de DL", "7.3": "Applications des DL",
  "8.1": "Équations différentielles du premier ordre", "8.2": "Équations différentielles du second ordre",
};
const COURS = Object.keys(SECTIONS);

export const PROMPT = `Tu es professeur de mathématiques en France (lycée et première année de licence). On te donne la photo d'une copie d'élève (DS, DM, interrogation), manuscrite ou tapée, parfois de travers, parfois déjà annotée par un professeur.

Ta mission : repérer les réponses FAUSSES et les questions NON TRAITÉES. Ignore les réponses justes.

Règles de fiabilité (très important) :
- Refais toi-même chaque calcul avant de déclarer une erreur. Ne signale une erreur que si tu en es certain. Dans le doute, ne la signale pas.
- Lis ce que l'ÉLÈVE a écrit. Les annotations du professeur (souvent en rouge, ou des notes dans la marge) peuvent t'aider à repérer une erreur, mais ne les recopie jamais comme réponse de l'élève.
- Si l'image n'est pas une copie de mathématiques, ou si elle est illisible, renvoie "erreurs": [].
- Au plus 8 éléments, dans l'ordre de lecture (de haut en bas, puis de gauche à droite).
- Recopie fidèlement la réponse de l'élève (reponse_eleve), sans la corriger.

Pour chaque problème trouvé :
- bbox : la zone de la réponse de l'élève sur la photo (ou la zone vide où la réponse devait être), au format [ymin, xmin, ymax, xmax] normalisé entre 0 et 1000.
- type : "erreur" ou "non_fait".
- exercice : ex. "Exercice 2" ou "Ex. 1 b)".
- enonce : la question, recopiée brièvement.
- reponse_eleve : ce que l'élève a écrit (vide si non fait).
- visu : la visualisation qui fait le mieux comprendre CETTE erreur :
  "signe" si la question porte sur un tableau de signes, le signe d'une expression, un discriminant Δ et le signe d'un trinôme, ou un tableau de variations (signe de la dérivée) ;
  "inequation" si on demande de résoudre une inéquation (<, ≤, >, ≥) ;
  "equation" si on demande de résoudre une équation en x ;
  "fonction" si la réponse attendue est une fonction de x (dérivée, primitive, DL, expression de f, tangente…) ;
  "valeur" si la réponse attendue est un nombre (limite, intégrale, image, discriminant, calcul…) ;
  "aucun" sinon (raisonnement, rédaction, logique).
- Si visu = "signe" : expr_signe = l'expression dont on étudie le signe, en syntaxe math.js en x (ex. "x^2 - 4*x + 3", ou la dérivée pour un tableau de variations) ; signes_eleve = les signes écrits par l'élève, de gauche à droite, un par intervalle ("+" ou "-"), vide si non fait.
- Si visu = "inequation" : gauche et droite = les deux membres (syntaxe math.js en x), relation = "<", "<=", ">" ou ">=" ; intervalle_eleve = l'ensemble des solutions donné par l'élève, en notation d'intervalles (ex. "]-inf ; 1[ U ]3 ; +inf[").
- Si visu = "equation" : gauche et droite = les deux membres de l'équation (syntaxe math.js en x, ex. "x^2 - 4*x" et "1"), solutions_eleve = les valeurs trouvées par l'élève (ex. [1, 5]).
- Si visu = "valeur" : valeur_correcte = le bon nombre en syntaxe math.js (ex. "1/2", "pi/4"), valeur_eleve = celui de l'élève.
- expr_eleve : la fonction de l'élève, en syntaxe math.js avec la variable x ("*" explicite, "^" pour les puissances, exp(), log() pour ln, sqrt()). null si non fait ou si ce n'est pas une fonction de x.
- expr_correcte : la bonne fonction, même syntaxe, TOUJOURS remplie quand la réponse attendue est une fonction de x (même si l'élève n'a rien écrit). null seulement si la réponse n'est pas une fonction de x.
- etapes_eleve : si l'élève a écrit un calcul en plusieurs lignes, ces lignes recopiées (2 à 6 lignes courtes), sinon [].
- etape_fausse : l'indice (à partir de 0) de la première ligne de etapes_eleve qui est fausse, ou -1.
- points_cles : 1 à 3 points (x, y) tirés de l'énoncé ou de la bonne réponse, qui montrent que la réponse de l'élève est fausse. label court (ex. "A(0;3)", "racine", "pente en 0").
- domaine : [xmin, xmax] où tracer les courbes pour bien voir l'erreur.
- pourquoi_faux : 1 à 2 phrases, tutoiement, qui expliquent pourquoi c'est faux SANS donner la bonne réponse.
- indice : 1 phrase pour aider l'élève à se corriger, sans donner la réponse.
- pourquoi_juste : 1 à 2 phrases qui expliquent la bonne réponse (montrées seulement quand l'élève a trouvé).
- expr_reference : (optionnel) une fonction de l'énoncé à tracer pour comparaison, ex. "cos(x)" pour un DL de cos x. Sinon null.
- ref_label : nom court de cette fonction, ex. "cos x".
- bloc : 1 (notion de base), 2 (calcul courant) ou 3 (cas difficile) selon le niveau de l'erreur.
- cours : la section du cours qui traite la notion, parmi : ${Object.entries(SECTIONS).map(([k, v]) => k + " " + v).join(" ; ")}.

Tous les champs doivent être présents : mets null (ou [] / -1) pour ceux qui ne s'appliquent pas.
Réponds en français, uniquement en JSON.`;

const num = { type: "NUMBER" };
const str = { type: "STRING" };
const nstr = { type: "STRING", nullable: true };
export const SCHEMA = {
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
          visu: { type: "STRING", enum: ["signe", "inequation", "equation", "fonction", "valeur", "aucun"] },
          gauche: nstr, droite: nstr,
          relation: { type: "STRING", enum: ["<", "<=", ">", ">="], nullable: true },
          intervalle_eleve: nstr,
          expr_signe: nstr,
          signes_eleve: { type: "ARRAY", items: str },
          solutions_eleve: { type: "ARRAY", items: num },
          valeur_correcte: nstr, valeur_eleve: nstr,
          expr_eleve: nstr, expr_correcte: nstr,
          etapes_eleve: { type: "ARRAY", items: str },
          etape_fausse: { type: "INTEGER" },
          points_cles: {
            type: "ARRAY",
            items: { type: "OBJECT", properties: { x: num, y: num, label: str }, required: ["x", "y", "label"] },
          },
          domaine: { type: "ARRAY", items: num },
          expr_reference: nstr, ref_label: nstr,
          pourquoi_faux: str, indice: str, pourquoi_juste: str,
          cours: { type: "STRING", enum: COURS },
          bloc: { type: "INTEGER" },
        },
        // Tous les champs sont exigés (null ou [] si sans objet) : sinon le modèle les omet d'un scan à l'autre.
        required: ["bbox", "type", "visu", "exercice", "enonce", "reponse_eleve", "pourquoi_faux", "indice", "pourquoi_juste", "cours", "bloc",
          "expr_eleve", "expr_correcte", "valeur_eleve", "valeur_correcte", "gauche", "droite", "relation", "intervalle_eleve", "expr_signe",
          "signes_eleve", "solutions_eleve", "etapes_eleve", "etape_fausse", "points_cles", "domaine", "expr_reference", "ref_label"],
        propertyOrdering: ["exercice", "enonce", "reponse_eleve", "type", "bbox", "visu", "etapes_eleve", "etape_fausse"],
      },
    },
  },
  required: ["erreurs"],
};

// Réglages qui rendent la réponse reproductible : pas d'aléa d'échantillonnage, graine fixe.
export const GEN = { temperature: 0, topP: 1, topK: 1, seed: 20261206, candidateCount: 1 };

export async function callGemini(model, key, image, mime, thinking, fetchImpl = fetch) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  return fetchImpl(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ inline_data: { mime_type: mime, data: image } }, { text: PROMPT }] }],
      generationConfig: {
        responseMimeType: "application/json", responseSchema: SCHEMA, ...GEN,
        ...(thinking ? { thinkingConfig: { thinkingLevel: thinking } } : {}),
      },
    }),
  });
}

// Appelle Gemini (modèle épinglé, puis repli) et renvoie { data } ou { error, status, detail }.
export async function scanImage({ key, image, mime = "image/jpeg", model, thinking = "low", fetchImpl = fetch, wait = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  // Modèle épinglé puis repli. Sur surcharge (429/500/503) : 2 nouvelles tentatives espacées, puis modèle suivant.
  const models = [...new Set([model || "gemini-3.6-flash", "gemini-flash-latest", "gemini-3.5-flash-lite"])];
  let res, lastErr = null;
  outer: for (const m of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await callGemini(m, key, image, mime, thinking, fetchImpl);
      if (res.status === 400 && thinking) res = await callGemini(m, key, image, mime, null, fetchImpl);
      if (res.ok) break outer;
      if (res.status !== 404) lastErr = res;
      if (res.status === 404) break;                       // modèle inconnu : suivant
      if (![429, 500, 502, 503, 504].includes(res.status)) break outer;
      if (attempt < 2) await wait(attempt ? 4000 : 1500);
    }
  }
  if (!res.ok && lastErr) res = lastErr;
  if (!res.ok) return { error: res.status === 503 || res.status === 429 ? "Gemini est surchargé, réessaie dans une minute" : `Gemini ${res.status}`, status: 502, detail: (await res.text()).slice(0, 500) };
  const out = await res.json();
  const text = out?.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text || "").join("") || "";
  try { return { data: { ...postProcess(JSON.parse(text)), modele: out.modelVersion || null } }; }
  catch { return { error: "Réponse Gemini illisible", status: 502, detail: text.slice(0, 500) }; }
}

/* ---------- Post-traitement déterministe ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const round = (v, k = 1e6) => Math.round(v * k) / k;
const cleanStr = (s) => (typeof s === "string" ? s.replace(/\s+/g, " ").trim() : s ?? null);

// Range les erreurs dans l'ordre de lecture, arrondit les nombres, enlève les doublons et les champs incohérents.
export function postProcess(data) {
  const list = Array.isArray(data?.erreurs) ? data.erreurs : [];
  const out = [];
  for (const e0 of list) {
    if (!Array.isArray(e0?.bbox) || e0.bbox.length !== 4 || !e0.bbox.every((v) => Number.isFinite(+v))) continue;
    const e = { ...e0 };
    let [y0, x0, y1, x1] = e.bbox.map((v) => clamp(Math.round(+v), 0, 1000));
    if (y1 < y0) [y0, y1] = [y1, y0];
    if (x1 < x0) [x0, x1] = [x1, x0];
    if (y1 - y0 < 8) y1 = Math.min(1000, y0 + 8);
    if (x1 - x0 < 8) x1 = Math.min(1000, x0 + 8);
    e.bbox = [y0, x0, y1, x1];
    for (const k of ["exercice", "enonce", "reponse_eleve", "pourquoi_faux", "indice", "pourquoi_juste", "gauche", "droite", "expr_eleve", "expr_correcte", "expr_signe", "expr_reference", "valeur_correcte", "valeur_eleve", "intervalle_eleve", "ref_label"]) if (k in e) e[k] = cleanStr(e[k]);
    // expressions math.js : sans espaces, pour que « 1 - x^2 / 2 » et « 1 - x^2/2 » soient identiques
    for (const k of ["gauche", "droite", "expr_eleve", "expr_correcte", "expr_signe", "expr_reference", "valeur_correcte", "valeur_eleve"]) if (typeof e[k] === "string") e[k] = e[k].replace(/\s+/g, "") || null;
    e.type = e.type === "non_fait" ? "non_fait" : "erreur";
    if (!COURS.includes(e.cours)) e.cours = null;
    e.bloc = clamp(Math.round(+e.bloc || 1), 1, 3);
    e.points_cles = (e.points_cles || []).filter((p) => Number.isFinite(+p.x) && Number.isFinite(+p.y)).slice(0, 3).map((p) => ({ x: round(+p.x), y: round(+p.y), label: cleanStr(p.label) || "" }));
    e.solutions_eleve = (e.solutions_eleve || []).map(Number).filter(Number.isFinite).map((v) => round(v)).sort((a, b) => a - b);
    e.signes_eleve = (e.signes_eleve || []).map((s) => (/^\s*[-−–]/.test(s) ? "-" : /^\s*\+/.test(s) ? "+" : "0"));
    e.etapes_eleve = (e.etapes_eleve || []).map(cleanStr).filter(Boolean).slice(0, 6);
    e.etape_fausse = Number.isInteger(e.etape_fausse) && e.etape_fausse >= 0 && e.etape_fausse < e.etapes_eleve.length ? e.etape_fausse : -1;
    const d = (e.domaine || []).map(Number);
    e.domaine = d.length === 2 && Number.isFinite(d[0]) && Number.isFinite(d[1]) && d[0] < d[1] ? [round(d[0], 1e3), round(d[1], 1e3)] : null;
    delete e.solutions; // recalculées dans le navigateur à partir de l'équation, pas confiées à l'IA
    out.push(e);
  }
  // doublons : même zone (recouvrement > 60 %) et même exercice
  const area = (b) => (b[2] - b[0]) * (b[3] - b[1]);
  const inter = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const kept = [];
  for (const e of out) if (!kept.some((k) => inter(k.bbox, e.bbox) > 0.6 * Math.min(area(k.bbox), area(e.bbox)))) kept.push(e);
  // ordre de lecture : bandes de 40/1000 en hauteur, puis gauche → droite
  kept.sort((a, b) => Math.round(a.bbox[0] / 40) - Math.round(b.bbox[0] / 40) || a.bbox[1] - b.bbox[1] || a.bbox[0] - b.bbox[0]);
  return { titre: cleanStr(data?.titre) || "", version: PROMPT_VERSION, erreurs: kept.slice(0, 8) };
}

// Empreinte stable d'un résultat : sert à vérifier que 3 scans de la même copie disent la même chose.
export function signature(data) {
  return (data.erreurs || []).map((e) => [e.exercice, e.type, e.visu, e.reponse_eleve, e.expr_correcte || e.valeur_correcte || e.expr_signe || [e.gauche, e.relation, e.droite].filter(Boolean).join(" ") || "", e.cours].join(" | "));
}
