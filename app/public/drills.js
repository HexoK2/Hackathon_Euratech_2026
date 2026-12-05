// Séries d'entraînement : 6 questions rapides pour ancrer la formule, avant l'exercice final du bloc.
// Clé "sec:bloc". Réponses vérifiées par calcul local (checkQuiz).
const DRILLS = {
  "3.1:1": [
    { q: "f(x) = 3x. Image de 2 ?", type: "nombre", rep: "6", hint: "Remplace x par 2." },
    { q: "f(x) = x². Image de −3 ?", type: "nombre", rep: "9", hint: "(−3) × (−3)." },
    { q: "f(x) = 2x − 1. Image de 0 ?", type: "nombre", rep: "-1", hint: "2 × 0 − 1." },
    { q: "f(x) = x + 5. Antécédent de 8 ?", type: "nombre", rep: "3", hint: "x + 5 = 8." },
    { q: "f(x) = 4x. Antécédent de 12 ?", type: "nombre", rep: "3", hint: "4x = 12." },
    { q: "f(x) = x². Combien d'antécédents a −1 ?", type: "nombre", rep: "0", hint: "Un carré n'est jamais négatif." },
  ],
  "3.1:2": [
    { q: "x ↦ x⁴ est…", type: "choix", choix: ["paire", "impaire", "ni l'un ni l'autre"], rep: 0, hint: "(−x)⁴ = x⁴." },
    { q: "x ↦ x⁵ est…", type: "choix", choix: ["paire", "impaire", "ni l'un ni l'autre"], rep: 1, hint: "(−x)⁵ = −x⁵." },
    { q: "x ↦ x² + x est…", type: "choix", choix: ["paire", "impaire", "ni l'un ni l'autre"], rep: 2, hint: "Teste x = 1 et x = −1." },
    { q: "f est paire et f(3) = 7. f(−3) = ?", type: "nombre", rep: "7", hint: "f(−x) = f(x)." },
    { q: "f est impaire et f(2) = 5. f(−2) = ?", type: "nombre", rep: "-5", hint: "f(−x) = −f(x)." },
    { q: "f(x) = 2x + 3 est-elle croissante ?", type: "choix", choix: ["Oui", "Non"], rep: 0, hint: "Le coefficient 2 est positif." },
  ],
  "3.1:3": [
    { q: "f(x) = x + 4. Donne f⁻¹(x).", type: "expr", pre: "f⁻¹(x) =", rep: "x - 4", dom: [-3, 3], hint: "On défait « + 4 »." },
    { q: "f(x) = 3x. Donne f⁻¹(x).", type: "expr", pre: "f⁻¹(x) =", rep: "x/3", dom: [-3, 3], hint: "On défait « × 3 »." },
    { q: "f(x) = 2x − 6. Que vaut f⁻¹(0) ?", type: "nombre", rep: "3", hint: "Résous 2x − 6 = 0." },
    { q: "x ↦ x³ est-elle une bijection de R sur R ?", type: "choix", choix: ["Oui", "Non"], rep: 0, hint: "Chaque réel a une seule racine cubique." },
    { q: "x ↦ x² est-elle une bijection de R sur R ?", type: "choix", choix: ["Oui", "Non"], rep: 1, hint: "2 et −2 ont la même image." },
    { q: "x ↦ x² est…", type: "choix", choix: ["convexe", "concave"], rep: 0, hint: "Les cordes sont au-dessus de la courbe." },
  ],
  "5.2:1": [
    { q: "Pente de la droite y = 3x + 1 ?", type: "nombre", rep: "3", hint: "Le coefficient de x." },
    { q: "f(x) = 5 (constante). f'(x) = ?", type: "nombre", rep: "0", hint: "Une constante ne bouge pas." },
    { q: "f(x) = x². f'(3) = ?", type: "nombre", rep: "6", hint: "f'(x) = 2x." },
    { q: "f(x) = x². Pente de la tangente en 0 ?", type: "nombre", rep: "0", hint: "2 × 0." },
    { q: "Taux d'accroissement de x² entre 1 et 3 ?", type: "nombre", rep: "4", hint: "(9 − 1)/(3 − 1)." },
    { q: "f'(a) = 0 : la tangente en a est…", type: "choix", choix: ["horizontale", "verticale"], rep: 0, hint: "Pente nulle." },
  ],
  "5.2:2": [
    { q: "(x³)' = ?", type: "expr", pre: "", rep: "3*x^2", dom: [-2, 2], hint: "L'exposant descend, puis baisse de 1." },
    { q: "(x⁴)' = ?", type: "expr", pre: "", rep: "4*x^3", dom: [-2, 2], hint: "nxⁿ⁻¹." },
    { q: "(−2x)' = ?", type: "nombre", rep: "-2", hint: "La dérivée de ax est a." },
    { q: "(eˣ)' = ?", type: "expr", pre: "", rep: "exp(x)", dom: [-2, 2], hint: "Elle est sa propre dérivée." },
    { q: "(ln x)' = ?", type: "expr", pre: "", rep: "1/x", dom: [0.5, 3], hint: "Sur ]0, +∞[." },
    { q: "(sin x)' = ?", type: "expr", pre: "", rep: "cos(x)", dom: [-2, 2], hint: "Tableau des dérivées." },
  ],
  "5.2:3": [
    { q: "(x·eˣ)' = ?", type: "expr", pre: "", rep: "exp(x) + x*exp(x)", dom: [-2, 2], hint: "(uv)' = u'v + uv'." },
    { q: "(x·sin x)' = ?", type: "expr", pre: "", rep: "sin(x) + x*cos(x)", dom: [-2, 2], hint: "(uv)' = u'v + uv'." },
    { q: "(e^(2x))' = ?", type: "expr", pre: "", rep: "2*exp(2*x)", dom: [-1, 1], hint: "(e^u)' = u'e^u." },
    { q: "(sin(3x))' = ?", type: "expr", pre: "", rep: "3*cos(3*x)", dom: [-1, 1], hint: "(sin u)' = u' cos u." },
    { q: "((x² + 1)²)' = ?", type: "expr", pre: "", rep: "4*x*(x^2+1)", dom: [-2, 2], hint: "(u²)' = 2uu'." },
    { q: "(ln(x² + 1))' = ?", type: "expr", pre: "", rep: "2*x/(x^2+1)", dom: [-2, 2], hint: "(ln u)' = u'/u." },
  ],
  "7.1:1": [
    { q: "Près de 0, eˣ ≈ ? (ordre 1)", type: "expr", pre: "≈", rep: "1 + x", dom: [-1, 1], hint: "e⁰ = 1 et (eˣ)' = 1 en 0." },
    { q: "Près de 0, sin x ≈ ? (ordre 1)", type: "expr", pre: "≈", rep: "x", dom: [-1, 1], hint: "sin 0 = 0, cos 0 = 1." },
    { q: "Près de 0, ln(1 + x) ≈ ? (ordre 1)", type: "expr", pre: "≈", rep: "x", dom: [-0.5, 0.5], hint: "ln 1 = 0, dérivée 1." },
    { q: "Près de 0, cos x ≈ ? (ordre 1)", type: "expr", pre: "≈", rep: "1", dom: [-1, 1], hint: "Sa tangente en 0 est horizontale." },
    { q: "(1 + x)³ ≈ 1 + k·x près de 0. k = ?", type: "nombre", rep: "3", hint: "Développe et garde le degré 1." },
    { q: "La droite qui approche f en 0 est y = f(0) + f'(0)x. Pour f(x) = e^(2x) : f'(0) = ?", type: "nombre", rep: "2", hint: "(e^(2x))' = 2e^(2x)." },
  ],
  "7.1:2": [
    { q: "DL de eˣ à l'ordre 2 en 0 (sans le reste).", type: "expr", pre: "≈", rep: "1 + x + x^2/2", dom: [-1, 1], hint: "Σ xᵏ/k!." },
    { q: "DL de cos x à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "1 - x^2/2", dom: [-1, 1], hint: "Les signes alternent." },
    { q: "DL de ln(1 + x) à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "x - x^2/2", dom: [-0.5, 0.5], hint: "x − x²/2 + x³/3 − …" },
    { q: "DL de 1/(1 − x) à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "1 + x + x^2", dom: [-0.5, 0.5], hint: "Somme géométrique." },
    { q: "Coefficient de x³ dans le DL de sin x ?", type: "nombre", rep: "-1/6", hint: "−x³/3!." },
    { q: "Coefficient de x⁴ dans le DL de cos x ?", type: "nombre", rep: "1/24", hint: "+x⁴/4!." },
  ],
  "7.1:3": [
    { q: "cos est paire : son DL en 0 ne contient que des puissances…", type: "choix", choix: ["paires", "impaires"], rep: 0, hint: "Unicité + parité." },
    { q: "sin est impaire : son DL en 0 ne contient que des puissances…", type: "choix", choix: ["paires", "impaires"], rep: 1, hint: "Unicité + parité." },
    { q: "Coefficient de x² dans le DL de sin x ?", type: "nombre", rep: "0", hint: "sin est impaire." },
    { q: "Le terme constant a₀ du DL de f en 0 vaut toujours…", type: "choix", choix: ["f(0)", "f'(0)", "0"], rep: 0, hint: "On remplace x par 0." },
    { q: "1/(1 + x) ≈ 1 − x + x². En intégrant (valeur 0 en 0) : DL de ln(1 + x) à l'ordre 3 ?", type: "expr", pre: "≈", rep: "x - x^2/2 + x^3/3", dom: [-0.5, 0.5], hint: "Primitive terme à terme." },
    { q: "1/(1 + x²) ≈ 1 − x². En intégrant : DL de arctan x à l'ordre 3 ?", type: "expr", pre: "≈", rep: "x - x^3/3", dom: [-0.5, 0.5], hint: "arctan 0 = 0." },
  ],
};

for (const [key, questions] of Object.entries(DRILLS)) {
  const [sec, k] = key.split(":");
  const bloc = LESSONS[sec] && LESSONS[sec].blocs[(+k || 1) - 1];
  if (!bloc || bloc.steps.some((s) => s.kind === "drill")) continue;
  const at = bloc.steps.findIndex((s) => s.kind === "exo");
  bloc.steps.splice(at < 0 ? bloc.steps.length : at, 0, { kind: "drill", titre: "6 questions pour retenir la formule", html: "Réponds vite, une question à la fois. Chaque bonne réponse rapporte 2 XP.", questions });
}
