// Lot 3 de leçons progressives. Pages = pages imprimées du polycopié M11.
const seq = (u, N) => Array.from({ length: N }, (_, n) => ({ x: n, y: u(n) }));

Object.assign(LESSONS, {
  "1.3": {
    titre: "Suites numériques",
    blocs: [
      { niveau: "Facile", titre: "Une suite qui converge", steps: [
        { kind: "exemple", titre: "uₙ = 1 + 1/(n + 1)",
          html: "Chaque point est un terme uₙ. Augmente le nombre de termes : les points s'écrasent sur la droite y = 1. Choisis une marge ε : à partir d'un rang N, tous les points restent dans la bande.",
          widget: { params: [{ id: "N", label: "termes", min: 3, max: 40, step: 1, value: 8 }, { id: "e", label: "ε", min: 0.02, max: 0.5, step: 0.02, value: 0.2 }],
            dom: (p) => [-0.5, p.N], y: () => [0.6, 2.1],
            curves: (p) => [{ f: () => 1, color: C.f, label: "limite 1" }, { f: () => 1 + p.e, color: C.g, label: "bande ±ε", dash: [4, 4] }, { f: () => 1 - p.e, color: C.g, label: "", dash: [4, 4] }],
            points: (p) => seq((n) => 1 + 1 / (n + 1), p.N),
            info: (p) => `|uₙ − 1| ≤ ${fr(p.e)} dès que n ≥ <b>${Math.max(0, Math.ceil(1 / p.e - 1))}</b>` } },
        { kind: "cours", titre: "Convergence", source: [3],
          html: `<div class="def"><span class="src">p. 3</span> Une suite réelle est une famille (uₙ) de réels, c'est-à-dire une application n ↦ uₙ de N dans R.</div>
                 <div class="def"><span class="src">p. 3</span> (uₙ) converge vers ℓ si <span class="f">∀ε > 0, ∃N ∈ N, ∀n > N, |uₙ − ℓ| ≤ ε</span>.</div>`,
          quiz: { q: "Vers quoi tend uₙ = 1 + 1/(n + 1) ?", type: "nombre", rep: "1", hint: "1/(n + 1) devient minuscule." } },
        { kind: "exo", titre: "À toi", quiz: { q: "Limite de uₙ = (2n + 1)/n quand n → +∞ ?", type: "nombre", rep: "2", hint: "(2n + 1)/n = 2 + 1/n." } },
      ] },
      { niveau: "Moyen", titre: "Encadrer pour conclure", steps: [
        { kind: "exemple", titre: "Prise en sandwich",
          html: "vₙ = sin(n)/(n + 1) oscille, mais reste coincée entre −1/(n + 1) et 1/(n + 1), qui tendent toutes deux vers 0.",
          widget: { params: [{ id: "N", label: "termes", min: 5, max: 40, step: 1, value: 20 }], dom: (p) => [-0.5, p.N], y: () => [-1.1, 1.1],
            curves: () => [{ f: (n) => 1 / (n + 1), color: C.g, label: "±1/(n + 1)", dash: [4, 4] }, { f: (n) => -1 / (n + 1), color: C.g, label: "", dash: [4, 4] }],
            points: (p) => seq((n) => Math.sin(n) / (n + 1), p.N),
            info: (p, x) => { const n = Math.round(Math.max(0, x)); return `v${n} = ${fr(Math.sin(n) / (n + 1))}, coincée entre ±${fr(1 / (n + 1))}`; } } },
        { kind: "cours", titre: "Théorèmes utiles", source: [4],
          html: `<div class="def"><b>Théorème 1.2 (encadrements)</b> <span class="src">p. 4</span> Si uₙ ≤ vₙ ≤ wₙ pour n assez grand et lim uₙ = lim wₙ = ℓ, alors lim vₙ = ℓ.</div>
                 <div class="def"><b>Théorème 1.3</b> <span class="src">p. 4</span> Toute suite croissante et majorée converge ; croissante non majorée, elle diverge vers +∞.</div>`,
          quiz: { q: "Limite de vₙ = sin(n)/(n + 1) ?", type: "nombre", rep: "0", hint: "Encadrement par ±1/(n + 1)." } },
        { kind: "exo", titre: "À toi", quiz: { q: "Limite de wₙ = (−1)ⁿ/n² ?", type: "nombre", rep: "0", hint: "−1/n² ≤ wₙ ≤ 1/n²." } },
      ] },
      { niveau: "Difficile", titre: "Bornée ne suffit pas", steps: [
        { kind: "exemple", titre: "(−1)ⁿ ne choisit pas",
          html: "Les termes pairs valent 1, les impairs −1 : deux suites extraites, deux limites différentes. La suite est bornée mais ne converge pas.",
          widget: { params: [{ id: "N", label: "termes", min: 4, max: 30, step: 1, value: 12 }], dom: (p) => [-0.5, p.N], y: () => [-1.5, 1.5],
            curves: () => [{ f: () => 0, color: C.g, label: "axe" }],
            points: (p) => seq((n) => (-1) ** n, p.N),
            info: (p, x) => { const n = Math.round(Math.max(0, x)); return `u${n} = <b>${(-1) ** n}</b> (${n % 2 ? "indice impair" : "indice pair"})`; } } },
        { kind: "cours", titre: "Bornée, extraites, adjacentes", source: [4, 5],
          html: `<div class="def"><b>Remarque 1.7</b> <span class="src">p. 4</span> Toute suite convergente est bornée, mais la réciproque est fausse : uₙ = (−1)ⁿ.</div>
                 <div class="def"><b>Remarque 1.10</b> <span class="src">p. 5</span> uₙ → ℓ ⇔ toutes ses suites extraites tendent vers ℓ.</div>
                 <div class="def"><b>Théorème 1.4</b> <span class="src">p. 4</span> Deux suites adjacentes convergent et ont la même limite.</div>`,
          quiz: { q: "Une suite bornée converge-t-elle toujours ?", type: "choix", choix: ["Oui", "Non"], rep: 1, hint: "Remarque 1.7." } },
        { kind: "exo", titre: "Défi", quiz: { q: "Pour uₙ = (−1)ⁿ, que vaut la limite de la suite extraite (u₂ₙ₊₁) ?", type: "nombre", rep: "-1", hint: "Indices impairs." } },
      ] },
    ],
  },

  "2.4": {
    titre: "Équations du second degré",
    blocs: [
      { niveau: "Facile", titre: "Le discriminant", steps: [
        { kind: "exemple", titre: "Faire glisser c",
          html: "Pour z² − 2z + c = 0, fais varier c : la parabole x² − 2x + c coupe l'axe deux fois, une fois, puis plus du tout. Δ change de signe en même temps.",
          widget: { params: [{ id: "c", label: "c", min: -2, max: 3, step: 0.25, value: -1 }], dom: () => [-2, 4], y: () => [-4, 6],
            curves: (p) => [{ f: (x) => x * x - 2 * x + p.c, color: C.f, label: "x² − 2x + c" }],
            info: (p) => `Δ = (−2)² − 4c = <b>${fr(4 - 4 * p.c)}</b> → ${4 - 4 * p.c > 0 ? "deux racines réelles" : 4 - 4 * p.c === 0 ? "une racine double" : "deux racines complexes conjuguées"}` } },
        { kind: "cours", titre: "Proposition 2.8", source: [9, 10],
          html: `<div class="def"><span class="src">p. 9</span> Pour az² + bz + c = 0 (a ≠ 0), le discriminant est <span class="f">Δ = b² − 4ac</span>. Si Δ = 0 : solution double <span class="f">z = −b/(2a)</span>.</div>
                 <div class="def"><span class="src">p. 10</span> Coefficients réels : Δ > 0, deux solutions réelles <span class="f">(−b ± √Δ)/(2a)</span> ; Δ < 0, deux solutions complexes conjuguées <span class="f">(−b ± i√−Δ)/(2a)</span>.</div>`,
          quiz: { q: "Δ pour z² − 2z − 3 = 0 ?", type: "nombre", rep: "4 + 12", hint: "b² − 4ac avec a = 1, b = −2, c = −3." } },
        { kind: "exo", titre: "À toi", quiz: { q: "Plus grande solution de z² − 2z − 3 = 0 ?", type: "nombre", rep: "3", hint: "(−b + √Δ)/(2a) = (2 + 4)/2." } },
      ] },
      { niveau: "Moyen", titre: "Solution double", steps: [
        { kind: "exemple", titre: "La parabole qui touche l'axe",
          html: "Pour z² − 4z + 4 = 0, la parabole touche l'axe en un seul point.",
          widget: { params: [], dom: () => [-1, 5], y: () => [-1, 6], curves: () => [{ f: (x) => (x - 2) ** 2, color: C.f, label: "x² − 4x + 4" }],
            info: (p, x) => `f(${fr(x)}) = ${fr((x - 2) ** 2)}` } },
        { kind: "cours", titre: "Rappel", source: [9],
          html: `<div class="def"><b>Proposition 2.8</b> <span class="src">p. 9</span> Si Δ = 0, (E) admet une solution double <span class="f">z = −b/(2a)</span>.</div>`,
          quiz: { q: "Δ pour z² − 4z + 4 = 0 ?", type: "nombre", rep: "0", hint: "16 − 16." } },
        { kind: "exo", titre: "À toi", quiz: { q: "Solution double de 2z² + 4z + 2 = 0 ?", type: "nombre", rep: "-1", hint: "−b/(2a) = −4/4." } },
      ] },
      { niveau: "Difficile", titre: "Δ < 0 : les complexes", steps: [
        { kind: "exemple", titre: "Aucune racine réelle…",
          html: "z² + 2z + 5 : la parabole ne touche jamais l'axe. Les solutions existent, mais dans C.",
          widget: { params: [], dom: () => [-4, 2], y: () => [-1, 10], curves: () => [{ f: (x) => x * x + 2 * x + 5, color: C.f, label: "x² + 2x + 5" }],
            info: (p, x) => `minimum de la parabole : 4 en x = −1 (jamais 0)` } },
        { kind: "cours", titre: "Solutions conjuguées", source: [10],
          html: `<div class="def"><span class="src">p. 10</span> Si Δ < 0 : <span class="f">z₁ = (−b + i√−Δ)/(2a)</span>, <span class="f">z₂ = (−b − i√−Δ)/(2a)</span>.</div>`,
          reveal: { label: "Pour z² + 2z + 5 = 0 ?", html: "Δ = 4 − 20 = −16, √−Δ = 4, donc z = (−2 ± 4i)/2 = −1 ± 2i." },
          quiz: { q: "Partie réelle des solutions de z² + 2z + 5 = 0 ?", type: "nombre", rep: "-1", hint: "−b/(2a)." } },
        { kind: "exo", titre: "Défi", quiz: { q: "Partie imaginaire positive des solutions de z² + 2z + 5 = 0 ?", type: "nombre", rep: "2", hint: "√−Δ/(2a) = 4/2." } },
      ] },
    ],
  },

  "4.3": {
    titre: "Fonctions continues",
    blocs: [
      { niveau: "Facile", titre: "Tracer sans lever le crayon", steps: [
        { kind: "exemple", titre: "Un saut ou pas ?",
          html: "La fonction partie entière saute aux entiers : elle n'est pas continue là. x² se trace d'un trait.",
          widget: { params: [], dom: () => [-2, 3], y: () => [-2.5, 4], curves: () => [{ f: (x) => x * x, color: C.f, label: "x² (continue)" }, { f: Math.floor, color: C.p, label: "partie entière (sauts)" }],
            info: (p, x) => `x = ${fr(x)} : ⌊x⌋ = ${Math.floor(x)}` } },
        { kind: "cours", titre: "Continuité", source: [18, 19],
          html: `<div class="def"><span class="src">p. 18</span> f est continue en x₀ si <span class="f">lim (x→x₀) f(x) = f(x₀)</span>.</div>
                 <div class="def"><b>Proposition 4.1</b> <span class="src">p. 18-19</span> Polynômes, sin, cos, |x|, exp sont continus sur R ; fractions rationnelles et ln sur leurs domaines.</div>`,
          quiz: { q: "x ↦ eˣ + x³ est-elle continue sur R ?", type: "choix", choix: ["Oui", "Non"], rep: 0, hint: "Somme de fonctions continues (Remarque 4.7)." } },
        { kind: "exo", titre: "À toi", quiz: { q: "Valeur de f(x) = x² − 1 en 2, sachant f continue : lim (x→2) f(x) = ?", type: "nombre", rep: "3", hint: "Continue : la limite vaut f(2)." } },
      ] },
      { niveau: "Moyen", titre: "Prolonger par continuité", steps: [
        { kind: "exemple", titre: "Boucher le trou",
          html: "(eˣ − 1)/x n'est pas définie en 0, mais tend vers 1. On bouche le trou en posant f(0) = 1.",
          widget: { params: [], dom: () => [-2, 2], y: () => [0, 3.5], curves: () => [{ f: (x) => (Math.abs(x) < 1e-9 ? NaN : (Math.exp(x) - 1) / x), color: C.f, label: "(eˣ − 1)/x" }],
            points: () => [{ x: 0, y: 1 }], info: (p, x) => `en x = ${fr(x)} : ${fr((Math.exp(x) - 1) / x)}` } },
        { kind: "cours", titre: "Proposition 4.2", source: [19],
          html: `<div class="def"><span class="src">p. 19</span> f définie sur I \\ {x₀} se prolonge par continuité en x₀ si <span class="f">lim (x→x₀) f(x)</span> existe ; on pose alors f̃(x₀) = cette limite.</div>`,
          quiz: { q: "Valeur à donner en 0 pour prolonger sin(x)/x ?", type: "nombre", rep: "1", hint: "Limite classique p. 16." } },
        { kind: "exo", titre: "À toi", quiz: { q: "Valeur à donner en 0 pour prolonger ln(1 + x)/x ?", type: "nombre", rep: "1", hint: "Remarque 4.3, p. 16." } },
      ] },
      { niveau: "Difficile", titre: "Valeurs intermédiaires", steps: [
        { kind: "exemple", titre: "Forcément un zéro",
          html: "f(x) = x³ + x − 1 vaut −1 en 0 et 1 en 1. Continue, elle passe forcément par 0 entre les deux. Rétrécis l'intervalle par dichotomie.",
          widget: { params: [{ id: "k", label: "étapes", min: 0, max: 8, step: 1, value: 0 }], dom: () => [-0.2, 1.2], y: () => [-1.5, 1.5],
            curves: () => [{ f: (x) => x ** 3 + x - 1, color: C.f, label: "x³ + x − 1" }],
            points: (p) => { let a = 0, b = 1; for (let i = 0; i < p.k; i++) { const m = (a + b) / 2; (m ** 3 + m - 1 < 0 ? (a = m) : (b = m)); } return [{ x: a, y: 0 }, { x: b, y: 0 }]; },
            info: (p) => { let a = 0, b = 1; for (let i = 0; i < p.k; i++) { const m = (a + b) / 2; (m ** 3 + m - 1 < 0 ? (a = m) : (b = m)); } return `la racine est dans [${fr(a)} ; ${fr(b)}]`; } } },
        { kind: "cours", titre: "Théorèmes 4.4 à 4.6", source: [19, 20],
          html: `<div class="def"><b>Théorème 4.4</b> <span class="src">p. 19</span> Une fonction continue sur un segment [a, b] admet un minimum et un maximum.</div>
                 <div class="def"><b>Théorème 4.5</b> <span class="src">p. 19</span> Une fonction continue prend toutes les valeurs comprises entre deux valeurs déjà prises.</div>
                 <div class="def"><b>Théorème 4.6</b> <span class="src">p. 20</span> Continue et strictement monotone sur I ⇒ bijection de I sur un intervalle J.</div>`,
          quiz: { q: "f continue sur [0, 1], f(0) = −1, f(1) = 2. f s'annule-t-elle sur [0, 1] ?", type: "choix", choix: ["Oui, forcément", "Pas forcément"], rep: 0, hint: "0 est entre −1 et 2." } },
        { kind: "exo", titre: "Défi", quiz: { q: "x³ + x − 1 est strictement croissante. Combien de solutions a x³ + x − 1 = 0 sur R ?", type: "nombre", rep: "1", hint: "Théorème 4.6 : bijection, donc une seule." } },
      ] },
    ],
  },

  "7.2": {
    titre: "Calculs de DL",
    blocs: [
      { niveau: "Facile", titre: "Somme et multiple", steps: [
        { kind: "exemple", titre: "Additionner deux DL",
          html: "eˣ + cos x près de 0 : additionne les DL terme à terme. Compare la courbe et le polynôme 2 + x.",
          widget: { params: [], dom: () => [-1.5, 1.5], y: () => [0, 5], curves: () => [{ f: (x) => Math.exp(x) + Math.cos(x), color: C.f, label: "eˣ + cos x" }, { f: (x) => 2 + x, color: C.t, label: "2 + x (ordre 1)", dash: [6, 4] }],
            info: (p, x) => `écart = ${fr(Math.exp(x) + Math.cos(x) - 2 - x)}` } },
        { kind: "cours", titre: "Proposition 7.3", source: [37],
          html: `<div class="def"><span class="src">p. 37</span> Si f = P + xⁿε(x) et g = Q + xⁿε(x) en 0, alors <span class="f">f + g = (P + Q) + xⁿε(x)</span> et <span class="f">λf = λP + xⁿε(x)</span>.</div>`,
          quiz: { q: "DL de 3eˣ à l'ordre 1 en 0 : 3 + k·x. k = ?", type: "nombre", rep: "3", hint: "eˣ = 1 + x + xε(x)." } },
        { kind: "exo", titre: "À toi", quiz: { q: "DL de eˣ + cos x à l'ordre 2 en 0 (sans le reste).", type: "expr", pre: "≈", rep: "2 + x", dom: [-1, 1], hint: "(1 + x + x²/2) + (1 − x²/2)." } },
      ] },
      { niveau: "Moyen", titre: "Tronquer et multiplier", steps: [
        { kind: "exemple", titre: "Le produit eˣ·sin x",
          html: "Multiplie les DL, puis jette les termes de degré trop grand. À l'ordre 2 : eˣ sin x ≈ x + x².",
          widget: { params: [], dom: () => [-1, 1], y: () => [-0.6, 2.4], curves: () => [{ f: (x) => Math.exp(x) * Math.sin(x), color: C.f, label: "eˣ sin x" }, { f: (x) => x + x * x, color: C.t, label: "x + x²", dash: [6, 4] }],
            info: (p, x) => `écart = ${fr(Math.exp(x) * Math.sin(x) - x - x * x)}` } },
        { kind: "cours", titre: "Propositions 7.4 et 7.5", source: [38],
          html: `<div class="def"><b>Définition 7.4 / Proposition 7.4</b> <span class="src">p. 38</span> Tronquer à l'ordre p : on garde a₀ + ··· + aₚxᵖ ; c'est le DL d'ordre p.</div>
                 <div class="def"><b>Proposition 7.5</b> <span class="src">p. 38</span> <span class="f">(fg)(x) = Tₙ(PQ)(x) + xⁿε(x)</span>.</div>`,
          quiz: { q: "Tronque 1 + x + x²/2 + x³/6 à l'ordre 1 : 1 + k·x, k = ?", type: "nombre", rep: "1", hint: "On garde les degrés ≤ 1." } },
        { kind: "exo", titre: "À toi", quiz: { q: "DL de eˣ · sin x à l'ordre 2 en 0 (sans le reste).", type: "expr", pre: "≈", rep: "x + x^2", dom: [-1, 1], hint: "(1 + x + x²/2)(x + ···), garde jusqu'à x²." } },
      ] },
      { niveau: "Difficile", titre: "Composer", steps: [
        { kind: "exemple", titre: "e^(sin x)",
          html: "On remplace u par sin x dans le DL de eᵘ, puis on tronque. À l'ordre 2 : 1 + x + x²/2.",
          widget: { params: [], dom: () => [-1.2, 1.2], y: () => [0, 3], curves: () => [{ f: (x) => Math.exp(Math.sin(x)), color: C.f, label: "e^(sin x)" }, { f: (x) => 1 + x + x * x / 2, color: C.t, label: "1 + x + x²/2", dash: [6, 4] }],
            info: (p, x) => `écart = ${fr(Math.exp(Math.sin(x)) - 1 - x - x * x / 2)}` } },
        { kind: "cours", titre: "Proposition 7.6", source: [38],
          html: `<div class="def"><span class="src">p. 38</span> <span class="f">(f ∘ g)(x) = Tₙ(P ∘ Q)(x) + xⁿε(x)</span> (avec g(0) = 0 pour composer en 0).</div>`,
          quiz: { q: "Dans e^(sin x), par quoi remplace-t-on u dans 1 + u + u²/2 ?", type: "choix", choix: ["x", "sin x ≈ x − x³/6", "cos x"], rep: 1, hint: "u = sin x." } },
        { kind: "exo", titre: "Défi", quiz: { q: "DL de ln(1 + 2x) à l'ordre 2 en 0 (sans le reste).", type: "expr", pre: "≈", rep: "2*x - 2*x^2", dom: [-0.3, 0.3], hint: "u − u²/2 avec u = 2x." } },
      ] },
    ],
  },

  "7.3": {
    titre: "Applications des DL",
    blocs: [
      { niveau: "Facile", titre: "Trouver un équivalent", steps: [
        { kind: "exemple", titre: "sin x − x ∼ −x³/6",
          html: "Le DL donne le premier terme non nul : il gouverne tout près de 0.",
          widget: { params: [], dom: () => [-1.5, 1.5], y: () => [-0.6, 0.6], curves: () => [{ f: (x) => Math.sin(x) - x, color: C.f, label: "sin x − x" }, { f: (x) => -(x ** 3) / 6, color: C.t, label: "−x³/6", dash: [6, 4] }],
            info: (p, x) => `rapport = ${fr((Math.sin(x) - x) / (-(x ** 3) / 6))}` } },
        { kind: "cours", titre: "Équivalents et limites", source: [39],
          html: `<div class="def"><b>Exemple 7.1</b> <span class="src">p. 39</span> sin x − x = −x³/6 + x³ε(x), donc <span class="f">sin x − x ∼ −x³/6</span> ; eˣ − 1 ∼ x.</div>`,
          quiz: { q: "lim (x→0) (sin x − x)/x³ ?", type: "nombre", rep: "-1/6", hint: "sin x − x ∼ −x³/6." } },
        { kind: "exo", titre: "À toi", quiz: { q: "lim (x→0) (1 − cos x)/x² ?", type: "nombre", rep: "1/2", hint: "cos x = 1 − x²/2 + x²ε(x)." } },
      ] },
      { niveau: "Moyen", titre: "Position par rapport à la tangente", steps: [
        { kind: "exemple", titre: "Au-dessus ou en dessous ?",
          html: "Pour eˣ en 0 : eˣ = 1 + x + x²/2 + ··· Le terme x²/2 > 0 met la courbe au-dessus de sa tangente y = 1 + x.",
          widget: { params: [], dom: () => [-1.5, 1.5], y: () => [-0.5, 4], curves: () => [{ f: Math.exp, color: C.f, label: "eˣ" }, { f: (x) => 1 + x, color: C.t, label: "tangente 1 + x", dash: [6, 4] }],
            info: (p, x) => `écart courbe − tangente = <b>${fr(Math.exp(x) - 1 - x)}</b>` } },
        { kind: "cours", titre: "§7.3.2", source: [39, 40],
          html: `<div class="def"><span class="src">p. 39-40</span> Si f(x) = c₀ + c₁(x − a) + cₙ(x − a)ⁿ + ··· avec cₙ ≠ 0 : la tangente est y = f(a) + f'(a)(x − a). Si n est <b>pair</b>, la courbe est au-dessus (cₙ > 0) ou en dessous (cₙ < 0) ; si n est <b>impair</b>, c'est un point d'inflexion.</div>`,
          quiz: { q: "cos x = 1 − x²/2 + ··· en 0 : la courbe est… de sa tangente y = 1.", type: "choix", choix: ["au-dessus", "en dessous", "elle la traverse"], rep: 1, hint: "c₂ = −1/2 < 0, n = 2 pair." } },
        { kind: "exo", titre: "À toi", quiz: { q: "sin x = x − x³/6 + ··· en 0. Le point (0 ; 0) est…", type: "choix", choix: ["un minimum", "un point d'inflexion", "un maximum"], rep: 1, hint: "Premier terme après la tangente : degré 3, impair." } },
      ] },
      { niveau: "Difficile", titre: "Limites délicates", steps: [
        { kind: "exemple", titre: "cos(1/x)ˣ quand x → +∞",
          html: "Forme indéterminée 1^∞. Le polycopié pose t = 1/x et utilise les DL : la limite vaut 1.",
          widget: { params: [], dom: () => [1, 30], y: () => [0.8, 1.05], curves: () => [{ f: (x) => Math.cos(1 / x) ** x, color: C.f, label: "cos(1/x)ˣ" }, { f: () => 1, color: C.t, label: "1", dash: [6, 4] }],
            info: (p, x) => `x = ${fr(x)} : <b>${fr(Math.cos(1 / x) ** x)}</b>` } },
        { kind: "cours", titre: "Exemple 7.2", source: [39],
          html: `<div class="def"><span class="src">p. 39</span> cos(1/x)ˣ = e^(x ln cos(1/x)) ; avec t = 1/x, <span class="f">x ln cos(1/x) = −1/(2x) + ···</span> → 0, donc la limite vaut e⁰ = 1.</div>`,
          quiz: { q: "lim (x→+∞) cos(1/x)ˣ ?", type: "nombre", rep: "1", hint: "Exemple 7.2." } },
        { kind: "exo", titre: "Défi", quiz: { q: "lim (x→0) (eˣ − 1 − x)/x² ?", type: "nombre", rep: "1/2", hint: "eˣ = 1 + x + x²/2 + x²ε(x)." } },
      ] },
    ],
  },

  "8.1": {
    titre: "Équations différentielles du premier ordre",
    blocs: [
      { niveau: "Facile", titre: "y' + ay = 0", steps: [
        { kind: "exemple", titre: "Une famille de solutions",
          html: "Les solutions de y' + y = 0 sont C·e⁻ˣ. Change C : chaque courbe décroît à la même vitesse relative.",
          widget: { params: [{ id: "c", label: "C", min: -3, max: 3, step: 0.5, value: 2 }], dom: () => [-1, 3], y: () => [-4, 6],
            curves: (p) => [{ f: (x) => p.c * Math.exp(-x), color: C.f, label: "C e⁻ˣ" }],
            info: (p, x) => `y' + y = ${fr(-p.c * Math.exp(-x) + p.c * Math.exp(-x))} ✓` } },
        { kind: "cours", titre: "Théorème 8.1", source: [41],
          html: `<div class="def"><span class="src">p. 41</span> Les solutions de <span class="f">y' + a(x)y = 0</span> sont <span class="f">y(x) = C e^(−A(x))</span>, où A est une primitive de a et C ∈ R.</div>
                 <div class="def"><b>Remarque 8.1</b> <span class="src">p. 41</span> Une condition y(x₀) = c₀ fixe une unique solution.</div>`,
          quiz: { q: "Pour y' + 3y = 0, A(x) = 3x. La solution générale est C e^(k x). k = ?", type: "nombre", rep: "-3", hint: "e^(−A(x))." } },
        { kind: "exo", titre: "À toi", quiz: { q: "Solution de y' + 2y = 0 avec y(0) = 3.", type: "expr", pre: "y(x) =", rep: "3*exp(-2*x)", dom: [-1, 1], hint: "C e^(−2x), puis y(0) = C = 3." } },
      ] },
      { niveau: "Moyen", titre: "Avec second membre", steps: [
        { kind: "exemple", titre: "Solution particulière + homogène",
          html: "y' + y = 1 : la constante 1 est une solution particulière. Toutes les solutions sont 1 + C e⁻ˣ, et tendent vers 1.",
          widget: { params: [{ id: "c", label: "C", min: -3, max: 3, step: 0.5, value: 2 }], dom: () => [-0.5, 4], y: () => [-2.5, 4.5],
            curves: (p) => [{ f: (x) => 1 + p.c * Math.exp(-x), color: C.f, label: "1 + C e⁻ˣ" }, { f: () => 1, color: C.t, label: "y = 1", dash: [6, 4] }],
            info: (p, x) => `y(${fr(x)}) = ${fr(1 + p.c * Math.exp(-x))}` } },
        { kind: "cours", titre: "Théorème 8.2", source: [41],
          html: `<div class="def"><span class="src">p. 41</span> Si y₀ est une solution de <span class="f">y' + a(x)y = b(x)</span>, toute solution s'écrit <span class="f">y = y₀ + y₁</span>, y₁ solution générale de l'équation homogène.</div>`,
          quiz: { q: "Une solution constante de y' + 2y = 6 ?", type: "nombre", rep: "3", hint: "y constante : y' = 0, donc 2y = 6." } },
        { kind: "exo", titre: "À toi", quiz: { q: "Solution de y' + 2y = 6 avec y(0) = 5.", type: "expr", pre: "y(x) =", rep: "3 + 2*exp(-2*x)", dom: [-1, 1], hint: "3 + C e^(−2x), puis 3 + C = 5." } },
      ] },
      { niveau: "Difficile", titre: "Variation de la constante", steps: [
        { kind: "exemple", titre: "Quand la constante varie",
          html: "Pour y' + y = x, on cherche y = C(x) e⁻ˣ. On trouve y = x − 1 + C e⁻ˣ : toutes les courbes se rapprochent de la droite y = x − 1.",
          widget: { params: [{ id: "c", label: "C", min: -3, max: 3, step: 0.5, value: 2 }], dom: () => [-0.5, 4], y: () => [-3, 4],
            curves: (p) => [{ f: (x) => x - 1 + p.c * Math.exp(-x), color: C.f, label: "x − 1 + C e⁻ˣ" }, { f: (x) => x - 1, color: C.t, label: "y = x − 1", dash: [6, 4] }],
            info: (p, x) => `y(${fr(x)}) = ${fr(x - 1 + p.c * Math.exp(-x))}` } },
        { kind: "cours", titre: "Méthode", source: [41],
          html: `<div class="def"><span class="src">p. 41</span> On pose <span class="f">y(x) = C(x) e^(−A(x))</span> avec A' = a ; l'équation devient <span class="f">C'(x) = e^(A(x)) b(x)</span>.</div>`,
          quiz: { q: "Pour y' + y = x : C'(x) = x·e^(kx). k = ?", type: "nombre", rep: "1", hint: "A(x) = x, donc C'(x) = eˣ·x." } },
        { kind: "exo", titre: "Défi", quiz: { q: "Solution de y' + y = x avec y(0) = 0.", type: "expr", pre: "y(x) =", rep: "x - 1 + exp(-x)", dom: [-1, 2], hint: "x − 1 + C e⁻ˣ, puis −1 + C = 0." } },
      ] },
    ],
  },
});
