// Parcours : les notions faibles nécessaires à l'objectif, dans l'ordre topologique (racines d'abord).
import { NOTIONS, N, notion, erreur, ancetres, rangNiveau, ordreTopologique, grouperParRacine } from "./racine.js";
import { etat, erreursVues, profil } from "./profil.js";

const PRIORITE = { trou: 0, fragile: 1 };

// Objectif par défaut : toute la L1 (ou le périmètre du partiel s'il existe)
export function objectifParDefaut() {
  const p = profil().partiel;
  if (p && Array.isArray(p.perimetre) && p.perimetre.length) return p.perimetre;
  const l1 = NOTIONS.filter((n) => n.niveau === "L1").map((n) => n.id);
  return l1.length ? l1 : NOTIONS.map((n) => n.id);
}

// Racines des idées fausses vues, avec les erreurs qu'elles expliquent
export function racinesVues() {
  return grouperParRacine(erreursVues()).filter((g) => etat(g.racine) !== "solide");
}

// Liste ordonnée des notions à réparer : [{ notion, etat, erreurs: [ids d'idées fausses liées] }]
export function parcours(objectif = objectifParDefaut()) {
  const besoin = new Set();
  for (const id of objectif) { besoin.add(id); ancetres(id).forEach((a) => besoin.add(a)); }
  // Les racines d'erreurs vues comptent toujours, même hors objectif
  const vues = erreursVues();
  for (const id of vues) { const e = erreur(id); if (e?.racine) besoin.add(e.racine); if (e?.notion) besoin.add(e.notion); }

  const faibles = [...besoin].filter((id) => N.has(id) && (etat(id) === "trou" || etat(id) === "fragile"));
  const liees = (id) => vues.filter((v) => { const e = erreur(v); return e && (e.racine === id || e.notion === id); });
  const poids = (id) => PRIORITE[etat(id)] * 10 - liees(id).length * 2 + rangNiveau(notion(id).niveau) * 0.1;

  // Kahn sur le sous-graphe des notions faibles (relation « est un ancêtre de »)
  const ens = new Set(faibles);
  const dependances = new Map(faibles.map((id) => [id, new Set([...ancetres(id)].filter((a) => ens.has(a)))]));
  const res = [];
  const reste = new Set(faibles);
  const topo = ordreTopologique(faibles);
  while (reste.size) {
    const prets = [...reste].filter((id) => [...dependances.get(id)].every((d) => !reste.has(d)));
    const choix = (prets.length ? prets : [topo.find((id) => reste.has(id))])
      .sort((a, b) => poids(a) - poids(b) || topo.indexOf(a) - topo.indexOf(b))[0];
    reste.delete(choix);
    res.push({ notion: choix, etat: etat(choix), erreurs: liees(choix) });
  }
  return res;
}

// La prochaine réparation : la première étape du parcours, avec l'idée fausse à montrer en labo si elle existe
export function prochaineReparation(objectif) {
  const p = parcours(objectif);
  if (!p.length) return null;
  const etape = p[0];
  const avecVisu = etape.erreurs.map(erreur).find((e) => e?.visu);
  return { ...etape, erreurLabo: avecVisu?.id || null, reste: p.length - 1 };
}

// Prochaine étape après avoir travaillé `id`
export function etapeApres(id) {
  const p = parcours().filter((e) => e.notion !== id);
  return p[0] || null;
}
