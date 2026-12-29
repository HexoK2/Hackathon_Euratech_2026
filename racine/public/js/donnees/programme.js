// Programme du S1 de L1 MIASHS (Université de Lille), d'après les cours d'Analyse 1 et d'Algèbre 1.
// Chaque chapitre du cours renvoie aux notions de Racine qui le couvrent (dans l'ordre où on les travaille).

export const PROGRAMME = [
  {
    id: "analyse", titre: "Analyse 1", court: "Analyse",
    chapitres: [
      { id: "an-1", titre: "Nombres réels", detail: "Bornes sup et inf, partie entière, valeur absolue, racines n-ièmes", notions: ["valeur-absolue", "inegalites-reels", "bornes", "partie-entiere", "racines-n"] },
      { id: "an-2", titre: "Suites réelles", detail: "Limite avec epsilon, opérations, gendarmes, monotonie, suites adjacentes et extraites", notions: ["suites", "suites-limites", "limites-formelles", "suites-theoremes"] },
      { id: "an-3", titre: "Fonctions d'une variable réelle", detail: "Limites, continuité, TVI, bijection, dérivabilité, TAF, convexité, suites récurrentes", notions: ["domaine-parite", "limites-fonctions", "continuite", "bijection", "derivabilite", "convexite", "suites-recurrentes"] },
      { id: "an-4", titre: "Fonctions usuelles", detail: "ln, exp, puissances réelles, croissances comparées, arcsin, arccos, arctan", notions: ["logarithme", "exponentielle", "croissances-comparees", "fonctions-arc"] },
    ],
  },
  {
    id: "algebre", titre: "Algèbre 1", court: "Algèbre",
    chapitres: [
      { id: "al-1", titre: "Langage mathématique", detail: "Logique, quantificateurs, raisonnements, sommes, binôme, ensembles, applications, dénombrement", notions: ["raisonnement-base", "quantificateurs", "raisonnement", "sommes", "binome", "ensembles", "applications", "cardinaux"] },
      { id: "al-2", titre: "Nombres complexes", detail: "Forme algébrique et exponentielle, Euler, Moivre, équations, racines n-ièmes", notions: ["complexes", "complexes-expo", "complexes-equations"] },
      { id: "al-3", titre: "Polynômes", detail: "Degré, division euclidienne, pgcd, Bézout, racines et multiplicité, factorisation", notions: ["polynomes", "division-poly", "racines-poly"] },
      { id: "al-4", titre: "Géométrie de l'espace", detail: "Produit scalaire, produit vectoriel, déterminant, plans, droites, distances", notions: ["vecteurs-espace", "plans-droites"] },
    ],
  },
];

export const MATIERE = new Map(PROGRAMME.map((m) => [m.id, m]));
export const CHAPITRE = new Map(PROGRAMME.flatMap((m) => m.chapitres.map((c) => [c.id, { ...c, matiere: m.id }])));

// Toutes les notions au programme d'une matière (ou des deux)
export function notionsProgramme(matiere = null) {
  const ids = [];
  for (const m of PROGRAMME) if (!matiere || m.id === matiere) for (const c of m.chapitres) for (const n of c.notions) if (!ids.includes(n)) ids.push(n);
  return ids;
}

// Matière d'une notion du programme (null si hors programme du S1)
export function matiereDe(idNotion) {
  for (const m of PROGRAMME) if (m.chapitres.some((c) => c.notions.includes(idNotion))) return m.id;
  return null;
}
