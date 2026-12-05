// Leçons progressives (façon Brilliant) construites sur le polycopié M11.
// Chaque bloc : exemple -> cours interactif -> exercice(s). Les formules citent leur page (p = page imprimée du PDF).
// Les exemples et exercices ajoutés sont vérifiés par calcul (math.js), jamais par l'IA.
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const taylorCos = (n) => (x) => { let s = 0; for (let k = 0; 2 * k <= n; k++) s += (-1) ** k * x ** (2 * k) / fact(2 * k); return s; };
const taylorExp = (n) => (x) => { let s = 0; for (let k = 0; k <= n; k++) s += x ** k / fact(k); return s; };
const C = { f: "#6c4ad8", p: "#ff5b4a", t: "#19b36b", g: "#9aa0b5" };

const LESSONS = {
  "7.1": {
    titre: "Développements limités : premiers résultats",
    blocs: [
      { niveau: "Facile", titre: "Approcher une courbe par une droite", steps: [
        { kind: "exemple", titre: "Zoome sur eˣ autour de 0",
          html: "Prends la courbe de eˣ et zoome de plus en plus près du point (0 ; 1). Que remarques-tu ? La courbe finit par ressembler à une <b>droite</b>.",
          widget: { params: [{ id: "z", label: "Zoom", min: 0.05, max: 2, step: 0.05, value: 2, invert: true, fmt: (v) => "×" + fr(2 / v) }],
            dom: (p) => [-p.z, p.z], y: (p) => [1 - p.z * 1.4, 1 + p.z * 1.6],
            curves: () => [{ f: Math.exp, color: C.f, label: "eˣ" }, { f: (x) => 1 + x, color: C.t, label: "1 + x", dash: [6, 4] }],
            info: (p, x) => `x = ${fr(x)} : eˣ = ${fr(Math.exp(x))}, 1 + x = ${fr(1 + x)}, écart = <b>${fr(Math.abs(Math.exp(x) - 1 - x))}</b>` },
          after: "Plus on zoome, plus l'écart devient petit devant x. C'est exactement l'idée d'un développement limité." },
        { kind: "cours", titre: "DL d'ordre 0 et 1", source: [34, 35],
          html: `<div class="def"><b>Définition 7.1</b> <span class="src">p. 34</span><br>f possède un DL à l'ordre n en 0 s'il existe un polynôme P(x) = a₀ + a₁x + ··· + aₙxⁿ tel que<br><span class="f">f(x) = a₀ + a₁x + ··· + aₙxⁿ + xⁿε(x), avec ε(x) → 0 quand x → 0.</span></div>
                 <div class="def"><b>Proposition 7.1</b> <span class="src">p. 35</span><br>f est dérivable en a si et seulement si f possède un DL à l'ordre 1 en a :<br><span class="f">f(x) = f(a) + (x − a) f'(a) + (x − a) ε(x)</span></div>`,
          reveal: { label: "Pourquoi a₀ = f(0) ?", html: "Remarque 7.1 (p. 34) : f est continue en 0, donc f(x) → f(0). Et a₀ + a₁x + ··· + xⁿε(x) → a₀. Donc a₀ = f(0)." },
          quiz: { q: "Pour f(x) = eˣ, que vaut a₀ = f(0) ?", type: "nombre", rep: "1", hint: "e⁰ = 1 (Remarque 3.6, p. 14)." } },
        { kind: "exo", titre: "À toi", quiz: { q: "Donne le DL à l'ordre 1 en 0 de f(x) = sin x (sans le reste).", type: "expr", pre: "sin x ≈", rep: "x", dom: [-1, 1],
          hint: "Utilise f(0) + x·f'(0). Le tableau p. 23 donne (sin x)' = cos x, et cos 0 = 1." } },
      ] },
      { niveau: "Moyen", titre: "Taylor-Young et DL usuels", steps: [
        { kind: "exemple", titre: "Ajoute des termes, la courbe se colle",
          html: "Voici cos x et son polynôme de Taylor en 0. Fais monter l'ordre n : le polynôme épouse cos x sur une zone de plus en plus large.",
          widget: { params: [{ id: "n", label: "Ordre n", min: 0, max: 8, step: 1, value: 0 }],
            dom: () => [-4, 4], y: () => [-2, 2],
            curves: (p) => [{ f: Math.cos, color: C.f, label: "cos x" }, { f: taylorCos(p.n), color: C.t, label: "polynôme d'ordre " + p.n, width: 3 }],
            info: (p, x) => `x = ${fr(x)} : cos x = ${fr(Math.cos(x))}, polynôme = ${fr(taylorCos(p.n)(x))}` } },
        { kind: "cours", titre: "Formule de Taylor-Young", source: [36, 37],
          html: `<div class="def"><b>Théorème 7.2 (Taylor-Young)</b> <span class="src">p. 36</span><br>Si f est de classe Cⁿ sur I et a ∈ I :<br><span class="f">f(x) = f(a) + f'(a)/1! (x − a) + f''(a)/2! (x − a)² + ··· + f⁽ⁿ⁾(a)/n! (x − a)ⁿ + (x − a)ⁿε(x)</span></div>
                 <p>Avec a = 0, on obtient les <b>DL usuels</b> <span class="src">p. 37</span>. Clique pour les révéler :</p>`,
          reveals: [
            { label: "eˣ", html: "eˣ = 1 + x + x²/2! + ··· + xⁿ/n! + xⁿε(x)" },
            { label: "sin x", html: "sin x = x − x³/3! + ··· + (−1)ⁿ x²ⁿ⁺¹/(2n+1)! + x²ⁿ⁺¹ε(x)" },
            { label: "cos x", html: "cos x = 1 − x²/2! + ··· + (−1)ⁿ x²ⁿ/(2n)! + x²ⁿε(x)" },
            { label: "ln(1 + x)", html: "ln(1 + x) = x − x²/2 + x³/3 − ··· + (−1)ⁿ⁺¹ xⁿ/n + xⁿε(x)" },
            { label: "1/(1 − x)", html: "1/(1 − x) = 1 + x + x² + ··· + xⁿ + xⁿε(x)" } ],
          quiz: { q: "Dans le DL de cos x en 0, quel est le coefficient de x² ?", type: "nombre", rep: "-1/2", hint: "Regarde le DL de cos x : le terme est −x²/2!." } },
        { kind: "exo", titre: "À toi", quiz: { q: "DL de cos x à l'ordre 2 en 0 (sans le reste).", type: "expr", pre: "cos x ≈", rep: "1 - x^2/2", dom: [-1, 1],
          hint: "Les signes alternent : 1, puis −x²/2!, puis +x⁴/4!…" } },
        { kind: "exo", titre: "Encore un", quiz: { q: "DL de ln(1 + x) à l'ordre 2 en 0 (sans le reste).", type: "expr", pre: "ln(1+x) ≈", rep: "x - x^2/2", dom: [-0.5, 0.5],
          hint: "Prends les deux premiers termes du DL usuel de ln(1 + x), p. 37." } },
      ] },
      { niveau: "Difficile", titre: "Unicité, parité et intégration", steps: [
        { kind: "exemple", titre: "cos est paire, son DL aussi",
          html: "cos(−x) = cos x : la courbe est symétrique. Regarde son polynôme de Taylor : seules des puissances <b>paires</b> apparaissent (1, x², x⁴…). Déplace le curseur et compare les deux côtés.",
          widget: { params: [{ id: "n", label: "Ordre n", min: 0, max: 8, step: 2, value: 4 }], dom: () => [-3, 3], y: () => [-1.5, 1.5],
            curves: (p) => [{ f: Math.cos, color: C.f, label: "cos x" }, { f: taylorCos(p.n), color: C.t, label: "polynôme", width: 3 }],
            info: (p, x) => `P(${fr(x)}) = ${fr(taylorCos(p.n)(x))} et P(${fr(-x)}) = ${fr(taylorCos(p.n)(-x))} : identiques` } },
        { kind: "cours", titre: "Unicité, parité, intégration", source: [34, 35],
          html: `<div class="def"><b>Théorème 7.1</b> <span class="src">p. 34</span><br>Si f possède un DL d'ordre n en a, ce DL est <b>unique</b>.</div>
                 <div class="def"><b>Corollaire 7.1</b> <span class="src">p. 35</span><br>Si f est paire, P est pair (coefficients des puissances impaires nuls). Si f est impaire, P est impair.</div>
                 <div class="def"><b>Proposition 7.2 (intégration)</b> <span class="src">p. 35</span><br>Si f(x) = a₀ + a₁(x − a) + ··· + aₙ(x − a)ⁿ + (x − a)ⁿε(x) et F est une primitive de f, alors<br><span class="f">F(x) = F(a) + a₀(x − a) + a₁(x − a)²/2 + ··· + aₙ(x − a)ⁿ⁺¹/(n+1) + (x − a)ⁿ⁺¹ε(x)</span></div>`,
          quiz: { q: "sin x est impaire. Son DL en 0 contient-il un terme en x² ?", type: "choix", choix: ["Oui", "Non"], rep: 1, hint: "Corollaire 7.1 : fonction impaire ⇒ coefficients des puissances paires nuls." } },
        { kind: "exo", titre: "Défi", quiz: { q: "F(x) = −ln(1 − x) est la primitive de 1/(1 − x) qui vaut 0 en 0. En intégrant 1/(1 − x) = 1 + x + x² + x²ε(x), donne le DL de F à l'ordre 3 en 0.", type: "expr", pre: "F(x) ≈", rep: "x + x^2/2 + x^3/3", dom: [-0.5, 0.5],
          hint: "Proposition 7.2 avec F(0) = 0 : chaque terme aₖxᵏ devient aₖxᵏ⁺¹/(k+1)." } },
      ] },
    ],
  },

  "5.2": {
    titre: "Dérivées de fonctions usuelles",
    blocs: [
      { niveau: "Facile", titre: "La dérivée, une pente", steps: [
        { kind: "exemple", titre: "D'une corde à une tangente",
          html: "Sur la courbe de x², relie le point d'abscisse 1 au point d'abscisse 1 + h. Réduis h : la corde tourne et se pose sur la <b>tangente</b>. Sa pente se rapproche d'un nombre précis.",
          widget: { params: [{ id: "h", label: "h", min: 0.01, max: 1.5, step: 0.01, value: 1.5 }], dom: () => [-0.5, 3], y: () => [-1, 7],
            curves: (p) => { const s = ((1 + p.h) ** 2 - 1) / p.h; return [{ f: (x) => x * x, color: C.f, label: "x²" }, { f: (x) => 1 + s * (x - 1), color: C.p, label: "corde", dash: [6, 4] }]; },
            points: (p) => [{ x: 1, y: 1 }, { x: 1 + p.h, y: (1 + p.h) ** 2 }],
            info: (p) => `pente de la corde = (f(1 + h) − f(1)) / h = <b>${fr(((1 + p.h) ** 2 - 1) / p.h)}</b>` },
          after: "Quand h → 0, la pente tend vers 2 : c'est le nombre dérivé de x² en 1." },
        { kind: "cours", titre: "Nombre dérivé et tangente", source: [21],
          html: `<div class="def"><b>Définition 5.1</b> <span class="src">p. 21</span><br>f est dérivable en x₀ si le taux d'accroissement <span class="f">(f(x₀ + h) − f(x₀)) / h</span> admet une limite finie quand h → 0. Cette limite est notée f'(x₀).</div>
                 <div class="def"><b>Remarque 5.1</b> <span class="src">p. 21</span><br>La tangente au graphe de f en (x₀, f(x₀)) a pour équation <span class="f">y = f'(x₀)(x − x₀) + f(x₀)</span>.</div>`,
          quiz: { q: "Taux d'accroissement de f(x) = x² en x₀ = 1 avec h = 0,1 ?", type: "nombre", rep: "((1.1)^2 - 1)/0.1", hint: "Calcule (1,1² − 1²) / 0,1." } },
        { kind: "exo", titre: "À toi", quiz: { q: "Avec le tableau (p. 23) : (xⁿ)' = n xⁿ⁻¹. Dérivée de f(x) = x³ ?", type: "expr", pre: "f'(x) =", rep: "3*x^2", dom: [-2, 2], hint: "n = 3 : on obtient 3 x²." } },
      ] },
      { niveau: "Moyen", titre: "Le tableau des dérivées", steps: [
        { kind: "exemple", titre: "La pente de ln x",
          html: "Déplace le point sur la courbe de ln x. La tangente est tracée en vert. Compare sa pente avec 1/x.",
          widget: { params: [], dom: () => [0.1, 5], y: () => [-2.5, 2],
            cursorCurve: Math.log,
            curves: (p, x0) => [{ f: Math.log, color: C.f, label: "ln x" }, { f: (x) => Math.log(x0) + (x - x0) / x0, color: C.t, label: "tangente", dash: [6, 4] }],
            info: (p, x) => `en x = ${fr(x)} : pente de la tangente = <b>${fr(1 / x)}</b>, et 1/x = ${fr(1 / x)}` } },
        { kind: "cours", titre: "Dérivées usuelles et règles de calcul", source: [22, 23],
          html: `<p>Tableau des dérivées usuelles <span class="src">p. 23</span>, clique pour révéler :</p>`,
          reveals: [
            { label: "xⁿ (n ∈ N)", html: "n xⁿ⁻¹" }, { label: "1/x (x ≠ 0)", html: "−1/x²" }, { label: "√x (x > 0)", html: "1/(2√x)" },
            { label: "ln x (x > 0)", html: "1/x" }, { label: "eˣ", html: "eˣ" }, { label: "sin x", html: "cos x" }, { label: "cos x", html: "−sin x" } ],
          html2: `<div class="def"><b>Proposition 5.2</b> <span class="src">p. 22</span><br><span class="f">(f ± g)' = f' ± g'</span> et <span class="f">(fg)' = f'g + fg'</span></div>`,
          quiz: { q: "(√x)' en x = 4 ?", type: "nombre", rep: "1/(2*sqrt(4))", hint: "(√x)' = 1/(2√x), avec √4 = 2." } },
        { kind: "exo", titre: "À toi", quiz: { q: "h(x) = x³ − 2x. Calcule h'(x).", type: "expr", pre: "h'(x) =", rep: "3*x^2 - 2", dom: [-2, 2],
          hint: "Somme (Prop. 5.2) : (x³)' = 3x², et la dérivée de 2x est 2 (n = 1 dans le tableau)." } },
        { kind: "exo", titre: "Encore un", quiz: { q: "Dérivée de f(x) = 1/x ?", type: "expr", pre: "f'(x) =", rep: "-1/x^2", dom: [0.3, 3], hint: "Ligne 1/x du tableau, p. 23." } },
      ] },
      { niveau: "Difficile", titre: "Produits et composées", steps: [
        { kind: "exemple", titre: "e²ˣ monte deux fois plus vite",
          html: "Compare la pente de e²ˣ (tangente verte) avec la valeur 2e²ˣ. La « vitesse » de l'intérieur (2x) multiplie la pente.",
          widget: { params: [], dom: () => [-1.5, 1], y: () => [-0.5, 7.5], cursorCurve: (x) => Math.exp(2 * x),
            curves: (p, x0) => [{ f: (x) => Math.exp(2 * x), color: C.f, label: "e²ˣ" }, { f: (x) => Math.exp(2 * x0) * (1 + 2 * (x - x0)), color: C.t, label: "tangente", dash: [6, 4] }],
            info: (p, x) => `en x = ${fr(x)} : pente = <b>${fr(2 * Math.exp(2 * x))}</b> = 2 × e²ˣ` } },
        { kind: "cours", titre: "Produit et composée", source: [22],
          html: `<div class="def"><b>Proposition 5.2</b> <span class="src">p. 22</span><br><span class="f">(fg)'(x₀) = f'(x₀)g(x₀) + f(x₀)g'(x₀)</span></div>
                 <div class="def"><b>Proposition 5.3</b> <span class="src">p. 22</span><br><span class="f">(g ∘ f)'(x₀) = g'(f(x₀)) f'(x₀)</span><br>Exemples : (e^u)' = e^u u', (sin u)' = cos(u) u', (u²)' = 2u u'.</div>`,
          quiz: { q: "(e³ˣ)' = k · e³ˣ. Que vaut k ?", type: "nombre", rep: "3", hint: "(e^u)' = e^u u' avec u = 3x." } },
        { kind: "exo", titre: "Défi produit", quiz: { q: "Dérivée de f(x) = x · eˣ ?", type: "expr", pre: "f'(x) =", rep: "exp(x) + x*exp(x)", dom: [-2, 2], hint: "(fg)' = f'g + fg' avec f = x, g = eˣ." } },
        { kind: "exo", titre: "Défi composée", quiz: { q: "Dérivée de f(x) = sin(x²) ?", type: "expr", pre: "f'(x) =", rep: "2*x*cos(x^2)", dom: [-2, 2], hint: "(sin u)' = cos(u) u' avec u = x²." } },
      ] },
    ],
  },
};
