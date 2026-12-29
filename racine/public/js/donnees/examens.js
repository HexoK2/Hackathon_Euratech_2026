// Examens blancs du S1 (Analyse 1 et Algèbre 1), sur le modèle d'un partiel de 2 h noté sur 20.
// Un sujet = 4 exercices de 5 points, un par chapitre du cours. Chaque exercice existe en 3 niveaux :
// 1 Fondamentaux (les questions de cours et calculs qu'on ne doit pas rater), 2 Partiel (niveau d'un vrai sujet),
// 3 Exigeant (les questions qui font la différence). Le niveau de chaque exercice s'adapte à ta maîtrise du chapitre.
//
// Types de questions :
// - "valeur" : réponse numérique ou expression (sqrt(2), pi/4…) ; `verif` = calcul sympy refait par outils/verifier-maths.py ;
// - "qcm" : une seule bonne réponse ; `verif` (si présent) = affirmation que sympy doit trouver vraie ;
// - "redaction" : preuve à rédiger sur papier, puis auto-évaluée avec le barème `criteres` et le corrigé.

export const EPREUVES = [
  { id: "analyse", titre: "Analyse 1", duree: 45, chapitres: ["an-1", "an-2", "an-3", "an-4"] },
  { id: "algebre", titre: "Algèbre 1", duree: 45, chapitres: ["al-1", "al-2", "al-3", "al-4"] },
];

export const NIVEAUX_EXAMEN = {
  1: { nom: "Fondamentaux", phrase: "Les questions de cours et les calculs qu'on ne doit pas rater" },
  2: { nom: "Partiel", phrase: "Le niveau d'un vrai sujet de partiel" },
  3: { nom: "Exigeant", phrase: "Les questions qui font la différence" },
};

import { PARTIELS, pointsExercice } from "./partiels.js";
export { PARTIELS };

const V = "valeur", Q = "qcm", R = "redaction";

export const BLOCS = [
  // ================================================================ ANALYSE · Ch. I Nombres réels
  {
    id: "an-1-n1", chapitre: "an-1", niveau: 1, titre: "Nombres réels",
    questions: [
      { id: "q1", type: V, notion: "partie-entiere", points: 1.5, enonce: String.raw`Calcule $E(-3{,}7)+E(3{,}7)$, où $E$ désigne la partie entière.`,
        reponse: -1, verif: "floor(Rational(-37,10))+floor(Rational(37,10))", pieges: [{ valeur: 0, erreur: "partie-entiere-negatif" }],
        corrige: String.raw`$E(3{,}7)=3$ et $E(-3{,}7)=-4$ car $-4\leq-3{,}7<-3$. Somme : $-1$.` },
      { id: "q2", type: Q, notion: "valeur-absolue", points: 1.5, enonce: String.raw`L'ensemble des réels $x$ tels que $|x-2|<3$ est :`,
        choix: [
          { texte: String.raw`$]-1\,;5[$`, juste: true },
          { texte: String.raw`$]-\infty\,;5[$` },
          { texte: String.raw`$]-5\,;1[$`, erreur: "distance-signe" },
          { texte: String.raw`$]-1\,;5]$` },
        ],
        corrige: String.raw`$|x-2|<3$ : la distance de $x$ à $2$ est $<3$, donc $-3<x-2<3$, soit $-1<x<5$.` },
      { id: "q3", type: R, notion: "bornes", points: 2, enonce: String.raw`Soit $A=\left\{2-\frac1n,\ n\in\mathbb{N}^*\right\}$. Montre que $A$ admet une borne supérieure, détermine-la, et dis si $A$ a un plus grand élément.`,
        criteres: [
          { texte: String.raw`$A$ est non vide et majoré par 2 (car $\frac1n>0$), donc $\sup A$ existe`, points: 0.5 },
          { texte: String.raw`Pour tout $\varepsilon>0$, il existe $n>\frac1\varepsilon$, et alors $2-\frac1n>2-\varepsilon$ : donc $\sup A=2$`, points: 1 },
          { texte: String.raw`$2\notin A$ (car $\frac1n\neq0$) : $A$ n'a pas de plus grand élément`, points: 0.5 },
        ],
        corrige: String.raw`$A\neq\varnothing$ et $2-\frac1n<2$ : 2 majore $A$. Soit $\varepsilon>0$ ; on prend un entier $n>\frac1\varepsilon$, alors $\frac1n<\varepsilon$ et $2-\frac1n>2-\varepsilon$ : aucun $M<2$ ne majore $A$. Donc $\sup A=2$. Comme $2-\frac1n=2$ est impossible, $2\notin A$ : pas de maximum.` },
    ],
  },
  {
    id: "an-1-n2", chapitre: "an-1", niveau: 2, titre: "Nombres réels",
    questions: [
      { id: "q1", type: V, notion: "valeur-absolue", points: 1, enonce: String.raw`Résous dans $\mathbb{R}$ l'équation $|2x-1|=x+4$, puis donne la somme de ses solutions.`,
        reponse: 4, verif: "sum(solve(Abs(2*y-1)-(y+4), y))",
        corrige: String.raw`Il faut $x+4\geq0$. Cas $2x-1=x+4$ : $x=5$. Cas $2x-1=-(x+4)$ : $x=-1$. Les deux vérifient $x\geq-4$. Somme : $4$.` },
      { id: "q2", type: R, notion: "inegalites-reels", points: 2, enonce: String.raw`Montre que pour tous réels $a$ et $b$ : $\big||a|-|b|\big|\leq|a-b|$.`,
        criteres: [
          { texte: String.raw`Inégalité triangulaire sur $a=(a-b)+b$ : $|a|\leq|a-b|+|b|$, donc $|a|-|b|\leq|a-b|$`, points: 0.75 },
          { texte: String.raw`Même chose en échangeant $a$ et $b$ : $|b|-|a|\leq|a-b|$`, points: 0.75 },
          { texte: String.raw`Conclusion : $-|a-b|\leq|a|-|b|\leq|a-b|$, c'est-à-dire l'inégalité demandée`, points: 0.5 },
        ],
        corrige: String.raw`$|a|=|(a-b)+b|\leq|a-b|+|b|$ donne $|a|-|b|\leq|a-b|$. En échangeant les rôles, $|b|-|a|\leq|b-a|=|a-b|$. Donc $|a|-|b|$ est compris entre $-|a-b|$ et $|a-b|$ : $\big||a|-|b|\big|\leq|a-b|$.` },
      { id: "q3", type: Q, notion: "partie-entiere", points: 1, enonce: String.raw`Pour tout réel $x$, que peut valoir $E(2x)-2E(x)$ ?`,
        choix: [
          { texte: String.raw`$0$ ou $1$`, juste: true },
          { texte: String.raw`toujours $0$` },
          { texte: String.raw`$0$, $1$ ou $2$` },
          { texte: String.raw`$-1$, $0$ ou $1$` },
        ],
        verif: "floor(2*Rational(3,4))-2*floor(Rational(3,4)) == 1",
        corrige: String.raw`Avec $n=E(x)$ : $2n\leq2x<2n+2$, donc $E(2x)\in\{2n,2n+1\}$. Exemples : $x=0{,}25$ donne $0$ ; $x=0{,}75$ donne $1$.` },
      { id: "q4", type: V, notion: "racines-n", points: 1, enonce: String.raw`Calcule $32^{\frac35}\times4^{-\frac12}$.`,
        reponse: 4, verif: "Integer(32)**Rational(3,5)*Integer(4)**Rational(-1,2)", pieges: [{ valeur: -16, erreur: "puissance-rationnelle" }],
        corrige: String.raw`$32^{\frac35}=(\sqrt[5]{32})^3=2^3=8$ et $4^{-\frac12}=\frac1{\sqrt4}=\frac12$. Produit : $4$.` },
    ],
  },
  {
    id: "an-1-n3", chapitre: "an-1", niveau: 3, titre: "Nombres réels",
    questions: [
      { id: "q1", type: R, notion: "bornes", points: 3, enonce: String.raw`Soit $A=\left\{\frac1n-\frac1m,\ (n,m)\in(\mathbb{N}^*)^2\right\}$. Détermine $\sup A$ et $\inf A$ en justifiant. Ces bornes sont-elles atteintes ?`,
        criteres: [
          { texte: String.raw`$\frac1n\leq1$ et $\frac1m>0$ donnent $\frac1n-\frac1m<1$ : 1 majore $A$`, points: 0.5 },
          { texte: String.raw`Avec $n=1$ et $m$ grand, $1-\frac1m$ dépasse $1-\varepsilon$ : $\sup A=1$ (caractérisation avec $\varepsilon$)`, points: 1 },
          { texte: String.raw`Par symétrie (échanger $n$ et $m$), $\inf A=-1$`, points: 0.75 },
          { texte: String.raw`Ni 1 ni $-1$ n'est atteint (il faudrait $\frac1m=0$ ou $\frac1n=0$)`, points: 0.75 },
        ],
        corrige: String.raw`Pour tous $n,m\geq1$ : $0<\frac1n\leq1$ et $0<\frac1m\leq1$, donc $-1<\frac1n-\frac1m<1$. Soit $\varepsilon>0$ et $m>\frac1\varepsilon$ : $1-\frac1m\in A$ et $1-\frac1m>1-\varepsilon$, donc $\sup A=1$. L'élément $-\left(1-\frac1m\right)=\frac1m-1$ est aussi dans $A$, donc $\inf A=-1$. L'égalité $\frac1n-\frac1m=1$ demanderait $\frac1m=0$ : impossible. Pas de max ni de min.` },
      { id: "q2", type: V, notion: "inegalites-reels", points: 1, enonce: String.raw`Détermine $\inf\left\{x+\frac1x,\ x>0\right\}$.`,
        reponse: 2, verif: "minimum(x+1/x, x, Interval.open(0, oo))",
        corrige: String.raw`$x+\frac1x-2=\frac{(x-1)^2}{x}\geq0$ pour $x>0$, avec égalité en $x=1$ : l'inf vaut 2, et c'est même un minimum.` },
      { id: "q3", type: Q, notion: "quantificateurs", points: 1, enonce: String.raw`Quelle est la négation de « $M$ est un majorant de $A$ », c'est-à-dire de $\forall a\in A,\ a\leq M$ ?`,
        choix: [
          { texte: String.raw`$\exists a\in A,\ a>M$`, juste: true },
          { texte: String.raw`$\forall a\in A,\ a>M$`, erreur: "negation-quantificateur" },
          { texte: String.raw`$\exists a\in A,\ a\geq M$` },
        ],
        corrige: String.raw`On échange $\forall$ et $\exists$ et on nie la propriété : le contraire de $a\leq M$ est $a>M$.` },
    ],
  },

  // ================================================================ ANALYSE · Ch. II Suites
  {
    id: "an-2-n1", chapitre: "an-2", niveau: 1, titre: "Suites réelles",
    questions: [
      { id: "q1", type: V, notion: "suites-limites", points: 1.5, enonce: String.raw`Calcule $\lim\limits_{n\to+\infty}\dfrac{3n^2-n+1}{2n^2+5}$.`,
        reponse: 1.5, affiche: String.raw`$\frac32$`, verif: "limit((3*n**2-n+1)/(2*n**2+5), n, oo)",
        corrige: String.raw`On factorise par $n^2$ : $\frac{3-\frac1n+\frac1{n^2}}{2+\frac5{n^2}}\to\frac32$.` },
      { id: "q2", type: V, notion: "suites-limites", points: 1.5, enonce: String.raw`Calcule $\lim\limits_{n\to+\infty}\dfrac{2^n+3^n}{3^n}$.`,
        reponse: 1, verif: "limit((2**n+3**n)/3**n, n, oo)",
        corrige: String.raw`$\frac{2^n+3^n}{3^n}=\left(\frac23\right)^n+1$ et $\left(\frac23\right)^n\to0$ car $0<\frac23<1$. Limite : 1.` },
      { id: "q3", type: Q, notion: "suites-theoremes", points: 2, enonce: String.raw`Soit $u_n=(-1)^n+\frac1n$ pour $n\geq1$. Que peut-on dire ?`,
        choix: [
          { texte: String.raw`$(u_n)$ diverge : $u_{2n}\to1$ et $u_{2n+1}\to-1$`, juste: true },
          { texte: String.raw`$(u_n)$ converge vers 1, car $u_{2n}\to1$`, erreur: "sous-suite" },
          { texte: String.raw`$(u_n)$ converge vers 0, car $\frac1n\to0$` },
          { texte: String.raw`$(u_n)$ tend vers $+\infty$` },
        ],
        corrige: String.raw`Deux suites extraites ont des limites différentes ($1$ et $-1$) : la suite ne peut pas converger.` },
    ],
  },
  {
    id: "an-2-n2", chapitre: "an-2", niveau: 2, titre: "Suites réelles",
    questions: [
      { id: "q1", type: V, notion: "suites-limites", points: 1, enonce: String.raw`Calcule $\lim\limits_{n\to+\infty}n\left(\sqrt{n^2+1}-n\right)$.`,
        reponse: 0.5, affiche: String.raw`$\frac12$`, verif: "limit(n*(sqrt(n**2+1)-n), n, oo)", pieges: [{ valeur: 0, erreur: "zero-fois-infini" }],
        corrige: String.raw`Quantité conjuguée : $\sqrt{n^2+1}-n=\frac{1}{\sqrt{n^2+1}+n}$, donc $n\left(\sqrt{n^2+1}-n\right)=\frac{n}{\sqrt{n^2+1}+n}=\frac{1}{\sqrt{1+\frac1{n^2}}+1}\to\frac12$.` },
      { id: "q2", type: V, notion: "suites-limites", points: 1, enonce: String.raw`Calcule $\lim\limits_{n\to+\infty}\left(1+\frac2n\right)^n$ (tu peux écrire e^2).`,
        reponse: 7.389056, tolerance: 0.01, affiche: String.raw`$e^2$`, verif: "limit((1+2/n)**n, n, oo)",
        corrige: String.raw`$\left(1+\frac2n\right)^n=e^{n\ln\left(1+\frac2n\right)}$ et $n\ln\left(1+\frac2n\right)=2\times\frac{\ln(1+h)}{h}$ avec $h=\frac2n\to0$ : tend vers 2. Limite $e^2$. Attention : « $1^\infty$ » est une forme indéterminée, pas 1.` },
      { id: "q3", type: R, notion: "suites-theoremes", points: 3, enonce: String.raw`Pour $n\geq1$, on pose $u_n=\displaystyle\sum_{k=1}^n\frac1{k^2}$ et $v_n=u_n+\frac1n$. Montre que $(u_n)$ et $(v_n)$ sont adjacentes. Que peut-on en conclure ?`,
        criteres: [
          { texte: String.raw`$u_{n+1}-u_n=\frac1{(n+1)^2}>0$ : $(u_n)$ est croissante`, points: 0.75 },
          { texte: String.raw`$v_{n+1}-v_n=\frac1{(n+1)^2}+\frac1{n+1}-\frac1n=-\frac{1}{n(n+1)^2}<0$ : $(v_n)$ est décroissante (calcul détaillé)`, points: 1.25 },
          { texte: String.raw`$v_n-u_n=\frac1n\to0$`, points: 0.5 },
          { texte: String.raw`Conclusion : suites adjacentes, donc elles convergent vers la même limite`, points: 0.5 },
        ],
        corrige: String.raw`$u_{n+1}-u_n=\frac1{(n+1)^2}>0$. Ensuite $v_{n+1}-v_n=\frac1{(n+1)^2}+\frac1{n+1}-\frac1n=\frac1{(n+1)^2}-\frac1{n(n+1)}=\frac{n-(n+1)}{n(n+1)^2}=-\frac1{n(n+1)^2}<0$. Enfin $v_n-u_n=\frac1n\to0$. Les suites sont adjacentes : elles convergent vers une même limite $\ell$, avec $u_n\leq\ell\leq v_n$.` },
    ],
  },
  {
    id: "an-2-n3", chapitre: "an-2", niveau: 3, titre: "Suites réelles",
    questions: [
      { id: "q1", type: R, notion: "suites-recurrentes", points: 3, enonce: String.raw`Soit $u_0=0$ et $u_{n+1}=\dfrac{u_n^2+2}{3}$. Montre que $0\leq u_n\leq1$ pour tout $n$, que $(u_n)$ est croissante, puis qu'elle converge et détermine sa limite.`,
        criteres: [
          { texte: String.raw`Récurrence : si $0\leq u_n\leq1$, alors $\frac23\leq u_{n+1}\leq1$ (initialisation comprise)`, points: 1 },
          { texte: String.raw`$u_{n+1}-u_n=\frac{u_n^2-3u_n+2}{3}=\frac{(u_n-1)(u_n-2)}{3}\geq0$ car $u_n\leq1$ : croissante`, points: 1 },
          { texte: String.raw`Croissante et majorée : elle converge (théorème de la limite monotone)`, points: 0.5 },
          { texte: String.raw`$f$ continue, donc $\ell=f(\ell)$ : $\ell\in\{1,2\}$, et $\ell\leq1$ donne $\ell=1$`, points: 0.5 },
        ],
        corrige: String.raw`$u_0=0\in[0\,;1]$. Si $0\leq u_n\leq1$, alors $0\leq u_n^2\leq1$ et $\frac23\leq u_{n+1}\leq1$. Puis $u_{n+1}-u_n=\frac{(u_n-1)(u_n-2)}{3}$ : produit de deux négatifs, donc $\geq0$. Croissante et majorée par 1, la suite converge vers $\ell$ ; comme $f(x)=\frac{x^2+2}3$ est continue, $\ell=\frac{\ell^2+2}{3}$, soit $(\ell-1)(\ell-2)=0$. Avec $\ell\leq1$ : $\ell=1$.` },
      { id: "q2", type: V, notion: "suites-recurrentes", points: 1, enonce: String.raw`Avec la même suite, que vaut $\lim u_n$ ?`,
        reponse: 1, verif: "min(solve(x**2-3*x+2, x))", pieges: [{ valeur: 2, erreur: "point-fixe-convergence" }],
        corrige: String.raw`Les points fixes sont 1 et 2, mais la suite reste dans $[0\,;1]$ : la limite est 1. Le point fixe 2 n'est jamais approché.` },
      { id: "q3", type: V, notion: "limites-formelles", points: 1, enonce: String.raw`Soit $u_n=\frac1{n^2}$ et $\varepsilon=10^{-3}$. Quel est le plus petit entier $N$ tel que pour tout $n\geq N$, $|u_n|<\varepsilon$ ?`,
        reponse: 32, verif: "ceiling(sqrt(1000))",
        corrige: String.raw`$\frac1{n^2}<10^{-3}\iff n^2>1000\iff n\geq32$, car $31^2=961$ et $32^2=1024$.` },
    ],
  },

  // ================================================================ ANALYSE · Ch. III Fonctions
  {
    id: "an-3-n1", chapitre: "an-3", niveau: 1, titre: "Limites, continuité, dérivabilité",
    questions: [
      { id: "q1", type: V, notion: "limites-fonctions", points: 1.5, enonce: String.raw`Calcule $\lim\limits_{x\to0}\dfrac{\sin(5x)}{2x}$.`,
        reponse: 2.5, affiche: String.raw`$\frac52$`, verif: "limit(sin(5*x)/(2*x), x, 0)", pieges: [{ valeur: 0.5, erreur: "chaine-oubli" }],
        corrige: String.raw`$\frac{\sin 5x}{2x}=\frac52\times\frac{\sin 5x}{5x}$ et $\frac{\sin X}{X}\to1$ quand $X\to0$ : limite $\frac52$.` },
      { id: "q2", type: V, notion: "limites-fonctions", points: 1.5, enonce: String.raw`Calcule $\lim\limits_{x\to0}\dfrac{1-\cos x}{x^2}$.`,
        reponse: 0.5, affiche: String.raw`$\frac12$`, verif: "limit((1-cos(x))/x**2, x, 0)",
        corrige: String.raw`$1-\cos x=2\sin^2\frac x2$, donc $\frac{1-\cos x}{x^2}=\frac12\left(\frac{\sin(x/2)}{x/2}\right)^2\to\frac12$.` },
      { id: "q3", type: Q, notion: "derivabilite", points: 2, enonce: String.raw`Soit $f(x)=x\sin\frac1x$ pour $x\neq0$ et $f(0)=0$. En 0, la fonction $f$ est :`,
        choix: [
          { texte: String.raw`continue mais pas dérivable`, juste: true },
          { texte: String.raw`dérivable, puisqu'elle est continue`, erreur: "continue-derivable" },
          { texte: String.raw`pas continue, car $\sin\frac1x$ n'a pas de limite en 0` },
        ],
        verif: "Eq(limit(x*sin(1/x), x, 0), 0)",
        corrige: String.raw`$|f(x)|\leq|x|\to0$ : $f$ est continue en 0. Mais le taux $\frac{f(h)-f(0)}{h}=\sin\frac1h$ n'a pas de limite : pas dérivable.` },
    ],
  },
  {
    id: "an-3-n2", chapitre: "an-3", niveau: 2, titre: "Limites, continuité, dérivabilité",
    questions: [
      { id: "q1", type: V, notion: "continuite", points: 1, enonce: String.raw`Soit $f(x)=\dfrac{\sqrt{x+1}-1}{x}$ sur $[-1\,;0[\,\cup\,]0\,;+\infty[$. Par quelle valeur faut-il poser $f(0)$ pour prolonger $f$ par continuité en 0 ?`,
        reponse: 0.5, affiche: String.raw`$\frac12$`, verif: "limit((sqrt(x+1)-1)/x, x, 0)",
        corrige: String.raw`Quantité conjuguée : $\frac{\sqrt{x+1}-1}{x}=\frac{1}{\sqrt{x+1}+1}\to\frac12$.` },
      { id: "q2", type: R, notion: "bijection", points: 2, enonce: String.raw`Montre que l'équation $x^3+x-1=0$ admet une unique solution dans $[0\,;1]$.`,
        criteres: [
          { texte: String.raw`$f(x)=x^3+x-1$ est continue sur $[0\,;1]$`, points: 0.5 },
          { texte: String.raw`$f(0)=-1<0$ et $f(1)=1>0$`, points: 0.5 },
          { texte: String.raw`TVI : il existe au moins une solution`, points: 0.5 },
          { texte: String.raw`$f'(x)=3x^2+1>0$ : $f$ strictement croissante, donc la solution est unique (théorème de la bijection)`, points: 0.5 },
        ],
        corrige: String.raw`$f$ est continue (polynôme) et strictement croissante sur $[0\,;1]$ car $f'(x)=3x^2+1>0$. Elle réalise une bijection de $[0\,;1]$ sur $[f(0)\,;f(1)]=[-1\,;1]$, qui contient 0 : une unique solution.` },
      { id: "q3", type: V, notion: "derivabilite", points: 1, enonce: String.raw`On applique le théorème des accroissements finis à $\ln$ sur $[1\,;e]$. Quelle est la valeur de $c$ obtenue ? (tu peux écrire e-1)`,
        reponse: 1.718282, tolerance: 0.002, affiche: String.raw`$e-1$`, verif: "solve(1/x - (log(E)-log(1))/(E-1), x)[0]",
        corrige: String.raw`$\ln e-\ln1=1=\frac1c(e-1)$, donc $c=e-1\approx1{,}718$, qui est bien dans $]1\,;e[$.` },
      { id: "q4", type: Q, notion: "derivabilite", points: 1, enonce: String.raw`Soit $g(x)=x|x|$. En 0 :`,
        choix: [
          { texte: String.raw`$g$ est dérivable et $g'(0)=0$`, juste: true },
          { texte: String.raw`$g$ n'est pas dérivable, car $|x|$ ne l'est pas` },
          { texte: String.raw`$g$ est dérivable et $g'(0)=1$` },
        ],
        verif: "Eq(limit(x*Abs(x)/x, x, 0), 0)",
        corrige: String.raw`Le taux $\frac{g(h)-g(0)}{h}=|h|\to0$. Un produit peut être dérivable même si un facteur ne l'est pas.` },
    ],
  },
  {
    id: "an-3-n3", chapitre: "an-3", niveau: 3, titre: "Limites, continuité, dérivabilité",
    questions: [
      { id: "q1", type: R, notion: "derivabilite", points: 3, enonce: String.raw`Soit $f(x)=x^2\sin\frac1x$ pour $x\neq0$, et $f(0)=0$. Montre que $f$ est dérivable sur $\mathbb{R}$, mais que $f'$ n'est pas continue en 0.`,
        criteres: [
          { texte: String.raw`Taux en 0 : $\frac{f(h)}{h}=h\sin\frac1h\to0$ (encadrement par $|h|$), donc $f'(0)=0$`, points: 1 },
          { texte: String.raw`Pour $x\neq0$ : $f'(x)=2x\sin\frac1x-\cos\frac1x$ (produit et composée)`, points: 1 },
          { texte: String.raw`$2x\sin\frac1x\to0$ mais $\cos\frac1x$ n'a pas de limite en 0 (suites $x_n=\frac1{2n\pi}$ et $\frac1{(2n+1)\pi}$) : $f'$ n'est pas continue en 0`, points: 1 },
        ],
        corrige: String.raw`$\left|\frac{f(h)-f(0)}{h}\right|=\left|h\sin\frac1h\right|\leq|h|\to0$ : $f'(0)=0$. Sur $\mathbb{R}^*$, $f'(x)=2x\sin\frac1x+x^2\cos\frac1x\times\left(-\frac1{x^2}\right)=2x\sin\frac1x-\cos\frac1x$. Avec $x_n=\frac1{2n\pi}$, $f'(x_n)\to-1$ ; avec $y_n=\frac1{(2n+1)\pi}$, $f'(y_n)\to1$. Pas de limite : $f'$ n'est pas continue en 0.` },
      { id: "q2", type: V, notion: "limites-fonctions", points: 1, enonce: String.raw`Calcule $\lim\limits_{x\to+\infty}x\left(e^{1/x}-1\right)$.`,
        reponse: 1, verif: "limit(x*(exp(1/x)-1), x, oo)", pieges: [{ valeur: 0, erreur: "zero-fois-infini" }],
        corrige: String.raw`Avec $h=\frac1x\to0^+$ : $x\left(e^{1/x}-1\right)=\frac{e^h-1}{h}\to\exp'(0)=1$.` },
      { id: "q3", type: V, notion: "derivabilite", points: 1, enonce: String.raw`$f(x)=x+e^x$ est une bijection de $\mathbb{R}$ sur $\mathbb{R}$, et $f(0)=1$. Calcule $(f^{-1})'(1)$.`,
        reponse: 0.5, affiche: String.raw`$\frac12$`, verif: "1/diff(x+exp(x), x).subs(x, 0)", pieges: [{ valeur: 0.268941, erreur: "derivee-reciproque" }],
        corrige: String.raw`$(f^{-1})'(1)=\frac{1}{f'\left(f^{-1}(1)\right)}=\frac{1}{f'(0)}=\frac1{1+e^0}=\frac12$.` },
    ],
  },

  // ================================================================ ANALYSE · Ch. IV Fonctions usuelles
  {
    id: "an-4-n1", chapitre: "an-4", niveau: 1, titre: "Fonctions usuelles",
    questions: [
      { id: "q1", type: V, notion: "fonctions-arc", points: 1, enonce: String.raw`Calcule $\arcsin\frac12+\arccos\frac12$ (tu peux écrire pi/2).`,
        reponse: 1.570796, tolerance: 0.002, affiche: String.raw`$\frac\pi2$`, verif: "asin(Rational(1,2))+acos(Rational(1,2))",
        corrige: String.raw`$\arcsin\frac12=\frac\pi6$ et $\arccos\frac12=\frac\pi3$ : somme $\frac\pi2$. C'est un cas de $\arcsin x+\arccos x=\frac\pi2$.` },
      { id: "q2", type: V, notion: "croissances-comparees", points: 1, enonce: String.raw`Calcule $\lim\limits_{x\to+\infty}\dfrac{(\ln x)^2}{x}$.`,
        reponse: 0, verif: "limit(log(x)**2/x, x, oo)",
        corrige: String.raw`Croissances comparées : toute puissance de $\ln x$ est négligeable devant $x$ en $+\infty$.` },
      { id: "q3", type: Q, notion: "fonctions-arc", points: 1, enonce: String.raw`Sur $]-1\,;1[$, la dérivée de $\arccos$ est :`,
        choix: [
          { texte: String.raw`$x\mapsto-\dfrac{1}{\sqrt{1-x^2}}$`, juste: true },
          { texte: String.raw`$x\mapsto\dfrac{1}{\sqrt{1-x^2}}$` },
          { texte: String.raw`$x\mapsto-\sin x$` },
          { texte: String.raw`$x\mapsto\dfrac{1}{1+x^2}$` },
        ],
        verif: "simplify(diff(acos(x), x) + 1/sqrt(1-x**2)) == 0",
        corrige: String.raw`$\arccos$ est décroissante, donc sa dérivée est négative : $-\frac1{\sqrt{1-x^2}}$.` },
      { id: "q4", type: V, notion: "logarithme", points: 2, enonce: String.raw`Résous $2^x=5^{x-1}$ (valeur approchée à $10^{-2}$ près, ou expression avec ln).`,
        reponse: 1.756471, tolerance: 0.01, affiche: String.raw`$\frac{\ln5}{\ln5-\ln2}$`, verif: "log(5)/(log(5)-log(2))",
        corrige: String.raw`On passe au ln : $x\ln2=(x-1)\ln5$, donc $x(\ln5-\ln2)=\ln5$ et $x=\frac{\ln5}{\ln5-\ln2}=\frac{\ln5}{\ln(5/2)}\approx1{,}76$.` },
    ],
  },
  {
    id: "an-4-n2", chapitre: "an-4", niveau: 2, titre: "Étude de fonction",
    questions: [
      { id: "q1", type: R, notion: "convexite", points: 3, enonce: String.raw`Étudie la fonction $f(x)=xe^{-x}$ sur $\mathbb{R}$ : dérivée, variations, limites en $\pm\infty$, convexité et point d'inflexion.`,
        criteres: [
          { texte: String.raw`$f'(x)=(1-x)e^{-x}$`, points: 0.75 },
          { texte: String.raw`$f$ croissante sur $]-\infty\,;1]$, décroissante sur $[1\,;+\infty[$, maximum $f(1)=\frac1e$`, points: 0.75 },
          { texte: String.raw`$\lim_{-\infty}f=-\infty$ et $\lim_{+\infty}f=0$ (croissances comparées)`, points: 0.75 },
          { texte: String.raw`$f''(x)=(x-2)e^{-x}$ : concave sur $]-\infty\,;2]$, convexe sur $[2\,;+\infty[$, inflexion en $x=2$`, points: 0.75 },
        ],
        corrige: String.raw`$f'(x)=e^{-x}-xe^{-x}=(1-x)e^{-x}$, du signe de $1-x$. En $-\infty$ : $x\to-\infty$ et $e^{-x}\to+\infty$, produit $-\infty$. En $+\infty$ : $\frac{x}{e^x}\to0$. Puis $f''(x)=-e^{-x}-(1-x)e^{-x}=(x-2)e^{-x}$, qui change de signe en 2 : inflexion au point $\left(2\,;\frac2{e^2}\right)$.` },
      { id: "q2", type: V, notion: "convexite", points: 1, enonce: String.raw`Quelle est la valeur maximale de $f(x)=xe^{-x}$ sur $\mathbb{R}$ ? (tu peux écrire 1/e)`,
        reponse: 0.367879, tolerance: 0.002, affiche: String.raw`$\frac1e$`, verif: "maximum(x*exp(-x), x, Reals)",
        corrige: String.raw`Le maximum est atteint en $x=1$ : $f(1)=e^{-1}=\frac1e\approx0{,}368$.` },
      { id: "q3", type: V, notion: "fonctions-arc", points: 1, enonce: String.raw`Calcule $\arctan2+\arctan\frac12$ (tu peux écrire pi/2).`,
        reponse: 1.570796, tolerance: 0.002, affiche: String.raw`$\frac\pi2$`, verif: "atan(2)+atan(Rational(1,2))",
        corrige: String.raw`Pour $x>0$, $\arctan x+\arctan\frac1x=\frac\pi2$.` },
    ],
  },
  {
    id: "an-4-n3", chapitre: "an-4", niveau: 3, titre: "Fonctions usuelles",
    questions: [
      { id: "q1", type: R, notion: "fonctions-arc", points: 3, enonce: String.raw`Montre que pour tout $x>0$, $\arctan x+\arctan\frac1x=\frac\pi2$.`,
        criteres: [
          { texte: String.raw`$g(x)=\arctan x+\arctan\frac1x$ est dérivable sur $]0\,;+\infty[$ et $g'(x)=\frac1{1+x^2}-\frac{1}{x^2}\cdot\frac{1}{1+\frac1{x^2}}=0$`, points: 1.5 },
          { texte: String.raw`$g'=0$ sur l'INTERVALLE $]0\,;+\infty[$, donc $g$ y est constante`, points: 0.75 },
          { texte: String.raw`$g(1)=\frac\pi4+\frac\pi4=\frac\pi2$`, points: 0.75 },
        ],
        corrige: String.raw`$g'(x)=\frac1{1+x^2}+\left(-\frac1{x^2}\right)\frac{1}{1+\frac1{x^2}}=\frac1{1+x^2}-\frac1{x^2+1}=0$. Sur un intervalle, dérivée nulle donne fonction constante, et $g(1)=2\arctan1=\frac\pi2$. Attention : sur $]-\infty\,;0[$, la constante vaut $-\frac\pi2$.` },
      { id: "q2", type: V, notion: "fonctions-arc", points: 1, enonce: String.raw`Calcule $\arctan(-3)+\arctan\left(-\frac13\right)$ (tu peux écrire -pi/2).`,
        reponse: -1.570796, tolerance: 0.002, affiche: String.raw`$-\frac\pi2$`, verif: "atan(-3)+atan(-Rational(1,3))",
        corrige: String.raw`$\arctan$ est impaire : la somme vaut $-\left(\arctan3+\arctan\frac13\right)=-\frac\pi2$.` },
      { id: "q3", type: V, notion: "convexite", points: 1, enonce: String.raw`Quel est le minimum de $x\mapsto x-\ln x$ sur $]0\,;+\infty[$ ?`,
        reponse: 1, verif: "minimum(x-log(x), x, Interval.open(0, oo))",
        corrige: String.raw`La dérivée $1-\frac1x$ s'annule en 1 en changeant de signe : minimum $1-\ln1=1$. On en déduit $\ln x\leq x-1$ (la courbe de $\ln$, concave, est sous sa tangente en 1).` },
    ],
  },

  // ================================================================ ALGÈBRE · Ch. I Langage
  {
    id: "al-1-n1", chapitre: "al-1", niveau: 1, titre: "Logique, ensembles, applications",
    questions: [
      { id: "q1", type: Q, notion: "quantificateurs", points: 1, enonce: String.raw`Quelle est la négation de $\forall x\in\mathbb{R},\ \exists y\in\mathbb{R},\ x<y$ ?`,
        choix: [
          { texte: String.raw`$\exists x\in\mathbb{R},\ \forall y\in\mathbb{R},\ x\geq y$`, juste: true },
          { texte: String.raw`$\forall x\in\mathbb{R},\ \exists y\in\mathbb{R},\ x\geq y$`, erreur: "negation-quantificateur" },
          { texte: String.raw`$\exists x\in\mathbb{R},\ \forall y\in\mathbb{R},\ x>y$` },
        ],
        corrige: String.raw`Chaque $\forall$ devient $\exists$ et inversement, puis on nie $x<y$ : $x\geq y$.` },
      { id: "q2", type: V, notion: "binome", points: 1, enonce: String.raw`Calcule $\dbinom83$.`,
        reponse: 56, verif: "binomial(8,3)",
        corrige: String.raw`$\binom83=\frac{8\times7\times6}{3\times2\times1}=56$.` },
      { id: "q3", type: V, notion: "cardinaux", points: 1, enonce: String.raw`Combien de parties possède un ensemble à 4 éléments ?`,
        reponse: 16, verif: "2**4", pieges: [{ valeur: 8, erreur: "parties-cardinal" }],
        corrige: String.raw`$|\mathcal{P}(E)|=2^{|E|}=2^4=16$.` },
      { id: "q4", type: Q, notion: "applications", points: 2, enonce: String.raw`L'application $f:\mathbb{R}\to\mathbb{R}$, $x\mapsto x^2+1$ est :`,
        choix: [
          { texte: String.raw`ni injective ni surjective`, juste: true },
          { texte: String.raw`surjective, car tout réel a une image`, erreur: "surjective-arrivee" },
          { texte: String.raw`injective, car $x_1=x_2$ entraîne $f(x_1)=f(x_2)$`, erreur: "injective-def" },
          { texte: String.raw`bijective` },
        ],
        verif: "Eq((-1)**2+1, 1**2+1)",
        corrige: String.raw`$f(-1)=f(1)=2$ : pas injective. $0$ n'a pas d'antécédent ($x^2+1\geq1$) : pas surjective.` },
    ],
  },
  {
    id: "al-1-n2", chapitre: "al-1", niveau: 2, titre: "Logique, ensembles, applications",
    questions: [
      { id: "q1", type: R, notion: "applications", points: 2, enonce: String.raw`Soit $f:\mathbb{R}\setminus\{1\}\to\mathbb{R}\setminus\{2\}$, $f(x)=\dfrac{2x+1}{x-1}$. Montre que $f$ est bijective et donne sa réciproque.`,
        criteres: [
          { texte: String.raw`Pour $y\neq2$, on résout $f(x)=y$ : $x(y-2)=y+1$, donc $x=\frac{y+1}{y-2}$`, points: 1 },
          { texte: String.raw`On vérifie que cette solution est bien dans $\mathbb{R}\setminus\{1\}$ ($\frac{y+1}{y-2}=1$ est impossible)`, points: 0.5 },
          { texte: String.raw`Une unique solution pour chaque $y$ : bijection, et $f^{-1}(y)=\frac{y+1}{y-2}$`, points: 0.5 },
        ],
        corrige: String.raw`Soit $y\neq2$. Pour $x\neq1$ : $\frac{2x+1}{x-1}=y\iff2x+1=yx-y\iff x(2-y)=-(y+1)\iff x=\frac{y+1}{y-2}$. Et $\frac{y+1}{y-2}=1$ donnerait $y+1=y-2$, impossible : on a bien $x\neq1$. Chaque $y$ a exactement un antécédent : $f$ est bijective et $f^{-1}(y)=\frac{y+1}{y-2}$.` },
      { id: "q2", type: V, notion: "applications", points: 1, enonce: String.raw`Avec la même application, calcule $f^{-1}(5)$.`,
        reponse: 2, verif: "solve((2*x+1)/(x-1)-5, x)[0]", pieges: [{ valeur: 0.363636, erreur: "reciproque-inverse" }],
        corrige: String.raw`$f^{-1}(5)=\frac{5+1}{5-2}=2$. Vérification : $f(2)=\frac51=5$. Ce n'est pas $\frac1{f(5)}=\frac4{11}$.` },
      { id: "q3", type: V, notion: "binome", points: 1, enonce: String.raw`Calcule $\displaystyle\sum_{k=0}^{10}\binom{10}{k}2^k$.`,
        reponse: 59049, verif: "summation(binomial(10,k)*2**k, (k,0,10))",
        corrige: String.raw`Binôme de Newton : $\sum_{k=0}^{10}\binom{10}k2^k1^{10-k}=(2+1)^{10}=3^{10}=59\,049$.` },
      { id: "q4", type: V, notion: "cardinaux", points: 1, enonce: String.raw`$A$ et $B$ sont deux ensembles finis avec $|A|=12$, $|B|=9$ et $|A\cap B|=4$. Que vaut $|A\cup B|$ ?`,
        reponse: 17, verif: "12+9-4", pieges: [{ valeur: 21, erreur: "union-cardinal" }],
        corrige: String.raw`$|A\cup B|=|A|+|B|-|A\cap B|=12+9-4=17$.` },
    ],
  },
  {
    id: "al-1-n3", chapitre: "al-1", niveau: 3, titre: "Logique, ensembles, applications",
    questions: [
      { id: "q1", type: R, notion: "applications", points: 2.5, enonce: String.raw`Soient $f:E\to F$ et $g:F\to G$. Montre que si $g\circ f$ est injective, alors $f$ est injective. Puis donne un exemple où $g\circ f$ est injective mais $g$ ne l'est pas.`,
        criteres: [
          { texte: String.raw`On part de $f(x_1)=f(x_2)$ (et non de $x_1=x_2$)`, points: 0.5 },
          { texte: String.raw`On applique $g$ : $(g\circ f)(x_1)=(g\circ f)(x_2)$, et l'injectivité de $g\circ f$ donne $x_1=x_2$`, points: 1.25 },
          { texte: String.raw`Contre-exemple correct, par exemple $f:\mathbb{R}_+\to\mathbb{R}$, $x\mapsto x$ et $g(x)=x^2$`, points: 0.75 },
        ],
        corrige: String.raw`Soient $x_1,x_2\in E$ avec $f(x_1)=f(x_2)$. Alors $g(f(x_1))=g(f(x_2))$, et comme $g\circ f$ est injective, $x_1=x_2$. Exemple : $f:[0\,;+\infty[\to\mathbb{R}$, $f(x)=x$, et $g:\mathbb{R}\to\mathbb{R}$, $g(x)=x^2$ : $g\circ f(x)=x^2$ est injective sur $[0\,;+\infty[$, mais $g(-1)=g(1)$.` },
      { id: "q2", type: R, notion: "ensembles", points: 1.5, enonce: String.raw`Montre que $A\cap(B\cup C)=(A\cap B)\cup(A\cap C)$.`,
        criteres: [
          { texte: String.raw`Inclusion $\subset$ : si $x\in A$ et ($x\in B$ ou $x\in C$), alors $x\in A\cap B$ ou $x\in A\cap C$`, points: 0.75 },
          { texte: String.raw`Inclusion $\supset$ : si $x\in A\cap B$ ou $x\in A\cap C$, alors $x\in A$ et $x\in B\cup C$`, points: 0.75 },
        ],
        corrige: String.raw`Par double inclusion. Soit $x\in A\cap(B\cup C)$ : $x\in A$, et $x\in B$ ou $x\in C$ ; dans le premier cas $x\in A\cap B$, dans le second $x\in A\cap C$. Réciproquement, si $x\in A\cap B$, alors $x\in A$ et $x\in B\subset B\cup C$ ; idem si $x\in A\cap C$.` },
      { id: "q3", type: V, notion: "cardinaux", points: 1, enonce: String.raw`Combien y a-t-il d'applications INJECTIVES de $\{1,2,3\}$ dans $\{1,2,3,4,5\}$ ?`,
        reponse: 60, verif: "5*4*3",
        corrige: String.raw`3 a 5 choix d'image, 2 en a 4 (distincte), 1 en a 3 : $5\times4\times3=60$. (Il y a $5^3=125$ applications en tout.)` },
    ],
  },

  // ================================================================ ALGÈBRE · Ch. II Complexes
  {
    id: "al-2-n1", chapitre: "al-2", niveau: 1, titre: "Nombres complexes",
    questions: [
      { id: "q1", type: V, notion: "complexes", points: 1, enonce: String.raw`Calcule $\left|\dfrac{3+4i}{1-i}\right|$ (tu peux écrire 5/sqrt(2)).`,
        reponse: 3.535534, tolerance: 0.002, affiche: String.raw`$\frac{5}{\sqrt2}$`, verif: "Abs((3+4*I)/(1-I))",
        corrige: String.raw`Le module d'un quotient est le quotient des modules : $\frac{|3+4i|}{|1-i|}=\frac{5}{\sqrt2}=\frac{5\sqrt2}{2}\approx3{,}54$.` },
      { id: "q2", type: Q, notion: "complexes-expo", points: 1.5, enonce: String.raw`La forme exponentielle de $z=-1+i\sqrt3$ est :`,
        choix: [
          { texte: String.raw`$2e^{\frac{2i\pi}{3}}$`, juste: true },
          { texte: String.raw`$2e^{-\frac{i\pi}{3}}$`, erreur: "argument-quadrant" },
          { texte: String.raw`$2e^{\frac{i\pi}{3}}$` },
          { texte: String.raw`$4e^{\frac{2i\pi}{3}}$`, erreur: "module-somme" },
        ],
        verif: "Eq(arg(-1+sqrt(3)*I), 2*pi/3) & Eq(Abs(-1+sqrt(3)*I), 2)",
        corrige: String.raw`$|z|=\sqrt{1+3}=2$, $\cos\theta=-\frac12$, $\sin\theta=\frac{\sqrt3}2$ : $\theta=\frac{2\pi}3$ (deuxième quadrant).` },
      { id: "q3", type: V, notion: "complexes-expo", points: 1.5, enonce: String.raw`Calcule la partie imaginaire de $(1+i)^{10}$.`,
        reponse: 32, verif: "im(expand((1+I)**10))",
        corrige: String.raw`$1+i=\sqrt2e^{i\pi/4}$, donc $(1+i)^{10}=2^5e^{10i\pi/4}=32e^{i\pi/2}\cdot e^{2i\pi}=32i$. Partie imaginaire : 32.` },
      { id: "q4", type: Q, notion: "complexes", points: 1, enonce: String.raw`Si $|z|=1$, alors $\dfrac1z$ est égal à :`,
        choix: [
          { texte: String.raw`$\bar z$`, juste: true },
          { texte: String.raw`$-z$` },
          { texte: String.raw`$z$` },
        ],
        verif: "simplify(1/exp(I*pi/5) - conjugate(exp(I*pi/5))) == 0",
        corrige: String.raw`$z\bar z=|z|^2=1$, donc $\frac1z=\bar z$.` },
    ],
  },
  {
    id: "al-2-n2", chapitre: "al-2", niveau: 2, titre: "Nombres complexes",
    questions: [
      { id: "q1", type: V, notion: "complexes-equations", points: 1.5, enonce: String.raw`Résous dans $\mathbb{C}$ : $z^2-3z+3-i=0$. Donne la partie réelle de la solution dont la partie imaginaire est positive.`,
        reponse: 2, verif: "[re(s) for s in solve(x**2-3*x+3-I, x) if N(im(s)) > 0][0]",
        corrige: String.raw`$\Delta=9-4(3-i)=-3+4i$. On cherche $\delta=a+ib$ avec $\delta^2=\Delta$ : $a^2-b^2=-3$, $2ab=4$, $a^2+b^2=|\Delta|=5$, d'où $\delta=1+2i$. Solutions $\frac{3\pm(1+2i)}2$ : $2+i$ et $1-i$. Réponse : 2.` },
      { id: "q2", type: R, notion: "complexes-expo", points: 2, enonce: String.raw`Linéarise $\cos^3x$ à l'aide des formules d'Euler.`,
        criteres: [
          { texte: String.raw`$\cos^3x=\left(\frac{e^{ix}+e^{-ix}}{2}\right)^3$`, points: 0.5 },
          { texte: String.raw`Binôme : $\frac18\left(e^{3ix}+3e^{ix}+3e^{-ix}+e^{-3ix}\right)$`, points: 0.75 },
          { texte: String.raw`Regroupement : $\cos^3x=\frac{\cos3x+3\cos x}{4}$`, points: 0.75 },
        ],
        verif: "simplify(cos(x)**3 - (cos(3*x)+3*cos(x))/4) == 0",
        corrige: String.raw`$\cos^3x=\frac18\left(e^{3ix}+3e^{ix}+3e^{-ix}+e^{-3ix}\right)=\frac18\left(2\cos3x+6\cos x\right)=\frac{\cos3x+3\cos x}{4}$.` },
      { id: "q3", type: V, notion: "complexes-equations", points: 1.5, enonce: String.raw`On cherche les racines cubiques de $8i$. Quelle est la partie imaginaire de celle dont la partie réelle est strictement positive ?`,
        reponse: 1, verif: "[im(s) for s in solve(x**3-8*I, x) if N(re(s)) > 0][0]",
        corrige: String.raw`$8i=8e^{i\pi/2}$ : les racines sont $2e^{i(\frac\pi6+\frac{2k\pi}3)}$, soit $\sqrt3+i$, $-\sqrt3+i$ et $-2i$. Celle de partie réelle positive est $\sqrt3+i$ : partie imaginaire 1.` },
    ],
  },
  {
    id: "al-2-n3", chapitre: "al-2", niveau: 3, titre: "Nombres complexes",
    questions: [
      { id: "q1", type: R, notion: "complexes-equations", points: 3, enonce: String.raw`Soit $n\geq2$ et $\omega=e^{\frac{2i\pi}n}$. Montre que $\displaystyle\sum_{k=0}^{n-1}\omega^k=0$.`,
        criteres: [
          { texte: String.raw`$\omega\neq1$ car $\frac{2\pi}n\in\,]0\,;2\pi[$ pour $n\geq2$`, points: 1 },
          { texte: String.raw`Somme géométrique : $\sum_{k=0}^{n-1}\omega^k=\frac{1-\omega^n}{1-\omega}$`, points: 1 },
          { texte: String.raw`$\omega^n=e^{2i\pi}=1$, donc la somme est nulle`, points: 1 },
        ],
        corrige: String.raw`Pour $n\geq2$, $0<\frac{2\pi}n<2\pi$ donc $\omega\neq1$ et la formule des sommes géométriques s'applique : $\sum_{k=0}^{n-1}\omega^k=\frac{1-\omega^n}{1-\omega}$. Or $\omega^n=e^{2i\pi}=1$ : la somme vaut 0. Les racines $n$-ièmes de l'unité ont pour somme 0.` },
      { id: "q2", type: V, notion: "complexes-expo", points: 1, enonce: String.raw`Calcule $\left|1+e^{i\pi/3}\right|$ (tu peux écrire sqrt(3)).`,
        reponse: 1.732051, tolerance: 0.002, affiche: String.raw`$\sqrt3$`, verif: "Abs(1+exp(I*pi/3))", pieges: [{ valeur: 2, erreur: "module-somme" }],
        corrige: String.raw`Angle moitié : $1+e^{i\theta}=e^{i\theta/2}\left(e^{-i\theta/2}+e^{i\theta/2}\right)=2\cos\frac\theta2\,e^{i\theta/2}$. Module $2\cos\frac\pi6=\sqrt3$.` },
      { id: "q3", type: V, notion: "complexes-equations", points: 1, enonce: String.raw`Combien de solutions de $z^5=1$ ont une partie imaginaire strictement positive ?`,
        reponse: 2, verif: "len([s for s in solve(x**5-1, x) if N(im(s)) > 1e-12])", pieges: [{ valeur: 0, erreur: "racines-unite" }],
        corrige: String.raw`Les solutions sont $e^{2ik\pi/5}$, $k=0,\dots,4$. Les arguments $\frac{2\pi}5$ et $\frac{4\pi}5$ sont dans $]0\,;\pi[$ : 2 solutions.` },
    ],
  },

  // ================================================================ ALGÈBRE · Ch. III Polynômes
  {
    id: "al-3-n1", chapitre: "al-3", niveau: 1, titre: "Polynômes",
    questions: [
      { id: "q1", type: V, notion: "polynomes", points: 1, enonce: String.raw`Quel est le degré de $(X^2+1)^3-X^6$ ?`,
        reponse: 4, verif: "degree((x**2+1)**3-x**6, x)", pieges: [{ valeur: 6, erreur: "degre-somme" }],
        corrige: String.raw`$(X^2+1)^3=X^6+3X^4+3X^2+1$ : après soustraction, il reste $3X^4+3X^2+1$, de degré 4.` },
      { id: "q2", type: V, notion: "division-poly", points: 1.5, enonce: String.raw`Quel est le reste de la division euclidienne de $X^4+X+1$ par $X-2$ ?`,
        reponse: 19, verif: "rem(x**4+x+1, x-2, x)",
        corrige: String.raw`Le reste de la division par $X-a$ est $P(a)$ : $2^4+2+1=19$.` },
      { id: "q3", type: Q, notion: "division-poly", points: 1.5, enonce: String.raw`La division euclidienne de $X^3+2X^2+X+1$ par $X^2+1$ donne :`,
        choix: [
          { texte: String.raw`quotient $X+2$, reste $-1$`, juste: true },
          { texte: String.raw`quotient $X$, reste $2X^2+1$`, erreur: "reste-degre" },
          { texte: String.raw`quotient $X+2$, reste $1$` },
          { texte: String.raw`quotient $X+1$, reste $X^2$`, erreur: "reste-degre" },
        ],
        verif: "expand((x**2+1)*(x+2)-1) == x**3+2*x**2+x+1",
        corrige: String.raw`$(X^2+1)(X+2)=X^3+2X^2+X+2$, donc $X^3+2X^2+X+1=(X^2+1)(X+2)-1$, avec $\deg(-1)<2$.` },
      { id: "q4", type: V, notion: "racines-poly", points: 1, enonce: String.raw`Quelle est la multiplicité de la racine 2 dans $X^3-6X^2+12X-8$ ?`,
        reponse: 3, verif: "roots(Poly(x**3-6*x**2+12*x-8, x))[2]", pieges: [{ valeur: 2, erreur: "multiplicite-derivee" }, { valeur: 1, erreur: "multiplicite-derivee" }],
        corrige: String.raw`$P(2)=P'(2)=P''(2)=0$ et $P'''(2)=6\neq0$ : multiplicité 3. En effet, $P=(X-2)^3$.` },
    ],
  },
  {
    id: "al-3-n2", chapitre: "al-3", niveau: 2, titre: "Polynômes",
    questions: [
      { id: "q1", type: R, notion: "racines-poly", points: 2.5, enonce: String.raw`Factorise $X^4-1$ en produit de polynômes irréductibles dans $\mathbb{R}[X]$, puis dans $\mathbb{C}[X]$.`,
        criteres: [
          { texte: String.raw`$X^4-1=(X^2-1)(X^2+1)$`, points: 0.5 },
          { texte: String.raw`Dans $\mathbb{R}[X]$ : $(X-1)(X+1)(X^2+1)$, avec $X^2+1$ irréductible car $\Delta=-4<0$`, points: 1 },
          { texte: String.raw`Dans $\mathbb{C}[X]$ : $(X-1)(X+1)(X-i)(X+i)$`, points: 1 },
        ],
        verif: "expand((x-1)*(x+1)*(x-I)*(x+I)) == x**4-1",
        corrige: String.raw`$X^4-1=(X^2-1)(X^2+1)=(X-1)(X+1)(X^2+1)$. Dans $\mathbb{R}[X]$, $X^2+1$ n'a pas de racine réelle et il est de degré 2 : il est irréductible. Dans $\mathbb{C}[X]$, tout se scinde : $X^2+1=(X-i)(X+i)$.` },
      { id: "q2", type: V, notion: "racines-poly", points: 1.5, enonce: String.raw`Pour quelle valeur de $a$ le polynôme $X-1$ divise-t-il $X^3+aX+2$ ?`,
        reponse: -3, verif: "solve(1+t+2, t)[0]",
        corrige: String.raw`$X-1$ divise $P$ si et seulement si $P(1)=0$ : $1+a+2=0$, donc $a=-3$.` },
      { id: "q3", type: Q, notion: "division-poly", points: 1, enonce: String.raw`Que vaut $\mathrm{pgcd}(X^3-1,\ X^2-1)$ ?`,
        choix: [
          { texte: String.raw`$X-1$`, juste: true },
          { texte: String.raw`$X^2-1$` },
          { texte: String.raw`$1$` },
          { texte: String.raw`$2X-2$`, erreur: "pgcd-unitaire" },
        ],
        verif: "gcd(x**3-1, x**2-1) == x-1",
        corrige: String.raw`$X^3-1=(X-1)(X^2+X+1)$ et $X^2-1=(X-1)(X+1)$ ; $X^2+X+1$ et $X+1$ n'ont pas de racine commune ($-1$ n'annule pas $X^2+X+1$). pgcd unitaire : $X-1$.` },
    ],
  },
  {
    id: "al-3-n3", chapitre: "al-3", niveau: 3, titre: "Polynômes",
    questions: [
      { id: "q1", type: R, notion: "division-poly", points: 3, enonce: String.raw`Montre que $A=X^2+1$ et $B=X+1$ sont premiers entre eux, puis trouve deux polynômes $U$ et $V$ tels que $AU+BV=1$.`,
        criteres: [
          { texte: String.raw`Division euclidienne : $X^2+1=(X+1)(X-1)+2$`, points: 1 },
          { texte: String.raw`Le dernier reste non nul est une constante non nulle : pgcd $=1$`, points: 0.5 },
          { texte: String.raw`Bézout : $U=\frac12$ et $V=-\frac{X-1}{2}$, avec vérification`, points: 1.5 },
        ],
        verif: "expand((x**2+1)*Rational(1,2) + (x+1)*(-(x-1)/2)) == 1",
        corrige: String.raw`$X^2+1=(X+1)(X-1)+2$, puis $X+1=2\cdot\frac{X+1}2+0$ : le pgcd est $1$ (on rend 2 unitaire). On remonte : $2=A-(X-1)B$, donc $1=\frac12A-\frac{X-1}2B$. Vérification : $\frac{X^2+1}2-\frac{X^2-1}2=1$.` },
      { id: "q2", type: V, notion: "division-poly", points: 1, enonce: String.raw`Soit $R$ le reste de la division euclidienne de $X^{100}+X$ par $X^2-1$. Calcule $R(2)$.`,
        reponse: 3, verif: "rem(x**100+x, x**2-1, x).subs(x, 2)",
        corrige: String.raw`$R=aX+b$ car $\deg R<2$. On évalue en $1$ et $-1$ (racines de $X^2-1$) : $R(1)=2$ et $R(-1)=0$, donc $a+b=2$, $-a+b=0$ : $R=X+1$ et $R(2)=3$.` },
      { id: "q3", type: V, notion: "racines-poly", points: 1, enonce: String.raw`En combien de facteurs irréductibles unitaires se décompose $X^4+4$ dans $\mathbb{R}[X]$ ?`,
        reponse: 2, verif: "len(factor_list(x**4+4)[1])", pieges: [{ valeur: 1, erreur: "irreductible-reel" }, { valeur: 4, erreur: "irreductible-reel" }],
        corrige: String.raw`$X^4+4=(X^2+2)^2-(2X)^2=(X^2-2X+2)(X^2+2X+2)$, deux facteurs de degré 2 à discriminant $-4<0$.` },
    ],
  },

  // ================================================================ ALGÈBRE · Ch. IV Géométrie de l'espace
  {
    id: "al-4-n1", chapitre: "al-4", niveau: 1, titre: "Géométrie de l'espace",
    questions: [
      { id: "q1", type: V, notion: "vecteurs-espace", points: 1, enonce: String.raw`Dans une base orthonormée, $\vec u=(1,-1,2)$ et $\vec v=(3,1,1)$. Calcule $\vec u\cdot\vec v$.`,
        reponse: 4, verif: "Matrix([1,-1,2]).dot(Matrix([3,1,1]))",
        corrige: String.raw`$1\times3+(-1)\times1+2\times1=4$.` },
      { id: "q2", type: V, notion: "vecteurs-espace", points: 1.5, enonce: String.raw`Avec les mêmes vecteurs, calcule l'aire du parallélogramme construit sur $\vec u$ et $\vec v$, c'est-à-dire $\|\vec u\wedge\vec v\|$ (tu peux écrire sqrt(50)).`,
        reponse: 7.071068, tolerance: 0.002, affiche: String.raw`$\sqrt{50}=5\sqrt2$`, verif: "Matrix([1,-1,2]).cross(Matrix([3,1,1])).norm()",
        corrige: String.raw`$\vec u\wedge\vec v=\big((-1)(1)-2\times1,\ 2\times3-1\times1,\ 1\times1-(-1)\times3\big)=(-3,5,4)$, de norme $\sqrt{9+25+16}=\sqrt{50}=5\sqrt2$.` },
      { id: "q3", type: Q, notion: "plans-droites", points: 1.5, enonce: String.raw`Une équation du plan passant par $A(1,0,0)$, $B(0,1,0)$ et $C(0,0,1)$ est :`,
        choix: [
          { texte: String.raw`$x+y+z=1$`, juste: true },
          { texte: String.raw`$x+y+z=0$` },
          { texte: String.raw`$x+y+z=3$` },
          { texte: String.raw`$x-y-z=1$` },
        ],
        verif: "all(sum(p) == 1 for p in [(1,0,0),(0,1,0),(0,0,1)])",
        corrige: String.raw`Les trois points vérifient $x+y+z=1$, et ils ne sont pas alignés : c'est le plan cherché.` },
      { id: "q4", type: V, notion: "plans-droites", points: 1, enonce: String.raw`Calcule la distance de l'origine $O$ au plan d'équation $x+y+z=1$ (tu peux écrire 1/sqrt(3)).`,
        reponse: 0.57735, tolerance: 0.002, affiche: String.raw`$\frac{1}{\sqrt3}$`, verif: "Abs(0+0+0-1)/sqrt(3)", pieges: [{ valeur: 1, erreur: "distance-plan-oubli" }],
        corrige: String.raw`$d=\frac{|0+0+0-1|}{\sqrt{1^2+1^2+1^2}}=\frac1{\sqrt3}\approx0{,}577$.` },
    ],
  },
  {
    id: "al-4-n2", chapitre: "al-4", niveau: 2, titre: "Géométrie de l'espace",
    questions: [
      { id: "q1", type: V, notion: "vecteurs-espace", points: 1, enonce: String.raw`Calcule le déterminant $\begin{vmatrix}1&2&3\\0&1&4\\5&6&0\end{vmatrix}$.`,
        reponse: 1, verif: "Matrix([[1,2,3],[0,1,4],[5,6,0]]).det()", pieges: [{ valeur: -79, erreur: "det-signes" }],
        corrige: String.raw`Selon la première ligne, signes $+\,-\,+$ : $1\times(0-24)-2\times(0-20)+3\times(0-5)=-24+40-15=1$.` },
      { id: "q2", type: R, notion: "plans-droites", points: 2.5, enonce: String.raw`Étudie l'intersection du plan $\mathcal P : x-y+z=2$ et de la droite $\mathcal D : \begin{cases}x=1+t\\y=2t\\z=t\end{cases}$, $t\in\mathbb{R}$.`,
        criteres: [
          { texte: String.raw`On remplace : $(1+t)-2t+t=2$, soit $1=2$`, points: 1 },
          { texte: String.raw`Aucune valeur de $t$ ne convient : l'intersection est vide`, points: 0.5 },
          { texte: String.raw`Interprétation : $\vec u=(1,2,1)$ vérifie $\vec n\cdot\vec u=1-2+1=0$, donc $\mathcal D$ est strictement parallèle à $\mathcal P$`, points: 1 },
        ],
        verif: "Matrix([1,-1,1]).dot(Matrix([1,2,1])) == 0",
        corrige: String.raw`En injectant la représentation paramétrique : $1+t-2t+t=1$, qui n'est jamais égal à 2. Donc $\mathcal D\cap\mathcal P=\varnothing$. Le vecteur directeur $(1,2,1)$ est orthogonal au vecteur normal $(1,-1,1)$ : la droite est parallèle au plan, et pas dedans (le point $(1,0,0)$ n'est pas sur $\mathcal P$).` },
      { id: "q3", type: Q, notion: "vecteurs-espace", points: 1.5, enonce: String.raw`Quel vecteur est normal au plan dirigé par $\vec u=(1,0,1)$ et $\vec v=(0,1,1)$ ?`,
        choix: [
          { texte: String.raw`$(1,1,-1)$`, juste: true },
          { texte: String.raw`$(1,0,1)$`, erreur: "normal-directeur" },
          { texte: String.raw`$(1,1,1)$` },
          { texte: String.raw`$(1,1,2)$` },
        ],
        verif: "Matrix([1,1,-1]).dot(Matrix([1,0,1])) == 0 and Matrix([1,1,-1]).dot(Matrix([0,1,1])) == 0",
        corrige: String.raw`$\vec u\wedge\vec v=(0\times1-1\times1,\ 1\times0-1\times1,\ 1\times1-0\times0)=(-1,-1,1)$, colinéaire à $(1,1,-1)$. Vérification : $(1,1,-1)\cdot\vec u=0$ et $(1,1,-1)\cdot\vec v=0$.` },
    ],
  },
  {
    id: "al-4-n3", chapitre: "al-4", niveau: 3, titre: "Géométrie de l'espace",
    questions: [
      { id: "q1", type: V, notion: "plans-droites", points: 1.5, enonce: String.raw`Calcule la distance du point $M(1,1,1)$ à la droite passant par $O$ et dirigée par $\vec u=(1,2,2)$ (tu peux écrire sqrt(2)/3).`,
        reponse: 0.471405, tolerance: 0.002, affiche: String.raw`$\frac{\sqrt2}{3}$`, verif: "Matrix([1,1,1]).cross(Matrix([1,2,2])).norm()/Matrix([1,2,2]).norm()",
        corrige: String.raw`$d=\frac{\|\overrightarrow{OM}\wedge\vec u\|}{\|\vec u\|}$. $\overrightarrow{OM}\wedge\vec u=(1\times2-1\times2,\ 1\times1-1\times2,\ 1\times2-1\times1)=(0,-1,1)$, de norme $\sqrt2$, et $\|\vec u\|=3$ : $d=\frac{\sqrt2}3$.` },
      { id: "q2", type: R, notion: "vecteurs-espace", points: 2.5, enonce: String.raw`Montre que les points $A(1,0,0)$, $B(0,1,0)$, $C(0,0,1)$ et $D(1,1,-1)$ sont coplanaires.`,
        criteres: [
          { texte: String.raw`$\overrightarrow{AB}=(-1,1,0)$, $\overrightarrow{AC}=(-1,0,1)$, $\overrightarrow{AD}=(0,1,-1)$`, points: 0.5 },
          { texte: String.raw`$\det(\overrightarrow{AB},\overrightarrow{AC},\overrightarrow{AD})=0$, calcul détaillé`, points: 1.5 },
          { texte: String.raw`Déterminant nul : les trois vecteurs sont coplanaires, donc les quatre points aussi (ou : $D$ vérifie $x+y+z=1$)`, points: 0.5 },
        ],
        verif: "Matrix([[-1,-1,0],[1,0,1],[0,1,-1]]).det() == 0",
        corrige: String.raw`$\det=\begin{vmatrix}-1&-1&0\\1&0&1\\0&1&-1\end{vmatrix}=-1\times(0-1)-(-1)\times(-1-0)+0=1-1=0$. Les vecteurs sont coplanaires, donc $D$ est dans le plan $(ABC)$. Vérification directe : $1+1-1=1$.` },
      { id: "q3", type: V, notion: "vecteurs-espace", points: 1, enonce: String.raw`Calcule le volume du tétraèdre $OABC$ avec $A(2,0,0)$, $B(0,3,0)$, $C(0,0,4)$.`,
        reponse: 4, verif: "Abs(Matrix([[2,0,0],[0,3,0],[0,0,4]]).det())/6",
        corrige: String.raw`$V=\frac16\left|\det(\overrightarrow{OA},\overrightarrow{OB},\overrightarrow{OC})\right|=\frac{2\times3\times4}{6}=4$.` },
    ],
  },
];

// Tous les exercices d'examen (entraînement ciblé et partiels complets), avec leur total de points
export const BLOC = new Map([
  ...BLOCS.map((b) => ({ ...b, total: 5 })),
  ...PARTIELS.flatMap((p) => p.exercices.map((e) => ({ ...e, niveau: 2, partiel: p.id, total: pointsExercice(e) }))),
].map((b) => [b.id, b]));

// Le bloc d'un chapitre au niveau voulu
export function blocDe(chapitre, niveau) {
  return BLOCS.find((b) => b.chapitre === chapitre && b.niveau === niveau) || null;
}
