// Profil de l'étudiant : maîtrise par notion (0..1), journal des preuves, idées fausses vues, XP, série de jours.
import { lire, ecrire, toutEffacer } from "./stockage.js";
import { NOTIONS, ERREURS, TEST_EXPRESS, N, erreur, notion, prerequis, rangNiveau, grouperParRacine } from "./racine.js";

export const SEUIL_TROU = 0.35;
export const SEUIL_SOLIDE = 0.75;
const VERSION = 1;

export const ETATS = {
  inconnue: { nom: "Inconnue", phrase: "Pas encore de preuve" },
  trou: { nom: "Trou", phrase: "À réparer" },
  fragile: { nom: "Fragile", phrase: "À consolider" },
  solide: { nom: "Solide", phrase: "Acquise" },
};

export const NIVEAUX_XP = [
  { min: 0, nom: "Curieux" },
  { min: 120, nom: "Fouineur" },
  { min: 300, nom: "Réparateur" },
  { min: 600, nom: "Bâtisseur" },
  { min: 1000, nom: "Architecte" },
  { min: 1600, nom: "Maître d'œuvre" },
];

function vide() {
  return {
    version: VERSION,
    cree: Date.now(),
    maitrise: {},
    preuves: [],
    erreurs: {},
    xp: 0,
    jours: [],
    reparees: [],
    diagnostic: null,
    testEnCours: null,
    partiel: null,
    cartes: {},
    examens: [],
    examenEnCours: null,
    revision: { date: null, faites: 0, justes: 0, objectif: 10, meilleurCombo: 0 },
    demo: false,
  };
}

let P = null;
const abonnes = new Set();

export function profil() {
  if (!P) {
    const lu = lire("profil");
    P = lu && lu.version === VERSION ? { ...vide(), ...lu } : vide();
  }
  return P;
}

export function sauver() {
  ecrire("profil", profil());
  emettre("maj");
}

export function ecouter(fn) {
  abonnes.add(fn);
  return () => abonnes.delete(fn);
}

function emettre(type, detail = {}) {
  for (const fn of abonnes) {
    try { fn(type, detail); } catch (e) { console.error(e); }
  }
}

// ------------------------------------------------------------------ dates
export function jourISO(d = new Date()) {
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export function decalerJour(iso, k) {
  const [a, m, j] = iso.split("-").map(Number);
  return jourISO(new Date(a, m - 1, j + k));
}
export function ecartJours(isoA, isoB) {
  const [a1, m1, j1] = isoA.split("-").map(Number);
  const [a2, m2, j2] = isoB.split("-").map(Number);
  return Math.round((new Date(a2, m2 - 1, j2) - new Date(a1, m1 - 1, j1)) / 86400000);
}

// ------------------------------------------------------------------ maîtrise et états
export function maitrise(id) {
  const v = profil().maitrise[id];
  return typeof v === "number" ? v : null;
}

export function etatDe(m) {
  if (m == null) return "inconnue";
  if (m < SEUIL_TROU) return "trou";
  if (m < SEUIL_SOLIDE) return "fragile";
  return "solide";
}

export function etat(id) {
  return etatDe(maitrise(id));
}

const borner = (v) => Math.max(0, Math.min(1, Math.round(v * 1000) / 1000));

function fixer(id, v) {
  if (!id) return;
  profil().maitrise[id] = borner(v);
}

function preuve(p) {
  const pr = profil();
  pr.preuves.push({ t: Date.now(), ...p });
  if (pr.preuves.length > 400) pr.preuves.splice(0, pr.preuves.length - 400);
}

export function compterEtats(ids = NOTIONS.map((n) => n.id)) {
  const c = { inconnue: 0, trou: 0, fragile: 0, solide: 0 };
  for (const id of ids) c[etat(id)]++;
  return c;
}

export function resumeCarte() {
  const r = { trous: [], fragiles: [], solides: [], inconnues: [] };
  for (const n of NOTIONS) {
    const e = etat(n.id);
    r[e === "trou" ? "trous" : e === "fragile" ? "fragiles" : e === "solide" ? "solides" : "inconnues"].push(n.id);
  }
  r.recurrentes = recurrentes();
  return r;
}

// ------------------------------------------------------------------ idées fausses
export function erreursVues() {
  const e = profil().erreurs;
  return Object.keys(e).sort((a, b) => (e[b].n - e[a].n) || (e[b].derniere - e[a].derniere));
}

export function vueCombien(id) {
  return profil().erreurs[id]?.n || 0;
}

export function recurrentes() {
  const e = profil().erreurs;
  return Object.keys(e).filter((id) => e[id].n >= 2);
}

// Note une idée fausse. fort = issue d'une évaluation (diagnostic, scan, partiel blanc) :
// la racine passe en trou, la notion où l'erreur se voit passe en fragile.
export function noterErreur(id, source, { fort = false, notionId = null, differer = false } = {}) {
  const pr = profil();
  const e = erreur(id);
  const ou = notionId || e?.notion;
  const maintenant = Date.now();
  const fiche = pr.erreurs[id] || { n: 0, premiere: maintenant, derniere: 0, comprise: false };
  fiche.n += 1;
  fiche.derniere = maintenant;
  pr.erreurs[id] = fiche;
  if (fort) {
    const racine = e?.racine || ou;
    if (racine) fixer(racine, Math.min(maitrise(racine) ?? 1, 0.2));
    if (ou && ou !== racine) fixer(ou, Math.min(maitrise(ou) ?? 1, 0.5));
  } else if (ou) {
    fixer(ou, Math.max(0.05, (maitrise(ou) ?? 0.45) - 0.12));
  }
  preuve({ source, notion: ou, erreur: id, ok: false });
  if (!differer) sauver();
}

export function noterLacune(id, source) {
  fixer(id, Math.min(maitrise(id) ?? 1, 0.2));
  preuve({ source, notion: id, ok: false, lacune: true });
}

// Erreur ponctuelle reliée à une notion (atelier, code) : la notion baisse un peu, sans devenir un trou.
export function noterFaiblesse(id, source, perte = 0.08) {
  fixer(id, Math.max(0.05, (maitrise(id) ?? 0.45) - perte));
  preuve({ source, notion: id, ok: false });
  sauver();
}

// Réussite sur une notion : elle monte de `gain`, ses prérequis connus remontent un peu.
export function noterReussite(id, source, gain = 0.12) {
  const m = maitrise(id);
  fixer(id, (m ?? 0.4) + gain);
  for (const p of prerequis(id)) {
    const mp = maitrise(p);
    // Un trou ne se comble pas par ricochet : il faut le travailler lui-même
    if (mp != null && mp >= SEUIL_TROU && gain > 0) fixer(p, Math.min(0.9, mp + Math.min(0.05, gain / 2)));
  }
  preuve({ source, notion: id, ok: true });
  sauver();
}

export function marquerComprise(idErreur) {
  const f = profil().erreurs[idErreur];
  if (f) f.comprise = true;
  sauver();
}

// Fin d'un cours réussi : la notion devient solide, ses prérequis connus remontent un peu
export function consoliderNotion(id, valeur = 0.8) {
  fixer(id, Math.max(maitrise(id) ?? 0, valeur));
  for (const p of prerequis(id)) {
    const mp = maitrise(p);
    if (mp != null && mp >= SEUIL_TROU) fixer(p, Math.min(0.9, mp + 0.05));
  }
  preuve({ source: "cours", notion: id, ok: true });
  marquerReparee(id);
  sauver();
}

export function marquerReparee(id) {
  const pr = profil();
  if (!pr.reparees.includes(id)) pr.reparees.push(id);
}

// ------------------------------------------------------------------ diagnostic (test express, scan)
// items : [{ erreur, notion, texte, enonce, titre?, pourquoi? }] ; justes : ids de notions ; lacunes : ids de notions
export function appliquerDiagnostic({ source, items = [], justes = [], lacunes = [], titre = "" }) {
  const pr = profil();
  const touchees = new Set([...items.map((i) => i.notion), ...items.map((i) => erreur(i.erreur)?.racine).filter(Boolean), ...lacunes]);
  for (const id of justes) {
    if (touchees.has(id)) continue;
    const m = maitrise(id);
    fixer(id, Math.max(m ?? 0, 0.78));
    preuve({ source, notion: id, ok: true });
  }
  for (const id of lacunes) noterLacune(id, source);
  for (const it of items) {
    if (it.erreur && erreur(it.erreur)) noterErreur(it.erreur, source, { fort: true, notionId: it.notion || null, differer: true });
    else if (it.notion) {
      fixer(it.notion, Math.min(maitrise(it.notion) ?? 1, 0.3));
      preuve({ source, notion: it.notion, ok: false });
    }
  }
  pr.diagnostic = { source, date: Date.now(), titre, items, lacunes, justes };
  sauver();
}

// ------------------------------------------------------------------ XP, niveaux, série
export function niveauXP(xp = profil().xp) {
  let i = 0;
  while (i + 1 < NIVEAUX_XP.length && xp >= NIVEAUX_XP[i + 1].min) i++;
  const cur = NIVEAUX_XP[i], next = NIVEAUX_XP[i + 1];
  return {
    rang: i + 1,
    nom: cur.nom,
    min: cur.min,
    max: next ? next.min : null,
    suivant: next ? next.nom : null,
    reste: next ? next.min - xp : 0,
    progression: next ? (xp - cur.min) / (next.min - cur.min) : 1,
  };
}

export function noterJour() {
  const pr = profil();
  const j = jourISO();
  if (!pr.jours.includes(j)) {
    pr.jours.push(j);
    pr.jours.sort();
    if (pr.jours.length > 120) pr.jours.splice(0, pr.jours.length - 120);
  }
}

export function serie() {
  const jours = new Set(profil().jours);
  let j = jourISO();
  if (!jours.has(j)) j = decalerJour(j, -1);
  let n = 0;
  while (jours.has(j)) { n++; j = decalerJour(j, -1); }
  return n;
}

export function gagnerXP(n, raison = "") {
  const pr = profil();
  const avant = niveauXP(pr.xp);
  pr.xp += n;
  noterJour();
  const apres = niveauXP(pr.xp);
  sauver();
  emettre("xp", { n, raison, monte: apres.rang > avant.rang ? apres : null });
}

// ------------------------------------------------------------------ test en cours
export function testEnCours() { return profil().testEnCours; }
export function fixerTestEnCours(t) { profil().testEnCours = t; sauver(); }

// ------------------------------------------------------------------ partiel
export function partiel() { return profil().partiel; }
export function fixerPartiel(p) { profil().partiel = p; sauver(); }

// ------------------------------------------------------------------ réinitialiser / démo
export function reinitialiser() {
  toutEffacer();
  P = vide();
  sauver();
}

function hachage(s) {
  let h = 2166136261;
  for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}

// Un profil réaliste d'étudiant de L1 en difficulté, construit à partir du catalogue réel.
export function chargerDemo() {
  toutEffacer();
  P = vide();
  const pr = P;
  pr.demo = true;
  const maintenant = Date.now();
  const jour = 86400000;

  // 1. Maîtrise de fond : le lycée plutôt acquis, la Terminale inégale, la L1 en cours de découverte.
  for (const n of NOTIONS) {
    const r = rangNiveau(n.niveau), h = hachage(n.id);
    let m;
    if (r === 0) m = h < 0.25 ? 0.62 : 0.8 + h * 0.15;
    else if (r === 1) m = h < 0.35 ? 0.55 : 0.78 + h * 0.15;
    else if (r === 2) m = h < 0.35 ? 0.5 : h < 0.8 ? 0.78 + h * 0.1 : null;
    else m = h < 0.4 ? 0.48 : h < 0.6 ? 0.76 : null;
    if (m != null) pr.maitrise[n.id] = borner(m);
  }

  // 2. Le diagnostic : les deux racines qui expliquent le plus d'idées fausses (de préférence au lycée).
  const groupes = grouperParRacine(ERREURS.map((e) => e.id))
    .filter((g) => N.has(g.racine))
    .sort((a, b) => b.erreurs.length - a.erreurs.length || rangNiveau(notion(a.racine).niveau) - rangNiveau(notion(b.racine).niveau));
  const choisis = [];
  groupes.slice(0, 2).forEach((g, i) => {
    const tri = [...g.erreurs].sort((a, b) => (erreur(b).frequence || 0) - (erreur(a).frequence || 0));
    choisis.push(...tri.slice(0, i === 0 ? 3 : 2));
  });
  if (!choisis.length && ERREURS[0]) choisis.push(ERREURS[0].id);
  const items = choisis.map((id) => {
    const e = erreur(id);
    const q = TEST_EXPRESS.find((q) => q.choix?.some((c) => c.erreur === id));
    const c = q?.choix.find((c) => c.erreur === id);
    return { erreur: id, notion: e.notion, enonce: q?.enonce || "", texte: c?.texte || e.faux, question: q?.id || null };
  });
  const justes = TEST_EXPRESS.filter((q) => !items.some((i) => i.question === q.id)).map((q) => q.notion);
  P.preuves = [];
  appliquerDiagnostic({ source: "test", items, justes, lacunes: [], titre: "Test express" });
  pr.diagnostic.date = maintenant - 5 * jour;

  // Deux idées fausses récurrentes (revues en exercice)
  choisis.slice(0, 2).forEach((id) => { pr.erreurs[id].n = 3; pr.erreurs[id].derniere = maintenant - jour; });

  // 3. Une notion déjà réparée plus tôt (troisième racine si elle existe)
  const g3 = groupes[2];
  if (g3) { pr.maitrise[g3.racine] = 0.82; pr.reparees.push(g3.racine); }

  // 4. XP, série, partiel dans 12 jours
  pr.xp = 640;
  const auj = jourISO();
  pr.jours = [0, 1, 2, 3, 4, 5].map((k) => decalerJour(auj, -k)).sort();
  pr.partiel = { date: decalerJour(auj, 12), perimetre: "tout", plan: null, fait: {}, blancs: [] };
  pr.preuves.forEach((p, i) => { p.t = maintenant - 5 * jour + i * 1000; });
  sauver();
}
