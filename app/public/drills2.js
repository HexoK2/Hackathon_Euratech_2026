// Séries d'entraînement (suite) : 6 questions par bloc pour les 23 autres sections.
// Même format que drills.js. Contenu tiré du polycopié M11 (p = page imprimée), réponses vérifiées par calcul local (checkQuiz).
(() => {
const ON = ["Oui", "Non"];
const MORE = {
  /* ---------- 1.1 Des entiers naturels aux nombres réels (p. 1) ---------- */
  "1.1:1": [
    { q: "−5 appartient-il à Z ?", type: "choix", choix: ON, rep: 0, hint: "Z contient les entiers négatifs (p. 1)." },
    { q: "0 appartient-il à N* ?", type: "choix", choix: ON, rep: 1, hint: "N* = N \\ {0} (p. 1)." },
    { q: "1/3 appartient-il à Z ?", type: "choix", choix: ON, rep: 1, hint: "Le quotient de deux entiers n'est pas toujours un entier (p. 1)." },
    { q: "−7 est-il un rationnel ?", type: "choix", choix: ON, rep: 0, hint: "−7 = −7/1." },
    { q: "0,5 = p/q irréductible avec q > 0. q = ?", type: "nombre", rep: "2", hint: "0,5 = 1/2." },
    { q: "1/2 + 1/3 = ? (c'est encore un rationnel)", type: "nombre", rep: "5/6", hint: "Q est un corps (p. 1). Écris une fraction, ex. 5/6." },
  ],
  "1.1:2": [
    { q: "Forme irréductible de 10/15 : numérateur ?", type: "nombre", rep: "2", hint: "Divise par le diviseur commun 5." },
    { q: "Forme irréductible de 10/15 : dénominateur ?", type: "nombre", rep: "3", hint: "Divise par le diviseur commun 5." },
    { q: "9/4 = n + r' avec n ∈ Z et 0 ≤ r' < 1. n = ?", type: "nombre", rep: "2", hint: "Remarque 1.1 (p. 1) : 9 = 2 × 4 + 1." },
    { q: "9/4 = n + r' avec n ∈ Z et 0 ≤ r' < 1. r' = ?", type: "nombre", rep: "1/4", hint: "9/4 − 2." },
    { q: "−1/2 = n + r' avec n ∈ Z et 0 ≤ r' < 1. n = ?", type: "nombre", rep: "-1", hint: "r' doit être ≥ 0 : −1/2 = −1 + 1/2." },
    { q: "−1/2 = n + r' avec n ∈ Z et 0 ≤ r' < 1. r' = ?", type: "nombre", rep: "1/2", hint: "−1/2 − (−1)." },
  ],
  "1.1:3": [
    { q: "√2 est-il rationnel ?", type: "choix", choix: ON, rep: 1, hint: "Remarque 1.2 (p. 1) : preuve par l'absurde." },
    { q: "1 + 2√2 est…", type: "choix", choix: ["rationnel", "irrationnel"], rep: 1, hint: "n + m√2 avec m ≠ 0 (p. 1)." },
    { q: "√4 est…", type: "choix", choix: ["rationnel", "irrationnel"], rep: 0, hint: "√4 = 2." },
    { q: "√2 × √2 = ?", type: "nombre", rep: "2", hint: "Un produit d'irrationnels peut être rationnel." },
    { q: "Longueur de la diagonale d'un carré de côté 1 ?", type: "nombre", rep: "sqrt(2)", hint: "Pythagore (p. 1). Écris √2 ou sqrt(2)." },
    { q: "Le quotient de deux rationnels (diviseur non nul) est-il rationnel ?", type: "choix", choix: ON, rep: 0, hint: "Q est un corps (p. 1)." },
  ],

  /* ---------- 1.2 Propriétés essentielles des nombres réels (p. 2-3) ---------- */
  "1.2:1": [
    { q: "a = 2 et b = 9 : plus petit n ∈ N tel que n·a > b ?", type: "nombre", rep: "5", hint: "4 × 2 = 8, 5 × 2 = 10 (p. 2)." },
    { q: "a = 0,5 et b = 3 : plus petit n tel que n·a > b ?", type: "nombre", rep: "7", hint: "6 × 0,5 = 3 n'est pas strictement plus grand." },
    { q: "a = 3 et b = 12 : plus petit n tel que n·a > b ?", type: "nombre", rep: "5", hint: "Inégalité stricte : 4 × 3 = 12 ne suffit pas." },
    { q: "Plus petit entier q > 0 tel que 1/q < 0,01 ?", type: "nombre", rep: "101", hint: "1/100 = 0,01 n'est pas strictement plus petit (p. 2)." },
    { q: "x ≥ 0 et y ≥ 0. Alors x + y est…", type: "choix", choix: ["≥ 0", "≤ 0", "on ne sait pas"], rep: 0, hint: "Premier point de la propriété d'Archimède (p. 2)." },
    { q: "Plus grand entier p tel que p/10 ≤ √2 ?", type: "nombre", rep: "14", hint: "√2 ≈ 1,414 : 14/10 approche √2 à 1/10 près (exemple p. 2)." },
  ],
  "1.2:2": [
    { q: "|−7| = ?", type: "nombre", rep: "7", hint: "|x| = −x si x ≤ 0 (p. 3)." },
    { q: "|3 − 8| = ?", type: "nombre", rep: "5", hint: "Distance entre 3 et 8 (p. 3)." },
    { q: "|x| < 2 ⇔ −2 < x < k. k = ?", type: "nombre", rep: "2", hint: "|x| < ε ⇔ −ε < x < ε (p. 3)." },
    { q: "|x − 5| < 1 : borne gauche de l'intervalle ?", type: "nombre", rep: "4", hint: "]a − ε, a + ε[ (p. 3)." },
    { q: "|x − 5| < 1 : borne droite de l'intervalle ?", type: "nombre", rep: "6", hint: "a + ε." },
    { q: "a = 3, b = −5 : |a + b| = ?", type: "nombre", rep: "2", hint: "Inégalité triangulaire : bien ≤ |a| + |b| = 8 (p. 3)." },
  ],
  "1.2:3": [
    { q: "sup [0, 3] = ?", type: "nombre", rep: "3", hint: "Le plus petit majorant (p. 2)." },
    { q: "inf ]2, 5] = ?", type: "nombre", rep: "2", hint: "Le plus grand minorant, même s'il n'est pas atteint." },
    { q: "]0, 1[ a-t-il un plus grand élément (max) ?", type: "choix", choix: ON, rep: 1, hint: "1 est le sup mais n'appartient pas à ]0, 1[ (p. 2)." },
    { q: "max [−1, 4] = ?", type: "nombre", rep: "4", hint: "4 appartient à l'intervalle." },
    { q: "sup {1, 3, 7} = ?", type: "nombre", rep: "7", hint: "Le plus grand élément est aussi le sup." },
    { q: "5 est-il un majorant de [0, 2] ?", type: "choix", choix: ON, rep: 0, hint: "x ≤ 5 pour tout x de [0, 2]." },
  ],

  /* ---------- 1.3 Suites numériques (p. 3-5) ---------- */
  "1.3:1": [
    { q: "Limite de uₙ = 1/n ?", type: "nombre", rep: "0", hint: "1/n devient plus petit que tout ε > 0 (p. 3)." },
    { q: "Limite de uₙ = 3 + 1/n ?", type: "nombre", rep: "3", hint: "1/n → 0." },
    { q: "Limite de uₙ = (n + 1)/n ?", type: "nombre", rep: "1", hint: "(n + 1)/n = 1 + 1/n." },
    { q: "uₙ → 2 et vₙ → 5. Limite de uₙ + vₙ ?", type: "nombre", rep: "7", hint: "Remarque 1.5 (p. 3)." },
    { q: "uₙ → 2 et vₙ → 5. Limite de uₙ·vₙ ?", type: "nombre", rep: "10", hint: "Remarque 1.5 (p. 3)." },
    { q: "uₙ → 2 et vₙ → 5. Limite de uₙ/vₙ ?", type: "nombre", rep: "2/5", hint: "ℓ₁/ℓ₂ car ℓ₂ ≠ 0 (p. 3)." },
  ],
  "1.3:2": [
    { q: "−1/n ≤ vₙ ≤ 1/n. Limite de vₙ ?", type: "nombre", rep: "0", hint: "Théorème des encadrements (p. 4)." },
    { q: "Limite de cos(n)/n ?", type: "nombre", rep: "0", hint: "−1/n ≤ cos(n)/n ≤ 1/n." },
    { q: "2 − 1/n ≤ vₙ ≤ 2 + 1/n. Limite de vₙ ?", type: "nombre", rep: "2", hint: "Les deux bornes tendent vers 2." },
    { q: "Limite de (−1)ⁿ/(n + 1) ?", type: "nombre", rep: "0", hint: "Encadre par ±1/(n + 1)." },
    { q: "Une suite croissante et majorée…", type: "choix", choix: ["converge", "diverge vers +∞", "on ne sait pas"], rep: 0, hint: "Théorème 1.3 (p. 4)." },
    { q: "uₙ = 2ⁿ, croissante et non majorée, tend vers…", type: "choix", choix: ["+∞", "0", "une limite finie"], rep: 0, hint: "Théorème 1.3, point 2 (p. 4)." },
  ],
  "1.3:3": [
    { q: "uₙ = (−1)ⁿ est-elle bornée ?", type: "choix", choix: ON, rep: 0, hint: "Elle vaut 1 ou −1." },
    { q: "uₙ = (−1)ⁿ converge-t-elle ?", type: "choix", choix: ON, rep: 1, hint: "Remarque 1.7 (p. 4)." },
    { q: "Pour uₙ = (−1)ⁿ, limite de la suite extraite (u₂ₙ) ?", type: "nombre", rep: "1", hint: "(−1)²ⁿ = 1 (p. 5)." },
    { q: "Toute suite convergente est-elle bornée ?", type: "choix", choix: ON, rep: 0, hint: "Remarque 1.7 (p. 4)." },
    { q: "uₙ = 3n² + n et vₙ = 3n². A-t-on uₙ ∼ vₙ ?", type: "choix", choix: ON, rep: 0, hint: "uₙ/vₙ = 1 + 1/(3n) → 1 (p. 4)." },
    { q: "uₙ = n et vₙ = n². A-t-on uₙ = o(vₙ) ?", type: "choix", choix: ON, rep: 0, hint: "uₙ/vₙ = 1/n → 0 (p. 4)." },
  ],

  /* ---------- 2.1 Complexes : définitions et opérations (p. 6-7) ---------- */
  "2.1:1": [
    { q: "Re(5 − 3i) = ?", type: "nombre", rep: "5", hint: "z = a + ib : Re(z) = a (p. 6)." },
    { q: "Im(5 − 3i) = ?", type: "nombre", rep: "-3", hint: "Im(z) = b, sans le i." },
    { q: "Im(7) = ?", type: "nombre", rep: "0", hint: "7 est réel (p. 6)." },
    { q: "Re(4i) = ?", type: "nombre", rep: "0", hint: "4i est imaginaire pur (p. 6)." },
    { q: "Re((2 + i) + (1 + 4i)) = ?", type: "nombre", rep: "3", hint: "On ajoute les parties réelles (p. 6)." },
    { q: "Im((2 + i) + (1 + 4i)) = ?", type: "nombre", rep: "5", hint: "On ajoute les parties imaginaires." },
  ],
  "2.1:2": [
    { q: "i² = ?", type: "nombre", rep: "-1", hint: "Définition 2.1 (p. 6)." },
    { q: "Im(i³) = ?", type: "nombre", rep: "-1", hint: "i³ = i²·i = −i." },
    { q: "Re((1 + i)²) = ?", type: "nombre", rep: "0", hint: "(1 + i)² = 1 + 2i + i²." },
    { q: "Im((1 + i)²) = ?", type: "nombre", rep: "2", hint: "(1 + i)² = 2i." },
    { q: "Re((2 + 3i)(1 − i)) = ?", type: "nombre", rep: "5", hint: "aa' − bb' = 2·1 − 3·(−1) (p. 6)." },
    { q: "Im((2 + 3i)(1 − i)) = ?", type: "nombre", rep: "1", hint: "ab' + a'b = 2·(−1) + 1·3." },
  ],
  "2.1:3": [
    { q: "Partie imaginaire du conjugué de 4 + 7i ?", type: "nombre", rep: "-7", hint: "z̄ = a − ib (p. 6)." },
    { q: "z = 2 − 5i : Re(z̄) = ?", type: "nombre", rep: "2", hint: "Le conjugué garde la partie réelle." },
    { q: "z = 1 + 2i : z + z̄ = ?", type: "nombre", rep: "2", hint: "z + z̄ = 2 Re(z) (p. 7)." },
    { q: "z = 1 + 2i : z·z̄ = ?", type: "nombre", rep: "5", hint: "a² + b²." },
    { q: "z est réel si et seulement si…", type: "choix", choix: ["z̄ = z", "z̄ = −z"], rep: 0, hint: "Proposition 2.2 (p. 7)." },
    { q: "z̄ = −z : z est…", type: "choix", choix: ["réel", "imaginaire pur"], rep: 1, hint: "Proposition 2.2 (p. 7)." },
  ],

  /* ---------- 2.2 Module et argument (p. 7-8) ---------- */
  "2.2:1": [
    { q: "|6 + 8i| = ?", type: "nombre", rep: "10", hint: "√(a² + b²) (p. 7)." },
    { q: "|−3i| = ?", type: "nombre", rep: "3", hint: "√(0² + 3²)." },
    { q: "|1 + i| = ?", type: "nombre", rep: "sqrt(2)", hint: "Écris √2 ou sqrt(2)." },
    { q: "|z| = 2 et |z'| = 3. |zz'| = ?", type: "nombre", rep: "6", hint: "Proposition 2.3 (p. 7)." },
    { q: "|z| = 6 et |z'| = 3. |z/z'| = ?", type: "nombre", rep: "2", hint: "Proposition 2.3 (p. 7)." },
    { q: "|z| = 5 : |z̄| = ?", type: "nombre", rep: "5", hint: "|z̄| = |z| (p. 7)." },
  ],
  "2.2:2": [
    { q: "Re(e^(i·0)) = ?", type: "nombre", rep: "1", hint: "e^(iθ) = cos θ + i sin θ (p. 7)." },
    { q: "Im(e^(iπ/2)) = ?", type: "nombre", rep: "1", hint: "sin(π/2)." },
    { q: "|e^(iθ)| = ?", type: "nombre", rep: "1", hint: "cos²θ + sin²θ = 1." },
    { q: "e^(iπ/6)·e^(iπ/3) = e^(iθ). θ = ? (écris pi pour π)", type: "nombre", rep: "pi/2", hint: "e^(iθ)e^(iθ') = e^(i(θ+θ')) (p. 8)." },
    { q: "(e^(iπ/4))⁴ = e^(iθ). θ = ? (écris pi pour π)", type: "nombre", rep: "pi", hint: "Formule de Moivre (p. 8)." },
    { q: "1/e^(iθ) = e^(k·iθ). k = ?", type: "nombre", rep: "-1", hint: "Proposition 2.4 (p. 8)." },
  ],
  "2.2:3": [
    { q: "arg(i) dans [0, 2π[ ? (écris pi pour π)", type: "nombre", rep: "pi/2", hint: "i est sur l'axe vertical, en haut." },
    { q: "arg(−1) dans [0, 2π[ ?", type: "nombre", rep: "pi", hint: "cos θ = −1, sin θ = 0 (p. 8)." },
    { q: "arg(5) dans [0, 2π[ ?", type: "nombre", rep: "0", hint: "Un réel positif." },
    { q: "arg(z) = π/3, arg(z') = π/6. arg(zz') ?", type: "nombre", rep: "pi/2", hint: "Proposition 2.6 (p. 8)." },
    { q: "arg(z) = π/5. arg(z̄) dans ]−π, π] ?", type: "nombre", rep: "-pi/5", hint: "arg(z̄) = −arg(z) (p. 8)." },
    { q: "arg(z) = π/8. arg(z⁴) ?", type: "nombre", rep: "pi/2", hint: "arg(zⁿ) = n arg(z) (p. 8)." },
  ],

  /* ---------- 2.3 Racines carrées d'un complexe (p. 9) ---------- */
  "2.3:1": [
    { q: "Combien de racines carrées a z = 9 ?", type: "nombre", rep: "2", hint: "Proposition 2.7 (p. 9) : deux racines opposées." },
    { q: "Z₁ est une racine carrée de z. L'autre est…", type: "choix", choix: ["−Z₁", "Z̄₁", "1/Z₁"], rep: 0, hint: "Elles sont opposées (p. 9)." },
    { q: "Racine carrée positive de 16 ?", type: "nombre", rep: "4", hint: "4² = 16." },
    { q: "Racines carrées de −1 : Im de celle qui a Im > 0 ?", type: "nombre", rep: "1", hint: "i² = −1." },
    { q: "Racines carrées de −25 : Im de celle qui a Im > 0 ?", type: "nombre", rep: "5", hint: "(5i)² = −25." },
    { q: "2 + i est une racine carrée de z. Re de l'autre racine ?", type: "nombre", rep: "-2", hint: "Z₂ = −Z₁ (p. 9)." },
  ],
  "2.3:2": [
    { q: "z = 16e^(iπ/3). Module des racines carrées ?", type: "nombre", rep: "4", hint: "ρ = √r (p. 9)." },
    { q: "z = 16e^(iπ/3). Argument dans [0, π[ d'une racine carrée ? (écris pi)", type: "nombre", rep: "pi/6", hint: "φ = θ/2 + kπ (p. 9)." },
    { q: "z = 4e^(iπ). Module des racines carrées ?", type: "nombre", rep: "2", hint: "√4." },
    { q: "z = 4e^(iπ). Argument dans [0, π[ d'une racine carrée ?", type: "nombre", rep: "pi/2", hint: "π/2 : c'est 2i." },
    { q: "Les deux racines ont pour arguments θ/2 et θ/2 + k. k = ? (écris pi)", type: "nombre", rep: "pi", hint: "Z₂ = √r e^(i(θ/2 + π)) (p. 9)." },
    { q: "z = 25e^(iπ/2) : Re de la racine d'argument π/4 ?", type: "nombre", rep: "5*sqrt(2)/2", hint: "5 cos(π/4) = 5√2/2." },
  ],
  "2.3:3": [
    { q: "Z² = 8 + 6i : |z| = ?", type: "nombre", rep: "10", hint: "√(64 + 36) (p. 9)." },
    { q: "Z² = 8 + 6i : x² = (|z| + a)/2 = ?", type: "nombre", rep: "9", hint: "(10 + 8)/2 (p. 9)." },
    { q: "Z² = 8 + 6i : y² = (|z| − a)/2 = ?", type: "nombre", rep: "1", hint: "(10 − 8)/2." },
    { q: "Racine carrée de 8 + 6i avec Re > 0 : sa partie imaginaire ?", type: "nombre", rep: "1", hint: "x = 3, et xy a le signe de b = 6." },
    { q: "Racine carrée de −3 − 4i avec Re > 0 : sa partie imaginaire ?", type: "nombre", rep: "-2", hint: "x² = 1, y² = 4, b < 0 donc y < 0." },
    { q: "Le produit xy a le même signe que…", type: "choix", choix: ["a", "b", "|z|"], rep: 1, hint: "2xy = b (p. 9)." },
  ],

  /* ---------- 2.4 Équations du second degré (p. 9-10) ---------- */
  "2.4:1": [
    { q: "Δ pour z² + 3z + 2 = 0 ?", type: "nombre", rep: "1", hint: "b² − 4ac (p. 9)." },
    { q: "Plus petite solution de z² + 3z + 2 = 0 ?", type: "nombre", rep: "-2", hint: "(−b − √Δ)/(2a) (p. 10)." },
    { q: "Δ pour 2z² − 5z + 2 = 0 ?", type: "nombre", rep: "9", hint: "25 − 16." },
    { q: "Plus grande solution de 2z² − 5z + 2 = 0 ?", type: "nombre", rep: "2", hint: "(5 + 3)/4." },
    { q: "Δ pour z² − 6z + 5 = 0 ?", type: "nombre", rep: "16", hint: "36 − 20." },
    { q: "Plus petite solution de z² − 6z + 5 = 0 ?", type: "nombre", rep: "1", hint: "(6 − 4)/2." },
  ],
  "2.4:2": [
    { q: "Δ pour z² + 6z + 9 = 0 ?", type: "nombre", rep: "0", hint: "36 − 36." },
    { q: "Solution double de z² + 6z + 9 = 0 ?", type: "nombre", rep: "-3", hint: "z = −b/(2a) (p. 9)." },
    { q: "Solution double de 4z² − 4z + 1 = 0 ?", type: "nombre", rep: "1/2", hint: "−(−4)/(2 × 4)." },
    { q: "Pour quelle valeur de c l'équation z² + 2z + c = 0 a-t-elle une solution double ?", type: "nombre", rep: "1", hint: "Δ = 4 − 4c = 0." },
    { q: "Δ pour 9z² + 12z + 4 = 0 ?", type: "nombre", rep: "0", hint: "144 − 144." },
    { q: "Solution double de 9z² + 12z + 4 = 0 ?", type: "nombre", rep: "-2/3", hint: "−12/18." },
  ],
  "2.4:3": [
    { q: "Δ pour z² + 4 = 0 ?", type: "nombre", rep: "-16", hint: "0 − 4 × 1 × 4." },
    { q: "Partie imaginaire positive des solutions de z² + 4 = 0 ?", type: "nombre", rep: "2", hint: "√(−Δ)/(2a) (p. 10)." },
    { q: "Δ pour z² − 2z + 2 = 0 ?", type: "nombre", rep: "-4", hint: "4 − 8." },
    { q: "Partie réelle des solutions de z² − 2z + 2 = 0 ?", type: "nombre", rep: "1", hint: "−b/(2a) (p. 10)." },
    { q: "Partie imaginaire positive des solutions de z² − 2z + 2 = 0 ?", type: "nombre", rep: "1", hint: "√4/2." },
    { q: "Si Δ < 0 (coefficients réels), les deux solutions sont…", type: "choix", choix: ["conjuguées", "opposées", "égales"], rep: 0, hint: "p. 10." },
  ],

  /* ---------- 2.5 Racines n-ièmes (p. 10) ---------- */
  "2.5:1": [
    { q: "Combien de racines 4-ièmes de 1 ?", type: "nombre", rep: "4", hint: "n racines n-ièmes (p. 10)." },
    { q: "Racines 4-ièmes de 1 : Im(ω₁) pour ω₁ = e^(2iπ/4) ?", type: "nombre", rep: "1", hint: "e^(iπ/2) = i." },
    { q: "Racines 6-ièmes de 1 : argument de ω₁ ? (écris pi)", type: "nombre", rep: "pi/3", hint: "2π/6 (p. 10)." },
    { q: "Racines carrées de 1 : la plus petite ?", type: "nombre", rep: "-1", hint: "±1." },
    { q: "ω = e^(2iπ/5). ω⁵ = ?", type: "nombre", rep: "1", hint: "C'est une racine 5-ième de 1." },
    { q: "ω = e^(iπ/2) : 1 + ω + ω² + ω³ = ?", type: "nombre", rep: "0", hint: "1 + ω + ··· + ωⁿ⁻¹ = 0 (p. 10)." },
  ],
  "2.5:2": [
    { q: "Module des racines 4-ièmes de 16 ?", type: "nombre", rep: "2", hint: "|z|^(1/n) (p. 10)." },
    { q: "Combien de racines cubiques a 8i ?", type: "nombre", rep: "3", hint: "Proposition 2.9 (p. 10)." },
    { q: "Module des racines cubiques de 27i ?", type: "nombre", rep: "3", hint: "27^(1/3)." },
    { q: "Racines cubiques de i : argument de Z₀ (k = 0) ? (écris pi)", type: "nombre", rep: "pi/6", hint: "arg(i)/3 = (π/2)/3." },
    { q: "Racines 4-ièmes de 16 : combien sont réelles ?", type: "nombre", rep: "2", hint: "2, 2i, −2, −2i." },
    { q: "Écart d'argument entre deux racines cubiques consécutives ? (écris pi)", type: "nombre", rep: "2*pi/3", hint: "2π/n (p. 10)." },
  ],
  "2.5:3": [
    { q: "Somme des 3 racines cubiques de 8 ?", type: "nombre", rep: "0", hint: "Σ Zₖ = 0 (p. 10)." },
    { q: "Somme des 5 racines 5-ièmes de 1 ?", type: "nombre", rep: "0", hint: "Σ Zₖ = 0 (p. 10)." },
    { q: "Produit des 2 racines carrées de 9 ?", type: "nombre", rep: "-9", hint: "(−1)ⁿ⁻¹ z avec n = 2 (p. 10)." },
    { q: "Produit des 4 racines 4-ièmes de 16 ?", type: "nombre", rep: "-16", hint: "(−1)³ × 16." },
    { q: "Produit des 3 racines cubiques de 1 ?", type: "nombre", rep: "1", hint: "(−1)² × 1." },
    { q: "Produit des racines 6-ièmes de z : signe devant z ?", type: "choix", choix: ["+", "−"], rep: 1, hint: "(−1)⁵ = −1." },
  ],

  /* ---------- 3.2 Monômes, exponentielle et logarithme (p. 12-14) ---------- */
  "3.2:1": [
    { q: "x² · x⁶ = x^k. k = ?", type: "nombre", rep: "8", hint: "xⁿxᵐ = xⁿ⁺ᵐ (p. 13)." },
    { q: "(x³)² = x^k. k = ?", type: "nombre", rep: "6", hint: "(xⁿ)ᵐ = xⁿᵐ (p. 13)." },
    { q: "x⁻² = 1/x^k. k = ?", type: "nombre", rep: "2", hint: "xⁿ = 1/x⁻ⁿ pour n < 0 (p. 12)." },
    { q: "2⁻³ = ?", type: "nombre", rep: "1/8", hint: "1/2³." },
    { q: "8^(1/3) = ?", type: "nombre", rep: "2", hint: "Racine cubique (p. 13)." },
    { q: "4^(3/2) = ?", type: "nombre", rep: "8", hint: "(√4)³ (p. 13)." },
  ],
  "3.2:2": [
    { q: "ln(1/x) = k·ln x. k = ?", type: "nombre", rep: "-1", hint: "Remarque 3.5 (p. 13)." },
    { q: "ln 9 = k·ln 3. k = ?", type: "nombre", rep: "2", hint: "ln(xʳ) = r ln x." },
    { q: "ln(x⁵) = k·ln x. k = ?", type: "nombre", rep: "5", hint: "ln(xʳ) = r ln x (p. 13)." },
    { q: "ln(1/2) + ln 2 = ?", type: "nombre", rep: "0", hint: "ln(1/2 × 2) = ln 1." },
    { q: "ln x < 0 pour x dans…", type: "choix", choix: ["]0, 1[", "]1, +∞["], rep: 0, hint: "Remarque 3.5 (p. 13)." },
    { q: "ln est…", type: "choix", choix: ["strictement croissante", "strictement décroissante"], rep: 0, hint: "Remarque 3.5 (p. 13)." },
  ],
  "3.2:3": [
    { q: "eˣ⁺ʸ = eˣ × ?", type: "choix", choix: ["eʸ", "y", "eˣʸ"], rep: 0, hint: "Remarque 3.6 (p. 14)." },
    { q: "e⁻ˣ = 1/e^(kx). k = ?", type: "nombre", rep: "1", hint: "Remarque 3.6 (p. 14)." },
    { q: "(eˣ)³ = e^(kx). k = ?", type: "nombre", rep: "3", hint: "(eˣ)ʳ = eʳˣ." },
    { q: "ln(e³) = ?", type: "nombre", rep: "3", hint: "ln et exp sont réciproques (p. 13)." },
    { q: "Résous eˣ = 1. x = ?", type: "nombre", rep: "0", hint: "e⁰ = 1." },
    { q: "Simplifie e³ˣ / eˣ.", type: "expr", pre: "=", rep: "exp(2*x)", dom: [-1, 1], hint: "e^(a − b). Écris exp(…) ou e^(…)." },
  ],

  /* ---------- 3.3 Fonctions trigonométriques et réciproques (p. 14-15) ---------- */
  "3.3:1": [
    { q: "sin(0) = ?", type: "nombre", rep: "0", hint: "M part de A(1, 0) (p. 14)." },
    { q: "cos(π/2) = ?", type: "nombre", rep: "0", hint: "M est en (0, 1)." },
    { q: "tan(π/4) = ?", type: "nombre", rep: "1", hint: "sin = cos en π/4." },
    { q: "cos²θ + sin²θ = ?", type: "nombre", rep: "1", hint: "M(cos θ, sin θ) est sur le cercle unité." },
    { q: "Pour θ ∈ ]0, π/2[, lequel est le plus petit ?", type: "choix", choix: ["sin θ", "θ", "tan θ"], rep: 0, hint: "Remarque 3.7 (p. 14)." },
    { q: "tan θ = sin θ / ?", type: "choix", choix: ["cos θ", "θ", "1"], rep: 0, hint: "Définition p. 14." },
  ],
  "3.3:2": [
    { q: "arcsin(0) = ?", type: "nombre", rep: "0", hint: "sin 0 = 0." },
    { q: "arccos(0) = ? (écris pi pour π)", type: "nombre", rep: "pi/2", hint: "Dans [0, π], cos θ = 0 (p. 14)." },
    { q: "arccos(1) = ?", type: "nombre", rep: "0", hint: "cos 0 = 1." },
    { q: "arcsin(1/2) = ?", type: "nombre", rep: "pi/6", hint: "sin(π/6) = 1/2." },
    { q: "arctan(√3) = ?", type: "nombre", rep: "pi/3", hint: "tan(π/3) = √3." },
    { q: "arccos(−1) = ?", type: "nombre", rep: "pi", hint: "cos π = −1." },
  ],
  "3.3:3": [
    { q: "arcsin(−1/2) = ?", type: "nombre", rep: "-pi/6", hint: "arcsin(−x) = −arcsin x (p. 15)." },
    { q: "arctan(−1) = ?", type: "nombre", rep: "-pi/4", hint: "arctan(−x) = −arctan x (p. 15)." },
    { q: "arcsin x + arccos x = ? (pour tout x ∈ [−1, 1])", type: "nombre", rep: "pi/2", hint: "Remarque 3.8 (p. 15)." },
    { q: "arcsin(√2/2) = ?", type: "nombre", rep: "pi/4", hint: "sin(π/4) = √2/2." },
    { q: "arccos(√3/2) = ?", type: "nombre", rep: "pi/6", hint: "cos(π/6) = √3/2." },
    { q: "arctan(−√3/3) = ?", type: "nombre", rep: "-pi/6", hint: "tan(π/6) = √3/3, puis imparité." },
  ],

  /* ---------- 4.1 Limite en un point (p. 16-17) ---------- */
  "4.1:1": [
    { q: "lim (x → 3) de 2x + 1 ?", type: "nombre", rep: "7", hint: "Remplace x par 3." },
    { q: "lim (x → 0) de x² − 4 ?", type: "nombre", rep: "-4", hint: "Remplace x par 0." },
    { q: "lim (x → 1) de (x² + 1)/(x + 1) ?", type: "nombre", rep: "1", hint: "2/2." },
    { q: "f → 3 et g → 4 en x₀. lim de f + g ?", type: "nombre", rep: "7", hint: "Remarque 4.2 (p. 16)." },
    { q: "f → 3 et g → 4 en x₀. lim de f·g ?", type: "nombre", rep: "12", hint: "Remarque 4.2 (p. 16)." },
    { q: "lim (x → 0) de x·sin(1/x) ?", type: "nombre", rep: "0", hint: "−|x| ≤ x sin(1/x) ≤ |x| : encadrements (p. 16)." },
  ],
  "4.1:2": [
    { q: "lim (x → 0) de (eˣ − 1)/x ?", type: "nombre", rep: "1", hint: "Limite classique (p. 16)." },
    { q: "lim (x → 0) de ln(1 + x)/x ?", type: "nombre", rep: "1", hint: "Limite classique (p. 16)." },
    { q: "lim (x → 0) de sin(5x)/x ?", type: "nombre", rep: "5", hint: "5 × sin(5x)/(5x)." },
    { q: "lim (x → 0) de sin(x)/(2x) ?", type: "nombre", rep: "1/2", hint: "(1/2) × sin x / x." },
    { q: "lim (x → 0) de (e³ˣ − 1)/x ?", type: "nombre", rep: "3", hint: "3 × (e³ˣ − 1)/(3x)." },
    { q: "lim (x → 0) de ln(1 + 4x)/x ?", type: "nombre", rep: "4", hint: "4 × ln(1 + 4x)/(4x)." },
  ],
  "4.1:3": [
    { q: "En 0, sin x ∼ …", type: "choix", choix: ["x", "1", "x²"], rep: 0, hint: "Exemples p. 17." },
    { q: "En 0, eˣ − 1 ∼ …", type: "choix", choix: ["x", "1", "eˣ"], rep: 0, hint: "Exemples p. 17." },
    { q: "En 0, sin(2x) ∼ k·x. k = ?", type: "nombre", rep: "2", hint: "sin u ∼ u avec u = 2x." },
    { q: "En 0, ln(1 + 3x) ∼ k·x. k = ?", type: "nombre", rep: "3", hint: "ln(1 + u) ∼ u." },
    { q: "lim (x → 0) de sin(x)/ln(1 + x) ?", type: "nombre", rep: "1", hint: "Les deux sont ∼ x." },
    { q: "lim (x → 0) de (eˣ − 1)/sin x ?", type: "nombre", rep: "1", hint: "x/x." },
  ],

  /* ---------- 4.2 Limite à l'infini (p. 17-18) ---------- */
  "4.2:1": [
    { q: "lim (x→+∞) 5/x = ?", type: "nombre", rep: "0", hint: "Le dénominateur grandit sans fin (p. 17)." },
    { q: "lim (x→+∞) 2 + 1/x = ?", type: "nombre", rep: "2", hint: "1/x → 0." },
    { q: "lim (x→+∞) (4x² − 1)/(2x² + 3) = ?", type: "nombre", rep: "2", hint: "Rapport des termes dominants." },
    { q: "lim (x→+∞) (3x − 2)/(6x + 1) = ?", type: "nombre", rep: "1/2", hint: "3x/6x." },
    { q: "lim (x→+∞) (x + 1)/(x² + 1) = ?", type: "nombre", rep: "0", hint: "x/x² = 1/x." },
    { q: "lim (x→+∞) e⁻ˣ = ?", type: "nombre", rep: "0", hint: "e⁻ˣ = 1/eˣ." },
  ],
  "4.2:2": [
    { q: "Équivalent en +∞ de 5x⁴ + x² − 1 ?", type: "expr", pre: "∼", rep: "5*x^4", dom: [-2, 2], hint: "Le terme de plus haut degré (p. 18)." },
    { q: "Équivalent en −∞ de 3x² − 7x ?", type: "expr", pre: "∼", rep: "3*x^2", dom: [-2, 2], hint: "Aussi en −∞ (p. 18)." },
    { q: "lim (x→+∞) (2x³ + x)/(5x³ − 1) = ?", type: "nombre", rep: "2/5", hint: "2x³/5x³." },
    { q: "lim (x→+∞) (x² + 1)/(x³ + 2) = ?", type: "nombre", rep: "0", hint: "x²/x³ = 1/x." },
    { q: "lim (x→+∞) x³ − 100x² ?", type: "choix", choix: ["+∞", "−∞", "0"], rep: 0, hint: "x³ − 100x² ∼ x³." },
    { q: "lim (x→−∞) −2x³ + x ?", type: "choix", choix: ["+∞", "−∞", "0"], rep: 0, hint: "∼ −2x³, et x³ → −∞." },
  ],
  "4.2:3": [
    { q: "lim (x→+∞) ln(x)/x = ?", type: "nombre", rep: "0", hint: "Théorème 4.3 (p. 18)." },
    { q: "lim (x→+∞) x³/eˣ = ?", type: "nombre", rep: "0", hint: "L'exponentielle l'emporte (p. 18)." },
    { q: "lim (x→+∞) (ln x)²/√x = ?", type: "nombre", rep: "0", hint: "(ln x)ᵅ ≪ xᵝ (p. 18)." },
    { q: "lim (x→+∞) eˣ/x¹⁰ ?", type: "choix", choix: ["+∞", "0", "1"], rep: 0, hint: "Théorème 4.3 (p. 18)." },
    { q: "lim (x→+∞) x − ln x ?", type: "choix", choix: ["+∞", "0", "−∞"], rep: 0, hint: "x − ln x = x(1 − ln x / x) (exemple p. 18)." },
    { q: "Du plus lent au plus rapide en +∞ :", type: "choix", choix: ["ln x ≪ x ≪ eˣ", "x ≪ ln x ≪ eˣ", "eˣ ≪ x ≪ ln x"], rep: 0, hint: "(ln x)ᵅ ≪ xᵝ ≪ e^(γx) (p. 18)." },
  ],

  /* ---------- 4.3 Fonctions continues (p. 18-20) ---------- */
  "4.3:1": [
    { q: "x ↦ |x| est-elle continue sur R ?", type: "choix", choix: ON, rep: 0, hint: "Proposition 4.1 (p. 18)." },
    { q: "f continue en x₀ ⇔ lim (x→x₀) f(x) = …", type: "choix", choix: ["f(x₀)", "0", "x₀"], rep: 0, hint: "Définition p. 18." },
    { q: "ln est continue sur…", type: "choix", choix: ["]0, +∞[", "R"], rep: 0, hint: "Son domaine de définition (p. 19)." },
    { q: "f et g continues : f·g est-elle continue ?", type: "choix", choix: ON, rep: 0, hint: "Remarque 4.7 (p. 19)." },
    { q: "lim (x→1) de eˣ + x² − 1 ? (la fonction est continue)", type: "nombre", rep: "exp(1)", hint: "Remplace x par 1. Écris e." },
    { q: "x ↦ 1/x est-elle définie (donc continue) en 0 ?", type: "choix", choix: ON, rep: 1, hint: "0 n'est pas dans son domaine." },
  ],
  "4.3:2": [
    { q: "Valeur à donner en 0 pour prolonger (eˣ − 1)/x ?", type: "nombre", rep: "1", hint: "Proposition 4.2 (p. 19) : la limite en 0." },
    { q: "Valeur à donner en 0 pour prolonger sin(2x)/x ?", type: "nombre", rep: "2", hint: "sin(2x) ∼ 2x." },
    { q: "Valeur à donner en 1 pour prolonger (x² − 1)/(x − 1) ?", type: "nombre", rep: "2", hint: "(x − 1)(x + 1)/(x − 1)." },
    { q: "Valeur à donner en 2 pour prolonger (x² − 4)/(x − 2) ?", type: "nombre", rep: "4", hint: "x + 2 en x = 2." },
    { q: "Valeur à donner en 0 pour prolonger x·sin(1/x) ?", type: "nombre", rep: "0", hint: "Encadrement par ±|x|." },
    { q: "1/x peut-elle être prolongée par continuité en 0 ?", type: "choix", choix: ON, rep: 1, hint: "Pas de limite finie en 0." },
  ],
  "4.3:3": [
    { q: "f continue sur [1, 3], f(1) = 5, f(3) = −2. f s'annule-t-elle ?", type: "choix", choix: ON, rep: 0, hint: "Valeurs intermédiaires (p. 19)." },
    { q: "f continue sur [0, 2], f(0) = 1, f(2) = 4. f prend-elle forcément la valeur 3 ?", type: "choix", choix: ON, rep: 0, hint: "3 est entre 1 et 4 (p. 19)." },
    { q: "f(x) = x² − 2 : f(1) = ?", type: "nombre", rep: "-1", hint: "1 − 2." },
    { q: "f(x) = x² − 2 change de signe sur [1, 2]. Sa racine dans [1, 2] ?", type: "nombre", rep: "sqrt(2)", hint: "x² = 2. Écris √2." },
    { q: "Une fonction continue sur [a, b] admet-elle un maximum ?", type: "choix", choix: ON, rep: 0, hint: "Théorème 4.4 (p. 19)." },
    { q: "eˣ est continue et strictement croissante sur R. Image de R ?", type: "choix", choix: ["]0, +∞[", "R", "[0, +∞["], rep: 0, hint: "Théorème 4.6 : limites aux bornes (p. 20)." },
  ],

  /* ---------- 5.1 Dérivée : définition (p. 21-22) ---------- */
  "5.1:1": [
    { q: "f(x) = x³ : f'(1) = ?", type: "nombre", rep: "3", hint: "Limite du taux d'accroissement (p. 21)." },
    { q: "Taux d'accroissement de x² entre 2 et 2,1 ?", type: "nombre", rep: "4.1", hint: "(4,41 − 4)/0,1." },
    { q: "f(x) = x², x₀ = 2 : pente de la tangente ?", type: "nombre", rep: "4", hint: "f'(2) = 2 × 2." },
    { q: "Tangente à x² en x₀ = 2 : ordonnée à l'origine ?", type: "nombre", rep: "-4", hint: "y = 4(x − 2) + 4 (p. 21)." },
    { q: "Équation de la tangente à x³ en x₀ = 1.", type: "expr", pre: "y =", rep: "3*x - 2", dom: [-2, 2], hint: "y = f'(x₀)(x − x₀) + f(x₀) (p. 21)." },
    { q: "f'(x₀) ≠ 0 : f(x₀) peut-il être un extremum local ?", type: "choix", choix: ON, rep: 1, hint: "Remarque 5.1 (3) (p. 21)." },
  ],
  "5.1:2": [
    { q: "Dérivée à gauche de |x| en 0 ?", type: "nombre", rep: "-1", hint: "|x| = −x pour x < 0 (p. 21)." },
    { q: "f(x) = |x − 1| : dérivée à droite en 1 ?", type: "nombre", rep: "1", hint: "f(x) = x − 1 pour x > 1." },
    { q: "f(x) = |x − 1| : dérivée à gauche en 1 ?", type: "nombre", rep: "-1", hint: "f(x) = 1 − x pour x < 1." },
    { q: "f dérivable en x₀ ⇔ dérivées à droite et à gauche…", type: "choix", choix: ["égales", "opposées", "nulles"], rep: 0, hint: "Remarque 5.2 (p. 21)." },
    { q: "f dérivable en x₀ ⇒ f continue en x₀ ?", type: "choix", choix: ON, rep: 0, hint: "Proposition 5.1 (p. 22)." },
    { q: "f continue en x₀ ⇒ f dérivable en x₀ ?", type: "choix", choix: ON, rep: 1, hint: "Contre-exemple : |x| en 0." },
  ],
  "5.1:3": [
    { q: "(x² + x)' en x = 1 ?", type: "nombre", rep: "3", hint: "(f + g)' = f' + g' (p. 22)." },
    { q: "(x·sin x)' en x = 0 ?", type: "nombre", rep: "0", hint: "sin x + x cos x en 0." },
    { q: "(1/x)' = ?", type: "expr", pre: "", rep: "-1/x^2", dom: [0.5, 3], hint: "(1/u)' = −u'/u² (p. 22)." },
    { q: "(f/g)' = (f'g − ?)/g²", type: "choix", choix: ["fg'", "f'g'", "g'"], rep: 0, hint: "Proposition 5.2 (p. 22)." },
    { q: "(√x)' en x = 4 ?", type: "nombre", rep: "1/4", hint: "1/(2√x) (p. 22)." },
    { q: "(e^(x²))' en x = 1 ?", type: "nombre", rep: "2*exp(1)", hint: "(e^u)' = u'e^u (p. 22). Écris 2e." },
  ],

  /* ---------- 5.3 Théorèmes généraux (p. 24-25) ---------- */
  "5.3:1": [
    { q: "f(x) = x² sur [−1, 1] : c tel que f'(c) = 0 ?", type: "nombre", rep: "0", hint: "Rolle (p. 24) : 2c = 0." },
    { q: "f(x) = x² − 4x sur [0, 4] : c = ?", type: "nombre", rep: "2", hint: "2c − 4 = 0." },
    { q: "f(x) = (x − 1)(x − 3) sur [1, 3] : c = ?", type: "nombre", rep: "2", hint: "f' = 2x − 4." },
    { q: "f(x) = x³ − x sur [−1, 0] : c = ?", type: "nombre", rep: "-sqrt(3)/3", hint: "3c² = 1 avec c < 0. Écris −√3/3." },
    { q: "Rolle demande en plus que…", type: "choix", choix: ["f(a) = f(b)", "f(a) < f(b)", "f'(a) = 0"], rep: 0, hint: "Théorème 5.2 (p. 24)." },
    { q: "f = sin sur [0, 2π] : combien de c ∈ ]0, 2π[ avec f'(c) = 0 ?", type: "nombre", rep: "2", hint: "cos c = 0 en π/2 et 3π/2." },
  ],
  "5.3:2": [
    { q: "f(x) = x² sur [0, 2] : c = ?", type: "nombre", rep: "1", hint: "f(2) − f(0) = 2 × 2c (p. 24)." },
    { q: "f(x) = x² sur [0, 4] : (f(4) − f(0))/(4 − 0) = ?", type: "nombre", rep: "4", hint: "16/4 : la pente de la corde." },
    { q: "f(x) = eˣ sur [0, 1] : f'(c) = ?", type: "nombre", rep: "exp(1) - 1", hint: "(e¹ − e⁰)/1. Écris e − 1." },
    { q: "f(x) = eˣ sur [0, 1] : c = ?", type: "nombre", rep: "log(exp(1) - 1)", hint: "e^c = e − 1. Écris ln(e − 1)." },
    { q: "f' = 0 sur un intervalle ⇒ f est…", type: "choix", choix: ["constante", "nulle", "croissante"], rep: 0, hint: "Corollaire 5.1 (p. 24)." },
    { q: "|f'| < 2 sur I ⇒ |f(x) − f(y)| ≤ k|x − y|. k = ?", type: "nombre", rep: "2", hint: "Théorème 5.4 (p. 24)." },
  ],
  "5.3:3": [
    { q: "f(x) = x² − 6x : point critique x₀ ?", type: "nombre", rep: "3", hint: "f'(x₀) = 0 (p. 24)." },
    { q: "f(x) = x² − 6x : f''(3) = ?", type: "nombre", rep: "2", hint: "f'' = 2." },
    { q: "f'(x₀) = 0 et f''(x₀) > 0 : x₀ est un…", type: "choix", choix: ["minimum local", "maximum local"], rep: 0, hint: "Théorème 5.5 (p. 24)." },
    { q: "lim (x→0) (e⁵ˣ − 1)/x par l'Hôpital ?", type: "nombre", rep: "5", hint: "5e⁵ˣ/1 en 0 (p. 25)." },
    { q: "lim (x→1) ln(x)/(x − 1) par l'Hôpital ?", type: "nombre", rep: "1", hint: "(1/x)/1 en 1." },
    { q: "f convexe ⇔ f' est…", type: "choix", choix: ["croissante", "décroissante"], rep: 0, hint: "Théorème 5.7 (p. 25)." },
  ],

  /* ---------- 6.1 Primitive d'une fonction (p. 26-27) ---------- */
  "6.1:1": [
    { q: "Donne une primitive de f(x) = 3.", type: "primitive", pre: "F(x) =", rep: "3*x", dom: [-2, 2], hint: "Quelle fonction a pour dérivée 3 ?" },
    { q: "Donne une primitive de f(x) = 4x³.", type: "primitive", pre: "F(x) =", rep: "x^4", dom: [-2, 2], hint: "(x⁴)' = 4x³." },
    { q: "Donne une primitive de f(x) = cos x.", type: "primitive", pre: "F(x) =", rep: "sin(x)", dom: [-2, 2], hint: "Tableau p. 26." },
    { q: "Donne une primitive de f(x) = eˣ.", type: "primitive", pre: "F(x) =", rep: "exp(x)", dom: [-2, 2], hint: "Tableau p. 26." },
    { q: "F(x) = x² + 5 est une primitive de f. f(x) = ?", type: "expr", pre: "f(x) =", rep: "2*x", dom: [-2, 2], hint: "F' = f (p. 26)." },
    { q: "Deux primitives de f sur un intervalle diffèrent…", type: "choix", choix: ["d'une constante", "d'un facteur", "de x"], rep: 0, hint: "Remarque 6.1 (p. 26)." },
  ],
  "6.1:2": [
    { q: "Donne une primitive de x⁵.", type: "primitive", pre: "F(x) =", rep: "x^6/6", dom: [-2, 2], hint: "xⁿ⁺¹/(n + 1) (p. 26)." },
    { q: "Donne une primitive de 1/√(1 − x²) sur ]−1, 1[.", type: "primitive", pre: "F(x) =", rep: "asin(x)", dom: [-0.95, 0.95], hint: "Tableau p. 26. Écris arcsin(x)." },
    { q: "Donne une primitive de 1/x² sur ]0, +∞[.", type: "primitive", pre: "F(x) =", rep: "-1/x", dom: [0.1, 3], hint: "xⁿ⁺¹/(n + 1) avec n = −2 (p. 26)." },
    { q: "Donne une primitive de √x.", type: "primitive", pre: "F(x) =", rep: "2/3*x^(3/2)", dom: [0.1, 3], hint: "(2/3)x^(3/2) (p. 26)." },
    { q: "Donne une primitive de 1/√x sur ]0, +∞[.", type: "primitive", pre: "F(x) =", rep: "2*sqrt(x)", dom: [0.1, 3], hint: "2x^(1/2) (p. 26)." },
    { q: "Donne une primitive de 2 sin x + 3.", type: "primitive", pre: "F(x) =", rep: "-2*cos(x) + 3*x", dom: [-2, 2], hint: "Linéarité (Proposition 6.1, p. 26)." },
  ],
  "6.1:3": [
    { q: "Primitive de 2x valant 5 en 0 : C dans x² + C ?", type: "nombre", rep: "5", hint: "0² + C = 5." },
    { q: "Primitive de cos x valant 1 en 0 : C dans sin x + C ?", type: "nombre", rep: "1", hint: "sin 0 = 0." },
    { q: "Primitive de sin x valant 0 en 0 : C dans −cos x + C ?", type: "nombre", rep: "1", hint: "−cos 0 = −1." },
    { q: "F est la primitive de 3x² avec F(1) = 0. F(x) = ?", type: "expr", pre: "F(x) =", rep: "x^3 - 1", dom: [-2, 2], hint: "x³ + C, puis F(1) = 0." },
    { q: "F est la primitive de eˣ avec F(0) = 0. F(x) = ?", type: "expr", pre: "F(x) =", rep: "exp(x) - 1", dom: [-2, 2], hint: "e⁰ = 1." },
    { q: "F est la primitive de 1/x sur ]0, +∞[ avec F(1) = 2. F(e) = ?", type: "nombre", rep: "3", hint: "F(x) = ln x + 2." },
  ],

  /* ---------- 6.2 Primitive d'une fonction rationnelle (p. 27-30) ---------- */
  "6.2:1": [
    { q: "(x² + 3)/x = x + a/x : a = ?", type: "nombre", rep: "3", hint: "Divise chaque terme par x." },
    { q: "(x² + x + 1)/x = x + 1 + a/x : a = ?", type: "nombre", rep: "1", hint: "Le reste de la division." },
    { q: "x⁴ + 1 = x(x³ + 1) + r(x). r(x) = ?", type: "expr", pre: "r(x) =", rep: "1 - x", dom: [-2, 2], hint: "Exemple p. 28." },
    { q: "(x² − 1)/(x − 1) = ? (pour x ≠ 1)", type: "expr", pre: "=", rep: "x + 1", dom: [2, 4], hint: "x² − 1 = (x − 1)(x + 1)." },
    { q: "Donne une primitive de (x² + 1)/x² sur ]0, +∞[.", type: "primitive", pre: "F(x) =", rep: "x - 1/x", dom: [0.1, 3], hint: "= 1 + 1/x²." },
    { q: "Si deg P ≥ deg Q, on commence par…", type: "choix", choix: ["la division euclidienne", "les éléments simples"], rep: 0, hint: "Étape (1), p. 28." },
  ],
  "6.2:2": [
    { q: "1/(x(x − 1)) = a/(x − 1) − a/x : a = ?", type: "nombre", rep: "1", hint: "Réduis au même dénominateur." },
    { q: "1/(x² − 4) = a/(x − 2) − a/(x + 2) : a = ?", type: "nombre", rep: "1/4", hint: "(x + 2) − (x − 2) = 4." },
    { q: "x³ + 1 = (x + 1)(x² + bx + 1). b = ?", type: "nombre", rep: "-1", hint: "Exemple p. 28." },
    { q: "Donne une primitive de 1/(x + 3) sur ]−3, +∞[.", type: "primitive", pre: "F(x) =", rep: "log(x + 3)", dom: [-2, 2], hint: "ln|x + a| (p. 27)." },
    { q: "Donne une primitive de 1/(x − 1)² sur ]−∞, 1[.", type: "primitive", pre: "F(x) =", rep: "-1/(x - 1)", dom: [-2, 0.9], hint: "−1/(x + a) (p. 27)." },
    { q: "Donne une primitive de 2x/(x² + 1).", type: "primitive", pre: "F(x) =", rep: "log(x^2 + 1)", dom: [-2, 2], hint: "u'/u avec u = x² + 1 (p. 27)." },
  ],
  "6.2:3": [
    { q: "x² + 4x + 5 = (x + 2)² + k : k = ?", type: "nombre", rep: "1", hint: "(x + 2)² = x² + 4x + 4." },
    { q: "x² − 2x + 5 = (x − 1)² + k : k = ?", type: "nombre", rep: "4", hint: "(x − 1)² = x² − 2x + 1." },
    { q: "x² + x + 1 a-t-il une racine réelle ?", type: "choix", choix: ON, rep: 1, hint: "Δ = 1 − 4 < 0 (p. 29)." },
    { q: "Donne une primitive de 1/(x² + 4).", type: "primitive", pre: "F(x) =", rep: "atan(x/2)/2", dom: [-2, 2], hint: "(1/a) arctan(x/a) (p. 27). Écris arctan." },
    { q: "Donne une primitive de 1/(x² + 4x + 5).", type: "primitive", pre: "F(x) =", rep: "atan(x + 2)", dom: [-2, 2], hint: "Forme canonique (x + 2)² + 1." },
    { q: "Donne une primitive de x/(x² + 9).", type: "primitive", pre: "F(x) =", rep: "log(x^2 + 9)/2", dom: [-2, 2], hint: "(1/2) ln(x² + a²) (p. 27)." },
  ],

  /* ---------- 6.3 Primitives de sinᵐ x cosⁿ x (p. 30-31) ---------- */
  "6.3:1": [
    { q: "Pour ∫ sin³ x dx, on pose u = ?", type: "choix", choix: ["cos x", "sin x", "tan(x/2)"], rep: 0, hint: "m impair : u = cos x (p. 30)." },
    { q: "Avec u = cos x, du = ?", type: "choix", choix: ["−sin x dx", "sin x dx", "cos x dx"], rep: 0, hint: "(cos x)' = −sin x." },
    { q: "sin² x = 1 − ?", type: "choix", choix: ["cos² x", "cos x", "sin x"], rep: 0, hint: "cos² + sin² = 1." },
    { q: "Donne une primitive de sin x · cos x.", type: "primitive", pre: "F(x) =", rep: "-cos(x)^2/2", dom: [-2, 2], hint: "Avec u = cos x : −∫u du." },
    { q: "Donne une primitive de sin x · cos² x (écris cos(x)^3).", type: "primitive", pre: "F(x) =", rep: "-cos(x)^3/3", dom: [-2, 2], hint: "−∫u² du avec u = cos x." },
    { q: "Donne une primitive de sin³ x.", type: "primitive", pre: "F(x) =", rep: "-cos(x) + cos(x)^3/3", dom: [-2, 2], hint: "−∫(1 − u²) du (p. 30)." },
  ],
  "6.3:2": [
    { q: "Pour ∫ cos⁵ x dx, on pose u = ?", type: "choix", choix: ["sin x", "cos x"], rep: 0, hint: "n impair : u = sin x (p. 30)." },
    { q: "Avec u = sin x, du = ?", type: "choix", choix: ["cos x dx", "−cos x dx"], rep: 0, hint: "(sin x)' = cos x." },
    { q: "cos² x = 1 − ?", type: "choix", choix: ["sin² x", "sin x"], rep: 0, hint: "cos² + sin² = 1." },
    { q: "Donne une primitive de cos x · sin² x (écris sin(x)^3).", type: "primitive", pre: "F(x) =", rep: "sin(x)^3/3", dom: [-2, 2], hint: "∫u² du avec u = sin x." },
    { q: "Donne une primitive de cos x · sin⁴ x.", type: "primitive", pre: "F(x) =", rep: "sin(x)^5/5", dom: [-2, 2], hint: "∫u⁴ du." },
    { q: "Donne une primitive de cos³ x · sin x.", type: "primitive", pre: "F(x) =", rep: "-cos(x)^4/4", dom: [-2, 2], hint: "Ici sin est en puissance impaire : u = cos x." },
  ],
  "6.3:3": [
    { q: "cos(2α) = 2cos² α − ?", type: "nombre", rep: "1", hint: "Relation p. 30." },
    { q: "sin² x = (1 − cos(kx))/2 : k = ?", type: "nombre", rep: "2", hint: "cos(2x) = 1 − 2 sin² x." },
    { q: "cos α cos β = (cos(α − β) + cos(α + β))/k : k = ?", type: "nombre", rep: "2", hint: "Relation p. 30." },
    { q: "Donne une primitive de cos(2x).", type: "primitive", pre: "F(x) =", rep: "sin(2*x)/2", dom: [-2, 2], hint: "(sin 2x)' = 2 cos 2x." },
    { q: "Donne une primitive de sin² x.", type: "primitive", pre: "F(x) =", rep: "x/2 - sin(2*x)/4", dom: [-2, 2], hint: "Linéarise : (1 − cos 2x)/2." },
    { q: "Primitive de cos⁴ x (exemple p. 31) : coefficient de x ?", type: "nombre", rep: "3/8", hint: "(1/32) sin 4x + (1/4) sin 2x + (3/8)x." },
  ],

  /* ---------- 6.4 Calcul intégral et sommes de Riemann (p. 31-33) ---------- */
  "6.4:1": [
    { q: "∫₀¹ x dx = ?", type: "nombre", rep: "1/2", hint: "Aire d'un triangle (exemple p. 31)." },
    { q: "∫₀³ 2 dx = ?", type: "nombre", rep: "6", hint: "Rectangle 3 × 2." },
    { q: "∫₀¹ 3x² dx = ?", type: "nombre", rep: "1", hint: "F(1) − F(0) avec F = x³ (p. 31)." },
    { q: "∫₀^π sin x dx = ?", type: "nombre", rep: "2", hint: "[−cos x] de 0 à π." },
    { q: "∫₁^e (1/x) dx = ?", type: "nombre", rep: "1", hint: "ln e − ln 1." },
    { q: "∫ₐᵇ x dx = (b² − a²)/k : k = ?", type: "nombre", rep: "2", hint: "F(x) = x²/2." },
  ],
  "6.4:2": [
    { q: "∫₀¹ f = 2 et ∫₁³ f = 5. ∫₀³ f = ?", type: "nombre", rep: "7", hint: "Chasles (p. 31)." },
    { q: "∫₀³ f = 10 et ∫₀¹ f = 4. ∫₁³ f = ?", type: "nombre", rep: "6", hint: "Chasles (p. 31)." },
    { q: "∫₂² f(x) dx = ?", type: "nombre", rep: "0", hint: "Bornes égales (p. 32)." },
    { q: "∫₃¹ x dx = ?", type: "nombre", rep: "-4", hint: "−∫₁³ x dx (p. 31)." },
    { q: "∫₋₁¹ x dx = ?", type: "nombre", rep: "0", hint: "(1² − (−1)²)/2." },
    { q: "∫₀² x² dx = ?", type: "nombre", rep: "8/3", hint: "[x³/3] de 0 à 2." },
  ],
  "6.4:3": [
    { q: "f(x) = x sur [0, 1], 2 rectangles, valeurs à droite : S = ?", type: "nombre", rep: "0.75", hint: "0,5 × (0,5 + 1) (p. 32)." },
    { q: "f(x) = x² sur [0, 1], 2 rectangles, valeurs à droite : S = ?", type: "nombre", rep: "0.625", hint: "0,5 × (0,25 + 1)." },
    { q: "f(x) = 1 sur [0, 4], 4 rectangles : S = ?", type: "nombre", rep: "4", hint: "4 × (1 × 1)." },
    { q: "Quand le pas ‖Δ‖ → 0, la somme de Riemann tend vers…", type: "choix", choix: ["l'intégrale", "0", "f(b)"], rep: 0, hint: "Définition p. 32." },
    { q: "I₀(x) = ∫₀ˣ f(t) dt. I₀(0) = ?", type: "nombre", rep: "0", hint: "Théorème 6.3 : la primitive qui s'annule en a (p. 32)." },
    { q: "d/dx ∫₀ˣ cos t dt, en x = 0 ?", type: "nombre", rep: "1", hint: "Théorème 6.4 : c'est cos x (p. 33)." },
  ],

  /* ---------- 7.2 Calculs de DL (p. 37-38) ---------- */
  "7.2:1": [
    { q: "DL de 2eˣ à l'ordre 1 en 0.", type: "expr", pre: "≈", rep: "2 + 2*x", dom: [-1, 1], hint: "λP (Proposition 7.3, p. 37)." },
    { q: "DL de 5 ln(1 + x) à l'ordre 1 en 0.", type: "expr", pre: "≈", rep: "5*x", dom: [-0.5, 0.5], hint: "ln(1 + x) ≈ x." },
    { q: "DL de 3 cos x à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "3 - 3*x^2/2", dom: [-1, 1], hint: "3(1 − x²/2)." },
    { q: "DL de eˣ + e⁻ˣ à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "2 + x^2", dom: [-1, 1], hint: "Somme des DL (p. 37)." },
    { q: "DL de sin x + cos x à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "1 + x - x^2/2", dom: [-1, 1], hint: "x + (1 − x²/2)." },
    { q: "DL de eˣ − (1 + x) à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "x^2/2", dom: [-1, 1], hint: "Il reste le terme x²/2." },
  ],
  "7.2:2": [
    { q: "Tronque 1 − x + x² − x³ à l'ordre 2.", type: "expr", pre: "T₂ =", rep: "1 - x + x^2", dom: [-1, 1], hint: "On enlève les termes de degré > 2 (p. 38)." },
    { q: "Tronque x − x³/6 + x⁵/120 à l'ordre 3.", type: "expr", pre: "T₃ =", rep: "x - x^3/6", dom: [-1, 1], hint: "Définition 7.4 (p. 38)." },
    { q: "DL de x·eˣ à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "x + x^2", dom: [-1, 1], hint: "x(1 + x + ···), tronqué (p. 38)." },
    { q: "DL de (1 + x) cos x à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "1 + x - x^2/2", dom: [-1, 1], hint: "(1 + x)(1 − x²/2), tronqué." },
    { q: "DL de eˣ · eˣ à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "1 + 2*x + 2*x^2", dom: [-1, 1], hint: "(1 + x + x²/2)², tronqué." },
    { q: "DL de sin x · cos x à l'ordre 3 en 0.", type: "expr", pre: "≈", rep: "x - 2*x^3/3", dom: [-1, 1], hint: "(x − x³/6)(1 − x²/2), tronqué." },
  ],
  "7.2:3": [
    { q: "DL de e²ˣ à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "1 + 2*x + 2*x^2", dom: [-1, 1], hint: "1 + u + u²/2 avec u = 2x (p. 38)." },
    { q: "DL de cos(2x) à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "1 - 2*x^2", dom: [-1, 1], hint: "1 − u²/2 avec u = 2x." },
    { q: "DL de 1/(1 + x) à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "1 - x + x^2", dom: [-0.5, 0.5], hint: "1/(1 − u) avec u = −x." },
    { q: "DL de ln(1 − x) à l'ordre 2 en 0.", type: "expr", pre: "≈", rep: "-x - x^2/2", dom: [-0.5, 0.5], hint: "u − u²/2 avec u = −x." },
    { q: "DL de sin(3x) à l'ordre 1 en 0.", type: "expr", pre: "≈", rep: "3*x", dom: [-1, 1], hint: "sin u ≈ u." },
    { q: "DL de e^(x²) à l'ordre 4 en 0.", type: "expr", pre: "≈", rep: "1 + x^2 + x^4/2", dom: [-1, 1], hint: "1 + u + u²/2 avec u = x²." },
  ],

  /* ---------- 7.3 Applications des DL (p. 39-40) ---------- */
  "7.3:1": [
    { q: "En 0, sin x − x ∼ k·x³. k = ?", type: "nombre", rep: "-1/6", hint: "Exemple 7.1 (p. 39)." },
    { q: "En 0, eˣ − 1 − x ∼ k·x². k = ?", type: "nombre", rep: "1/2", hint: "Terme x²/2 du DL." },
    { q: "En 0, 1 − cos x ∼ k·x². k = ?", type: "nombre", rep: "1/2", hint: "cos x = 1 − x²/2 + ···" },
    { q: "En 0, ln(1 + x) − x ∼ k·x². k = ?", type: "nombre", rep: "-1/2", hint: "ln(1 + x) = x − x²/2 + ···" },
    { q: "lim (x→0) (sin x − x)/(eˣ − 1) ?", type: "nombre", rep: "0", hint: "∼ −x²/6 (exemple 7.1, p. 39)." },
    { q: "lim (x→0) (x − ln(1 + x))/x² ?", type: "nombre", rep: "1/2", hint: "x − ln(1 + x) ∼ x²/2." },
  ],
  "7.3:2": [
    { q: "eˣ = 1 + x + x²/2 + ··· en 0 : la courbe est… de la tangente y = 1 + x.", type: "choix", choix: ["au-dessus", "en dessous"], rep: 0, hint: "c₂ = 1/2 > 0, n = 2 pair (p. 40)." },
    { q: "ln(1 + x) = x − x²/2 + ··· en 0 : la courbe est… de la tangente y = x.", type: "choix", choix: ["au-dessus", "en dessous"], rep: 1, hint: "c₂ = −1/2 < 0 (p. 40)." },
    { q: "f(x) = 1 + 2x + 3x² + ··· en 0 : la courbe est… de sa tangente.", type: "choix", choix: ["au-dessus", "en dessous"], rep: 0, hint: "c₂ = 3 > 0." },
    { q: "x³ en 0 : le point (0 ; 0) est-il un point d'inflexion ?", type: "choix", choix: ON, rep: 0, hint: "Premier terme après la tangente de degré 3, impair (p. 40)." },
    { q: "Tangente en 0 à e²ˣ.", type: "expr", pre: "y =", rep: "1 + 2*x", dom: [-1, 1], hint: "c₀ + c₁x du DL (p. 39)." },
    { q: "Exemple 7.3 : tangente en 0 à (eˣ − 1)/sin x : y = 1 + k·x. k = ?", type: "nombre", rep: "1/2", hint: "f(x) = 1 + x/2 + x²/3 + ··· (p. 40)." },
  ],
  "7.3:3": [
    { q: "lim (x→0) (cos x − 1)/x² ?", type: "nombre", rep: "-1/2", hint: "cos x − 1 ∼ −x²/2." },
    { q: "lim (x→0) (x − sin x)/x³ ?", type: "nombre", rep: "1/6", hint: "x − sin x ∼ x³/6." },
    { q: "lim (x→+∞) x·sin(1/x) ?", type: "nombre", rep: "1", hint: "Pose t = 1/x : sin(t)/t (p. 40)." },
    { q: "Pour étudier x → ±∞, on pose t = ?", type: "choix", choix: ["1/x", "x²", "−x"], rep: 0, hint: "Section 7.3.3 (p. 40)." },
    { q: "Exemple 7.4 : asymptote de f en ±∞ ?", type: "expr", pre: "y =", rep: "x", dom: [-2, 2], hint: "f(x) − x → 0 (p. 40)." },
    { q: "Exemple 7.5 : f(x) = x⁶/(x⁴ + 3). Parabole asymptote ?", type: "expr", pre: "y =", rep: "x^2", dom: [-2, 2], hint: "f(x) = x² − 3/x² + ··· (p. 40)." },
  ],

  /* ---------- 8.1 Équations différentielles du premier ordre (p. 41-42) ---------- */
  "8.1:1": [
    { q: "y' + 5y = 0 : solution générale C e^(kx). k = ?", type: "nombre", rep: "-5", hint: "C e^(−A(x)) avec A(x) = 5x (p. 41)." },
    { q: "y' − 2y = 0 : solution générale C e^(kx). k = ?", type: "nombre", rep: "2", hint: "a = −2, A(x) = −2x." },
    { q: "Solution de y' + y = 0 avec y(0) = 4.", type: "expr", pre: "y(x) =", rep: "4*exp(-x)", dom: [-1, 2], hint: "C = y(0) (Remarque 8.1, p. 41)." },
    { q: "y' + 2xy = 0 : donne une primitive A(x) de a(x) = 2x.", type: "primitive", pre: "A(x) =", rep: "x^2", dom: [-2, 2], hint: "Théorème 8.1 (p. 41)." },
    { q: "Solution de y' + 2xy = 0 avec y(0) = 1.", type: "expr", pre: "y(x) =", rep: "exp(-x^2)", dom: [-2, 2], hint: "C e^(−x²)." },
    { q: "Solution de y' − 3y = 0 avec y(0) = 2 : y(1) = ?", type: "nombre", rep: "2*exp(3)", hint: "y = 2e³ˣ. Écris 2e^3." },
  ],
  "8.1:2": [
    { q: "Une solution constante de y' + 3y = 6 ?", type: "nombre", rep: "2", hint: "y' = 0 donc 3y = 6." },
    { q: "Une solution constante de y' − y = 4 ?", type: "nombre", rep: "-4", hint: "−y = 4." },
    { q: "y' + y = 2 : solution générale 2 + C e^(kx). k = ?", type: "nombre", rep: "-1", hint: "y = y₀ + y₁ (Théorème 8.2, p. 41)." },
    { q: "Solution de y' + y = 2 avec y(0) = 0.", type: "expr", pre: "y(x) =", rep: "2 - 2*exp(-x)", dom: [-1, 2], hint: "2 + C e⁻ˣ, puis y(0) = 0." },
    { q: "Solution de y' + 3y = 6 avec y(0) = 2.", type: "expr", pre: "y(x) =", rep: "2", dom: [-1, 2], hint: "2 + C e⁻³ˣ avec y(0) = 2 : C = 0." },
    { q: "Dans y = y₀ + y₁, y₁ est…", type: "choix", choix: ["la solution générale de (H)", "une constante", "le second membre"], rep: 0, hint: "Théorème 8.2 (p. 41)." },
  ],
  "8.1:3": [
    { q: "y' + y = eˣ : C'(x) = e^(kx). k = ?", type: "nombre", rep: "2", hint: "C'(x) = e^(A(x)) b(x) = eˣ·eˣ (p. 41)." },
    { q: "Une solution particulière de y' + y = eˣ ?", type: "expr", pre: "y₀(x) =", rep: "exp(x)/2", dom: [-1, 2], hint: "C(x) = e²ˣ/2, puis × e⁻ˣ (p. 42)." },
    { q: "y' + 2y = 4x : solution particulière ax + b. a = ?", type: "nombre", rep: "2", hint: "a + 2ax + 2b = 4x." },
    { q: "y' + 2y = 4x : solution particulière ax + b. b = ?", type: "nombre", rep: "-1", hint: "a + 2b = 0 avec a = 2." },
    { q: "Exemple p. 42 : (1 + x²)y' + 2xy = 1. Une primitive A de a(x) = 2x/(1 + x²) ?", type: "primitive", pre: "A(x) =", rep: "log(x^2 + 1)", dom: [-2, 2], hint: "u'/u avec u = x² + 1 (p. 42)." },
    { q: "Même exemple, avec y(0) = 1 : y(x) = ?", type: "expr", pre: "y(x) =", rep: "(x + 1)/(x^2 + 1)", dom: [-2, 2], hint: "(x + C)/(x² + 1) et C = 1 (p. 42)." },
  ],

  /* ---------- 8.2 Équations différentielles du second ordre (p. 42-43) ---------- */
  "8.2:1": [
    { q: "y'' − 5y' + 6y = 0 : Δ de l'équation caractéristique ?", type: "nombre", rep: "1", hint: "X² − 5X + 6 : 25 − 24 (p. 42)." },
    { q: "Plus petite racine de X² − 5X + 6 ?", type: "nombre", rep: "2", hint: "(5 − 1)/2." },
    { q: "Plus grande racine de X² − 5X + 6 ?", type: "nombre", rep: "3", hint: "(5 + 1)/2." },
    { q: "y'' − y = 0 : racines λ = ±k. k = ?", type: "nombre", rep: "1", hint: "X² − 1 = 0." },
    { q: "Solution de y'' − y = 0 avec y(0) = 1, y'(0) = 1.", type: "expr", pre: "y(x) =", rep: "exp(x)", dom: [-1, 1], hint: "C₁ + C₂ = 1 et C₁ − C₂ = 1." },
    { q: "Solution de y'' − 4y = 0 avec y(0) = 2, y'(0) = 0.", type: "expr", pre: "y(x) =", rep: "exp(2*x) + exp(-2*x)", dom: [-1, 1], hint: "C₁e²ˣ + C₂e⁻²ˣ (Théorème 8.4, p. 42)." },
  ],
  "8.2:2": [
    { q: "y'' + 2y' + y = 0 : Δ ?", type: "nombre", rep: "0", hint: "4 − 4." },
    { q: "Racine double de X² + 4X + 4 ?", type: "nombre", rep: "-2", hint: "λ = −b/(2a) (p. 42)." },
    { q: "Racine double de X² − 6X + 9 ?", type: "nombre", rep: "3", hint: "6/2." },
    { q: "Δ = 0 : λ = −b/(k·a). k = ?", type: "nombre", rep: "2", hint: "Théorème 8.4 (2) (p. 42)." },
    { q: "Solution de y'' + 2y' + y = 0 avec y(0) = 0, y'(0) = 1.", type: "expr", pre: "y(x) =", rep: "x*exp(-x)", dom: [-1, 2], hint: "(C₁x + C₂)e⁻ˣ : C₂ = 0, C₁ = 1." },
    { q: "Solution de y'' − 4y' + 4y = 0 avec y(0) = 1, y'(0) = 2.", type: "expr", pre: "y(x) =", rep: "exp(2*x)", dom: [-1, 1], hint: "C₂ = 1, puis C₁ + 2 = 2." },
  ],
  "8.2:3": [
    { q: "y'' + 9y = 0 : β = ?", type: "nombre", rep: "3", hint: "X² + 9 = 0 : λ = ±3i (p. 43)." },
    { q: "X² + 2X + 5 = 0 : α = ?", type: "nombre", rep: "-1", hint: "λ = −1 ± 2i." },
    { q: "X² + 2X + 5 = 0 : β (positif) = ?", type: "nombre", rep: "2", hint: "√(−Δ)/2 = √16/2." },
    { q: "Solution de y'' + y = 0 avec y(0) = 1, y'(0) = 0.", type: "expr", pre: "y(x) =", rep: "cos(x)", dom: [-2, 2], hint: "C₁ cos x + C₂ sin x (p. 43)." },
    { q: "Solution de y'' + 4y = 0 avec y(0) = 0, y'(0) = 2.", type: "expr", pre: "y(x) =", rep: "sin(2*x)", dom: [-2, 2], hint: "C₂ × 2 = 2." },
    { q: "Solution de y'' + 2y' + 2y = 0 avec y(0) = 1, y'(0) = 1.", type: "expr", pre: "y(x) =", rep: "exp(-x)*(cos(x) + 2*sin(x))", dom: [-1, 2], hint: "λ = −1 ± i : (C₁ cos x + C₂ sin x)e⁻ˣ. Écris cos(x), sin(x)." },
  ],
};

Object.assign(DRILLS, MORE);
for (const [key, questions] of Object.entries(MORE)) {
  const [sec, k] = key.split(":");
  const bloc = LESSONS[sec] && LESSONS[sec].blocs[(+k || 1) - 1];
  if (!bloc || bloc.steps.some((s) => s.kind === "drill")) continue;
  const at = bloc.steps.findIndex((s) => s.kind === "exo");
  bloc.steps.splice(at < 0 ? bloc.steps.length : at, 0, { kind: "drill", titre: "6 questions pour retenir la formule", html: "Réponds vite, une question à la fois. Chaque bonne réponse rapporte 2 XP.", questions });
}
})();
