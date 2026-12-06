// Cœur du scan, partagé par la Pages Function (functions/api/scan.js) et le banc de test (tools/eval-scan.mjs).
// Objectif : même copie => mêmes réponses. Température 0, graine fixe, schéma strict, post-traitement déterministe.

export const PROMPT_VERSION = "scan-v5";
export const LIRE_VERSION = "lire-v5";
export const ANALYSE_VERSION = "analyse-v3";

// Domaine de la notion : une liste générique (programme de lycée et de début de licence), indépendante de tout support de cours.
// L'app relie ensuite ce domaine à ses propres leçons (voir THEME_SECTION dans public/app.js).
export const THEMES = ["nombres", "equations", "inequations", "fonctions", "exp_log", "trigonometrie", "suites", "limites", "derivees",
  "primitives_integrales", "developpements_limites", "equations_differentielles", "complexes", "probabilites", "geometrie", "autre"];

const REGLES_INTRO = `Tu es professeur de mathématiques en France (lycée et première année de licence). On te donne la photo d'une copie d'élève (DS, DM, interrogation), manuscrite ou tapée, parfois de travers, parfois déjà annotée par un professeur.

Ta mission : repérer les réponses FAUSSES et les questions NON TRAITÉES. Ignore les réponses justes.

Règles de fiabilité (très important) :
- Refais toi-même chaque calcul avant de déclarer une erreur. Ne signale une erreur que si tu en es certain. Dans le doute, ne la signale pas.
- Lis ce que l'ÉLÈVE a écrit. Les annotations du professeur (souvent en rouge, ou des notes dans la marge) peuvent t'aider à repérer une erreur, mais ne les recopie jamais comme réponse de l'élève.
- Si l'image n'est pas une copie de mathématiques, ou si elle est illisible, renvoie "erreurs": [].
- Au plus 8 éléments, dans l'ordre de lecture (de haut en bas, puis de gauche à droite).
- Recopie fidèlement la réponse de l'élève (reponse_eleve), sans la corriger.

`;
const CORPS = `- type : "erreur" ou "non_fait".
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
- theme : le domaine de la notion, parmi : ${THEMES.join(", ")}.
- notion : le nom court de la notion en jeu, ex. « équation produit nul », « dérivée d'un produit ».

Tous les champs doivent être présents : mets null (ou [] / -1) pour ceux qui ne s'appliquent pas.
Réponds en français, uniquement en JSON.`;
export const PROMPT = REGLES_INTRO + "Pour chaque problème trouvé :\n" + `- bbox : la zone de la réponse de l'élève sur la photo (ou la zone vide où la réponse devait être), au format [ymin, xmin, ymax, xmax] normalisé entre 0 et 1000.
` + CORPS;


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
          theme: { type: "STRING", enum: THEMES }, notion: str,
          bloc: { type: "INTEGER" },
        },
        // Tous les champs sont exigés (null ou [] si sans objet) : sinon le modèle les omet d'un scan à l'autre.
        required: ["bbox", "type", "visu", "exercice", "enonce", "reponse_eleve", "pourquoi_faux", "indice", "pourquoi_juste", "theme", "notion", "bloc",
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
    if (!THEMES.includes(e.theme)) e.theme = "autre";
    e.notion = cleanStr(e.notion) || null;
    delete e.cours;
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
  return (data.erreurs || []).map((e) => [e.exercice, e.type, e.visu, e.reponse_eleve, e.expr_correcte || e.valeur_correcte || e.expr_signe || [e.gauche, e.relation, e.droite].filter(Boolean).join(" ") || "", e.theme].join(" | "));
}

/* =====================================================================
   Scan en deux étapes (rapide) :
   1) lireImage : transcription seule de la photo, ligne par ligne (modèle léger, sans réflexion).
   2) analyserTexte : recherche des erreurs sur le texte (la copie numérique, éditable par l'élève).
   Le texte est bien plus léger qu'une image et la transcription est vérifiable : l'élève corrige une
   faute de lecture avant l'analyse. Même texte => même analyse (réglages déterministes + cache).
   ===================================================================== */

export const LIRE_PROMPT = `D'abord, dis ce que montre l'image (champ type_image) :
- "copie_maths" : une copie, un exercice, un brouillon ou un énoncé de mathématiques (manuscrit, imprimé ou photo d'écran) avec des calculs, formules ou équations lisibles ;
- "pas_maths" : autre chose (capture d'écran d'un site ou d'une appli, photo, texte sans mathématiques, dessin…) ;
- "illisible" : il y a bien des mathématiques mais trop floues, sombres, coupées ou petites pour être lues ;
- "vide" : page blanche ou presque, sans réponse écrite.
confiance : ta certitude entre 0 et 1. raison : une phrase courte qui décrit ce que tu vois.
Si type_image n'est pas "copie_maths", renvoie "lignes": [] et arrête-toi là.

Sinon, transcris fidèlement la copie ligne par ligne.
- Une entrée par ligne écrite par l'ÉLÈVE, dans l'ordre de lecture. Si la page a des blocs côte à côte (calcul à gauche, suite à droite), transcris un bloc entier puis le suivant.
- Recopie exactement ce qui est écrit, y compris les erreurs : ne corrige RIEN, ne complète rien.
- Ignore les annotations du professeur (en rouge, notes, traits dans la marge) et les passages rayés.
- Confidentialité : ne recopie JAMAIS de donnée personnelle (nom, prénom, classe, établissement, date de naissance, e-mail, téléphone) : saute ces lignes ; si une ligne en contient au milieu de maths, remplace la donnée par [masqué]. Ne la mets pas non plus dans titre ni dans raison.
- perso : pour CHAQUE zone de la photo qui contient une donnée personnelle (par ex. « Nom : … », « Prénom : … », « Classe : … », un nom écrit seul en haut de la page), ajoute { type, bbox } avec bbox = [ymin, xmin, ymax, xmax] entre 0 et 1000, qui couvre l'étiquette ET ce qui est écrit après. Ne recopie jamais la valeur elle-même. S'il n'y en a pas, renvoie "perso": [].
- Notation lisible : x², x³, √3, ⇔, Δ, ≤, ≥, ≠, π, fractions avec / (ex. (x+1)/2), multiplication implicite comme sur la copie (2x, 3(x-1)).
- Garde les numéros et titres (« Exercice 3 », « 1. », « a) ») au début de leur ligne.
- bbox : la zone de la ligne sur la photo, [ymin, xmin, ymax, xmax] normalisé entre 0 et 1000.
- titre : le titre de la copie s'il y en a un, sinon "".
Réponds uniquement en JSON.`;

export const LIRE_SCHEMA = {
  type: "OBJECT",
  properties: {
    type_image: { type: "STRING", enum: ["copie_maths", "pas_maths", "illisible", "vide"] },
    confiance: num,
    raison: str,
    titre: str,
    perso: { type: "ARRAY", items: { type: "OBJECT", properties: { type: { type: "STRING", enum: ["nom", "prenom", "classe", "etablissement", "autre"] }, bbox: { type: "ARRAY", items: num } }, required: ["type", "bbox"], propertyOrdering: ["type", "bbox"] } },
    lignes: { type: "ARRAY", items: { type: "OBJECT", properties: { texte: str, bbox: { type: "ARRAY", items: num } }, required: ["texte", "bbox"], propertyOrdering: ["texte", "bbox"] } },
  },
  required: ["type_image", "confiance", "raison", "titre", "perso", "lignes"],
  propertyOrdering: ["type_image", "confiance", "raison", "titre", "perso", "lignes"],
};

export const ANALYSE_PROMPT = `Tu es professeur de mathématiques en France (lycée et première année de licence). On te donne la transcription d'une copie d'élève (DS, DM, interrogation), ligne par ligne. Chaque ligne commence par son numéro entre crochets, ex. [3].

Ta mission : repérer les réponses FAUSSES et les questions NON TRAITÉES. Ignore les réponses justes.

Règles de fiabilité (très important) :
- Refais toi-même chaque calcul avant de déclarer une erreur. Ne signale une erreur que si tu en es certain. Dans le doute, ne la signale pas.
- La transcription vient d'une photo : si une ligne paraît absurde à cause d'une faute de lecture évidente (un caractère mal lu), ne la signale pas.
- Si le texte n'est pas une copie de mathématiques, renvoie "erreurs": [].
- Au plus 8 éléments, dans l'ordre des lignes.
- Recopie fidèlement la réponse de l'élève (reponse_eleve), sans la corriger.

Pour chaque problème trouvé :
- lignes : les numéros des lignes de la copie qui portent cette réponse (le calcul de l'élève pour cette question), dans l'ordre. Pour une question non faite, la ligne de l'énoncé ou du numéro de question.
- ligne_fausse : le numéro de la PREMIÈRE ligne fausse parmi elles : la première ligne qui ne découle pas correctement de la précédente. Une ligne juste suivie d'une déduction fausse n'est PAS la ligne fausse : c'est la déduction qui l'est (ex. « x(x-4) = 1 » est juste, « soit x = 1 » est faux). -1 si aucune.
` + CORPS.replace(/- etapes_eleve :[^\n]*\n- etape_fausse :[^\n]*\n/, "");

const ANALYSE_PROPS = { ...SCHEMA.properties.erreurs.items.properties };
delete ANALYSE_PROPS.bbox; delete ANALYSE_PROPS.etapes_eleve; delete ANALYSE_PROPS.etape_fausse;
export const ANALYSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    erreurs: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { lignes: { type: "ARRAY", items: { type: "INTEGER" } }, ligne_fausse: { type: "INTEGER" }, ...ANALYSE_PROPS },
        required: ["lignes", "ligne_fausse", ...SCHEMA.properties.erreurs.items.required.filter((k) => !["bbox", "etapes_eleve", "etape_fausse"].includes(k))],
        propertyOrdering: ["exercice", "enonce", "lignes", "ligne_fausse", "reponse_eleve", "type", "visu"],
      },
    },
  },
  required: ["erreurs"],
};

async function generate({ key, parts, schema, models, thinking, fetchImpl = fetch, wait = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  let res, lastErr = null;
  const call = (m, th) => fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: { responseMimeType: "application/json", responseSchema: schema, ...GEN, ...(th ? { thinkingConfig: { thinkingLevel: th } } : {}) },
    }),
  });
  outer: for (const m of [...new Set(models.filter(Boolean))]) {
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await call(m, thinking);
      if (res.status === 400 && thinking) res = await call(m, null);   // niveau de réflexion non supporté par ce modèle
      if (res.ok) break outer;
      if (res.status !== 404) lastErr = res;
      if (res.status === 404) break;
      if (![429, 500, 502, 503, 504].includes(res.status)) break outer;
      if (attempt < 2) await wait(attempt ? 3000 : 1000);
    }
  }
  if (!res.ok && lastErr) res = lastErr;
  if (!res.ok) return { error: res.status === 503 || res.status === 429 ? "Gemini est surchargé, réessaie dans une minute" : `Gemini ${res.status}`, status: 502, detail: (await res.text()).slice(0, 500) };
  const out = await res.json();
  const text = out?.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text || "").join("") || "";
  try { return { json: JSON.parse(text), modele: out.modelVersion || null, usage: out.usageMetadata || null }; }
  catch { return { error: "Réponse Gemini illisible", status: 502, detail: text.slice(0, 500) }; }
}

// Étape 1 : photo -> lignes de texte (avec leur zone sur la photo).
export async function lireImage({ key, image, mime = "image/jpeg", model, thinking = "minimal", fetchImpl, wait }) {
  const t0 = Date.now();
  const r = await generate({ key, fetchImpl, wait, thinking, schema: LIRE_SCHEMA,
    models: [model || "gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-flash-latest"],
    parts: [{ inline_data: { mime_type: mime, data: image } }, { text: LIRE_PROMPT }] });
  if (r.error) return r;
  return { data: { ...postLire(r.json), modele: r.modele, ms: Date.now() - t0 } };
}

// Notation unique quelle que soit la façon dont le modèle écrit (LaTeX, ^2, espaces) : même photo => même texte.
export function normMath(t) {
  let s = String(t);
  for (let k = 0; k < 3; k++) s = s.replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)").replace(/\\sqrt\s*\{([^{}]*)\}/g, (_, a) => (/^[\w.]+$/.test(a.trim()) ? "√" + a.trim() : "√(" + a + ")"));
  const tex = { approx: "≈", times: "×", cdot: "×", leq: "≤", le: "≤", geq: "≥", ge: "≥", neq: "≠", ne: "≠", pi: "π", Delta: "Δ", delta: "δ", Leftrightarrow: "⇔", iff: "⇔", Rightarrow: "⇒", infty: "∞", in: "∈", mathbb: "", text: "", left: "", right: "", quad: " ", alpha: "α", beta: "β", lambda: "λ" };
  s = s.replace(/\\([A-Za-z]+)/g, (m, w) => (w in tex ? tex[w] : m)).replace(/\$/g, "").replace(/\{([^{}]*)\}/g, "$1");
  s = s.replace(/\^\(?2\)?(?![\d.])/g, "²").replace(/\^\(?3\)?(?![\d.])/g, "³").replace(/\*/g, "×").replace(/−|–/g, "-");
  s = s.replace(/\s+/g, " ").trim();
  s = s.replace(/\s*([+×\/^])\s*/g, "$1").replace(/\s*-\s*/g, (m, off, all) => {
    // « ou -√3 » (après un mot) garde son espace ; « x - 4 » devient « x-4 »
    const w = all.slice(0, off).match(/(\p{L}+)$/u);
    return off === 0 ? "-" : w && w[1].length >= 2 && /\s/.test(m[0]) ? " -" : "-";
  }).replace(/\/\(([\w.]+)\)/g, "/$1").replace(/^\(([\w.]+)\)\//, "$1/").replace(/\)\s+(?=[(\[])/g, ")");
  s = s.replace(/\s*(=|≈|⇔|⇒|≤|≥|<|>|≠)\s*/g, " $1 ").replace(/\s+/g, " ").trim();
  return s;
}

// Une ligne qui commence par « Nom », « Prénom », « Classe »… suivie d'un mot est une donnée personnelle.
export const LIGNE_PERSO = /^\s*(nom|pr[ée]nom|classe|[ée]l[èe]ve|[ée]tablissement|lyc[ée]e|n[ée]e?\s+le)\b\s*[:.\-–]?\s*\S/i;
const boite = (b) => {
  if (!Array.isArray(b) || b.length !== 4 || !b.every((v) => Number.isFinite(+v))) return null;
  const r = b.map((v) => clamp(Math.round(+v), 0, 1000));
  if (r[2] < r[0]) [r[0], r[2]] = [r[2], r[0]];
  if (r[3] < r[1]) [r[1], r[3]] = [r[3], r[1]];
  return r;
};

export function postLire(d) {
  const lignes = [], perso = [];
  for (const z of Array.isArray(d?.perso) ? d.perso : []) { const bbox = boite(z?.bbox); if (bbox) perso.push({ type: ["nom", "prenom", "classe", "etablissement"].includes(z.type) ? z.type : "autre", bbox }); }
  for (const l of Array.isArray(d?.lignes) ? d.lignes : []) {
    const texte = l?.texte ? normMath(l.texte) : "";
    if (!texte) continue;
    const bbox = boite(l.bbox);
    // Filet de sécurité : si le modèle a quand même recopié « Nom : Dupont », la ligne est retirée et sa zone masquée.
    if (LIGNE_PERSO.test(texte) || /^\[?masqu[ée]\]?$/i.test(texte)) { if (bbox) perso.push({ type: "autre", bbox }); continue; }
    lignes.push({ texte, bbox });
  }
  // Garde-fou : on ne passe à l'analyse que si c'est bien une copie de maths, avec assez de confiance
  // et au moins une ligne qui contient vraiment des maths (chiffres, x, opérateurs, symboles).
  let type = ["copie_maths", "pas_maths", "illisible", "vide"].includes(d?.type_image) ? d.type_image : "copie_maths";
  const conf = Number.isFinite(+d?.confiance) ? clamp(+d.confiance, 0, 1) : 1;
  const mathLines = lignes.filter((l) => /\d|[=+×÷/^²³√∫≤≥<>∑πΔ]|\b[xyz]\b|f\(|\b(sin|cos|ln|exp|lim)\b/i.test(l.texte)).length;
  if (type === "copie_maths" && conf < 0.5) type = "pas_maths";
  if (type === "copie_maths" && lignes.length && !mathLines) type = "pas_maths";
  if (type === "copie_maths" && !lignes.length) type = "vide";
  return { type_image: type, confiance: Math.round(conf * 100) / 100, raison: cleanStr(d?.raison) || "", titre: cleanStr(d?.titre) || "", version: LIRE_VERSION, perso: perso.slice(0, 12), lignes: type === "copie_maths" ? lignes.slice(0, 80) : [] };
}

// Texte canonique envoyé à l'analyse (et clé du cache) : mêmes lignes => même texte => même réponse.
export const texteNumerote = (lignes) => lignes.map((t, i) => `[${i}] ${String(t).replace(/\s+/g, " ").trim()}`).join("\n");

// Étape 2 : lignes de texte -> erreurs.
export async function analyserTexte({ key, lignes, model, thinking = "low", fetchImpl, wait }) {
  const t0 = Date.now();
  const r = await generate({ key, fetchImpl, wait, thinking, schema: ANALYSE_SCHEMA,
    // flash-lite : ~10 s et mêmes erreurs sur 3 essais au banc ; gemini-3.6-flash en secours (plus lent, souvent surchargé)
    models: [model || "gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-flash-latest"],
    parts: [{ text: ANALYSE_PROMPT + "\n\nCopie :\n" + texteNumerote(lignes) }] });
  if (r.error) return r;
  return { data: { ...postAnalyse(r.json, lignes), modele: r.modele, ms: Date.now() - t0 } };
}

export function postAnalyse(d, lignes) {
  const n = lignes.length, out = [];
  for (const e0 of Array.isArray(d?.erreurs) ? d.erreurs : []) {
    const idx = [...new Set((e0.lignes || []).map(Number).filter((v) => Number.isInteger(v) && v >= 0 && v < n))].sort((a, b) => a - b);
    if (!idx.length) continue;
    // on réutilise le post-traitement commun avec une bbox fictive, puis on la retire
    const e = postProcess({ erreurs: [{ ...e0, bbox: [0, 0, 8, 8] }] }).erreurs[0];
    delete e.bbox;
    e.lignes = idx;
    e.etapes_eleve = idx.length > 1 ? idx.slice(0, 6).map((i) => cleanStr(lignes[i])) : [];
    e.etape_fausse = idx.slice(0, 6).indexOf(+e0.ligne_fausse);
    delete e.ligne_fausse;
    out.push(e);
  }
  // doublons : mêmes lignes ; ordre : première ligne
  const seen = new Set(), kept = [];
  for (const e of out.sort((a, b) => a.lignes[0] - b.lignes[0] || a.lignes.length - b.lignes.length)) {
    const k = e.lignes.join(","); if (seen.has(k)) continue; seen.add(k); kept.push(e);
  }
  return { version: ANALYSE_VERSION, erreurs: kept.slice(0, 8) };
}
