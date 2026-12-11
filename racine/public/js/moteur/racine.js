// Graphe des prérequis et accès au catalogue (notions, idées fausses, exercices).
// Robuste aux données incomplètes : un identifiant inconnu donne un objet de repli lisible.
import { NOTIONS, NIVEAUX as NIVEAUX_DONNEES } from "../donnees/notions.js";
import { ERREURS } from "../donnees/erreurs.js";
import { EXERCICES } from "../donnees/exercices.js";
import { TEST_EXPRESS } from "../donnees/diagnostic.js";

export const NIVEAUX = Array.isArray(NIVEAUX_DONNEES) && NIVEAUX_DONNEES.length ? NIVEAUX_DONNEES : ["Seconde", "Première", "Terminale", "L1"];
export { NOTIONS, ERREURS, EXERCICES, TEST_EXPRESS };

export const N = new Map(NOTIONS.map((n) => [n.id, n]));
export const E = new Map(ERREURS.map((e) => [e.id, e]));
export const X = new Map(EXERCICES.map((x) => [x.id, x]));

const joli = (id) => String(id || "").replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

export function notion(id) {
  return N.get(id) || { id, titre: joli(id), niveau: "", domaine: "", prerequis: [], resume: "", regle: "", explication: "", visu: null, inconnue: true };
}

export function erreur(id) {
  return E.get(id) || null;
}

export function rangNiveau(niveau) {
  const i = NIVEAUX.indexOf(niveau);
  return i < 0 ? NIVEAUX.length : i;
}

export function prerequis(id) {
  return (N.get(id)?.prerequis || []).filter((p) => N.has(p));
}

// Notions qui dépendent directement de id
const enfants = new Map();
for (const n of NOTIONS) for (const p of n.prerequis || []) {
  if (!enfants.has(p)) enfants.set(p, []);
  enfants.get(p).push(n.id);
}
export function suivantes(id) {
  return enfants.get(id) || [];
}

// Tous les ancêtres (prérequis transitifs)
export function ancetres(id) {
  const vu = new Set();
  const pile = [...prerequis(id)];
  while (pile.length) {
    const p = pile.pop();
    if (vu.has(p)) continue;
    vu.add(p);
    pile.push(...prerequis(p));
  }
  return vu;
}

// Tous les descendants (notions qui en dépendent, transitivement)
export function descendants(id) {
  const vu = new Set();
  const pile = [...suivantes(id)];
  while (pile.length) {
    const p = pile.pop();
    if (vu.has(p)) continue;
    vu.add(p);
    pile.push(...suivantes(p));
  }
  return vu;
}

// Chemin le plus court (BFS) de `depart` vers `cible` en descendant les prérequis.
// Retourne [depart, ..., cible]. Si cible n'est pas un ancêtre : [depart, cible] (ou [depart] si égaux).
export function chemin(depart, cible) {
  if (!cible || depart === cible) return [depart];
  const precedent = new Map([[depart, null]]);
  const file = [depart];
  while (file.length) {
    const c = file.shift();
    if (c === cible) break;
    for (const p of prerequis(c)) {
      if (!precedent.has(p)) { precedent.set(p, c); file.push(p); }
    }
  }
  if (!precedent.has(cible)) return [depart, cible];
  const res = [];
  for (let c = cible; c != null; c = precedent.get(c)) res.unshift(c);
  return res;
}

// La chaîne affichée pour une idée fausse : notion où l'erreur se voit -> ... -> racine
export function chaineErreur(e) {
  if (!e) return [];
  return chemin(e.notion, e.racine || e.notion);
}

// Ordre topologique (prérequis d'abord), stable : par niveau puis ordre des données
export function ordreTopologique(ids = NOTIONS.map((n) => n.id)) {
  const ens = new Set(ids);
  const res = [];
  const vu = new Set();
  const visiter = (id) => {
    if (vu.has(id)) return;
    vu.add(id);
    for (const p of prerequis(id)) if (ens.has(p)) visiter(p);
    res.push(id);
  };
  const tries = [...ids].sort((a, b) => rangNiveau(notion(a).niveau) - rangNiveau(notion(b).niveau) || indexDonnees(a) - indexDonnees(b));
  tries.forEach(visiter);
  return res;
}
const indexNotion = new Map(NOTIONS.map((n, i) => [n.id, i]));
function indexDonnees(id) { return indexNotion.has(id) ? indexNotion.get(id) : 999; }

// Regroupe des idées fausses par racine : [{ racine, erreurs: [ids] }], la racine qui explique le plus d'abord
export function grouperParRacine(idsErreurs) {
  const groupes = new Map();
  for (const id of idsErreurs) {
    const e = erreur(id);
    const r = e?.racine || e?.notion || "?";
    if (!groupes.has(r)) groupes.set(r, []);
    if (!groupes.get(r).includes(id)) groupes.get(r).push(id);
  }
  return [...groupes.entries()]
    .map(([racine, erreurs]) => ({ racine, erreurs }))
    .sort((a, b) => b.erreurs.length - a.erreurs.length || rangNiveau(notion(a.racine).niveau) - rangNiveau(notion(b.racine).niveau));
}

// Idées fausses rattachées à une notion (comme notion où elle se voit, ou comme racine)
export function erreursDeNotion(id) {
  return ERREURS.filter((e) => e.notion === id || e.racine === id);
}

export function exercicesDeNotion(id) {
  return EXERCICES.filter((x) => x.notion === id);
}

export function exercicePiege(erreurId) {
  return EXERCICES.find((x) => x.piege && x.cible === erreurId) || null;
}

export function notionsParNiveau() {
  const m = new Map(NIVEAUX.map((n) => [n, []]));
  for (const n of NOTIONS) {
    if (!m.has(n.niveau)) m.set(n.niveau, []);
    m.get(n.niveau).push(n);
  }
  return m;
}
