// Serveur local sans dépendance : sert public/ et expose /api/statut, /api/scan, /api/coach (Gemini).
// Lancer : node serveur.mjs   puis ouvrir http://localhost:5173
// Clé Gemini (facultative) : variable GEMINI_API_KEY, ou fichier .env ici, ou ../app/.dev.vars (dossier du MVP aXio).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ICI, "public");
const PORT = Number(process.env.PORT) || 5173;

function lireCle() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  for (const f of [path.join(ICI, ".env"), path.join(ICI, "..", "app", ".dev.vars")]) {
    try {
      const m = fs.readFileSync(f, "utf8").replace(/^﻿/, "").match(/^\s*GEMINI_API_KEY\s*=\s*"?([^"\r\n]+)"?/m);
      if (m) return m[1].trim();
    } catch {}
  }
  return "";
}
const CLE = lireCle();
const MODELES = [process.env.GEMINI_MODEL, "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-flash-latest"].filter(Boolean);

const imp = (f) => import(pathToFileURL(path.join(PUBLIC, "js", "donnees", f)).href);
const { NOTIONS } = await imp("notions.js");
const { ERREURS } = await imp("erreurs.js");
const CATALOGUE = ERREURS.map((e) => `${e.id} | notion ${e.notion} | ${e.titre} | ex. faux : ${e.faux}`).join("\n");
const IDS_NOTIONS = NOTIONS.map((n) => `${n.id} (${n.titre}, ${n.niveau})`).join(", ");

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon", ".wasm": "application/wasm", ".zip": "application/zip" };

function json(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}
function lireCorps(req, max = 8 * 1024 * 1024) {
  return new Promise((ok, ko) => {
    let n = 0; const morceaux = [];
    req.on("data", (c) => { n += c.length; if (n > max) { ko(new Error("trop gros")); req.destroy(); } else morceaux.push(c); });
    req.on("end", () => { try { ok(JSON.parse(Buffer.concat(morceaux).toString("utf8") || "{}")); } catch (e) { ko(e); } });
    req.on("error", ko);
  });
}

async function gemini({ systeme, parts, schema = null, temperature = 0 }) {
  let derniere = null;
  for (const m of MODELES) {
    for (let essai = 0; essai < 2; essai++) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": CLE },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systeme }] },
          contents: Array.isArray(parts[0]?.role) || parts[0]?.role ? parts : [{ role: "user", parts }],
          generationConfig: { temperature, ...(schema ? { responseMimeType: "application/json", responseSchema: schema } : {}) },
        }),
      }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));
      if (r.ok) {
        const j = await r.json();
        const t = j?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
        if (t) return t;
        derniere = "réponse vide";
      } else {
        derniere = `${m} ${r.status} ${(await r.text()).slice(0, 200)}`;
        if (r.status === 503 || r.status === 429) { await new Promise((ok) => setTimeout(ok, 800)); continue; }
      }
      break;
    }
  }
  throw new Error(derniere || "échec Gemini");
}

const SCHEMA_SCAN = {
  type: "OBJECT",
  properties: {
    titre: { type: "STRING" },
    lignes: { type: "ARRAY", items: { type: "OBJECT", properties: { texte: { type: "STRING" }, bbox: { type: "ARRAY", items: { type: "NUMBER" } } }, required: ["texte"] } },
    erreurs: { type: "ARRAY", items: { type: "OBJECT", properties: {
      ligne: { type: "INTEGER" }, lignes: { type: "ARRAY", items: { type: "INTEGER" } }, enonce: { type: "STRING" }, reponse_eleve: { type: "STRING" },
      erreur: { type: "STRING", nullable: true }, notion: { type: "STRING" }, titre: { type: "STRING" }, pourquoi: { type: "STRING" },
    }, required: ["ligne", "notion", "titre", "pourquoi"] } },
  },
  required: ["lignes", "erreurs"],
};
const PROMPT_SCAN = `Tu es professeur de mathématiques (lycée et première année de licence, France). On te donne la photo d'une copie d'étudiant.
1. Lis la copie ligne par ligne : "lignes" = le texte de chaque ligne écrite par l'ÉLÈVE (formules en texte simple, ex. x², √3), avec "bbox" = [ymin, xmin, ymax, xmax] normalisé sur 1000. Ne recopie jamais un nom, un prénom ou une classe : saute ces lignes.
2. Repère les réponses FAUSSES. Refais chaque calcul toi-même ; ne signale une erreur que si tu en es certain. Ignore les réponses justes, même écrites autrement. Au plus 6 erreurs.
3. Pour chaque erreur : "ligne" = indice (à partir de 0) de la première ligne fausse, "lignes" = indices de tout le calcul concerné, "enonce" (court, maths entre $...$ en LaTeX), "reponse_eleve" (recopiée telle quelle), "erreur" = l'id de l'idée fausse du catalogue ci-dessous qui explique l'erreur (null si aucune ne correspond vraiment), "notion" = id de la notion en jeu, "titre" = nom court de l'erreur, "pourquoi" = 1 à 2 phrases, tutoiement, qui expliquent pourquoi c'est faux SANS donner la réponse finale (maths entre $...$).
Ids de notions : ${IDS_NOTIONS}
Catalogue des idées fausses (id | notion | titre | exemple) :
${CATALOGUE}
Si l'image n'est pas une copie de maths ou est illisible : lignes = [], erreurs = []. Réponds en français, uniquement en JSON.`;

async function apiScan(req, res) {
  const { image, mime = "image/jpeg" } = await lireCorps(req);
  if (typeof image !== "string" || image.length < 100 || !/^image\/(jpeg|png|webp)$/.test(mime)) return json(res, 400, { erreur: "image invalide" });
  const t = await gemini({ systeme: PROMPT_SCAN, parts: [{ inlineData: { mimeType: mime, data: image } }, { text: "Analyse cette copie." }], schema: SCHEMA_SCAN });
  const d = JSON.parse(t);
  const ids = new Set(ERREURS.map((e) => e.id)), notions = new Set(NOTIONS.map((n) => n.id));
  const lignes = (d.lignes || []).map((l) => ({ texte: String(l.texte || ""), bbox: Array.isArray(l.bbox) && l.bbox.length === 4 ? l.bbox : undefined }));
  const erreurs = (d.erreurs || []).map((e) => {
    const cat = ids.has(e.erreur) ? ERREURS.find((x) => x.id === e.erreur) : null;
    return { ...e, erreur: cat ? cat.id : null, notion: notions.has(e.notion) ? e.notion : cat?.notion || "fonctions",
      ligne: Math.max(0, Math.min(lignes.length - 1, e.ligne | 0)), lignes: (e.lignes || []).filter((i) => i >= 0 && i < lignes.length) };
  });
  json(res, 200, { titre: d.titre || "Ta copie", lignes, erreurs });
}

async function apiCoach(req, res) {
  const { messages = [], contexte = {} } = await lireCorps(req, 200 * 1024);
  const e = ERREURS.find((x) => x.id === contexte.erreur);
  const n = NOTIONS.find((x) => x.id === (contexte.notion || e?.notion));
  const systeme = `Tu es un coach de maths socratique pour un étudiant de L1 en France. Tutoiement, phrases courtes, en français.
Règle absolue : tu ne donnes JAMAIS la réponse finale ni la correction complète. Tu poses UNE question à la fois qui fait avancer l'étudiant, ou tu donnes un indice minimal. Si l'étudiant propose une réponse, dis-lui si elle est juste et pourquoi, sans refaire tout le calcul à sa place.
Maths entre $...$ (LaTeX). Réponses de 1 à 4 phrases. Pas d'emoji.
${n ? `Notion travaillée : ${n.titre} (${n.niveau}). Règle : ${n.regle}` : ""}
${e ? `Idée fausse de l'étudiant : ${e.titre}. Faux : ${e.faux}. Juste : ${e.juste}. Vraie cause : notion ${e.racine}. Pourquoi : ${e.pourquoi}` : ""}
${contexte.carte ? `Sa carte de notions (états) : ${JSON.stringify(contexte.carte).slice(0, 1500)}` : ""}`;
  const contents = messages.slice(-12).filter((m) => m && typeof m.texte === "string").map((m) => ({ role: m.role === "model" ? "model" : "user", parts: [{ text: m.texte.slice(0, 2000) }] }));
  if (!contents.length || contents[0].role !== "user") contents.unshift({ role: "user", parts: [{ text: "Bonjour, j'ai besoin d'aide." }] });
  const texte = await gemini({ systeme, parts: contents, temperature: 0.4 });
  json(res, 200, { texte: texte.trim() });
}

const serveur = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname === "/api/statut") return json(res, 200, { ia: !!CLE });
    if (url.pathname === "/api/scan" || url.pathname === "/api/coach") {
      if (req.method !== "POST") return json(res, 405, { erreur: "POST attendu" });
      if (!CLE) return json(res, 503, { demo: true });
      return url.pathname === "/api/scan" ? await apiScan(req, res) : await apiCoach(req, res);
    }
    let p = decodeURIComponent(url.pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = path.normalize(path.join(PUBLIC, p));
    if (!f.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
    fs.readFile(f, (err, data) => {
      if (err) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); return res.end("Introuvable"); }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(f).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-cache" });
      res.end(data);
    });
  } catch (e) {
    console.error("[api]", e.message);
    json(res, 502, { erreur: "L'IA n'a pas répondu", demo: true });
  }
});
serveur.listen(PORT, "127.0.0.1", () => {
  console.log(`\n  Site prêt : http://localhost:${PORT}\n  IA (Gemini) : ${CLE ? "activée" : "désactivée, mode démo (ajoute GEMINI_API_KEY dans un fichier .env)"}\n`);
});
