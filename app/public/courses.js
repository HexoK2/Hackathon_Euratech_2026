// Répertoire des cours : tiré UNIQUEMENT du PDF « M11 : Mathématiques élémentaires » (L1 PEIP, 2026-2027).
// Titres, numéros et pages = table des matières du PDF. Heures = « répartition horaire » du PDF.
// page = numéro imprimé dans le PDF ; page réelle du fichier = page + PDF_OFFSET.
const PDF_URL = ""; // le PDF n'est plus servi (retiré à la demande de l'équipe)
const PDF_OFFSET = 3;
const PDF_LAST = 43; // dernière page imprimée

const CHAPTERS = [
  { id: "1", titre: "Nombres réels et suites numériques", heures: 8, sections: [
    { id: "1.1", titre: "Des entiers naturels aux nombres réels", page: 1 },
    { id: "1.2", titre: "Propriétés essentielles des nombres réels", page: 2 },
    { id: "1.3", titre: "Suites numériques", page: 3 } ] },
  { id: "2", titre: "Les nombres complexes", heures: 8, sections: [
    { id: "2.1", titre: "Définitions et opérations", page: 6 },
    { id: "2.2", titre: "Module et argument d'un complexe", page: 7 },
    { id: "2.3", titre: "Racines carrées d'un complexe", page: 9 },
    { id: "2.4", titre: "Équations du second degré", page: 9 },
    { id: "2.5", titre: "Racines n-ièmes d'un complexe", page: 10 } ] },
  { id: "3", titre: "Fonctions usuelles", heures: 6, sections: [
    { id: "3.1", titre: "Notion de fonction", page: 11 },
    { id: "3.2", titre: "Monômes, exponentielle et logarithme", page: 12 },
    { id: "3.3", titre: "Fonctions trigonométriques et réciproques", page: 14 } ] },
  { id: "4", titre: "Limite et continuité", heures: 11, sections: [
    { id: "4.1", titre: "Limite en un point à distance finie", page: 16 },
    { id: "4.2", titre: "Limite à l'infini", page: 17 },
    { id: "4.3", titre: "Fonctions continues", page: 18 } ] },
  { id: "5", titre: "Fonctions dérivables", heures: 11, sections: [
    { id: "5.1", titre: "Définition et premières propriétés", page: 21 },
    { id: "5.2", titre: "Dérivées de fonctions usuelles", page: 23 },
    { id: "5.3", titre: "Quelques théorèmes généraux", page: 24 } ] },
  { id: "6", titre: "Calcul de primitive et calcul intégral", heures: 14, sections: [
    { id: "6.1", titre: "Primitive d'une fonction", page: 26 },
    { id: "6.2", titre: "Primitive d'une fonction rationnelle", page: 27 },
    { id: "6.3", titre: "Primitive d'une fonction rationnelle de sin x et cos x", page: 30 },
    { id: "6.4", titre: "Calcul intégral et sommes de Riemann", page: 31 } ] },
  { id: "7", titre: "Développements limités", heures: 9, sections: [
    { id: "7.1", titre: "Premiers résultats (notion de DL, DL usuels en 0)", page: 34 },
    { id: "7.2", titre: "Calculs de DL (somme, produit, composée)", page: 37 },
    { id: "7.3", titre: "Applications des DL (limites, tangente, branches infinies)", page: 39 } ] },
  { id: "8", titre: "Équations différentielles", heures: 8, sections: [
    { id: "8.1", titre: "Équations différentielles linéaires du premier ordre", page: 41 },
    { id: "8.2", titre: "Équations différentielles linéaires du second ordre", page: 42 } ] },
];

// Pages d'une section : de sa page de début jusqu'à la page où commence la suivante.
function sectionPages(secId) {
  const all = CHAPTERS.flatMap((c) => c.sections);
  const i = all.findIndex((s) => s.id === secId);
  const start = all[i].page, end = i + 1 < all.length ? all[i + 1].page : PDF_LAST;
  const pages = [];
  for (let p = start; p <= Math.max(start, end); p++) pages.push(p);
  return pages;
}
function findSection(secId) {
  for (const c of CHAPTERS) for (const s of c.sections) if (s.id === secId) return { chap: c, sec: s };
  return null;
}

// Défis gamifiés. Chaque défi cite le passage du PDF qui le justifie (source.page = page imprimée).
// La réponse est vérifiée par le navigateur (calcul math.js), jamais par l'IA.
// type : "choix" | "nombre" | "expr" (même fonction) | "primitive" (même fonction à une constante près)
const QUIZ = [
  { sec: "1.3", type: "choix", q: "La suite uₙ = (−1)ⁿ est bornée. Est-elle convergente ?", choix: ["Oui", "Non"], rep: 1,
    source: { page: 4, extrait: "Toute suite convergente est bornée. Mais la réciproque est fausse, comme le montre la suite un = (−1)ⁿ." } },
  { sec: "1.3", type: "choix", q: "Une suite réelle croissante et majorée…", choix: ["converge", "diverge vers +∞", "on ne peut rien dire"], rep: 0,
    source: { page: 4, extrait: "Théorème 1.3 : Toute suite réelle croissante et majorée converge." } },
  { sec: "2.4", type: "nombre", q: "Équation z² + 2z + 5 = 0 : que vaut le discriminant Δ ?", rep: "2^2 - 4*1*5",
    source: { page: 9, extrait: "Proposition 2.8 : Le discriminant de l'équation est Δ = b² − 4ac." } },
  { sec: "2.4", type: "choix", q: "Pour z² + 2z + 5 = 0 (coefficients réels, Δ < 0), les solutions sont…", choix: ["deux réels", "une solution double", "deux complexes conjugués"], rep: 2,
    source: { page: 10, extrait: "Si Δ < 0, (E) admet deux solutions complexes conjuguées." } },
  { sec: "2.5", type: "nombre", q: "Combien de racines 5-ièmes admet le complexe z = 1 ?", rep: "5",
    source: { page: 10, extrait: "Proposition 2.9 : Soit z ∈ C* et n ∈ N*. Alors z admet exactement n racines n-ièmes." } },
  { sec: "3.2", type: "nombre", q: "Que vaut ln 1 ?", rep: "0",
    source: { page: 13, extrait: "Remarque 3.5. 1. ln 1 = 0" } },
  { sec: "3.2", type: "choix", q: "Pour x₁ > 0 et x₂ > 0, ln(x₁x₂) = …", choix: ["ln x₁ × ln x₂", "ln x₁ + ln x₂", "ln(x₁ + x₂)"], rep: 1,
    source: { page: 13, extrait: "Remarque 3.5. 4. ln(x₁x₂) = ln x₁ + ln x₂ pour x₁ > 0 et x₂ > 0" } },
  { sec: "4.1", type: "nombre", q: "Que vaut la limite de sin(x)/x quand x → 0 ?", rep: "1",
    source: { page: 16, extrait: "lim (x→0) sin x / x = 1" } },
  { sec: "4.3", type: "choix", q: "f est continue sur [0 ; 1], f(0) = −1 et f(1) = 2. f prend-elle la valeur 0 ?", choix: ["Oui, forcément", "Pas forcément"], rep: 0,
    source: { page: 19, extrait: "Théorème 4.5 : une fonction continue prend toutes les valeurs comprises entre deux valeurs déjà prises." } },
  { sec: "5.2", type: "expr", q: "Dérivée de f(x) = x⁵ ?", pre: "f'(x) =", rep: "5*x^4", dom: [-2, 2],
    source: { page: 23, extrait: "Tableau : f(x) = xⁿ, f'(x) = n xⁿ⁻¹ (n ∈ N, x ∈ R)" } },
  { sec: "5.2", type: "expr", q: "Dérivée de f(x) = ln x ?", pre: "f'(x) =", rep: "1/x", dom: [0.2, 5],
    source: { page: 23, extrait: "Tableau des dérivées usuelles : ln x a pour dérivée 1/x (x > 0)" } },
  { sec: "6.1", type: "primitive", q: "Donne une primitive de f(x) = cos x.", pre: "F(x) =", rep: "sin(x)", dom: [-3, 3],
    source: { page: 26, extrait: "Primitives usuelles : cos x → sin x + C" } },
  { sec: "6.1", type: "primitive", q: "Donne une primitive de f(x) = x².", pre: "F(x) =", rep: "x^3/3", dom: [-2, 2],
    source: { page: 26, extrait: "Primitives usuelles : xⁿ → xⁿ⁺¹/(n+1) + C (n ∈ N)" } },
  { sec: "7.1", type: "expr", q: "DL de eˣ à l'ordre 2 en 0 (sans le reste).", pre: "eˣ ≈", rep: "1 + x + x^2/2", dom: [-1, 1],
    source: { page: 37, extrait: "eˣ = 1 + x + x²/2! + ··· + xⁿ/n! + xⁿε(x)" } },
  { sec: "7.1", type: "expr", q: "DL de cos x à l'ordre 2 en 0 (sans le reste).", pre: "cos x ≈", rep: "1 - x^2/2", dom: [-1, 1],
    source: { page: 37, extrait: "cos x = 1 − x²/2! + ··· + (−1)ⁿ x²ⁿ/(2n)! + x²ⁿε(x)" } },
  { sec: "8.1", type: "expr", q: "Solution de y' + 2y = 0 avec y(0) = 3 ?", pre: "y(x) =", rep: "3*exp(-2*x)", dom: [-1, 1],
    source: { page: 41, extrait: "Théorème 8.1 : les solutions de y' + a(x)y = 0 sont y(x) = C e^(−A(x)), A primitive de a." } },
];
