// Ateliers de rédaction : une démonstration NOUVELLE (pas celle du modèle), construite ligne par ligne comme sur
// la copie. À chaque ligne, une bonne rédaction et des rédactions fausses typiques ; chacune dit pourquoi elle perd
// des points et, quand c'est une notion qui manque, renvoie vers elle (la racine de l'erreur).
// Calculs revérifiés à la main et, pour les valeurs, par outils/verifier-maths.py.

const R = String.raw;

export const ATELIERS = [
  // ================================================================== Analyse
  {
    id: "at-sup", chapitre: "an-1", notions: ["bornes"], demo: "sup-epsilon", titre: "Une borne supérieure non atteinte",
    enonce: R`Soit $A=\left\{\dfrac{n}{n+1},\ n\in\mathbb{N}\right\}$. Montrer que $\sup A=1$.`,
    etapes: [
      { consigne: "Par quoi commences-tu ?", note: "Étape 1 du barème : 1 est un majorant, prouvé pour tout n.",
        choix: [
          { juste: true, t: R`Pour tout $n\in\mathbb{N}$, $n<n+1$ et $n+1>0$, donc $\dfrac{n}{n+1}<1$ : 1 majore $A$.` },
          { t: R`Pour $n=0,1,2$ on trouve $0,\ \frac12,\ \frac23$, tous inférieurs à 1 : 1 majore $A$.`, pourquoi: R`Trois valeurs ne prouvent rien pour TOUS les $n$. Il faut un argument valable pour un $n$ quelconque.`, racine: "quantificateurs" },
          { t: R`$\dfrac{n}{n+1}\to1$, donc $\sup A=1$.`, pourquoi: R`Une limite n'est pas un sup : $u_n=1+\frac1n$ tend vers 1 mais 1 ne la majore pas. Il faut prouver les deux points de la caractérisation.`, racine: "bornes" },
        ] },
      { consigne: "Comment annonces-tu la seconde partie ?", note: "Le ε est quelconque, introduit par « soit ».",
        choix: [
          { juste: true, t: R`Soit $\varepsilon>0$. Cherchons $x\in A$ tel que $x>1-\varepsilon$.` },
          { t: R`Prenons $\varepsilon=0{,}01$ et cherchons $x\in A$ tel que $x>0{,}99$.`, pourquoi: R`Un $\varepsilon$ particulier ne suffit pas : la propriété doit être prouvée pour TOUT $\varepsilon>0$.`, racine: "quantificateurs" },
          { t: R`Il existe $\varepsilon>0$ tel que pour tout $x\in A$, $x>1-\varepsilon$.`, pourquoi: R`Les quantificateurs sont inversés : la caractérisation dit « pour tout $\varepsilon$, il existe $x$ », et ici l'affirmation est même fausse ($x=0$ est dans $A$).`, racine: "quantificateurs" },
        ] },
      { consigne: "Comment trouves-tu l'élément ?", note: "On résout l'inéquation proprement, puis on justifie l'existence de n.",
        choix: [
          { juste: true, t: R`$1-\dfrac{n}{n+1}=\dfrac{1}{n+1}$ et $\dfrac1{n+1}<\varepsilon\iff n+1>\dfrac1\varepsilon$. Comme $\mathbb{N}$ n'est pas majoré, un tel entier $n$ existe.` },
          { t: R`$\dfrac1{n+1}<\varepsilon\iff n+1<\dfrac1\varepsilon$, il suffit de prendre $n=0$.`, pourquoi: R`Passer à l'inverse de deux nombres positifs CHANGE le sens de l'inégalité : $\frac1{n+1}<\varepsilon\iff n+1>\frac1\varepsilon$.`, racine: "inequations" },
          { t: R`$\dfrac{n}{n+1}>1-\varepsilon\iff n>(1-\varepsilon)(n+1)$, donc $n>1-\varepsilon$ et $n=1$ convient.`, pourquoi: R`Le $n$ a « disparu » d'un côté sans raison : $n>(1-\varepsilon)(n+1)$ donne $\varepsilon(n+1)>1$, pas $n>1-\varepsilon$. Développe avant de simplifier.`, racine: "inequations" },
        ] },
      { consigne: "Comment conclus-tu ?", note: "La conclusion cite la définition du sup.",
        choix: [
          { juste: true, t: R`Pour un tel $n$, $x=\dfrac{n}{n+1}\in A$ et $x>1-\varepsilon$. Aucun réel $<1$ ne majore $A$ : 1 est le plus petit majorant, $\sup A=1$.` },
          { t: R`Donc $1\in A$ et $\max A=\sup A=1$.`, pourquoi: R`$\frac{n}{n+1}=1$ est impossible : $1\notin A$. Le sup n'est pas atteint, $A$ n'a pas de maximum.`, racine: "bornes" },
          { t: R`Donc $\sup A=1-\varepsilon$.`, pourquoi: R`On vient justement de montrer que $1-\varepsilon$ n'est PAS un majorant. Le sup reste 1.`, racine: "bornes" },
        ] },
    ],
  },
  {
    id: "at-recurrence", chapitre: "an-2", notions: ["raisonnement", "suites-recurrentes"], demo: "recurrence", titre: "Majorer une suite par récurrence",
    enonce: R`Soit $u_0=0$ et, pour tout $n\in\mathbb{N}$, $u_{n+1}=\dfrac{u_n+3}{2}$. Montrer que pour tout $n\in\mathbb{N}$, $u_n\leq3$.`,
    etapes: [
      { consigne: "Première ligne de ta récurrence ?", note: "On nomme la propriété, avec n.",
        choix: [
          { juste: true, t: R`Pour $n\in\mathbb{N}$, notons $\mathcal{P}(n)$ : « $u_n\leq3$ ».` },
          { t: R`Notons $\mathcal{P}(n)$ : « pour tout $n\in\mathbb{N}$, $u_n\leq3$ ».`, pourquoi: R`$\mathcal P(n)$ parle d'UN rang $n$. Mettre « pour tout $n$ » dedans, c'est faire de $\mathcal P(n)$ la conclusion elle-même : l'hérédité supposerait ce qu'on veut montrer.`, racine: "raisonnement" },
          { t: R`On a $u_1=\frac32\leq3$, $u_2=\frac94\leq3$, donc la propriété est vraie.`, pourquoi: R`Des premiers termes ne prouvent rien pour tous les rangs : c'est une conjecture, pas une preuve.`, racine: "quantificateurs" },
        ] },
      { consigne: "L'initialisation ?", note: "Vérifiée au premier rang, en calculant.",
        choix: [
          { juste: true, t: R`Initialisation : $u_0=0\leq3$, donc $\mathcal{P}(0)$ est vraie.` },
          { t: R`Initialisation : $u_1=\frac32\leq3$, donc $\mathcal{P}(1)$ est vraie.`, pourquoi: R`La propriété est demandée pour tout $n\in\mathbb N$, donc à partir de 0. Initialiser à 1 laisse $u_0$ sans preuve.`, racine: "raisonnement" },
          { t: R`Initialisation : $\mathcal{P}(0)$ est évidente.`, pourquoi: R`« Évident » ne rapporte pas le point : écris le calcul $u_0=0\leq3$.`, racine: "raisonnement" },
        ] },
      { consigne: "L'hérédité ?", note: "« Soit n tel que P(n) » : on suppose pour UN n, puis on part de u_n.",
        choix: [
          { juste: true, t: R`Hérédité : soit $n\in\mathbb{N}$ tel que $u_n\leq3$. Alors $u_n+3\leq6$, donc $u_{n+1}=\dfrac{u_n+3}{2}\leq3$ : $\mathcal{P}(n+1)$ est vraie.` },
          { t: R`Hérédité : on a $u_{n+1}\leq3$, donc $\dfrac{u_n+3}{2}\leq3$, donc $u_n\leq3$.`, pourquoi: R`Tu pars de ce que tu dois démontrer ($u_{n+1}\leq3$) pour arriver à l'hypothèse : c'est le raisonnement à l'envers. On part de $\mathcal P(n)$ et on arrive à $\mathcal P(n+1)$.`, racine: "raisonnement" },
          { t: R`Hérédité : supposons que pour tout $n$, $u_n\leq3$. Alors $u_{n+1}\leq3$.`, pourquoi: R`« Pour tout $n$ » dans l'hypothèse, c'est supposer le résultat final. On fixe UN $n$ : « soit $n$ tel que $\mathcal P(n)$ ».`, racine: "raisonnement" },
        ] },
      { consigne: "La conclusion ?", note: "La phrase de conclusion rapporte des points.",
        choix: [
          { juste: true, t: R`Conclusion : par récurrence, pour tout $n\in\mathbb{N}$, $u_n\leq3$.` },
          { t: R`Conclusion : la suite converge vers 3.`, pourquoi: R`Ce n'est pas ce qui était demandé, et ce n'est pas prouvé : majorée ne veut pas dire convergente vers le majorant.`, racine: "suites-theoremes" },
          { t: R`Conclusion : $\mathcal{P}(n+1)$ est vraie.`, pourquoi: R`C'est la fin de l'hérédité, pas la conclusion : il faut dire que la propriété est vraie POUR TOUT $n$, par récurrence.`, racine: "raisonnement" },
        ] },
    ],
  },
  {
    id: "at-encadrement", chapitre: "an-2", notions: ["suites-theoremes", "suites-limites"], demo: "encadrement", titre: "Une limite par encadrement",
    enonce: R`Montrer que la suite $u_n=\dfrac{2n+\sin n}{n+1}$ converge vers 2.`,
    etapes: [
      { consigne: "D'où pars-tu ?", note: "Un encadrement connu, et la raison pour laquelle le sens est conservé.",
        choix: [
          { juste: true, t: R`Pour tout $n\in\mathbb{N}$, $-1\leq\sin n\leq1$, et $n+1>0$, donc $\dfrac{2n-1}{n+1}\leq u_n\leq\dfrac{2n+1}{n+1}$.` },
          { t: R`$\sin n$ n'a pas de limite, donc $u_n$ n'a pas de limite.`, pourquoi: R`Un terme sans limite peut être « écrasé » : ici $\sin n$ reste borné alors que $n$ grandit. Il faut encadrer, pas conclure trop vite.`, racine: "suites-theoremes" },
          { t: R`$\sin n\to0$ donc $u_n\sim\dfrac{2n}{n+1}\to2$.`, pourquoi: R`$\sin n$ ne tend pas vers 0 (il oscille entre $-1$ et $1$). Ce qu'on sait, c'est qu'il est BORNÉ.`, racine: "trigo" },
        ] },
      { consigne: "Que deviennent les deux bornes ?", note: "Les deux bornes doivent avoir la MÊME limite.",
        choix: [
          { juste: true, t: R`$\dfrac{2n-1}{n+1}=\dfrac{2-\frac1n}{1+\frac1n}\to2$ et $\dfrac{2n+1}{n+1}=\dfrac{2+\frac1n}{1+\frac1n}\to2$.` },
          { t: R`$\dfrac{2n-1}{n+1}\to\dfrac{\infty}{\infty}$ : forme indéterminée, on ne peut pas conclure.`, pourquoi: R`Une forme indéterminée se LÈVE : on factorise par le terme dominant $n$ en haut et en bas, et on trouve 2.`, racine: "limites" },
          { t: R`$\dfrac{2n-1}{n+1}\to2$ et $\dfrac{2n+1}{n+1}\to3$.`, pourquoi: R`Le $+1$ ne change pas la limite : en factorisant par $n$, on trouve 2 pour les deux. Et avec deux limites différentes, on ne pourrait rien conclure.`, racine: "limites" },
        ] },
      { consigne: "Ta conclusion ?", note: "Nommer le théorème des gendarmes.",
        choix: [
          { juste: true, t: R`Les deux suites qui encadrent $u_n$ tendent vers 2 : d'après le théorème d'encadrement (des gendarmes), $u_n\to2$.` },
          { t: R`Donc $u_n\leq2$ pour tout $n$, et $u_n\to2$.`, pourquoi: R`Être majorée par 2 ne donne pas la limite : $\frac1n$ aussi est majorée par 2 et tend vers 0. Ce qui donne la limite, c'est que les DEUX bornes tendent vers 2 (gendarmes).`, racine: "suites-theoremes" },
          { t: R`En passant à la limite dans l'encadrement, $2\leq\lim u_n\leq2$.`, pourquoi: R`On ne peut passer à la limite que si on sait DÉJÀ que $u_n$ converge. Le théorème des gendarmes, lui, donne l'existence ET la valeur de la limite.`, racine: "suites-theoremes" },
        ] },
    ],
  },
  {
    id: "at-monotone", chapitre: "an-2", notions: ["suites-recurrentes", "suites-theoremes"], demo: "monotone-bornee", titre: "Convergence d'une suite récurrente",
    enonce: R`Soit $u_0=0$ et $u_{n+1}=u_n^2+\dfrac14$. On admet que pour tout $n$, $0\leq u_n\leq\frac12$. Montrer que $(u_n)$ converge et trouver sa limite.`,
    etapes: [
      { consigne: "Comment obtiens-tu le sens de variation ?", note: "Étudier le signe de u_{n+1} − u_n, et le factoriser.",
        choix: [
          { juste: true, t: R`$u_{n+1}-u_n=u_n^2-u_n+\dfrac14=\left(u_n-\dfrac12\right)^2\geq0$ : $(u_n)$ est croissante.` },
          { t: R`$f(x)=x^2+\frac14$ est croissante sur $[0\,;\frac12]$, donc $(u_n)$ est croissante.`, pourquoi: R`$f$ croissante ne dit pas que la suite est croissante : elle dit seulement que la suite est monotone. Il faut comparer $u_1$ et $u_0$ (ou étudier $u_{n+1}-u_n$).`, racine: "suites-recurrentes" },
          { t: R`$u_1=\frac14>u_0$ donc la suite est croissante.`, pourquoi: R`Une comparaison entre deux termes ne donne pas le sens de variation de toute la suite. Il faut un argument pour tout $n$.`, racine: "suites" },
        ] },
      { consigne: "Pourquoi converge-t-elle ?", note: "Nommer le théorème de la limite monotone.",
        choix: [
          { juste: true, t: R`$(u_n)$ est croissante et majorée par $\frac12$ : d'après le théorème de la limite monotone, elle converge vers un réel $\ell\in[0\,;\frac12]$.` },
          { t: R`$(u_n)$ est croissante, donc elle tend vers $+\infty$.`, pourquoi: R`Croissante ET majorée, elle converge. Une suite croissante ne tend vers $+\infty$ que si elle n'est pas majorée.`, racine: "suites-limites" },
          { t: R`$(u_n)$ est majorée par $\frac12$, donc elle converge vers $\frac12$.`, pourquoi: R`Majorée ne suffit pas (pense à $(-1)^n$), et même convergente, rien ne dit que la limite est le majorant.`, racine: "suites-theoremes" },
        ] },
      { consigne: "Comment trouves-tu la limite ?", note: "La continuité de f justifie le passage à la limite.",
        choix: [
          { juste: true, t: R`$f:x\mapsto x^2+\frac14$ est continue ; en passant à la limite dans $u_{n+1}=f(u_n)$ : $\ell=\ell^2+\frac14$, soit $\left(\ell-\frac12\right)^2=0$, donc $\ell=\frac12$.` },
          { t: R`$\ell=\ell^2+\frac14$ donne $\ell^2-\ell+\frac14=0$, donc $\ell=0$ ou $\ell=1$.`, pourquoi: R`Mauvaise résolution : le discriminant vaut $1-4\cdot\frac14=0$, il y a une seule solution double, $\ell=\frac12$.`, racine: "second-degre" },
          { t: R`$u_n\leq\frac12$ pour tout $n$, donc $\ell=\frac12$.`, pourquoi: R`L'encadrement donne seulement $\ell\leq\frac12$. La valeur exacte vient de l'équation $\ell=f(\ell)$.`, racine: "suites-recurrentes" },
        ] },
    ],
  },
  {
    id: "at-tvi", chapitre: "an-3", notions: ["bijection", "continuite"], demo: "bijection-tvi", titre: "Une solution unique",
    enonce: R`Montrer que l'équation $x^3+x-1=0$ admet une unique solution sur $[0\,;1]$.`,
    etapes: [
      { consigne: "Quelle fonction, et quelles propriétés ?", note: "Continuité ET stricte monotonie, justifiées.",
        choix: [
          { juste: true, t: R`Soit $f(x)=x^3+x-1$. $f$ est continue et dérivable sur $[0\,;1]$, avec $f'(x)=3x^2+1>0$ : $f$ est strictement croissante.` },
          { t: R`Soit $f(x)=x^3+x-1$. $f'(x)=3x^2+1\geq0$, donc $f$ est croissante.`, pourquoi: R`« Croissante » ne suffit pas pour l'unicité : il faut STRICTEMENT croissante. Ici $f'(x)=3x^2+1>0$ strictement, il faut le dire.`, racine: "bijection" },
          { t: R`$f$ est un polynôme, donc elle s'annule une seule fois.`, pourquoi: R`Un polynôme de degré 3 peut s'annuler jusqu'à 3 fois. L'unicité vient de la stricte monotonie.`, racine: "racines-poly" },
        ] },
      { consigne: "Les valeurs aux bornes ?", note: "Calculées, avec leur signe.",
        choix: [
          { juste: true, t: R`$f(0)=-1<0$ et $f(1)=1>0$.` },
          { t: R`$f(0)=1>0$ et $f(1)=-1<0$.`, pourquoi: R`Erreur de calcul : $f(0)=0+0-1=-1$ et $f(1)=1+1-1=1$.`, racine: "fonctions" },
          { t: R`$f(0)$ et $f(1)$ sont de signes contraires, donc il y a une unique solution.`, pourquoi: R`Il faut les calculer. Et des signes contraires donnent l'EXISTENCE (TVI), pas l'unicité.`, racine: "continuite" },
        ] },
      { consigne: "Ta conclusion ?", note: "Citer le théorème de la bijection (ou TVI + stricte monotonie).",
        choix: [
          { juste: true, t: R`$f$ est continue et strictement croissante sur $[0\,;1]$ : c'est une bijection de $[0\,;1]$ sur $[-1\,;1]$. Comme $0\in[-1\,;1]$, l'équation $f(x)=0$ a une unique solution dans $[0\,;1]$.` },
          { t: R`D'après le théorème des valeurs intermédiaires, l'équation a une unique solution.`, pourquoi: R`Le TVI seul donne AU MOINS une solution. L'unicité vient de la stricte monotonie : c'est le théorème de la bijection.`, racine: "bijection" },
          { t: R`La solution est $x=\frac12$.`, pourquoi: R`$f(\frac12)=\frac18+\frac12-1=-\frac38\neq0$. On ne demande pas la valeur, seulement l'existence et l'unicité.`, racine: "fonctions" },
        ] },
    ],
  },
  {
    id: "at-inegalite", chapitre: "an-4", notions: ["derivabilite", "logarithme"], demo: "inegalite-etude", titre: "Inégalité par étude de fonction",
    enonce: R`Montrer que pour tout $x>-1$, $\ln(1+x)\leq x$.`,
    etapes: [
      { consigne: "Quelle fonction étudies-tu ?", note: "On se ramène au signe d'une seule fonction.",
        choix: [
          { juste: true, t: R`Soit $g(x)=x-\ln(1+x)$ sur $]-1\,;+\infty[$. Il suffit de montrer que $g(x)\geq0$.` },
          { t: R`Soit $g(x)=\ln(1+x)$. Comme $g$ est croissante, $g(x)\leq x$.`, pourquoi: R`Être croissante ne compare pas $g(x)$ à $x$. On étudie la DIFFÉRENCE des deux membres.`, racine: "derivee" },
          { t: R`Pour $x=0$, $\ln1=0\leq0$ ; pour $x=1$, $\ln2\approx0{,}69\leq1$. Donc c'est vrai.`, pourquoi: R`Des valeurs particulières ne prouvent pas l'inégalité pour tout $x>-1$.`, racine: "quantificateurs" },
        ] },
      { consigne: "La dérivée et son signe ?", note: "Dérivée simplifiée, signe justifié sur chaque intervalle.",
        choix: [
          { juste: true, t: R`$g'(x)=1-\dfrac{1}{1+x}=\dfrac{x}{1+x}$. Comme $1+x>0$, $g'(x)$ a le signe de $x$ : $g'<0$ sur $]-1\,;0[$ et $g'>0$ sur $]0\,;+\infty[$.` },
          { t: R`$g'(x)=1-\dfrac1{1+x}\geq0$, donc $g$ est croissante.`, pourquoi: R`Faux sur $]-1\,;0[$ : par exemple $g'(-\frac12)=1-2=-1<0$. Mets au même dénominateur pour lire le signe : $\frac{x}{1+x}$.`, racine: "fractions" },
          { t: R`$g'(x)=1-\dfrac{1}{x}$, qui s'annule en $x=1$.`, pourquoi: R`La dérivée de $\ln(1+x)$ est $\frac{1}{1+x}$ (dérivée de $\ln u$ : $\frac{u'}{u}$), pas $\frac1x$.`, racine: "derivee-composee" },
        ] },
      { consigne: "Ta conclusion ?", note: "Le minimum et sa valeur.",
        choix: [
          { juste: true, t: R`$g$ est décroissante sur $]-1\,;0]$ et croissante sur $[0\,;+\infty[$ : elle a un minimum en 0, égal à $g(0)=0$. Donc $g(x)\geq0$, soit $\ln(1+x)\leq x$.` },
          { t: R`$g(0)=0$, donc $g(x)\geq0$ pour tout $x$.`, pourquoi: R`Une valeur nulle en un point ne dit rien ailleurs. C'est parce que 0 est le MINIMUM de $g$ (tableau de variations) que $g\geq0$.`, racine: "derivee" },
          { t: R`$g'(0)=0$ donc $g$ admet un maximum en 0, et $g(x)\leq0$.`, pourquoi: R`$g'$ passe de négatif à positif en 0 : c'est un MINIMUM. Lis le tableau de variations.`, racine: "derivee" },
        ] },
    ],
  },
  {
    id: "at-taf", chapitre: "an-3", notions: ["derivabilite", "logarithme"], demo: "derivee-nulle", titre: "Encadrement par les accroissements finis",
    enonce: R`Soient $0<a<b$. Montrer que $\dfrac{b-a}{b}<\ln b-\ln a<\dfrac{b-a}{a}$.`,
    etapes: [
      { consigne: "Quel théorème, sur quelle fonction ?", note: "Hypothèses du TAF vérifiées.",
        choix: [
          { juste: true, t: R`$\ln$ est continue sur $[a\,;b]$ et dérivable sur $]a\,;b[$. D'après le théorème des accroissements finis, il existe $c\in\,]a\,;b[$ tel que $\ln b-\ln a=\dfrac{b-a}{c}$.` },
          { t: R`D'après le théorème des accroissements finis, $\ln b-\ln a=\dfrac{b-a}{a}$.`, pourquoi: R`Le TAF donne un $c$ ENTRE $a$ et $b$, inconnu : $\ln b-\ln a=(b-a)\ln'(c)=\frac{b-a}{c}$. Ce n'est pas $\frac1a$.`, racine: "derivabilite" },
          { t: R`D'après le théorème de Rolle, il existe $c$ tel que $\ln'(c)=0$.`, pourquoi: R`Rolle demande $f(a)=f(b)$, ce qui est faux ici ($\ln a\neq\ln b$). De toute façon $\ln'(c)=\frac1c\neq0$.`, racine: "derivabilite" },
        ] },
      { consigne: "Comment encadres-tu 1/c ?", note: "L'inversion change le sens des inégalités (nombres positifs).",
        choix: [
          { juste: true, t: R`Comme $0<a<c<b$, et que $x\mapsto\frac1x$ est strictement décroissante sur $]0\,;+\infty[$ : $\dfrac1b<\dfrac1c<\dfrac1a$.` },
          { t: R`Comme $a<c<b$, $\dfrac1a<\dfrac1c<\dfrac1b$.`, pourquoi: R`Passer à l'inverse de nombres positifs INVERSE le sens : la fonction inverse est décroissante.`, racine: "inequations" },
          { t: R`Comme $a<c<b$, $\dfrac1c$ est compris entre $a$ et $b$.`, pourquoi: R`Rien ne relie $\frac1c$ à $a$ et $b$ eux-mêmes (avec $a=2$, $b=3$, $\frac1c<\frac12$). Il faut appliquer la fonction inverse à l'encadrement.`, racine: "inequations" },
        ] },
      { consigne: "Ta conclusion ?", note: "Multiplier par b − a > 0, dit explicitement.",
        choix: [
          { juste: true, t: R`En multipliant par $b-a>0$ : $\dfrac{b-a}{b}<\dfrac{b-a}{c}<\dfrac{b-a}{a}$, c'est-à-dire $\dfrac{b-a}{b}<\ln b-\ln a<\dfrac{b-a}{a}$.` },
          { t: R`En multipliant par $b-a$, on obtient le résultat.`, pourquoi: R`Il faut dire POURQUOI le sens est conservé : $b-a>0$. Multiplier par un négatif renverserait tout.`, racine: "inequations" },
          { t: R`Donc $\ln b-\ln a=\ln(b-a)$, qui est compris entre $\frac{b-a}{b}$ et $\frac{b-a}{a}$.`, pourquoi: R`$\ln b-\ln a=\ln\frac ba$, pas $\ln(b-a)$ : le logarithme transforme un QUOTIENT en différence.`, racine: "logarithme" },
        ] },
    ],
  },
  // ================================================================== Algèbre
  {
    id: "at-negation", chapitre: "al-1", notions: ["quantificateurs"], demo: "negation", titre: "Vrai ou faux, avec sa négation",
    enonce: R`On considère la proposition $(P)$ : $\forall x\in\mathbb{R},\ \exists y\in\mathbb{R},\ y^2=x$. Écrire sa négation, puis dire si $(P)$ est vraie ou fausse, en justifiant.`,
    etapes: [
      { consigne: "La négation de (P) ?", note: "Chaque quantificateur est échangé, l'ordre est conservé, la fin est niée.",
        choix: [
          { juste: true, t: R`$\mathrm{non}(P)$ : $\exists x\in\mathbb{R},\ \forall y\in\mathbb{R},\ y^2\neq x$.` },
          { t: R`$\mathrm{non}(P)$ : $\forall x\in\mathbb{R},\ \exists y\in\mathbb{R},\ y^2\neq x$.`, pourquoi: R`Il faut aussi échanger les quantificateurs : $\forall$ devient $\exists$ et $\exists$ devient $\forall$.`, racine: "quantificateurs" },
          { t: R`$\mathrm{non}(P)$ : $\exists y\in\mathbb{R},\ \forall x\in\mathbb{R},\ y^2\neq x$.`, pourquoi: R`L'ordre des quantificateurs doit rester le même ($x$ d'abord, puis $y$) : changer l'ordre change le sens.`, racine: "quantificateurs" },
        ] },
      { consigne: "Vraie ou fausse ?", note: "Annoncer, puis prouver la négation avec un contre-exemple.",
        choix: [
          { juste: true, t: R`$(P)$ est fausse : montrons $\mathrm{non}(P)$. Prenons $x=-1$. Pour tout $y\in\mathbb{R}$, $y^2\geq0>-1$, donc $y^2\neq-1$.` },
          { t: R`$(P)$ est vraie : pour $x=4$, $y=2$ convient.`, pourquoi: R`Un exemple ne prouve pas un « pour tout ». Et pour $x=-1$, aucun réel $y$ ne vérifie $y^2=-1$.`, racine: "quantificateurs" },
          { t: R`$(P)$ est fausse car pour $x=4$ et $y=3$, $y^2\neq x$.`, pourquoi: R`Il faut que AUCUN $y$ ne convienne pour le même $x$ (le « pour tout $y$ » de la négation). Pour $x=4$, $y=2$ convient.`, racine: "quantificateurs" },
        ] },
    ],
  },
  {
    id: "at-injective", chapitre: "al-1", notions: ["applications"], demo: "injective-surjective", titre: "Injective ? Surjective ?",
    enonce: R`Soit $f:\mathbb{R}\to\mathbb{R}$, $f(x)=x^2+2x$. $f$ est-elle injective ? surjective ?`,
    etapes: [
      { consigne: "Injective ?", note: "Pour dire non : deux antécédents distincts explicites.",
        choix: [
          { juste: true, t: R`$f(0)=0$ et $f(-2)=4-4=0$ avec $0\neq-2$ : $f$ n'est pas injective.` },
          { t: R`Si $f(x)=f(y)$, alors $x^2+2x=y^2+2y$, donc $x=y$ : $f$ est injective.`, pourquoi: R`L'étape « donc $x=y$ » est fausse : $x^2-y^2+2(x-y)=(x-y)(x+y+2)=0$ donne $x=y$ OU $x+y=-2$.`, racine: "equations" },
          { t: R`$f$ est continue, donc injective.`, pourquoi: R`La continuité ne dit rien de l'injectivité (une parabole est continue et prend deux fois la même valeur).`, racine: "applications" },
        ] },
      { consigne: "Surjective ?", note: "Mettre sous forme canonique pour voir le minimum.",
        choix: [
          { juste: true, t: R`$f(x)=(x+1)^2-1\geq-1$ pour tout $x$ : $-2$ n'a pas d'antécédent, $f$ n'est pas surjective.` },
          { t: R`$f(x)=y\iff x^2+2x-y=0$, qui a toujours une solution : $f$ est surjective.`, pourquoi: R`Le discriminant $4+4y$ est négatif si $y<-1$ : pour $y=-2$, pas de solution réelle.`, racine: "second-degre" },
          { t: R`$f(x)\to+\infty$ en $\pm\infty$, donc $f$ prend toutes les valeurs.`, pourquoi: R`Tendre vers $+\infty$ ne dit rien des valeurs basses : $f$ ne descend jamais sous $-1$.`, racine: "applications" },
        ] },
      { consigne: "Comment rendre f bijective ?", note: "Restreindre le départ ET l'arrivée.",
        choix: [
          { juste: true, t: R`La restriction $f:[-1\,;+\infty[\to[-1\,;+\infty[$ est bijective : $f(x)=y\iff x=-1+\sqrt{1+y}$, unique dans $[-1\,;+\infty[$.` },
          { t: R`Il suffit de restreindre l'ensemble d'arrivée à $[-1\,;+\infty[$.`, pourquoi: R`Cela rend $f$ surjective, mais pas injective : $0$ et $-2$ ont toujours la même image. Il faut aussi restreindre le départ.`, racine: "applications" },
          { t: R`La restriction $f:[0\,;+\infty[\to\mathbb{R}$ est bijective.`, pourquoi: R`Elle est injective, mais pas surjective sur $\mathbb{R}$ : les valeurs atteintes sont $[0\,;+\infty[$.`, racine: "applications" },
        ] },
    ],
  },
  {
    id: "at-racine-carree", chapitre: "al-2", notions: ["complexes-equations"], demo: "racines-carrees-complexes", titre: "Racines carrées d'un complexe",
    enonce: R`Déterminer les racines carrées complexes de $Z=-3+4i$.`,
    etapes: [
      { consigne: "Quel système écris-tu ?", note: "Partie réelle, partie imaginaire ET module.",
        choix: [
          { juste: true, t: R`On cherche $z=x+iy$ avec $z^2=Z$. Alors $x^2-y^2=-3$, $2xy=4$, et en prenant les modules $x^2+y^2=|Z|=\sqrt{9+16}=5$.` },
          { t: R`$z^2=-3+4i$ donne $x^2-y^2=-3$ et $2xy=4$, que l'on résout par substitution.`, pourquoi: R`C'est juste mais on s'enlise (degré 4). L'équation des modules $x^2+y^2=5$ rend le système immédiat : c'est elle que le correcteur attend.`, racine: "complexes" },
          { t: R`$z=\sqrt{-3+4i}=\sqrt{-3}+\sqrt{4i}$.`, pourquoi: R`Le symbole $\sqrt{\ }$ n'est défini que pour les réels positifs, et $\sqrt{a+b}\neq\sqrt a+\sqrt b$.`, racine: "racines" },
        ] },
      { consigne: "Que trouves-tu pour x et y ?", note: "Additionner et soustraire les équations, puis le signe de xy.",
        choix: [
          { juste: true, t: R`En additionnant : $2x^2=2$, $x^2=1$ ; en soustrayant : $2y^2=8$, $y^2=4$. Comme $xy=2>0$, $x$ et $y$ ont le même signe : $(x,y)=(1,2)$ ou $(-1,-2)$.` },
          { t: R`$x^2=1$ et $y^2=4$, donc $x=\pm1$, $y=\pm2$ : quatre racines carrées.`, pourquoi: R`Un complexe non nul n'a que DEUX racines carrées, opposées. La condition $2xy=4>0$ impose le même signe à $x$ et $y$.`, racine: "complexes" },
          { t: R`$x^2=4$ et $y^2=1$, donc $z=2+i$ ou $z=-2-i$.`, pourquoi: R`Erreur de système : $x^2+y^2=5$ et $x^2-y^2=-3$ donnent $x^2=1$. Vérifie : $(2+i)^2=3+4i\neq-3+4i$.`, racine: "complexes" },
        ] },
      { consigne: "Ta conclusion ?", note: "Les deux racines, et une vérification.",
        choix: [
          { juste: true, t: R`Les racines carrées de $Z$ sont $1+2i$ et $-1-2i$. Vérification : $(1+2i)^2=1+4i-4=-3+4i$.` },
          { t: R`La racine carrée de $Z$ est $1+2i$.`, pourquoi: R`Il y en a deux, opposées : $1+2i$ ET $-1-2i$. « La » racine carrée n'a pas de sens pour un complexe.`, racine: "complexes" },
          { t: R`Les racines carrées de $Z$ sont $1+2i$ et $1-2i$.`, pourquoi: R`$(1-2i)^2=1-4i-4=-3-4i\neq Z$. Les deux racines sont OPPOSÉES, pas conjuguées.`, racine: "complexes" },
        ] },
    ],
  },
  {
    id: "at-multiplicite", chapitre: "al-3", notions: ["racines-poly"], demo: "multiplicite", titre: "Ordre de multiplicité d'une racine",
    enonce: R`Soit $P=X^4-2X^3+2X-1$. Montrer que 1 est racine de $P$, trouver son ordre de multiplicité, puis factoriser $P$.`,
    etapes: [
      { consigne: "Comment trouves-tu la multiplicité ?", note: "On dérive jusqu'à la première dérivée non nulle en 1.",
        choix: [
          { juste: true, t: R`$P(1)=1-2+2-1=0$. $P'=4X^3-6X^2+2$, $P'(1)=0$. $P''=12X^2-12X$, $P''(1)=0$. $P'''=24X-12$, $P'''(1)=12\neq0$.` },
          { t: R`$P(1)=0$, donc 1 est racine simple.`, pourquoi: R`$P(1)=0$ dit seulement que 1 est racine. Pour savoir si elle est simple, il faut regarder $P'(1)$, qui vaut 0 ici.`, racine: "racines-poly" },
          { t: R`$P(1)=0$ et $P'(1)=0$, donc 1 est racine double.`, pourquoi: R`On s'arrête à la PREMIÈRE dérivée non nulle : ici $P''(1)=0$ aussi, il faut continuer.`, racine: "racines-poly" },
        ] },
      { consigne: "L'ordre de multiplicité ?", note: "Citer la caractérisation par les dérivées.",
        choix: [
          { juste: true, t: R`$P(1)=P'(1)=P''(1)=0$ et $P'''(1)\neq0$ : 1 est racine d'ordre exactement 3.` },
          { t: R`$P'''(1)\neq0$, donc 1 est racine d'ordre 4.`, pourquoi: R`L'ordre est le nombre de dérivées NULLES en comptant $P$ lui-même : $P$, $P'$, $P''$ s'annulent, cela fait 3.`, racine: "racines-poly" },
          { t: R`$P$ est de degré 4, donc 1 est racine d'ordre 4.`, pourquoi: R`Le degré borne l'ordre mais ne le donne pas. Sinon $P$ vaudrait $(X-1)^4$, ce qui n'est pas le cas.`, racine: "polynomes" },
        ] },
      { consigne: "La factorisation ?", note: "On cherche le facteur restant par identification ou division.",
        choix: [
          { juste: true, t: R`$(X-1)^3$ divise $P$ et $\deg P=4$, donc $P=(X-1)^3(X+c)$. Le coefficient constant donne $-c=-1$, donc $P=(X-1)^3(X+1)$.` },
          { t: R`$P=(X-1)^3(X-1)=(X-1)^4$.`, pourquoi: R`L'ordre est exactement 3 : $(X-1)^4$ ne divise pas $P$. Développe $(X-1)^4=X^4-4X^3+\dots$, ce n'est pas $P$.`, racine: "racines-poly" },
          { t: R`$P=(X-1)^3(X+c)$ et le coefficient constant donne $c=-1$, donc $P=(X-1)^3(X-1)$.`, pourquoi: R`Le coefficient constant de $(X-1)^3(X+c)$ est $(-1)^3\cdot c=-c$. Avec $-c=-1$, on trouve $c=1$ : le facteur est $X+1$.`, racine: "polynomes" },
        ] },
    ],
  },
  {
    id: "at-plans", chapitre: "al-4", notions: ["plans-droites"], demo: "intersection-plans", titre: "Intersection de deux plans",
    enonce: R`Déterminer l'intersection des plans $\mathcal{P}_1 : x+y-z=1$ et $\mathcal{P}_2 : 2x-y+z=2$.`,
    etapes: [
      { consigne: "Que dire avant de calculer ?", note: "Vecteurs normaux non colinéaires : l'intersection est une droite.",
        choix: [
          { juste: true, t: R`Des vecteurs normaux sont $\vec n_1(1,1,-1)$ et $\vec n_2(2,-1,1)$, non colinéaires : les plans sont sécants selon une droite.` },
          { t: R`$\vec n_1(1,1,-1)$ et $\vec n_2(2,-1,1)$ sont orthogonaux, donc les plans sont parallèles.`, pourquoi: R`$\vec n_1\cdot\vec n_2=2-1-1=0$ : normales orthogonales veut dire plans PERPENDICULAIRES, pas parallèles. Parallèles = normales colinéaires.`, racine: "vecteurs-espace" },
          { t: R`Deux équations, trois inconnues : il n'y a pas de solution.`, pourquoi: R`Avec moins d'équations que d'inconnues, il y a en général une INFINITÉ de solutions (ici une droite).`, racine: "systemes" },
        ] },
      { consigne: "Comment résous-tu ?", note: "Combinaison de lignes, puis un paramètre.",
        choix: [
          { juste: true, t: R`En additionnant les deux équations : $3x=3$, donc $x=1$. Alors $y-z=0$ : en posant $z=t$, on a $y=t$.` },
          { t: R`En additionnant : $3x=3$, donc $x=1$, puis $y=0$ et $z=0$.`, pourquoi: R`$y-z=0$ ne fixe pas $y$ et $z$ séparément : seulement $y=z$. Il reste un paramètre libre.`, racine: "systemes" },
          { t: R`En soustrayant : $-x+2y-2z=-1$, donc $x=1$.`, pourquoi: R`La soustraction donne $-x+2y-2z=-1$, qui ne fixe pas $x$. C'est l'addition qui élimine $y$ et $z$ ensemble.`, racine: "systemes" },
        ] },
      { consigne: "Ta conclusion ?", note: "Représentation paramétrique : un point et un vecteur directeur.",
        choix: [
          { juste: true, t: R`$\mathcal{P}_1\cap\mathcal{P}_2$ est la droite $\{(1,t,t),\ t\in\mathbb{R}\}$, passant par $A(1,0,0)$, de vecteur directeur $\vec u(0,1,1)$. Vérification : $\vec u\cdot\vec n_1=\vec u\cdot\vec n_2=0$.` },
          { t: R`$\mathcal{P}_1\cap\mathcal{P}_2$ est le point $(1,0,0)$.`, pourquoi: R`Deux plans sécants se coupent selon une DROITE, jamais en un seul point. $(1,0,0)$ n'est qu'un point de cette droite.`, racine: "plans-droites" },
          { t: R`$\mathcal{P}_1\cap\mathcal{P}_2$ est la droite de vecteur directeur $\vec n_1+\vec n_2=(3,0,0)$.`, pourquoi: R`Le vecteur directeur doit être orthogonal aux DEUX normales ; $(3,0,0)\cdot\vec n_1=3\neq0$. Celui de la droite est $(0,1,1)$ (ou $\vec n_1\wedge\vec n_2$).`, racine: "vecteurs-espace" },
        ] },
    ],
  },
  {
    id: "at-binome", chapitre: "al-1", notions: ["binome"], demo: null, titre: "Une somme avec le binôme",
    enonce: R`Calculer, pour $n\in\mathbb{N}$, $S_n=\displaystyle\sum_{k=0}^{n}\binom{n}{k}2^k$.`,
    etapes: [
      { consigne: "Que reconnais-tu ?", note: "Citer la formule du binôme avec les bons a et b.",
        choix: [
          { juste: true, t: R`D'après la formule du binôme, $(a+b)^n=\displaystyle\sum_{k=0}^{n}\binom nk a^kb^{n-k}$. Avec $a=2$ et $b=1$ : $S_n=\displaystyle\sum_{k=0}^{n}\binom nk2^k1^{n-k}=(2+1)^n$.` },
          { t: R`$\displaystyle\sum_{k=0}^n\binom nk=2^n$, donc $S_n=2^n\times2^k$.`, pourquoi: R`$k$ est l'indice de la somme : il ne peut pas rester dans le résultat. On ne peut pas sortir $2^k$ de la somme, il dépend de $k$.`, racine: "sommes" },
          { t: R`$S_n=\displaystyle\sum_{k=0}^n\binom nk\times\sum_{k=0}^n2^k=2^n(2^{n+1}-1)$.`, pourquoi: R`La somme d'un produit n'est pas le produit des sommes.`, racine: "sommes" },
        ] },
      { consigne: "Le résultat ?", note: "Résultat simplifié, et vérifié sur un petit n.",
        choix: [
          { juste: true, t: R`Donc $S_n=3^n$. Vérification pour $n=2$ : $1+2\times2+4=9=3^2$.` },
          { t: R`Donc $S_n=2^n+1$.`, pourquoi: R`$(2+1)^n\neq2^n+1^n$ : la puissance ne se distribue pas sur une somme. Pour $n=2$ : $S_2=9$, pas $5$.`, racine: "developpement" },
          { t: R`Donc $S_n=3^{n+1}$.`, pourquoi: R`Pour $n=0$ : $S_0=\binom00 2^0=1=3^0$, pas $3$. La puissance est $n$.`, racine: "puissances" },
        ] },
    ],
  },
];

export const atelier = (id) => ATELIERS.find((a) => a.id === id);
export const ateliersDe = (idNotion) => ATELIERS.filter((a) => a.notions.includes(idNotion));
