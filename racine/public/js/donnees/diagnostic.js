// Test express : 16 questions, environ 10 minutes, de la Seconde vers la L1.
// Chaque mauvais choix est un distracteur diagnostique : il correspond exactement
// à une idée fausse du catalogue (champ `erreur`), et à une seule.
// Module ES pur : aucun accès au DOM.

export const TEST_EXPRESS = [
  // ================================================================ Seconde
  {
    id: "q-fractions", notion: "fractions",
    enonce: String.raw`Que vaut $\dfrac{1}{\frac13+\frac14}$ ?`,
    choix: [
      { texte: String.raw`$\frac{12}{7}$`, juste: true },
      { texte: String.raw`$7$`, erreur: "fraction-somme" },          // 1/3 + 1/4 = 1/7, puis 1/(1/7) = 7
      { texte: String.raw`$\frac{7}{12}$`, erreur: "diviser-fraction" }, // 1/(7/12) pris pour 1 x 7/12
    ],
  },
  {
    id: "q-puissances", notion: "puissances",
    enonce: String.raw`Que vaut $2^3\times2^{-1}$ ?`,
    choix: [
      { texte: String.raw`$4$`, juste: true },
      { texte: String.raw`$\frac18$`, erreur: "exposants-multiplies" }, // 2^(3 x (-1)) = 2^(-3)
      { texte: String.raw`$-16$`, erreur: "puissance-negative" },       // 2^(-1) pris pour -2 : 8 x (-2)
    ],
  },
  {
    id: "q-developpement", notion: "developpement",
    enonce: String.raw`Développe et réduis $(x-2)^2-x^2+7$.`,
    choix: [
      { texte: String.raw`$-4x+11$`, juste: true },
      { texte: String.raw`$3$`, erreur: "carre-difference" },   // (x-2)^2 = x^2 - 4
      { texte: String.raw`$-4x-3$`, erreur: "signe-reduction" }, // x^2-4x+4-x^2+7 : le « - » de x^2 attribué au 7
      { texte: String.raw`$11$`, erreur: "carre-somme" },        // (x-2)^2 = x^2 + 4 (chaque terme au carré)
    ],
  },
  {
    id: "q-fonctions", notion: "fonctions",
    enonce: String.raw`Soit $f(x)=x^2+1$. Quels sont les antécédents de $10$ par $f$ ?`,
    choix: [
      { texte: String.raw`$-3$ et $3$`, juste: true },
      { texte: String.raw`$101$`, erreur: "image-antecedent" },          // f(10)
      { texte: String.raw`$3$ seulement`, erreur: "carre-une-solution" }, // x^2 = 9 => x = 3
    ],
  },
  {
    id: "q-racines", notion: "valeur-absolue",
    enonce: "Une seule de ces égalités est vraie. Laquelle ?",
    choix: [
      { texte: String.raw`$\sqrt{x^2}=|x|$ pour tout réel $x$`, juste: true },
      { texte: String.raw`$\sqrt{x^2}=x$ pour tout réel $x$`, erreur: "racine-carre-x" },
      { texte: String.raw`$\sqrt{a+b}=\sqrt{a}+\sqrt{b}$ pour tous réels $a,b\geq0$`, erreur: "racine-somme" },
    ],
  },
  {
    id: "q-inequations", notion: "inequations",
    enonce: String.raw`Une seule de ces implications est vraie pour tout réel $x$ (non nul pour la dernière). Laquelle ?`,
    choix: [
      { texte: String.raw`$-2x<6\Rightarrow x>-3$`, juste: true },
      { texte: String.raw`$-2x<6\Rightarrow x<-3$`, erreur: "inegalite-negatif" },
      { texte: String.raw`$x^2>4\Rightarrow x>2$`, erreur: "carre-inegalite" },
      { texte: String.raw`$x<2\Rightarrow \frac1x>\frac12$`, erreur: "inverse-inegalite" },
    ],
  },
  // ================================================================ Première
  {
    id: "q-produit-nul", notion: "second-degre",
    enonce: String.raw`Résous $x(x-4)=12$.`,
    choix: [
      { texte: String.raw`$x=-2$ ou $x=6$`, juste: true },
      { texte: String.raw`$x=12$ ou $x=16$`, erreur: "produit-nul-abusif" },           // x = 12 ou x - 4 = 12
      { texte: String.raw`$x=2-2\sqrt2$ ou $x=2+2\sqrt2$`, erreur: "delta-b-negatif" }, // Delta = -4^2 + 48 = 32
    ],
  },
  {
    id: "q-derivees", notion: "derivees-regles",
    enonce: String.raw`Dérivée de $f(x)=x\,e^{x}+\dfrac{1}{x}$ sur $]0\,;+\infty[$ ?`,
    choix: [
      { texte: String.raw`$(x+1)e^x-\frac{1}{x^2}$`, juste: true },
      { texte: String.raw`$e^x-\frac{1}{x^2}$`, erreur: "produit-derivee" },      // (x e^x)' pris pour 1 x e^x
      { texte: String.raw`$(x+1)e^x+\frac{1}{x^2}$`, erreur: "inverse-derivee" }, // (1/x)' pris pour 1/x^2
    ],
  },
  {
    id: "q-suites", notion: "suites",
    enonce: String.raw`Tu places 1000 € à 3 % par an, intérêts composés. Quel est le capital $C_n$ au bout de $n$ années ?`,
    choix: [
      { texte: String.raw`$C_n=1000\times1{,}03^{n}$`, juste: true },
      { texte: String.raw`$C_n=1000+30n$`, erreur: "geo-arith" },
      { texte: String.raw`$C_n=1000\times1{,}03^{n+1}$`, erreur: "indice-decalage" },
    ],
  },
  {
    id: "q-trigo", notion: "trigo",
    enonce: String.raw`Que vaut $\cos\dfrac{2\pi}{3}$ ?`,
    choix: [
      { texte: String.raw`$-\frac12$`, juste: true },
      { texte: String.raw`$\frac12$`, erreur: "trigo-signe-quadrant" },
      { texte: String.raw`$\frac{\sqrt3}{2}$`, erreur: "cos-sin-inverse" }, // c'est sin(2pi/3)
    ],
  },
  // ================================================================ Terminale
  {
    id: "q-chaine", notion: "derivee-composee",
    enonce: String.raw`Dérivée de $f(x)=\sin(x^2)+(3x+1)^2$ ?`,
    choix: [
      { texte: String.raw`$2x\cos(x^2)+6(3x+1)$`, juste: true },
      { texte: String.raw`$\cos(x^2)+6(3x+1)$`, erreur: "chaine-oubli" },
      { texte: String.raw`$2x\cos(x^2)+2(3x+1)$`, erreur: "chaine-affine" },
    ],
  },
  {
    id: "q-logarithme", notion: "logarithme",
    enonce: String.raw`Une seule de ces égalités est vraie pour tous réels $a>0$ et $b>0$. Laquelle ?`,
    choix: [
      { texte: String.raw`$\ln(ab)=\ln a+\ln b$`, juste: true },
      { texte: String.raw`$\ln(a+b)=\ln a+\ln b$`, erreur: "ln-somme" },
      { texte: String.raw`$\ln(a^2)=(\ln a)^2$`, erreur: "ln-puissance" },
      { texte: String.raw`$e^{a+b}=e^a+e^b$`, erreur: "exp-somme" },
    ],
  },
  {
    id: "q-limites", notion: "limites",
    enonce: "Une seule de ces limites est juste. Laquelle ?",
    choix: [
      { texte: String.raw`$\lim\limits_{x\to+\infty}\left(\sqrt{x^2+x}-x\right)=\frac12$`, juste: true },
      { texte: String.raw`$\lim\limits_{x\to+\infty}\frac{2x^2+1}{x^2+3}=1$`, erreur: "infini-sur-infini" },
      { texte: String.raw`$\lim\limits_{x\to+\infty}x\,e^{-x}=+\infty$`, erreur: "zero-fois-infini" },
    ],
  },
  {
    id: "q-integrales", notion: "integrales",
    enonce: String.raw`Que vaut $\displaystyle\int_0^3 x^2\,dx$ ?`,
    choix: [
      { texte: String.raw`$9$`, juste: true },
      { texte: String.raw`$27$`, erreur: "primitive-puissance" }, // [x^3] de 0 à 3
      { texte: String.raw`$-9$`, erreur: "bornes-inversees" },    // F(0) - F(3)
    ],
  },
  // ================================================================ L1
  {
    id: "q-logique", notion: "quantificateurs",
    enonce: "Une seule de ces affirmations est juste. Laquelle ?",
    choix: [
      { texte: String.raw`La négation de « $\forall x,\ f(x)>0$ » est « $\exists x,\ f(x)\leq0$ »`, juste: true },
      { texte: String.raw`La négation de « $\forall x,\ f(x)>0$ » est « $\forall x,\ f(x)\leq0$ »`, erreur: "negation-quantificateur" },
      { texte: String.raw`La négation de « $P\Rightarrow Q$ » est « $\neg P\Rightarrow\neg Q$ »`, erreur: "negation-implication" },
      { texte: String.raw`La contraposée de « $P\Rightarrow Q$ » est « $\neg P\Rightarrow\neg Q$ »`, erreur: "contraposee-fausse" },
    ],
  },
  {
    id: "q-sommes", notion: "sommes",
    enonce: String.raw`Que vaut $\displaystyle\sum_{k=0}^{10}\left(2^k+1\right)$ ?`,
    choix: [
      { texte: String.raw`$2058$`, juste: true },
      { texte: String.raw`$1034$`, erreur: "somme-geo-fausse" }, // (2^10 - 1) + 11
      { texte: String.raw`$2048$`, erreur: "sigma-constante" },  // 2047 + 1
    ],
  },
];
