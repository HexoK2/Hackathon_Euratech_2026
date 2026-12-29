// Révision du jour : répétition espacée (boîtes de Leitner) sur les exercices du programme du S1,
// puis les notions les plus faibles d'abord. Et l'estimation honnête « prêt à X % » par matière.
import { EXERCICES, notion, erreur } from "./racine.js";
import { profil, sauver, maitrise, jourISO, decalerJour, ecartJours, SEUIL_SOLIDE, gagnerXP } from "./profil.js";
import { notionsProgramme, CHAPITRE, PROGRAMME } from "../donnees/programme.js";

// Boîte 1 : demain… boîte 5 : dans un mois. Une erreur renvoie la carte en boîte 1.
export const INTERVALLES = [0, 1, 3, 7, 14, 30];
export const OBJECTIF_DEFAUT = 10;

function cartes() {
  const p = profil();
  if (!p.cartes) p.cartes = {};
  return p.cartes;
}

export function etatRevision() {
  const p = profil();
  const r = p.revision || (p.revision = { date: null, faites: 0, justes: 0, objectif: OBJECTIF_DEFAUT, meilleurCombo: 0 });
  if (r.date !== jourISO()) { r.date = jourISO(); r.faites = 0; r.justes = 0; }
  return r;
}

// Enregistre une réponse (première tentative) dans la file de révision
export function noterCarte(idEx, ok) {
  const c = cartes();
  const auj = jourISO();
  const fiche = c[idEx] || { boite: 0, vue: 0 };
  fiche.boite = ok ? Math.min(5, fiche.boite + 1) : 1;
  fiche.vue += 1;
  fiche.derniere = auj;
  fiche.prochaine = decalerJour(auj, INTERVALLES[fiche.boite]);
  c[idEx] = fiche;
  const r = etatRevision();
  r.faites += 1;
  if (ok) r.justes += 1;
  sauver();
  return fiche;
}

export function noterCombo(n) {
  const r = etatRevision();
  if (n > (r.meilleurCombo || 0)) { r.meilleurCombo = n; sauver(); }
}

// Notions visées par une session : un chapitre, une matière ou tout le S1
export function perimetre({ matiere = null, chapitre = null } = {}) {
  if (chapitre && CHAPITRE.has(chapitre)) return CHAPITRE.get(chapitre).notions;
  return notionsProgramme(matiere);
}

export function exercicesDue(ids) {
  const auj = jourISO();
  const c = cartes();
  const set = new Set(ids);
  return EXERCICES.filter((x) => set.has(x.notion) && c[x.id]?.prochaine && c[x.id].prochaine <= auj)
    .sort((a, b) => (c[a.id].prochaine < c[b.id].prochaine ? -1 : 1));
}

function alea(graine) {
  let a = graine >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Compose une session : d'abord les cartes à revoir aujourd'hui, puis des exercices neufs sur les notions
// les plus faibles (les pièges sur tes idées fausses passent devant), sans plus de 2 exercices par notion.
export function composerSession({ matiere = null, chapitre = null, n = OBJECTIF_DEFAUT } = {}) {
  const ids = perimetre({ matiere, chapitre });
  const c = cartes();
  const auj = jourISO();
  const r = alea(Date.now() % 1e6);
  const vues = profil().erreurs || {};
  const maxParNotion = chapitre ? 4 : 2;
  const choisis = [], parNotion = new Map();
  const prendre = (x) => {
    if (choisis.some((y) => y.id === x.id)) return false;
    const k = parNotion.get(x.notion) || 0;
    if (k >= maxParNotion) return false;
    choisis.push(x); parNotion.set(x.notion, k + 1);
    return true;
  };
  for (const x of exercicesDue(ids)) { if (choisis.length >= Math.ceil(n * 0.6)) break; prendre(x); }
  const set = new Set(ids);
  const neufs = EXERCICES.filter((x) => set.has(x.notion) && !c[x.id]).map((x) => {
    const m = maitrise(x.notion);
    let s = (m == null ? 0.3 : m) * 10 + r() * 2.5;
    if (x.piege && vues[x.cible]) s -= 4;
    // Dans un chapitre, on suit l'ordre du cours : les premières notions d'abord
    if (chapitre) s += ids.indexOf(x.notion) * 0.8;
    return { x, s };
  }).sort((a, b) => a.s - b.s);
  for (const { x } of neufs) { if (choisis.length >= n) break; prendre(x); }
  // Tout a déjà été vu : on reprend les cartes les plus proches de l'échéance
  if (choisis.length < n) {
    const deja = EXERCICES.filter((x) => set.has(x.notion) && c[x.id] && c[x.id].derniere !== auj)
      .sort((a, b) => (c[a.id].prochaine < c[b.id].prochaine ? -1 : 1));
    for (const x of deja) { if (choisis.length >= n) break; prendre(x); }
  }
  // Ordre de passage : on alterne les notions pour éviter l'effet « même exercice deux fois »
  const out = [];
  const files = new Map();
  for (const x of choisis) { if (!files.has(x.notion)) files.set(x.notion, []); files.get(x.notion).push(x); }
  while (out.length < choisis.length) for (const f of files.values()) if (f.length) out.push(f.shift());
  return out;
}

export function compterDues(matiere = null) {
  return exercicesDue(perimetre({ matiere })).length;
}

// ------------------------------------------------------------------ préparation aux partiels
// Couverture d'une liste de notions : chaque notion compte pour sa maîtrise rapportée au seuil « solide ».
export function couverture(ids) {
  if (!ids.length) return 0;
  return ids.reduce((s, id) => { const m = maitrise(id); return s + (m == null ? 0 : Math.min(1, m / SEUIL_SOLIDE)); }, 0) / ids.length;
}

export function avancementChapitre(idChap) {
  const ch = CHAPITRE.get(idChap);
  const ids = ch?.notions || [];
  const etats = { solide: 0, fragile: 0, trou: 0, inconnue: 0 };
  for (const id of ids) {
    const m = maitrise(id);
    etats[m == null ? "inconnue" : m < 0.35 ? "trou" : m < SEUIL_SOLIDE ? "fragile" : "solide"]++;
  }
  return { couverture: couverture(ids), etats, total: ids.length };
}

export function derniersExamens(matiere, n = 3) {
  return (profil().examens || []).filter((e) => e.epreuve === matiere).slice(-n);
}

// « Prêt à X % » : moitié la couverture du programme, moitié la note des derniers examens blancs.
// Sans examen blanc, on plafonne à 80 % : on ne peut pas se dire prêt sans s'être testé en conditions réelles.
export function preparation(matiere) {
  const m = PROGRAMME.find((p) => p.id === matiere);
  const ids = notionsProgramme(matiere);
  const cov = couverture(ids);
  const ex = derniersExamens(matiere, 2);
  const note = ex.length ? ex.reduce((s, e) => s + e.note, 0) / ex.length : null;
  // Un examen en niveau « Fondamentaux » prouve moins qu'un sujet de niveau partiel
  const poids = ex.length ? ex.reduce((s, e) => s + (e.niveauMoyen >= 2 ? 1 : 0.8), 0) / ex.length : 0;
  const pct = note == null ? 0.8 * cov : 0.5 * cov + 0.5 * (note / 20) * poids;
  let message;
  if (note == null && cov < 0.3) message = "Commence par réviser les chapitres : ta carte ne montre pas encore assez de preuves.";
  else if (note == null) message = "Passe un examen blanc pour savoir où tu en es vraiment.";
  else if (pct < 0.5) message = "Les bases du programme ne sont pas encore là : travaille les chapitres les plus faibles.";
  else if (pct < 0.75) message = "Tu avances bien. Vise les exercices de niveau partiel.";
  else if (pct < 0.9) message = "Tu es proche : refais un examen blanc complet en temps limité.";
  else message = "Tu es prêt. Garde le rythme avec la révision du jour.";
  return { matiere, titre: m?.titre || matiere, pct: Math.round(pct * 100), couverture: Math.round(cov * 100), note, examens: ex.length, message };
}

// Petits trophées calculés à partir du profil (rien n'est stocké en double)
export function trophees() {
  const p = profil();
  const ex = p.examens || [];
  const cartesVues = Object.keys(p.cartes || {}).length;
  const meilleure = ex.reduce((m, e) => Math.max(m, e.note), 0);
  const chap = PROGRAMME.flatMap((m) => m.chapitres).filter((c) => avancementChapitre(c.id).couverture >= 0.999).length;
  const liste = [
    { id: "premier-examen", nom: "Premier examen blanc", detail: "Passer un sujet complet", ok: ex.length >= 1 },
    { id: "moyenne", nom: "La moyenne", detail: "Au moins 10/20 à un examen blanc", ok: meilleure >= 10 },
    { id: "mention", nom: "Mention bien", detail: "Au moins 14/20 à un examen blanc", ok: meilleure >= 14 },
    { id: "deux-matieres", nom: "Les deux matières", detail: "Un examen blanc en Analyse et un en Algèbre", ok: ex.some((e) => e.epreuve === "analyse") && ex.some((e) => e.epreuve === "algebre") },
    { id: "cent-cartes", nom: "Cent exercices", detail: "100 exercices différents travaillés", ok: cartesVues >= 100 },
    { id: "combo", nom: "Série de 8", detail: "8 bonnes réponses d'affilée en révision", ok: (p.revision?.meilleurCombo || 0) >= 8 },
    { id: "chapitre", nom: "Chapitre bouclé", detail: "Toutes les notions d'un chapitre solides", ok: chap >= 1 },
  ];
  return liste;
}

// XP de révision : 5 par bonne réponse du premier coup, +1 par palier de combo (plafonné)
export function xpReponse(ok, premiere, combo) {
  if (!ok) return 0;
  return (premiere ? 5 : 2) + Math.min(5, Math.floor(combo / 3));
}

export { gagnerXP, notion, erreur, ecartJours };
