// Banque d'exercices. Deux types :
// - "qcm" : `choix` (exactement une bonne réponse) ; un mauvais choix peut porter `erreur` (idée fausse visée) ;
// - "valeur" : réponse numérique `reponse` à `tolerance` près ; `pieges` liste les valeurs que donne une idée fausse.
// `piege: true` + `cible` : exercice construit pour que l'idée fausse `cible` mène à un distracteur précis.
// Module ES pur : aucun accès au DOM. Toutes les valeurs numériques ont été recalculées par script.

// ================================================================ Seconde
export const EX_SECONDE = [
  // ---------------------------------------------------------------- fractions
  {
    id: "ex-fr-1", notion: "fractions", type: "valeur",
    enonce: String.raw`Calcule $\frac23+\frac56$ (sous forme de fraction ou de nombre décimal).`,
    reponse: 1.5, tolerance: 0.005,
    pieges: [{ valeur: 0.777778, erreur: "fraction-somme" }],
    explication: String.raw`Dénominateur commun 6 : $\frac23=\frac46$, donc $\frac46+\frac56=\frac96=\frac32=1{,}5$. On n'additionne jamais les dénominateurs.`,
  },
  {
    id: "ex-fr-2", notion: "fractions", type: "qcm",
    enonce: String.raw`Pour $x\neq0$ et $x\neq-1$, écris $\frac1x+\frac{1}{x+1}$ avec un seul trait de fraction.`,
    choix: [
      { texte: String.raw`$\frac{2x+1}{x(x+1)}$`, juste: true },
      { texte: String.raw`$\frac{1}{2x+1}$`, erreur: "fraction-somme" },
      { texte: String.raw`$\frac{2}{x(x+1)}$` },
    ],
    explication: String.raw`Dénominateur commun $x(x+1)$ : $\frac{x+1}{x(x+1)}+\frac{x}{x(x+1)}=\frac{2x+1}{x(x+1)}$.`,
  },
  {
    id: "ex-fr-3", notion: "fractions", type: "valeur", piege: true, cible: "fraction-somme",
    enonce: "Un robinet remplit une cuve en 2 heures, un autre la remplit en 3 heures. Ouverts ensemble, quelle fraction de la cuve remplissent-ils en une heure ?",
    reponse: 0.833333, tolerance: 0.005,
    pieges: [{ valeur: 0.2, erreur: "fraction-somme" }, { valeur: 0.4, erreur: "fraction-somme" }],
    explication: String.raw`En une heure, le premier remplit $\frac12$ de la cuve et le second $\frac13$ : ensemble $\frac36+\frac26=\frac56$. Pas $\frac15$ : ce serait moins que le second robinet seul.`,
  },
  {
    id: "ex-fr-4", notion: "fractions", type: "qcm", piege: true, cible: "simplification-abusive",
    enonce: String.raw`Pour $x\neq0$, à quoi est égal $\frac{x+6}{x}$ ?`,
    choix: [
      { texte: String.raw`$1+\frac{6}{x}$`, juste: true },
      { texte: String.raw`$6$`, erreur: "simplification-abusive" },
      { texte: String.raw`$7$` },
    ],
    explication: String.raw`On ne simplifie que des facteurs : $\frac{x+6}{x}=\frac xx+\frac6x=1+\frac6x$. Test avec $x=2$ : $\frac82=4$, ni 6 ni 7.`,
  },
  {
    id: "ex-fr-5", notion: "fractions", type: "valeur", piege: true, cible: "diviser-fraction",
    enonce: String.raw`Combien de verres de $\frac14$ de litre peux-tu remplir avec une bouteille de 3 litres ? Autrement dit, calcule $\dfrac{3}{\frac14}$.`,
    reponse: 12, tolerance: 0.001,
    pieges: [{ valeur: 0.75, erreur: "diviser-fraction" }],
    explication: String.raw`Diviser par $\frac14$, c'est multiplier par 4 : $\frac{3}{\frac14}=3\times4=12$. Il y a bien 4 quarts de litre dans chaque litre.`,
  },
  // ---------------------------------------------------------------- puissances
  {
    id: "ex-pu-1", notion: "puissances", type: "valeur",
    enonce: String.raw`Calcule $\dfrac{2^5\times2^{-2}}{2^4}$.`,
    reponse: 0.5, tolerance: 0.001,
    pieges: [{ valeur: -8, erreur: "puissance-negative" }],
    explication: String.raw`$2^5\times2^{-2}=2^{3}$, puis $\frac{2^3}{2^4}=2^{3-4}=2^{-1}=\frac12$.`,
  },
  {
    id: "ex-pu-2", notion: "puissances", type: "qcm",
    enonce: String.raw`Écris $\dfrac{10^{3}\times10^{-5}}{10^{-4}}$ sous la forme d'une puissance de 10.`,
    choix: [
      { texte: String.raw`$10^{2}$`, juste: true },
      { texte: String.raw`$10^{-11}$`, erreur: "exposants-multiplies" },
      { texte: String.raw`$10^{-6}$` },
    ],
    explication: String.raw`On ajoute les exposants pour un produit et on les soustrait pour un quotient : $3+(-5)-(-4)=2$.`,
  },
  {
    id: "ex-pu-3", notion: "puissances", type: "valeur", piege: true, cible: "exposants-multiplies",
    enonce: String.raw`Calcule $2^3\times2^2$ (donne la valeur entière).`,
    reponse: 32, tolerance: 0.001,
    pieges: [{ valeur: 64, erreur: "exposants-multiplies" }],
    explication: String.raw`$2^3\times2^2=(2\times2\times2)\times(2\times2)=2^5=32$ : cinq facteurs 2, on ajoute les exposants.`,
  },
  {
    id: "ex-pu-4", notion: "puissances", type: "qcm", piege: true, cible: "puissance-negative",
    enonce: String.raw`Que vaut $5^{-2}$ ?`,
    choix: [
      { texte: String.raw`$\frac{1}{25}$`, juste: true },
      { texte: String.raw`$-25$`, erreur: "puissance-negative" },
      { texte: String.raw`$-10$` },
    ],
    explication: String.raw`Un exposant négatif donne un inverse, pas un nombre négatif : $5^{-2}=\frac{1}{5^2}=\frac{1}{25}=0{,}04$.`,
  },
  // ---------------------------------------------------------------- racines
  {
    id: "ex-ra-1", notion: "racines", type: "valeur",
    enonce: String.raw`Calcule $\sqrt{12}\times\sqrt{3}$.`,
    reponse: 6, tolerance: 0.001,
    explication: String.raw`$\sqrt{12}\times\sqrt3=\sqrt{36}=6$ : la racine se coupe sur un produit de nombres positifs.`,
  },
  {
    id: "ex-ra-2", notion: "racines", type: "qcm",
    enonce: String.raw`Développe $(\sqrt3+1)^2$.`,
    choix: [
      { texte: String.raw`$4+2\sqrt3$`, juste: true },
      { texte: String.raw`$4$`, erreur: "carre-somme" },
      { texte: String.raw`$3+2\sqrt3$` },
    ],
    explication: String.raw`$(\sqrt3+1)^2=(\sqrt3)^2+2\sqrt3+1=4+2\sqrt3$. Le double produit $2\sqrt3$ ne disparaît pas.`,
  },
  {
    id: "ex-ra-3", notion: "racines", type: "valeur", piege: true, cible: "racine-somme",
    enonce: String.raw`Dans un repère orthonormé, $A(0\,;0)$ et $B(6\,;8)$. Calcule la distance $AB=\sqrt{6^2+8^2}$.`,
    reponse: 10, tolerance: 0.001,
    pieges: [{ valeur: 14, erreur: "racine-somme" }],
    explication: String.raw`$\sqrt{36+64}=\sqrt{100}=10$. On ne coupe pas la racine d'une somme : $6+8=14$, c'est la longueur du détour par les axes, pas celle du trajet direct.`,
  },
  // ---------------------------------------------------------------- developpement
  {
    id: "ex-de-1", notion: "developpement", type: "qcm",
    enonce: String.raw`Factorise $x^2-25$.`,
    choix: [
      { texte: String.raw`$(x-5)(x+5)$`, juste: true },
      { texte: String.raw`$(x-5)^2$`, erreur: "carre-difference" },
      { texte: String.raw`$x(x-25)$` },
    ],
    explication: String.raw`$a^2-b^2=(a-b)(a+b)$ avec $a=x$ et $b=5$. Et $(x-5)^2=x^2-10x+25$, ce n'est pas $x^2-25$.`,
  },
  {
    id: "ex-de-2", notion: "developpement", type: "valeur",
    enonce: String.raw`Développe et réduis $(2x+3)(x-1)$. Quel est le coefficient de $x$ ?`,
    reponse: 1, tolerance: 0.001,
    explication: String.raw`$(2x+3)(x-1)=2x^2-2x+3x-3=2x^2+x-3$ : le coefficient de $x$ est $1$.`,
  },
  {
    id: "ex-de-3", notion: "developpement", type: "valeur", piege: true, cible: "carre-somme",
    enonce: String.raw`Calcule $101^2$ de tête en écrivant $101=100+1$.`,
    reponse: 10201, tolerance: 0.001,
    pieges: [{ valeur: 10001, erreur: "carre-somme" }],
    explication: String.raw`$(100+1)^2=100^2+2\times100\times1+1^2=10\,000+200+1=10\,201$. Oublier le double produit fait perdre 200.`,
  },
  {
    id: "ex-de-4", notion: "developpement", type: "qcm", piege: true, cible: "carre-difference",
    enonce: String.raw`Développe $(x-4)^2$.`,
    choix: [
      { texte: String.raw`$x^2-8x+16$`, juste: true },
      { texte: String.raw`$x^2-16$`, erreur: "carre-difference" },
      { texte: String.raw`$x^2+16$`, erreur: "carre-somme" },
      { texte: String.raw`$x^2-8x-16$` },
    ],
    explication: String.raw`$(a-b)^2=a^2-2ab+b^2$ : $(x-4)^2=x^2-8x+16$. C'est $(x-4)(x+4)$ qui vaut $x^2-16$.`,
  },
  {
    id: "ex-de-5", notion: "developpement", type: "valeur", piege: true, cible: "signe-reduction",
    enonce: String.raw`Réduis $A=7-2x+5+x$. Quel est le terme constant (le nombre sans $x$) ?`,
    reponse: 12, tolerance: 0.001,
    pieges: [{ valeur: 2, erreur: "signe-reduction" }],
    explication: String.raw`Chaque signe appartient au terme qui le suit : le 5 est précédé d'un $+$. Constantes : $7+5=12$ ; termes en $x$ : $-2x+x=-x$. Donc $A=12-x$.`,
  },
  // ---------------------------------------------------------------- equations
  {
    id: "ex-eq-1", notion: "equations", type: "valeur",
    enonce: String.raw`Résous $3x-7=2x+5$.`,
    reponse: 12, tolerance: 0.001,
    explication: String.raw`$3x-2x=5+7$, donc $x=12$. Vérification : $36-7=29$ et $24+5=29$.`,
  },
  {
    id: "ex-eq-2", notion: "equations", type: "qcm",
    enonce: String.raw`Résous $(x-2)(3x+1)=0$.`,
    choix: [
      { texte: String.raw`$x=2$ ou $x=-\frac13$`, juste: true },
      { texte: String.raw`$x=-2$ ou $x=\frac13$` },
      { texte: String.raw`$x=2$ ou $x=-3$` },
    ],
    explication: String.raw`Un produit est nul si et seulement si l'un des facteurs est nul : $x-2=0$ ou $3x+1=0$, soit $x=2$ ou $x=-\frac13$.`,
  },
  {
    id: "ex-eq-3", notion: "equations", type: "qcm", piege: true, cible: "diviser-par-x",
    enonce: String.raw`Résous dans $\mathbb{R}$ : $2x^2=5x$.`,
    choix: [
      { texte: String.raw`$x=0$ ou $x=\frac52$`, juste: true },
      { texte: String.raw`$x=\frac52$ seulement`, erreur: "diviser-par-x" },
      { texte: String.raw`$x=0$ seulement` },
    ],
    explication: String.raw`Diviser par $x$ suppose $x\neq0$ et fait perdre la solution 0. On factorise : $x(2x-5)=0$, donc $x=0$ ou $x=\frac52$.`,
  },
  {
    id: "ex-eq-4", notion: "equations", type: "valeur", piege: true, cible: "carre-une-solution",
    enonce: String.raw`Résous $x^2=49$, puis donne la somme de toutes les solutions.`,
    reponse: 0, tolerance: 0.001,
    pieges: [{ valeur: 7, erreur: "carre-une-solution" }],
    explication: String.raw`$x^2=49$ a deux solutions, $7$ et $-7$, car $(-7)^2=49$ aussi. Leur somme vaut 0.`,
  },
  // ---------------------------------------------------------------- inequations
  {
    id: "ex-in-1", notion: "inequations", type: "qcm",
    enonce: String.raw`Résous $3x-4\leq5$.`,
    choix: [
      { texte: String.raw`$x\leq3$`, juste: true },
      { texte: String.raw`$x\geq3$` },
      { texte: String.raw`$x\leq\frac13$` },
    ],
    explication: String.raw`$3x\leq9$, puis on divise par $3>0$ : le sens ne change pas, $x\leq3$.`,
  },
  {
    id: "ex-in-2", notion: "inequations", type: "qcm",
    enonce: String.raw`Résous $\dfrac{x-2}{x+1}\geq0$.`,
    choix: [
      { texte: String.raw`$]-\infty\,;-1[\,\cup\,[2\,;+\infty[$`, juste: true },
      { texte: String.raw`$]-\infty\,;-1]\,\cup\,[2\,;+\infty[$` },
      { texte: String.raw`$]-1\,;2]$` },
    ],
    explication: String.raw`Tableau de signes : $x-2$ s'annule en 2, $x+1$ en $-1$ (valeur interdite, donc crochet ouvert). Le quotient est positif ou nul pour $x<-1$ et pour $x\geq2$.`,
  },
  {
    id: "ex-in-3", notion: "inequations", type: "qcm", piege: true, cible: "inegalite-negatif",
    enonce: String.raw`Résous $5-2x>11$.`,
    choix: [
      { texte: String.raw`$x<-3$`, juste: true },
      { texte: String.raw`$x>-3$`, erreur: "inegalite-negatif" },
      { texte: String.raw`$x<3$` },
    ],
    explication: String.raw`$-2x>6$, puis on divise par $-2<0$ : le sens change, $x<-3$. Vérifie avec $x=-4$ : $5+8=13>11$.`,
  },
  {
    id: "ex-in-4", notion: "inequations", type: "qcm", piege: true, cible: "carre-inegalite",
    enonce: String.raw`Résous $x^2\geq16$.`,
    choix: [
      { texte: String.raw`$x\leq-4$ ou $x\geq4$`, juste: true },
      { texte: String.raw`$x\geq4$`, erreur: "carre-inegalite" },
      { texte: String.raw`$-4\leq x\leq4$`, erreur: "trinome-signe" },
    ],
    explication: String.raw`Les négatifs comptent aussi : $(-5)^2=25\geq16$. $x^2\geq16$ équivaut à $|x|\geq4$, soit $x\leq-4$ ou $x\geq4$.`,
  },
  {
    id: "ex-in-5", notion: "inequations", type: "qcm", piege: true, cible: "inverse-inegalite",
    enonce: String.raw`Vrai ou faux : pour tout réel $x$ non nul, si $x<3$, alors $\frac1x>\frac13$.`,
    choix: [
      { texte: String.raw`Faux : $x=-1$ est un contre-exemple`, juste: true },
      { texte: "Vrai : passer à l'inverse renverse l'ordre", erreur: "inverse-inegalite" },
      { texte: String.raw`Vrai : $x$ et $\frac1x$ varient en sens contraires`, erreur: "inverse-inegalite" },
    ],
    explication: String.raw`Pour $x=-1$ : $-1<3$, mais $\frac{1}{-1}=-1<\frac13$. Passer à l'inverse ne renverse l'ordre qu'entre nombres de même signe : l'implication est vraie pour $0<x<3$ seulement.`,
  },
  // ---------------------------------------------------------------- fonctions
  {
    id: "ex-fo-1", notion: "fonctions", type: "valeur",
    enonce: String.raw`Soit $f(x)=x^2-3x$. Calcule l'image de $-2$ par $f$.`,
    reponse: 10, tolerance: 0.001,
    explication: String.raw`$f(-2)=(-2)^2-3\times(-2)=4+6=10$. Attention aux parenthèses : $(-2)^2=4$.`,
  },
  {
    id: "ex-fo-2", notion: "fonctions", type: "qcm",
    enonce: String.raw`Le point $A(2\,;5)$ est-il sur la courbe de $f(x)=3x-1$ ?`,
    choix: [
      { texte: String.raw`Oui, car $f(2)=5$`, juste: true },
      { texte: String.raw`Non, car $f(5)=14\neq2$`, erreur: "image-antecedent" },
      { texte: String.raw`Non, car $f(2)=6$` },
    ],
    explication: String.raw`$A(x\,;y)$ est sur la courbe quand $y=f(x)$. Ici $x=2$ et $f(2)=3\times2-1=5=y$ : 5 est l'image de 2.`,
  },
  {
    id: "ex-fo-3", notion: "fonctions", type: "valeur", piege: true, cible: "image-antecedent",
    enonce: String.raw`Soit $f(x)=4x-3$. Quel est l'antécédent de $9$ par $f$ ?`,
    reponse: 3, tolerance: 0.001,
    pieges: [{ valeur: 33, erreur: "image-antecedent" }],
    explication: String.raw`On cherche $x$ tel que $f(x)=9$ : $4x-3=9$, donc $x=3$. Le nombre 33 est l'image de 9, pas son antécédent.`,
  },
  // ---------------------------------------------------------------- valeur-absolue
  {
    id: "ex-va-1", notion: "valeur-absolue", type: "valeur",
    enonce: String.raw`Calcule $|3-7|+|-2|$.`,
    reponse: 6, tolerance: 0.001,
    explication: String.raw`$|3-7|=|-4|=4$ et $|-2|=2$, donc la somme vaut $6$.`,
  },
  {
    id: "ex-va-2", notion: "valeur-absolue", type: "qcm",
    enonce: String.raw`Résous $|x-1|\leq3$.`,
    choix: [
      { texte: String.raw`$[-2\,;4]$`, juste: true },
      { texte: String.raw`$[-4\,;2]$`, erreur: "distance-signe" },
      { texte: String.raw`$]-\infty\,;-2]\cup[4\,;+\infty[$` },
    ],
    explication: String.raw`$|x-1|$ est la distance entre $x$ et $1$ : elle vaut au plus 3 sur $[1-3\,;1+3]=[-2\,;4]$.`,
  },
  {
    id: "ex-va-3", notion: "valeur-absolue", type: "valeur", piege: true, cible: "racine-carre-x",
    enonce: String.raw`Calcule $\sqrt{(2-5)^2}$.`,
    reponse: 3, tolerance: 0.001,
    pieges: [{ valeur: -3, erreur: "racine-carre-x" }],
    explication: String.raw`$(2-5)^2=(-3)^2=9$ et $\sqrt9=3$. Une racine carrée n'est jamais négative : $\sqrt{a^2}=|a|$.`,
  },
  {
    id: "ex-va-4", notion: "valeur-absolue", type: "qcm", piege: true, cible: "distance-signe",
    enonce: String.raw`Quels sont les réels $x$ tels que $|x+3|=5$ ?`,
    choix: [
      { texte: String.raw`$x=-8$ ou $x=2$`, juste: true },
      { texte: String.raw`$x=-2$ ou $x=8$`, erreur: "distance-signe" },
      { texte: String.raw`$x=2$ seulement` },
    ],
    explication: String.raw`$|x+3|=|x-(-3)|$ est la distance entre $x$ et $-3$. Les points à distance 5 de $-3$ sont $-8$ et $2$.`,
  },
  // ---------------------------------------------------------------- raisonnement-base
  {
    id: "ex-rb-1", notion: "raisonnement-base", type: "qcm",
    enonce: String.raw`Quel nombre est un contre-exemple à « pour tout réel $x$, $x^2>x$ » ?`,
    choix: [
      { texte: String.raw`$x=\frac12$`, juste: true },
      { texte: String.raw`$x=2$` },
      { texte: String.raw`$x=-1$` },
    ],
    explication: String.raw`Pour $x=\frac12$ : $x^2=\frac14$, qui n'est pas plus grand que $\frac12$. Un seul contre-exemple suffit à rendre l'affirmation fausse.`,
  },
  {
    id: "ex-rb-2", notion: "raisonnement-base", type: "qcm",
    enonce: "Quelle est la réciproque de « si un quadrilatère est un carré, alors c'est un rectangle » ?",
    choix: [
      { texte: "Si un quadrilatère est un rectangle, alors c'est un carré.", juste: true },
      { texte: "Si un quadrilatère n'est pas un rectangle, alors ce n'est pas un carré." },
      { texte: "Si un quadrilatère n'est pas un carré, alors ce n'est pas un rectangle." },
    ],
    explication: String.raw`La réciproque échange hypothèse et conclusion : « si $Q$ alors $P$ ». Ici elle est fausse (un rectangle n'est pas toujours un carré), alors que l'implication de départ est vraie.`,
  },
  {
    id: "ex-rb-3", notion: "raisonnement-base", type: "qcm", piege: true, cible: "reciproque-automatique",
    enonce: String.raw`On sait que « si $x=3$, alors $x^2=9$ » est vraie. Que dire de « si $x^2=9$, alors $x=3$ » ?`,
    choix: [
      { texte: String.raw`Elle est fausse : $x=-3$ vérifie $x^2=9$ sans être égal à 3`, juste: true },
      { texte: "Elle est vraie : c'est la réciproque d'une implication vraie", erreur: "reciproque-automatique" },
      { texte: String.raw`Elle est vraie, car $\sqrt9=3$`, erreur: "carre-une-solution" },
    ],
    explication: String.raw`Une implication vraie ne dit rien de sa réciproque : il faut la démontrer ou la réfuter. Ici $x=-3$ la réfute.`,
  },
  {
    id: "ex-rb-4", notion: "raisonnement-base", type: "qcm", piege: true, cible: "exemple-preuve",
    enonce: String.raw`Léa calcule $n^2-n+11$ pour $n=1,2,3,4,5$ : elle trouve $11$, $13$, $17$, $23$, $31$, tous premiers. Que peut-elle conclure ?`,
    choix: [
      { texte: String.raw`Rien de général ; d'ailleurs $n=11$ donne $121=11\times11$`, juste: true },
      { texte: String.raw`Que $n^2-n+11$ est premier pour tout entier $n\geq1$`, erreur: "exemple-preuve" },
      { texte: String.raw`Que $n^2-n+11$ est premier au moins pour tout entier $n$ impair`, erreur: "exemple-preuve" },
    ],
    explication: String.raw`Des exemples ne prouvent pas un « pour tout ». Un seul contre-exemple suffit à réfuter : $11^2-11+11=121=11^2$ n'est pas premier.`,
  },
];

// ================================================================ Première
export const EX_PREMIERE = [
  // ---------------------------------------------------------------- second-degre
  {
    id: "ex-sd-1", notion: "second-degre", type: "valeur",
    enonce: String.raw`Calcule le discriminant de $2x^2+3x-2$.`,
    reponse: 25, tolerance: 0.001,
    explication: String.raw`$\Delta=b^2-4ac=3^2-4\times2\times(-2)=9+16=25$.`,
  },
  {
    id: "ex-sd-2", notion: "second-degre", type: "qcm",
    enonce: String.raw`Résous $x^2-5x+6=0$.`,
    choix: [
      { texte: String.raw`$x=2$ ou $x=3$`, juste: true },
      { texte: String.raw`$x=-2$ ou $x=-3$` },
      { texte: String.raw`$x=1$ ou $x=6$` },
    ],
    explication: String.raw`$\Delta=25-24=1$, donc $x=\frac{5\pm1}{2}$ : $x=2$ ou $x=3$. Vérifie : $4-10+6=0$ et $9-15+6=0$.`,
  },
  {
    id: "ex-sd-3", notion: "second-degre", type: "qcm", piege: true, cible: "produit-nul-abusif",
    enonce: String.raw`Résous $x(x+2)=8$.`,
    choix: [
      { texte: String.raw`$x=-4$ ou $x=2$`, juste: true },
      { texte: String.raw`$x=8$ ou $x=6$`, erreur: "produit-nul-abusif" },
      { texte: String.raw`$x=0$ ou $x=-2$` },
    ],
    explication: String.raw`Le produit vaut 8, pas 0 : la règle du produit nul ne s'applique pas. On écrit $x^2+2x-8=0$, $\Delta=36$, d'où $x=-4$ ou $x=2$. Vérifie : $2\times4=8$.`,
  },
  {
    id: "ex-sd-4", notion: "second-degre", type: "qcm", piege: true, cible: "factorisation-sans-a",
    enonce: String.raw`Factorise $3x^2-3x-6$.`,
    choix: [
      { texte: String.raw`$3(x-2)(x+1)$`, juste: true },
      { texte: String.raw`$(x-2)(x+1)$`, erreur: "factorisation-sans-a" },
      { texte: String.raw`$3(x+2)(x-1)$` },
    ],
    explication: String.raw`Les racines sont $2$ et $-1$, et $a=3$ : $ax^2+bx+c=a(x-x_1)(x-x_2)=3(x-2)(x+1)$. Sans le 3, en développant, tu retrouves $x^2-x-2$.`,
  },
  {
    id: "ex-sd-5", notion: "second-degre", type: "qcm", piege: true, cible: "trinome-signe",
    enonce: String.raw`Résous $x^2-2x-3<0$.`,
    choix: [
      { texte: String.raw`$]-1\,;3[$`, juste: true },
      { texte: String.raw`$]-\infty\,;-1[\,\cup\,]3\,;+\infty[$`, erreur: "trinome-signe" },
      { texte: String.raw`$]-3\,;1[$` },
    ],
    explication: String.raw`Racines $-1$ et $3$. Un trinôme a le signe de $a$ (ici positif) à l'extérieur des racines et le signe contraire entre elles. Test en $x=0$ : $-3<0$.`,
  },
  {
    id: "ex-sd-6", notion: "second-degre", type: "valeur", piege: true, cible: "delta-b-negatif",
    enonce: String.raw`Calcule le discriminant de $x^2-6x+5$.`,
    reponse: 16, tolerance: 0.001,
    pieges: [{ valeur: -56, erreur: "delta-b-negatif" }],
    explication: String.raw`$\Delta=(-6)^2-4\times1\times5=36-20=16$. Le carré d'un nombre négatif est positif : $(-6)^2=36$, alors que $-6^2=-36$.`,
  },
  // ---------------------------------------------------------------- transformations
  {
    id: "ex-tr-1", notion: "transformations", type: "qcm",
    enonce: String.raw`La courbe de $x\mapsto f(x)+3$ s'obtient à partir de celle de $f$ par :`,
    choix: [
      { texte: "une translation de 3 unités vers le haut", juste: true },
      { texte: "une translation de 3 unités vers la gauche" },
      { texte: "une translation de 3 unités vers la droite" },
    ],
    explication: String.raw`On ajoute 3 à chaque ordonnée : chaque point $(x\,;f(x))$ devient $(x\,;f(x)+3)$, 3 unités plus haut.`,
  },
  {
    id: "ex-tr-2", notion: "transformations", type: "qcm",
    enonce: String.raw`La courbe de $f$ passe par $A(1\,;5)$. Par quel point passe forcément la courbe de $x\mapsto 2f(x)$ ?`,
    choix: [
      { texte: String.raw`$(1\,;10)$`, juste: true },
      { texte: String.raw`$\left(\frac12\,;5\right)$` },
      { texte: String.raw`$(2\,;5)$` },
    ],
    explication: String.raw`En $x=1$, $2f(1)=2\times5=10$ : multiplier $f$ par 2 double les ordonnées, les abscisses ne bougent pas.`,
  },
  {
    id: "ex-tr-3", notion: "transformations", type: "valeur", piege: true, cible: "translation-sens",
    enonce: String.raw`La parabole $y=x^2$ a son sommet en $x=0$. Quelle est l'abscisse du sommet de la courbe de $y=(x+3)^2$ ?`,
    reponse: -3, tolerance: 0.001,
    pieges: [{ valeur: 3, erreur: "translation-sens" }],
    explication: String.raw`Le sommet est atteint quand $x+3=0$, donc en $x=-3$ : $f(x+3)$ décale la courbe de 3 vers la gauche.`,
  },
  {
    id: "ex-tr-4", notion: "transformations", type: "valeur", piege: true, cible: "dilatation-sens",
    enonce: String.raw`La courbe de $f$ coupe l'axe des abscisses uniquement en $x=6$. En quelle abscisse la courbe de $x\mapsto f(2x)$ coupe-t-elle cet axe ?`,
    reponse: 3, tolerance: 0.001,
    pieges: [{ valeur: 12, erreur: "dilatation-sens" }],
    explication: String.raw`$f(2x)=0$ quand $2x=6$, donc en $x=3$ : la courbe de $f(2x)$ est comprimée horizontalement, chaque abscisse est divisée par 2.`,
  },
  // ---------------------------------------------------------------- derivee
  {
    id: "ex-dv-1", notion: "derivee", type: "valeur",
    enonce: String.raw`Soit $f(x)=x^2+3x$. Calcule $f'(2)$.`,
    reponse: 7, tolerance: 0.001,
    explication: String.raw`$f'(x)=2x+3$, donc $f'(2)=7$.`,
  },
  {
    id: "ex-dv-2", notion: "derivee", type: "qcm",
    enonce: String.raw`La tangente à la courbe de $f$ au point d'abscisse 1 a pour équation $y=4x-1$. Que valent $f(1)$ et $f'(1)$ ?`,
    choix: [
      { texte: String.raw`$f(1)=3$ et $f'(1)=4$`, juste: true },
      { texte: String.raw`$f(1)=-1$ et $f'(1)=4$`, erreur: "tangente-equation" },
      { texte: String.raw`$f(1)=4$ et $f'(1)=3$` },
    ],
    explication: String.raw`Le coefficient directeur est $f'(1)=4$. La tangente passe par $(1\,;f(1))$, donc $f(1)=4\times1-1=3$. L'ordonnée à l'origine $-1$ n'est pas $f(1)$.`,
  },
  {
    id: "ex-dv-3", notion: "derivee", type: "valeur", piege: true, cible: "tangente-equation",
    enonce: String.raw`Soit $f(x)=x^2$. La tangente à sa courbe au point d'abscisse 3 a pour équation $y=mx+p$. Que vaut $p$ ?`,
    reponse: -9, tolerance: 0.001,
    pieges: [{ valeur: 9, erreur: "tangente-equation" }],
    explication: String.raw`$f'(3)=6$ et $f(3)=9$ : $y=6(x-3)+9=6x-9$, donc $p=-9$. Vérifie : en $x=3$, $6\times3-9=9=f(3)$.`,
  },
  {
    id: "ex-dv-4", notion: "derivee", type: "valeur", piege: true, cible: "image-decalee",
    enonce: String.raw`Soit $f(x)=x^2$. Calcule le taux d'accroissement $\dfrac{f(3+h)-f(3)}{h}$ pour $h=0{,}1$.`,
    reponse: 6.1, tolerance: 0.001,
    pieges: [{ valeur: 1, erreur: "image-decalee" }],
    explication: String.raw`$f(3{,}1)=3{,}1^2=9{,}61$, donc $\frac{9{,}61-9}{0{,}1}=6{,}1$. En général $f(3+h)=9+6h+h^2$, pas $9+h$ : le taux vaut $6+h$, qui tend vers $f'(3)=6$.`,
  },
  {
    id: "ex-dv-5", notion: "derivee", type: "qcm", piege: true, cible: "extremum-derivee-nulle",
    enonce: String.raw`Soit $f(x)=x^3+1$. On a $f'(0)=0$. Que peut-on dire en $0$ ?`,
    choix: [
      { texte: String.raw`Pas d'extremum : $f'(x)=3x^2$ ne change pas de signe, $f$ est croissante`, juste: true },
      { texte: String.raw`$f$ admet un minimum en 0`, erreur: "extremum-derivee-nulle" },
      { texte: String.raw`$f$ admet un maximum en 0`, erreur: "extremum-derivee-nulle" },
    ],
    explication: String.raw`Une dérivée nulle donne une tangente horizontale, pas forcément un extremum : il faut que $f'$ s'annule en changeant de signe. Ici $f(-1)=0<f(0)=1<f(1)=2$.`,
  },
  // ---------------------------------------------------------------- derivees-regles
  {
    id: "ex-dr-1", notion: "derivees-regles", type: "qcm",
    enonce: String.raw`Dérivée de $f(x)=3x^4-2x+5$ ?`,
    choix: [
      { texte: String.raw`$12x^3-2$`, juste: true },
      { texte: String.raw`$12x^3-2x$` },
      { texte: String.raw`$4x^3-2$` },
    ],
    explication: String.raw`$(x^n)'=nx^{n-1}$ : $(3x^4)'=12x^3$, $(-2x)'=-2$, et la dérivée d'une constante est nulle.`,
  },
  {
    id: "ex-dr-2", notion: "derivees-regles", type: "valeur",
    enonce: String.raw`Soit $f(x)=\dfrac{2x+1}{x-1}$ sur $]1\,;+\infty[$. Calcule $f'(2)$.`,
    reponse: -3, tolerance: 0.001,
    explication: String.raw`$\left(\frac uv\right)'=\frac{u'v-uv'}{v^2}$ : $f'(x)=\frac{2(x-1)-(2x+1)}{(x-1)^2}=\frac{-3}{(x-1)^2}$, donc $f'(2)=-3$.`,
  },
  {
    id: "ex-dr-3", notion: "derivees-regles", type: "valeur", piege: true, cible: "produit-derivee",
    enonce: String.raw`Soit $f(x)=(x^2+1)(2x-3)$. Calcule $f'(2)$.`,
    reponse: 14, tolerance: 0.001,
    pieges: [{ valeur: 8, erreur: "produit-derivee" }],
    explication: String.raw`$(uv)'=u'v+uv'$ : $f'(x)=2x(2x-3)+2(x^2+1)$, donc $f'(2)=4\times1+2\times5=14$. Le produit des dérivées $2x\times2$ donnerait 8.`,
  },
  {
    id: "ex-dr-4", notion: "derivees-regles", type: "valeur", piege: true, cible: "inverse-derivee",
    enonce: String.raw`Soit $f(x)=\dfrac{4}{x}$ sur $]0\,;+\infty[$. Calcule $f'(2)$.`,
    reponse: -1, tolerance: 0.001,
    pieges: [{ valeur: 1, erreur: "inverse-derivee" }],
    explication: String.raw`$\left(\frac1x\right)'=-\frac1{x^2}$, donc $f'(x)=-\frac{4}{x^2}$ et $f'(2)=-1$. Logique : $\frac4x$ est décroissante, sa dérivée est négative.`,
  },
  // ---------------------------------------------------------------- suites
  {
    id: "ex-su-1", notion: "suites", type: "valeur",
    enonce: String.raw`$(u_n)$ est arithmétique de premier terme $u_0=5$ et de raison $3$. Calcule $u_{10}$.`,
    reponse: 35, tolerance: 0.001,
    explication: String.raw`$u_n=u_0+nr$, donc $u_{10}=5+10\times3=35$.`,
  },
  {
    id: "ex-su-2", notion: "suites", type: "qcm",
    enonce: "Un loyer augmente de 4 % par an. La suite des loyers annuels est :",
    choix: [
      { texte: String.raw`géométrique de raison $1{,}04$`, juste: true },
      { texte: String.raw`arithmétique de raison $4$`, erreur: "geo-arith" },
      { texte: String.raw`géométrique de raison $0{,}04$` },
    ],
    explication: String.raw`Augmenter de 4 %, c'est multiplier par $1+\frac{4}{100}=1{,}04$ chaque année : suite géométrique de raison $1{,}04$.`,
  },
  {
    id: "ex-su-3", notion: "suites", type: "valeur", piege: true, cible: "geo-arith",
    enonce: "Une ville compte 20 000 habitants et sa population augmente de 2 % par an. Combien d'habitants aura-t-elle dans 10 ans (arrondi à l'unité) ?",
    reponse: 24380, tolerance: 1,
    pieges: [
      { valeur: 24000, erreur: "geo-arith" },
      { valeur: 20010.2, erreur: "geo-arith" },
      { valeur: 24867.5, erreur: "indice-decalage" },
    ],
    explication: String.raw`Chaque année on multiplie par $1{,}02$ : $20\,000\times1{,}02^{10}\approx24\,380$. Ajouter 400 par an (24 000) oublie que les 2 % portent sur une population qui grandit.`,
  },
  {
    id: "ex-su-4", notion: "suites", type: "valeur", piege: true, cible: "indice-decalage",
    enonce: String.raw`$(u_n)$ est géométrique de premier terme $u_1=3$ et de raison 2. Calcule $u_5$.`,
    reponse: 48, tolerance: 0.001,
    pieges: [{ valeur: 96, erreur: "indice-decalage" }, { valeur: 192, erreur: "indice-decalage" }],
    explication: String.raw`De $u_1$ à $u_5$, on multiplie 4 fois par 2 : $u_5=u_1\times2^{4}=48$. La formule $u_n=u_1q^{n-1}$ se vérifie en $n=1$.`,
  },
  // ---------------------------------------------------------------- exponentielle
  {
    id: "ex-ex-1", notion: "exponentielle", type: "qcm",
    enonce: String.raw`Simplifie $\dfrac{e^{3x}}{e^{x}}$.`,
    choix: [
      { texte: String.raw`$e^{2x}$`, juste: true },
      { texte: String.raw`$e^{3}$` },
      { texte: String.raw`$e^{4x}$` },
    ],
    explication: String.raw`$\frac{e^a}{e^b}=e^{a-b}$ : $\frac{e^{3x}}{e^x}=e^{3x-x}=e^{2x}$.`,
  },
  {
    id: "ex-ex-2", notion: "exponentielle", type: "valeur",
    enonce: String.raw`Résous $e^{2x-4}=1$.`,
    reponse: 2, tolerance: 0.001,
    explication: String.raw`$e^X=1$ si et seulement si $X=0$ : $2x-4=0$, donc $x=2$.`,
  },
  {
    id: "ex-ex-3", notion: "exponentielle", type: "valeur", piege: true, cible: "exp-somme",
    enonce: String.raw`On sait que $e^{a}=3$ et $e^{b}=5$. Calcule $e^{a+b}$.`,
    reponse: 15, tolerance: 0.001,
    pieges: [{ valeur: 8, erreur: "exp-somme" }],
    explication: String.raw`$e^{a+b}=e^a\times e^b=3\times5=15$ : l'exponentielle transforme les sommes en produits.`,
  },
  // ---------------------------------------------------------------- trigo
  {
    id: "ex-tg-1", notion: "trigo", type: "valeur",
    enonce: String.raw`On sait que $\cos\theta=0{,}6$ et $\theta\in\left[0\,;\frac{\pi}{2}\right]$. Calcule $\sin\theta$.`,
    reponse: 0.8, tolerance: 0.001,
    explication: String.raw`$\sin^2\theta=1-\cos^2\theta=1-0{,}36=0{,}64$, et $\sin\theta\geq0$ sur $\left[0\,;\frac\pi2\right]$, donc $\sin\theta=0{,}8$.`,
  },
  {
    id: "ex-tg-2", notion: "trigo", type: "qcm",
    enonce: String.raw`Convertis $135^\circ$ en radians.`,
    choix: [
      { texte: String.raw`$\frac{3\pi}{4}$`, juste: true },
      { texte: String.raw`$\frac{4\pi}{3}$` },
      { texte: String.raw`$\frac{3\pi}{2}$` },
    ],
    explication: String.raw`$180^\circ$ correspond à $\pi$ radians : $135^\circ=\frac{135}{180}\pi=\frac{3\pi}{4}$.`,
  },
  {
    id: "ex-tg-3", notion: "trigo", type: "qcm", piege: true, cible: "cos-sin-inverse",
    enonce: String.raw`Quelles sont les coordonnées du point du cercle trigonométrique associé à $\frac{\pi}{6}$ ?`,
    choix: [
      { texte: String.raw`$\left(\frac{\sqrt3}{2}\,;\frac12\right)$`, juste: true },
      { texte: String.raw`$\left(\frac12\,;\frac{\sqrt3}{2}\right)$`, erreur: "cos-sin-inverse" },
      { texte: String.raw`$\left(\frac{\sqrt2}{2}\,;\frac{\sqrt2}{2}\right)$` },
    ],
    explication: String.raw`$M(\theta)=(\cos\theta\,;\sin\theta)$ : $\cos\frac\pi6=\frac{\sqrt3}2$ en abscisse, $\sin\frac\pi6=\frac12$ en ordonnée. L'angle est petit, le point est près de l'axe horizontal.`,
  },
  {
    id: "ex-tg-4", notion: "trigo", type: "valeur", piege: true, cible: "trigo-signe-quadrant",
    enonce: String.raw`Calcule $\sin\dfrac{7\pi}{6}$.`,
    reponse: -0.5, tolerance: 0.005,
    pieges: [{ valeur: 0.5, erreur: "trigo-signe-quadrant" }, { valeur: -0.866025, erreur: "cos-sin-inverse" }],
    explication: String.raw`$\frac{7\pi}{6}=\pi+\frac\pi6$ : le point est en bas à gauche du cercle, où le sinus est négatif. $\sin\frac{7\pi}6=-\sin\frac\pi6=-\frac12$.`,
  },
  {
    id: "ex-tg-5", notion: "trigo", type: "qcm", piege: true, cible: "degres-radians",
    enonce: String.raw`Ta calculatrice est en mode radian. Tu tapes $\cos(60)$. Qu'affiche-t-elle ?`,
    choix: [
      { texte: String.raw`environ $-0{,}952$`, juste: true },
      { texte: String.raw`$0{,}5$`, erreur: "degres-radians" },
      { texte: String.raw`environ $0{,}866$` },
    ],
    explication: String.raw`En mode radian, 60 veut dire 60 radians (environ $3\,438^\circ$), pas $60^\circ$ : $\cos(60)\approx-0{,}952$. Pour obtenir $\cos(60^\circ)=\frac12$, il faut taper $\cos\left(\frac{\pi}{3}\right)$.`,
  },
];

// ================================================================ Terminale
export const EX_TERMINALE = [
  // ---------------------------------------------------------------- composition
  {
    id: "ex-co-1", notion: "composition", type: "valeur",
    enonce: String.raw`Soit $f(x)=2x+1$ et $g(x)=x^2$. Calcule $(g\circ f)(1)$.`,
    reponse: 9, tolerance: 0.001,
    pieges: [{ valeur: 3, erreur: "composition-ordre" }],
    explication: String.raw`$(g\circ f)(1)=g\big(f(1)\big)=g(3)=9$ : on applique d'abord $f$, la fonction écrite à droite. $f\big(g(1)\big)=3$, c'est l'autre composée.`,
  },
  {
    id: "ex-co-2", notion: "composition", type: "qcm",
    enonce: String.raw`On veut écrire $h(x)=\sqrt{3x-2}$ sous la forme $h=f\circ g$. Que peuvent valoir $f$ et $g$ ?`,
    choix: [
      { texte: String.raw`$f(x)=\sqrt{x}$ et $g(x)=3x-2$`, juste: true },
      { texte: String.raw`$f(x)=3x-2$ et $g(x)=\sqrt{x}$`, erreur: "composition-ordre" },
      { texte: String.raw`$f(x)=\sqrt{x}$ et $g(x)=3x$` },
    ],
    explication: String.raw`$f\big(g(x)\big)=\sqrt{3x-2}$ : on calcule d'abord $3x-2$ (c'est $g$), puis on prend la racine (c'est $f$). L'autre ordre donne $3\sqrt x-2$.`,
  },
  {
    id: "ex-co-3", notion: "composition", type: "qcm", piege: true, cible: "composition-ordre",
    enonce: String.raw`Soit $f(x)=x^2$ et $g(x)=x-3$. Que vaut $(f\circ g)(x)$ ?`,
    choix: [
      { texte: String.raw`$(x-3)^2$`, juste: true },
      { texte: String.raw`$x^2-3$`, erreur: "composition-ordre" },
      { texte: String.raw`$x^2-9$`, erreur: "carre-difference" },
      { texte: String.raw`$x^2(x-3)$` },
    ],
    explication: String.raw`$(f\circ g)(x)=f\big(g(x)\big)=f(x-3)=(x-3)^2$. C'est $g\circ f$ qui vaut $x^2-3$.`,
  },
  // ---------------------------------------------------------------- derivee-composee
  {
    id: "ex-dc-1", notion: "derivee-composee", type: "valeur",
    enonce: String.raw`Soit $f(x)=\sqrt{x^2+9}$. Calcule $f'(4)$.`,
    reponse: 0.8, tolerance: 0.001,
    pieges: [{ valeur: 0.1, erreur: "chaine-oubli" }],
    explication: String.raw`$(\sqrt u)'=\frac{u'}{2\sqrt u}$ avec $u=x^2+9$ : $f'(x)=\frac{2x}{2\sqrt{x^2+9}}=\frac{x}{\sqrt{x^2+9}}$, donc $f'(4)=\frac45=0{,}8$.`,
  },
  {
    id: "ex-dc-2", notion: "derivee-composee", type: "qcm",
    enonce: String.raw`Dérivée de $f(x)=\ln(x^2+1)$ ?`,
    choix: [
      { texte: String.raw`$\frac{2x}{x^2+1}$`, juste: true },
      { texte: String.raw`$\frac{1}{x^2+1}$`, erreur: "chaine-oubli" },
      { texte: String.raw`$\frac{1}{2x}$` },
    ],
    explication: String.raw`$(\ln u)'=\frac{u'}{u}$ avec $u=x^2+1$ et $u'=2x$.`,
  },
  {
    id: "ex-dc-3", notion: "derivee-composee", type: "qcm", piege: true, cible: "chaine-oubli",
    enonce: String.raw`Dérivée de $f(x)=\cos(x^2)$ ?`,
    choix: [
      { texte: String.raw`$-2x\sin(x^2)$`, juste: true },
      { texte: String.raw`$-\sin(x^2)$`, erreur: "chaine-oubli" },
      { texte: String.raw`$2x\sin(x^2)$` },
    ],
    explication: String.raw`$(\cos u)'=-u'\sin u$ avec $u=x^2$ et $u'=2x$ : $f'(x)=-2x\sin(x^2)$.`,
  },
  {
    id: "ex-dc-4", notion: "derivee-composee", type: "valeur", piege: true, cible: "chaine-affine",
    enonce: String.raw`Soit $f(x)=(3x-1)^4$. Calcule $f'(1)$.`,
    reponse: 96, tolerance: 0.001,
    pieges: [{ valeur: 32, erreur: "chaine-affine" }],
    explication: String.raw`$(u^4)'=4u'u^3$ avec $u=3x-1$ et $u'=3$ : $f'(x)=12(3x-1)^3$, donc $f'(1)=12\times2^3=96$.`,
  },
  // ---------------------------------------------------------------- logarithme
  {
    id: "ex-ln-1", notion: "logarithme", type: "valeur",
    enonce: String.raw`Résous $\ln(2x-1)=0$.`,
    reponse: 1, tolerance: 0.001,
    explication: String.raw`$\ln X=0$ si et seulement si $X=1$ : $2x-1=1$, donc $x=1$ (et on a bien $2x-1>0$).`,
  },
  {
    id: "ex-ln-2", notion: "logarithme", type: "qcm",
    enonce: String.raw`Simplifie $\ln 8-\ln 2$.`,
    choix: [
      { texte: String.raw`$\ln 4$`, juste: true },
      { texte: String.raw`$\ln 6$` },
      { texte: String.raw`$\frac{\ln 8}{\ln 2}$` },
    ],
    explication: String.raw`$\ln a-\ln b=\ln\frac ab$ : $\ln8-\ln2=\ln\frac82=\ln4$.`,
  },
  {
    id: "ex-ln-3", notion: "logarithme", type: "valeur", piege: true, cible: "ln-somme",
    enonce: String.raw`On donne $\ln2\approx0{,}693$ et $\ln3\approx1{,}099$. Donne une valeur approchée de $\ln(2+3)$ à $0{,}01$ près (calculatrice autorisée).`,
    reponse: 1.609, tolerance: 0.01,
    pieges: [{ valeur: 1.792, erreur: "ln-somme" }],
    explication: String.raw`$\ln(2+3)=\ln5\approx1{,}609$. Le logarithme transforme les produits en sommes, pas les sommes : $\ln2+\ln3=\ln6\approx1{,}792$.`,
  },
  {
    id: "ex-ln-4", notion: "logarithme", type: "valeur", piege: true, cible: "ln-puissance",
    enonce: String.raw`On sait que $\ln a=3$. Calcule $\ln(a^2)$.`,
    reponse: 6, tolerance: 0.001,
    pieges: [{ valeur: 9, erreur: "ln-puissance" }],
    explication: String.raw`$\ln(a^n)=n\ln a$ : $\ln(a^2)=2\times3=6$. C'est $(\ln a)^2$ qui vaut 9.`,
  },
  // ---------------------------------------------------------------- limites
  {
    id: "ex-li-1", notion: "limites", type: "qcm",
    enonce: String.raw`Que vaut $\lim\limits_{x\to+\infty}\left(x^3-5x^2\right)$ ?`,
    choix: [
      { texte: String.raw`$+\infty$`, juste: true },
      { texte: String.raw`$0$`, erreur: "infini-moins-infini" },
      { texte: String.raw`$-\infty$` },
    ],
    explication: String.raw`Forme « $\infty-\infty$ » : on factorise par le terme dominant, $x^3-5x^2=x^3\left(1-\frac5x\right)$, et $1-\frac5x\to1$, donc la limite est $+\infty$.`,
  },
  {
    id: "ex-li-2", notion: "limites", type: "valeur",
    enonce: String.raw`Calcule $\lim\limits_{x\to+\infty}\dfrac{3x+1}{x-2}$.`,
    reponse: 3, tolerance: 0.001,
    pieges: [{ valeur: 1, erreur: "infini-sur-infini" }],
    explication: String.raw`On factorise par $x$ en haut et en bas : $\frac{3+\frac1x}{1-\frac2x}\to\frac31=3$.`,
  },
  {
    id: "ex-li-3", notion: "limites", type: "valeur", piege: true, cible: "infini-sur-infini",
    enonce: String.raw`Calcule $\lim\limits_{x\to+\infty}\dfrac{5x^2-x}{2x^2+7}$.`,
    reponse: 2.5, tolerance: 0.001,
    pieges: [{ valeur: 1, erreur: "infini-sur-infini" }],
    explication: String.raw`On factorise par $x^2$ : $\frac{5-\frac1x}{2+\frac7{x^2}}\to\frac52$. « $\infty/\infty$ » est une forme indéterminée, elle ne vaut pas 1.`,
  },
  {
    id: "ex-li-4", notion: "limites", type: "qcm", piege: true, cible: "infini-moins-infini",
    enonce: String.raw`Que vaut $\lim\limits_{x\to+\infty}\left(\sqrt{x^2+4x}-x\right)$ ?`,
    choix: [
      { texte: String.raw`$2$`, juste: true },
      { texte: String.raw`$0$`, erreur: "infini-moins-infini" },
      { texte: String.raw`$+\infty$` },
    ],
    explication: String.raw`Avec la quantité conjuguée : $\sqrt{x^2+4x}-x=\frac{4x}{\sqrt{x^2+4x}+x}=\frac{4}{\sqrt{1+\frac4x}+1}\to\frac42=2$.`,
  },
  // ---------------------------------------------------------------- croissances-comparees
  {
    id: "ex-cc-1", notion: "croissances-comparees", type: "qcm",
    enonce: String.raw`Que vaut $\lim\limits_{x\to+\infty}\dfrac{e^x}{x^3}$ ?`,
    choix: [
      { texte: String.raw`$+\infty$`, juste: true },
      { texte: String.raw`$1$`, erreur: "infini-sur-infini" },
      { texte: String.raw`$0$` },
    ],
    explication: String.raw`Croissances comparées : l'exponentielle l'emporte sur toute puissance de $x$, donc $\frac{e^x}{x^3}\to+\infty$.`,
  },
  {
    id: "ex-cc-2", notion: "croissances-comparees", type: "qcm",
    enonce: String.raw`Que vaut $\lim\limits_{x\to+\infty}\dfrac{\ln x}{x}$ ?`,
    choix: [
      { texte: String.raw`$0$`, juste: true },
      { texte: String.raw`$1$`, erreur: "infini-sur-infini" },
      { texte: String.raw`$+\infty$` },
    ],
    explication: String.raw`Croissances comparées : $x$ l'emporte sur $\ln x$, donc le quotient tend vers 0.`,
  },
  {
    id: "ex-cc-3", notion: "croissances-comparees", type: "qcm", piege: true, cible: "zero-fois-infini",
    enonce: String.raw`Que vaut $\lim\limits_{x\to+\infty}x^3e^{-x}$ ?`,
    choix: [
      { texte: String.raw`$0$`, juste: true },
      { texte: String.raw`$+\infty$`, erreur: "zero-fois-infini" },
      { texte: String.raw`$1$` },
    ],
    explication: String.raw`Forme « $\infty\times0$ » : on écrit $x^3e^{-x}=\frac{x^3}{e^x}$, et l'exponentielle l'emporte, donc la limite est 0.`,
  },
  // ---------------------------------------------------------------- suites-limites
  {
    id: "ex-sl-1", notion: "suites-limites", type: "valeur",
    enonce: String.raw`Soit $u_n=5-3\times0{,}8^n$. Calcule $\lim\limits_{n\to+\infty}u_n$.`,
    reponse: 5, tolerance: 0.001,
    explication: String.raw`$-1<0{,}8<1$, donc $0{,}8^n\to0$ et $u_n\to5$.`,
  },
  {
    id: "ex-sl-2", notion: "suites-limites", type: "qcm",
    enonce: String.raw`Une suite $(u_n)$ est croissante et majorée par 4. Que peut-on affirmer ?`,
    choix: [
      { texte: String.raw`Elle converge vers une limite $\ell\leq4$`, juste: true },
      { texte: "Elle converge vers 4" },
      { texte: String.raw`Elle tend vers $+\infty$`, erreur: "croissante-infini" },
    ],
    explication: String.raw`Croissante et majorée, elle converge, vers une limite inférieure ou égale au majorant. Pas forcément 4 : $1-\frac1n$ est croissante, majorée par 4, et tend vers 1.`,
  },
  {
    id: "ex-sl-3", notion: "suites-limites", type: "qcm", piege: true, cible: "croissante-infini",
    enonce: String.raw`La suite $u_n=3-\dfrac{2}{n+1}$ est croissante. Que dire de sa limite ?`,
    choix: [
      { texte: "Elle converge vers 3", juste: true },
      { texte: String.raw`Elle tend vers $+\infty$, puisqu'elle est croissante`, erreur: "croissante-infini" },
      { texte: "Elle converge vers 1" },
    ],
    explication: String.raw`$\frac{2}{n+1}\to0$, donc $u_n\to3$. Elle croît mais reste toujours sous 3 : croissante et majorée, elle converge.`,
  },
  // ---------------------------------------------------------------- primitives
  {
    id: "ex-pr-1", notion: "primitives", type: "qcm",
    enonce: String.raw`Une primitive de $f(x)=\dfrac1x$ sur $]0\,;+\infty[$ est :`,
    choix: [
      { texte: String.raw`$\ln x$`, juste: true },
      { texte: String.raw`$-\frac{1}{x^2}$` },
      { texte: String.raw`$\frac{1}{x^2}$` },
    ],
    explication: String.raw`$(\ln x)'=\frac1x$ sur $]0\,;+\infty[$. La formule $\frac{x^{n+1}}{n+1}$ ne marche pas pour $n=-1$, et $-\frac1{x^2}$ est la dérivée de $\frac1x$, pas une primitive.`,
  },
  {
    id: "ex-pr-2", notion: "primitives", type: "valeur",
    enonce: String.raw`$F$ est la primitive de $f(x)=6x^2+2$ sur $\mathbb{R}$ telle que $F(0)=1$. Calcule $F(1)$.`,
    reponse: 5, tolerance: 0.001,
    pieges: [{ valeur: 9, erreur: "primitive-puissance" }],
    explication: String.raw`$F(x)=2x^3+2x+C$ et $F(0)=1$ donne $C=1$ : $F(1)=2+2+1=5$. Vérifie en dérivant : $(2x^3)'=6x^2$.`,
  },
  {
    id: "ex-pr-3", notion: "primitives", type: "qcm", piege: true, cible: "primitive-puissance",
    enonce: String.raw`Une primitive de $x^4$ sur $\mathbb{R}$ est :`,
    choix: [
      { texte: String.raw`$\frac{x^5}{5}$`, juste: true },
      { texte: String.raw`$x^5$`, erreur: "primitive-puissance" },
      { texte: String.raw`$4x^3$` },
    ],
    explication: String.raw`Dérive pour vérifier : $\left(\frac{x^5}{5}\right)'=x^4$, alors que $(x^5)'=5x^4$.`,
  },
  {
    id: "ex-pr-4", notion: "primitives", type: "valeur", piege: true, cible: "primitive-compensation",
    enonce: String.raw`$F$ est la primitive de $f(x)=e^{2x}$ sur $\mathbb{R}$ telle que $F(0)=\frac12$. Calcule $F(\ln3)$.`,
    reponse: 4.5, tolerance: 0.001,
    pieges: [{ valeur: 8.5, erreur: "primitive-compensation" }],
    explication: String.raw`$\left(\frac12e^{2x}\right)'=e^{2x}$, donc $F(x)=\frac12e^{2x}+C$, et $F(0)=\frac12$ donne $C=0$. Ainsi $F(\ln3)=\frac12e^{2\ln3}=\frac92$.`,
  },
  // ---------------------------------------------------------------- integrales
  {
    id: "ex-it-1", notion: "integrales", type: "valeur",
    enonce: String.raw`Calcule $\displaystyle\int_1^2(2x+1)\,dx$.`,
    reponse: 4, tolerance: 0.001,
    pieges: [{ valeur: -4, erreur: "bornes-inversees" }],
    explication: String.raw`Une primitive est $x^2+x$ : $(4+2)-(1+1)=4$.`,
  },
  {
    id: "ex-it-2", notion: "integrales", type: "qcm",
    enonce: String.raw`Quelle est la valeur moyenne de $f(x)=x^2$ sur $[0\,;3]$ ?`,
    choix: [
      { texte: String.raw`$3$`, juste: true },
      { texte: String.raw`$9$` },
      { texte: String.raw`$\frac92$` },
    ],
    explication: String.raw`Valeur moyenne $=\frac{1}{3-0}\displaystyle\int_0^3x^2\,dx=\frac13\times9=3$.`,
  },
  {
    id: "ex-it-3", notion: "integrales", type: "valeur", piege: true, cible: "integrale-aire-signe",
    enonce: String.raw`Calcule $\displaystyle\int_0^3(x-1)\,dx$.`,
    reponse: 1.5, tolerance: 0.001,
    pieges: [{ valeur: 2.5, erreur: "integrale-aire-signe" }, { valeur: -1.5, erreur: "bornes-inversees" }],
    explication: String.raw`$\left[\frac{x^2}2-x\right]_0^3=\frac92-3=\frac32$. Sur $[0\,;1]$, la droite est sous l'axe : cette partie compte en négatif ($-\frac12$). L'aire totale, elle, vaut $\frac12+2=\frac52$.`,
  },
  {
    id: "ex-it-4", notion: "integrales", type: "qcm", piege: true, cible: "bornes-inversees",
    enonce: String.raw`Que vaut $\displaystyle\int_1^3\frac{1}{x}\,dx$ ?`,
    choix: [
      { texte: String.raw`$\ln3$`, juste: true },
      { texte: String.raw`$-\ln3$`, erreur: "bornes-inversees" },
      { texte: String.raw`$-\frac23$` },
    ],
    explication: String.raw`$\big[\ln x\big]_1^3=\ln3-\ln1=\ln3$ : borne du haut moins borne du bas. Logique : $\frac1x>0$ et $1<3$, l'intégrale est positive.`,
  },
];

// ================================================================ L1
export const EX_L1 = [
  // ---------------------------------------------------------------- quantificateurs
  {
    id: "ex-qu-1", notion: "quantificateurs", type: "qcm",
    enonce: String.raw`Quelle phrase traduit « $f$ est majorée sur $\mathbb{R}$ » ?`,
    choix: [
      { texte: String.raw`$\exists M\in\mathbb{R},\ \forall x\in\mathbb{R},\ f(x)\leq M$`, juste: true },
      { texte: String.raw`$\forall x\in\mathbb{R},\ \exists M\in\mathbb{R},\ f(x)\leq M$`, erreur: "ordre-quantificateurs" },
      { texte: String.raw`$\exists M\in\mathbb{R},\ \exists x\in\mathbb{R},\ f(x)\leq M$` },
    ],
    explication: String.raw`Le même $M$ doit convenir pour tous les $x$ : « il existe » vient d'abord. Avec « $\forall x\ \exists M$ », on peut prendre $M=f(x)$ : c'est vrai pour toute fonction, même $x\mapsto x$.`,
  },
  {
    id: "ex-qu-2", notion: "quantificateurs", type: "qcm", piege: true, cible: "negation-quantificateur",
    enonce: String.raw`Quelle est la négation de « $\forall n\in\mathbb{N},\ u_n\leq5$ » ?`,
    choix: [
      { texte: String.raw`$\exists n\in\mathbb{N},\ u_n>5$`, juste: true },
      { texte: String.raw`$\forall n\in\mathbb{N},\ u_n>5$`, erreur: "negation-quantificateur" },
      { texte: String.raw`$\exists n\in\mathbb{N},\ u_n\leq5$` },
    ],
    explication: String.raw`Pour que « tous les termes sont $\leq5$ » soit faux, il suffit d'UN terme $>5$ : $\forall$ devient $\exists$, et on nie la propriété.`,
  },
  {
    id: "ex-qu-3", notion: "quantificateurs", type: "qcm", piege: true, cible: "ordre-quantificateurs",
    enonce: String.raw`On considère (A) « $\forall x>0,\ \exists y>0,\ y<x$ » et (B) « $\exists y>0,\ \forall x>0,\ y<x$ ». Que dire ?`,
    choix: [
      { texte: "(A) est vraie et (B) est fausse", juste: true },
      { texte: "Elles disent la même chose, et sont toutes deux vraies", erreur: "ordre-quantificateurs" },
      { texte: "Elles sont toutes deux fausses" },
    ],
    explication: String.raw`(A) : pour chaque $x>0$, $y=\frac x2$ convient. (B) demande un même $y>0$ plus petit que tous les $x>0$ : impossible, il suffit de prendre $x=y$.`,
  },
  {
    id: "ex-qu-4", notion: "quantificateurs", type: "qcm", piege: true, cible: "negation-implication",
    enonce: String.raw`Soit $n$ un entier. Quelle est la négation de « si $n$ est pair, alors $n^2$ est pair » ?`,
    choix: [
      { texte: String.raw`$n$ est pair et $n^2$ est impair`, juste: true },
      { texte: String.raw`Si $n$ est impair, alors $n^2$ est impair`, erreur: "negation-implication" },
      { texte: String.raw`Si $n$ est pair, alors $n^2$ est impair` },
    ],
    explication: String.raw`$P\Rightarrow Q$ est fausse exactement quand $P$ est vraie et $Q$ fausse : sa négation est « $P$ et non $Q$ », ce n'est pas une implication.`,
  },
  // ---------------------------------------------------------------- raisonnement
  {
    id: "ex-rs-1", notion: "raisonnement", type: "valeur",
    enonce: String.raw`Soit $u_0=0$ et $u_{n+1}=2u_n+1$. Calcule $u_5$ (tu pourras ensuite conjecturer une formule pour $u_n$ et la démontrer par récurrence).`,
    reponse: 31, tolerance: 0.001,
    explication: String.raw`$u_1=1$, $u_2=3$, $u_3=7$, $u_4=15$, $u_5=31$. On conjecture $u_n=2^n-1$ ; hérédité : si $u_n=2^n-1$, alors $u_{n+1}=2(2^n-1)+1=2^{n+1}-1$.`,
  },
  {
    id: "ex-rs-2", notion: "raisonnement", type: "qcm", piege: true, cible: "contraposee-fausse",
    enonce: String.raw`Pour démontrer « si $n^2$ est pair, alors $n$ est pair », on démontre sa contraposée. Laquelle ?`,
    choix: [
      { texte: String.raw`Si $n$ est impair, alors $n^2$ est impair`, juste: true },
      { texte: String.raw`Si $n^2$ est impair, alors $n$ est impair`, erreur: "contraposee-fausse" },
      { texte: String.raw`Si $n$ est pair, alors $n^2$ est pair` },
    ],
    explication: String.raw`La contraposée de $P\Rightarrow Q$ est $\neg Q\Rightarrow\neg P$ : on nie et on échange. Elle équivaut à l'implication de départ, contrairement à $\neg P\Rightarrow\neg Q$.`,
  },
  {
    id: "ex-rs-3", notion: "raisonnement", type: "qcm", piege: true, cible: "recurrence-pour-tout",
    enonce: "Dans l'hérédité d'une récurrence, quelle rédaction est correcte ?",
    choix: [
      { texte: String.raw`Soit $n\geq0$ fixé tel que $P(n)$ est vraie ; montrons $P(n+1)$.`, juste: true },
      { texte: String.raw`Supposons que $P(n)$ est vraie pour tout $n\geq0$ ; montrons $P(n+1)$.`, erreur: "recurrence-pour-tout" },
      { texte: String.raw`Supposons $P(n+1)$ vraie ; montrons $P(n)$.` },
    ],
    explication: String.raw`Supposer $P(n)$ pour tout $n$, c'est supposer ce qu'on veut démontrer. On fixe un $n$, on suppose $P(n)$ pour CE $n$, et on en déduit $P(n+1)$.`,
  },
  // ---------------------------------------------------------------- sommes
  {
    id: "ex-so-1", notion: "sommes", type: "valeur",
    enonce: String.raw`Calcule $\displaystyle\sum_{k=1}^{100}k$.`,
    reponse: 5050, tolerance: 0.001,
    explication: String.raw`$\displaystyle\sum_{k=1}^{n}k=\frac{n(n+1)}{2}$, donc la somme vaut $\frac{100\times101}{2}=5050$.`,
  },
  {
    id: "ex-so-2", notion: "sommes", type: "valeur", piege: true, cible: "somme-geo-fausse",
    enonce: String.raw`Calcule $\displaystyle\sum_{k=0}^{9}3^k$.`,
    reponse: 29524, tolerance: 0.001,
    pieges: [{ valeur: 9841, erreur: "somme-geo-fausse" }],
    explication: String.raw`Il y a 10 termes, de $k=0$ à $k=9$ : $\frac{1-3^{10}}{1-3}=\frac{3^{10}-1}{2}=29\,524$. L'exposant du numérateur est le nombre de termes.`,
  },
  {
    id: "ex-so-3", notion: "sommes", type: "valeur", piege: true, cible: "sigma-constante",
    enonce: String.raw`Calcule $\displaystyle\sum_{k=1}^{20}(2k+3)$.`,
    reponse: 480, tolerance: 0.001,
    pieges: [{ valeur: 423, erreur: "sigma-constante" }],
    explication: String.raw`$\displaystyle\sum_{k=1}^{20}(2k+3)=2\sum_{k=1}^{20}k+\sum_{k=1}^{20}3=2\times210+20\times3=480$ : la constante 3 est ajoutée 20 fois.`,
  },
  // ---------------------------------------------------------------- inegalites-reels
  {
    id: "ex-ir-1", notion: "inegalites-reels", type: "valeur",
    enonce: String.raw`On sait que $|a|\leq3$ et $|b|\leq2$. Quel majorant de $|a-b|$ donne l'inégalité triangulaire ?`,
    reponse: 5, tolerance: 0.001,
    pieges: [{ valeur: 1, erreur: "inegalite-soustraction" }],
    explication: String.raw`$|a-b|\leq|a|+|b|\leq3+2=5$, et ce majorant est atteint pour $a=3$, $b=-2$. On ne soustrait pas les majorations : $3-2=1$ est faux.`,
  },
  {
    id: "ex-ir-2", notion: "inegalites-reels", type: "qcm", piege: true, cible: "inegalite-soustraction",
    enonce: String.raw`On sait que $2\leq a\leq5$ et $1\leq b\leq3$. Quel est le meilleur encadrement de $a-b$ ?`,
    choix: [
      { texte: String.raw`$-1\leq a-b\leq4$`, juste: true },
      { texte: String.raw`$1\leq a-b\leq2$`, erreur: "inegalite-soustraction", pourquoi: String.raw`Tu as fait « petit moins petit » ($2-1=1$) et « grand moins grand » ($5-3=2$). Mais prends $a=2$ et $b=3$ : ils respectent l'énoncé et $a-b=-1$, qui est en dehors de ton encadrement. Pour que $a-b$ soit le plus PETIT possible, il faut $a$ petit ET $b$ GRAND.` },
      { texte: String.raw`$-1\leq a-b\leq2$`, pourquoi: String.raw`Ta borne du bas est juste ($2-3=-1$). Mais en haut, prends $a=5$ et $b=1$ : $a-b=4$, plus grand que 2. Pour que $a-b$ soit le plus GRAND possible, il faut $a$ grand ET $b$ petit.` },
    ],
    explication: String.raw`Soustraire $b$, c'est ajouter $-b$. On encadre d'abord $-b$ : en multipliant $1\leq b\leq3$ par $-1$, le sens s'inverse, donc $-3\leq-b\leq-1$. On additionne ensuite membre à membre avec $2\leq a\leq5$ : $2+(-3)\leq a-b\leq5+(-1)$. Donc $-1\leq a-b\leq4$, et les deux bornes sont atteintes ($a=2,b=3$ et $a=5,b=1$).`,
  },
  {
    id: "ex-ir-3", notion: "inegalites-reels", type: "valeur", piege: true, cible: "majorer-quotient",
    enonce: String.raw`Pour $x\in[1\,;4]$, quel est le plus petit majorant de $\dfrac{3}{x+2}$ ?`,
    reponse: 1, tolerance: 0.001,
    pieges: [{ valeur: 0.5, erreur: "majorer-quotient" }],
    explication: String.raw`Pour majorer un quotient de nombres positifs, on MINORE son dénominateur : $x+2\geq3$, donc $\frac{3}{x+2}\leq1$, valeur atteinte en $x=1$.`,
  },
  // ---------------------------------------------------------------- limites-formelles
  {
    id: "ex-lf-1", notion: "limites-formelles", type: "valeur",
    enonce: String.raw`Soit $u_n=\dfrac1n$ pour $n\geq1$, et $\varepsilon=0{,}01$. Quel est le plus petit entier $N$ tel que, pour tout $n\geq N$, $|u_n-0|<\varepsilon$ ?`,
    reponse: 101, tolerance: 0.001,
    explication: String.raw`$\frac1n<0{,}01$ équivaut à $n>100$ : le plus petit rang est $N=101$ (pour $n=100$, $\frac1n=0{,}01$, ce n'est pas strictement moins).`,
  },
  {
    id: "ex-lf-2", notion: "limites-formelles", type: "qcm", piege: true, cible: "rapprocher-converger",
    enonce: String.raw`La suite $u_n=1+\dfrac1n$ ($n\geq1$) est décroissante : elle se rapproche de plus en plus de 0. Tend-elle vers 0 ?`,
    choix: [
      { texte: String.raw`Non : $|u_n-0|>1$ pour tout $n$ ; elle tend vers 1`, juste: true },
      { texte: "Oui, puisque sa distance à 0 diminue à chaque rang", erreur: "rapprocher-converger" },
      { texte: "Oui, car elle est décroissante et positive" },
    ],
    explication: String.raw`Tendre vers 0, c'est finir aussi près de 0 qu'on veut. Avec $\varepsilon=\frac12$, aucun terme n'est à moins de $\frac12$ de 0. Elle tend vers 1.`,
  },
  // ---------------------------------------------------------------- continuite
  {
    id: "ex-ct-1", notion: "continuite", type: "qcm",
    enonce: String.raw`Soit $f(x)=x^3+x-1$ sur $[0\,;1]$. Que permet d'affirmer le théorème des valeurs intermédiaires ?`,
    choix: [
      { texte: String.raw`$f$ s'annule au moins une fois sur $[0\,;1]$`, juste: true },
      { texte: String.raw`$f$ ne s'annule pas sur $[0\,;1]$` },
      { texte: String.raw`$f$ s'annule en $x=\frac12$` },
    ],
    explication: String.raw`$f$ est continue (polynôme), $f(0)=-1<0$ et $f(1)=1>0$ : il existe $c\in[0\,;1]$ tel que $f(c)=0$. Le TVI ne dit pas où : $f\left(\frac12\right)=-\frac38\neq0$.`,
  },
  {
    id: "ex-ct-2", notion: "continuite", type: "qcm", piege: true, cible: "tvi-sans-continuite",
    enonce: String.raw`Soit $f(x)=\dfrac{1}{x-2}$. On a $f(0)=-\frac12<0$ et $f(3)=1>0$. Que conclure sur $[0\,;3]$ ?`,
    choix: [
      { texte: String.raw`Le TVI ne s'applique pas : $f$ n'est pas définie en 2, et elle ne s'annule d'ailleurs jamais`, juste: true },
      { texte: String.raw`$f$ s'annule au moins une fois sur $[0\,;3]$`, erreur: "tvi-sans-continuite" },
      { texte: String.raw`$f$ s'annule en $x=2$` },
    ],
    explication: String.raw`Le TVI exige la continuité sur tout l'intervalle. Ici la courbe est coupée en $x=2$, et $\frac{1}{x-2}$ n'est jamais nul.`,
  },
  // ---------------------------------------------------------------- dl
  {
    id: "ex-dl-1", notion: "dl", type: "valeur",
    enonce: String.raw`Calcule $\lim\limits_{x\to0}\dfrac{e^x-1-x}{x^2}$.`,
    reponse: 0.5, tolerance: 0.001,
    explication: String.raw`$e^x=1+x+\frac{x^2}2+o(x^2)$, donc $\frac{e^x-1-x}{x^2}=\frac12+o(1)\to\frac12$.`,
  },
  {
    id: "ex-dl-2", notion: "dl", type: "valeur", piege: true, cible: "petit-o-annule",
    enonce: String.raw`Calcule $\lim\limits_{x\to0}\dfrac{\ln(1+x)-\sin x}{x^2}$.`,
    reponse: -0.5, tolerance: 0.001,
    pieges: [{ valeur: 0, erreur: "petit-o-annule" }],
    explication: String.raw`À l'ordre 1, $\big(x+o(x)\big)-\big(x+o(x)\big)=o(x)$, pas 0 : on ne peut rien conclure. À l'ordre 2, $\ln(1+x)=x-\frac{x^2}2+o(x^2)$ et $\sin x=x+o(x^2)$, donc le quotient tend vers $-\frac12$.`,
  },
  // ---------------------------------------------------------------- ipp
  {
    id: "ex-ip-1", notion: "ipp", type: "valeur",
    enonce: String.raw`Calcule $\displaystyle\int_1^e\ln x\,dx$ (par parties, avec $u=\ln x$ et $v'=1$).`,
    reponse: 1, tolerance: 0.005,
    pieges: [{ valeur: 4.436564, erreur: "ipp-signe" }],
    explication: String.raw`$\displaystyle\int_1^e\ln x\,dx=\big[x\ln x\big]_1^e-\int_1^e x\cdot\frac1x\,dx=e-(e-1)=1$.`,
  },
  {
    id: "ex-ip-2", notion: "ipp", type: "valeur", piege: true, cible: "ipp-signe",
    enonce: String.raw`Calcule $\displaystyle\int_0^1xe^x\,dx$.`,
    reponse: 1, tolerance: 0.005,
    pieges: [{ valeur: 4.436564, erreur: "ipp-signe" }, { valeur: 1.359141, erreur: "primitive-produit" }],
    explication: String.raw`Par parties avec $u=x$ et $v'=e^x$ : $\big[xe^x\big]_0^1-\displaystyle\int_0^1e^x\,dx=e-(e-1)=1$. Avec un $+$ au lieu du $-$, on trouverait $2e-1\approx4{,}44$.`,
  },
  {
    id: "ex-ip-3", notion: "ipp", type: "qcm", piege: true, cible: "primitive-produit",
    enonce: String.raw`Une primitive de $x\cos x$ sur $\mathbb{R}$ est :`,
    choix: [
      { texte: String.raw`$x\sin x+\cos x$`, juste: true },
      { texte: String.raw`$\frac{x^2}{2}\sin x$`, erreur: "primitive-produit" },
      { texte: String.raw`$x\sin x-\cos x$`, erreur: "ipp-signe" },
    ],
    explication: String.raw`Par parties : $\displaystyle\int x\cos x\,dx=x\sin x-\int\sin x\,dx=x\sin x+\cos x$. Vérifie en dérivant : $\sin x+x\cos x-\sin x=x\cos x$.`,
  },
  // ---------------------------------------------------------------- equa-diff
  {
    id: "ex-ed-1", notion: "equa-diff", type: "valeur",
    enonce: String.raw`Soit $y$ la solution de $y'=-2y$ telle que $y(0)=5$. Calcule $y(\ln2)$.`,
    reponse: 1.25, tolerance: 0.001,
    explication: String.raw`$y(x)=5e^{-2x}$, donc $y(\ln2)=5e^{-2\ln2}=\frac54$.`,
  },
  {
    id: "ex-ed-2", notion: "equa-diff", type: "valeur", piege: true, cible: "equa-diff-constante",
    enonce: String.raw`Soit $y$ la solution de $y'=-2y+6$ telle que $y(0)=1$. Que vaut $\lim\limits_{x\to+\infty}y(x)$ ?`,
    reponse: 3, tolerance: 0.001,
    pieges: [{ valeur: 6, erreur: "equa-diff-constante" }],
    explication: String.raw`La solution constante vérifie $0=-2y+6$, soit $y=3$ : $y(x)=Ce^{-2x}+3$, et $y(0)=1$ donne $C=-2$. Comme $e^{-2x}\to0$, la limite vaut 3.`,
  },
  // ---------------------------------------------------------------- complexes
  {
    id: "ex-cx-1", notion: "complexes", type: "valeur",
    enonce: String.raw`Quelle est la partie réelle de $(2+3i)(1-i)$ ?`,
    reponse: 5, tolerance: 0.001,
    explication: String.raw`$(2+3i)(1-i)=2-2i+3i-3i^2=2+i+3=5+i$, car $i^2=-1$.`,
  },
  {
    id: "ex-cx-2", notion: "complexes", type: "valeur", piege: true, cible: "module-somme",
    enonce: String.raw`Soit $z=3$ et $z'=4i$. Calcule $|z+z'|$.`,
    reponse: 5, tolerance: 0.001,
    pieges: [{ valeur: 7, erreur: "module-somme" }],
    explication: String.raw`$|3+4i|=\sqrt{3^2+4^2}=5$. Le module est une distance : $|z+z'|\leq|z|+|z'|=7$, sans égalité en général.`,
  },
  {
    id: "ex-cx-3", notion: "complexes", type: "qcm", piege: true, cible: "inverse-complexe",
    enonce: String.raw`Quelle est la forme algébrique de $\dfrac{1}{2+i}$ ?`,
    choix: [
      { texte: String.raw`$\frac25-\frac15i$`, juste: true },
      { texte: String.raw`$\frac12-i$`, erreur: "inverse-complexe" },
      { texte: String.raw`$\frac23-\frac13i$` },
    ],
    explication: String.raw`On multiplie par le conjugué : $\frac{2-i}{(2+i)(2-i)}=\frac{2-i}{5}$. On ne coupe pas l'inverse d'une somme : $\frac{1}{2+i}\neq\frac12+\frac1i$.`,
  },
  // ---------------------------------------------------------------- systemes
  {
    id: "ex-sy-1", notion: "systemes", type: "valeur",
    enonce: String.raw`Résous $\begin{cases}2x+y=7\\x-y=2\end{cases}$ et donne la valeur de $x$.`,
    reponse: 3, tolerance: 0.001,
    explication: String.raw`$L_1+L_2$ donne $3x=9$, donc $x=3$, puis $y=1$. Vérifie : $6+1=7$ et $3-1=2$.`,
  },
  {
    id: "ex-sy-2", notion: "systemes", type: "qcm", piege: true, cible: "systeme-combinaison",
    enonce: String.raw`Quel système est équivalent à $\begin{cases}x+2y=5\\x-y=2\end{cases}$ ?`,
    choix: [
      { texte: String.raw`$\begin{cases}x+2y=5\\-3y=-3\end{cases}$`, juste: true },
      { texte: String.raw`$\begin{cases}3y=3\\-3y=-3\end{cases}$`, erreur: "systeme-combinaison" },
      { texte: String.raw`$\begin{cases}x+2y=5\\3y=-3\end{cases}$` },
    ],
    explication: String.raw`On garde $L_1$ et on remplace $L_2$ par $L_2-L_1$. Remplacer les deux lignes par $L_1-L_2$ et $L_2-L_1$ fait perdre $x$ : ces deux équations disent la même chose. Ici $y=1$ et $x=3$.`,
  },
];

import { EX_L1_LILLE } from "./exercices-l1.js";
export const EXERCICES = [...EX_SECONDE, ...EX_PREMIERE, ...EX_TERMINALE, ...EX_L1, ...EX_L1_LILLE.map((x) => (x.type === "valeur" && x.tolerance == null ? { ...x, tolerance: 0.001 } : x))];
