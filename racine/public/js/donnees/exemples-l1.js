// Un exemple corrigé par notion de L1, découpé en étapes que l'étudiant dévoile une à une (il essaie d'abord).
// Chaque étape dit ce qu'on fait ET pourquoi on le fait : c'est le « pourquoi » qui manque le plus souvent.
// Les calculs ont été revérifiés avec sympy.

const R = String.raw;

export const EXEMPLES_L1 = {
  quantificateurs: {
    enonce: R`Écrire la négation de « $(u_n)$ converge vers $\ell$ » : $\forall\varepsilon>0,\ \exists N\in\mathbb{N},\ \forall n\geq N,\ |u_n-\ell|<\varepsilon$.`,
    etapes: [
      { t: R`On échange chaque quantificateur, dans le même ordre : $\exists\varepsilon>0,\ \forall N\in\mathbb{N},\ \exists n\geq N,\ \dots$`, pourquoi: R`« Pour tout » devient « il existe » et inversement. Les conditions $\varepsilon>0$ et $n\geq N$ restent telles quelles : elles disent OÙ vit la variable.` },
      { t: R`On nie la propriété finale : $|u_n-\ell|<\varepsilon$ devient $|u_n-\ell|\geq\varepsilon$.`, pourquoi: R`La négation de $<$ est $\geq$, pas $>$.` },
      { t: R`$\exists\varepsilon>0,\ \forall N\in\mathbb{N},\ \exists n\geq N,\ |u_n-\ell|\geq\varepsilon$ : il y a un écart $\varepsilon$ que la suite dépasse infiniment souvent.`, pourquoi: R`Relire la négation en français permet de vérifier qu'elle a du sens.` },
    ],
    piege: R`Nier aussi $\varepsilon>0$ en $\varepsilon\leq0$, ou changer l'ordre des quantificateurs.`,
  },
  raisonnement: {
    enonce: R`Soit $n\in\mathbb{Z}$. Montrer que si $n^2$ est pair, alors $n$ est pair.`,
    etapes: [
      { t: R`On raisonne par contraposée : il suffit de montrer que si $n$ est impair, alors $n^2$ est impair.`, pourquoi: R`Le sens direct est difficile (que faire de « $n^2$ pair » ?). La contraposée « non B ⇒ non A » est équivalente et part d'une hypothèse exploitable.` },
      { t: R`Si $n$ est impair, $n=2k+1$ avec $k\in\mathbb{Z}$, donc $n^2=4k^2+4k+1=2(2k^2+2k)+1$.`, pourquoi: R`On traduit « impair » en une égalité qu'on peut calculer.` },
      { t: R`$2k^2+2k\in\mathbb{Z}$, donc $n^2$ est impair. Par contraposée, si $n^2$ est pair alors $n$ est pair.`, pourquoi: R`On conclut en nommant le type de raisonnement.` },
    ],
    piege: R`Montrer la RÉCIPROQUE (« si $n$ est pair, $n^2$ est pair ») : c'est vrai, mais ce n'est pas ce qui est demandé.`,
  },
  sommes: {
    enonce: R`Calculer $S_n=\displaystyle\sum_{k=1}^{n}(2k-1)$.`,
    etapes: [
      { t: R`Linéarité : $S_n=2\displaystyle\sum_{k=1}^{n}k-\sum_{k=1}^{n}1$.`, pourquoi: R`On découpe en sommes connues ; la constante 2 sort de la somme.` },
      { t: R`$\displaystyle\sum_{k=1}^{n}k=\frac{n(n+1)}{2}$ et $\displaystyle\sum_{k=1}^{n}1=n$.`, pourquoi: R`La somme de $1$ pour $k$ allant de 1 à $n$ compte $n$ termes : elle vaut $n$, pas 1.` },
      { t: R`$S_n=n(n+1)-n=n^2$. Vérification : $1+3+5=9=3^2$.`, pourquoi: R`Un petit cas confirme le résultat (la somme des $n$ premiers impairs est $n^2$).` },
    ],
    piege: R`Écrire $\sum_{k=1}^n1=1$ : il y a $n$ termes égaux à 1.`,
  },
  "inegalites-reels": {
    enonce: R`Montrer que pour tous réels $x$ et $y$, $xy\leq\dfrac{x^2+y^2}{2}$.`,
    etapes: [
      { t: R`On part d'un carré, toujours positif : $(x-y)^2\geq0$.`, pourquoi: R`Pour comparer des termes de degré 2, la source n°1 d'inégalités est un carré $\geq0$.` },
      { t: R`En développant : $x^2-2xy+y^2\geq0$, donc $2xy\leq x^2+y^2$.`, pourquoi: R`On isole le terme $xy$ qu'on veut majorer.` },
      { t: R`En divisant par $2>0$ : $xy\leq\dfrac{x^2+y^2}{2}$, avec égalité si et seulement si $x=y$.`, pourquoi: R`Diviser par un positif conserve le sens ; le cas d'égalité vient de $(x-y)^2=0$.` },
    ],
    piege: R`Partir de l'inégalité à prouver et « arriver » à $(x-y)^2\geq0$ sans équivalences : c'est le raisonnement à l'envers.`,
  },
  "limites-formelles": {
    enonce: R`Montrer avec la définition que $u_n=\dfrac{2n+1}{n+3}$ tend vers 2.`,
    etapes: [
      { t: R`$|u_n-2|=\left|\dfrac{2n+1-2n-6}{n+3}\right|=\dfrac{5}{n+3}$.`, pourquoi: R`On calcule d'abord l'écart à la limite et on le simplifie au maximum.` },
      { t: R`Soit $\varepsilon>0$. Posons $N=E\left(\frac5\varepsilon\right)+1$ : c'est un entier et $N>\frac5\varepsilon$.`, pourquoi: R`On cherche $N$ tel que $\frac{5}{n+3}<\varepsilon$ dès que $n\geq N$ ; il suffit que $n>\frac5\varepsilon$.` },
      { t: R`Pour $n\geq N$ : $n+3>n\geq N>\frac5\varepsilon$, donc $|u_n-2|=\frac5{n+3}<\varepsilon$. Ainsi $u_n\to2$.`, pourquoi: R`On vérifie la définition avec le $N$ trouvé, pour un $\varepsilon$ quelconque.` },
    ],
    piege: R`Choisir $N$ qui dépend de $n$ : $N$ ne peut dépendre que de $\varepsilon$.`,
  },
  continuite: {
    enonce: R`Soit $f(x)=\dfrac{x^2-1}{x-1}$ pour $x\neq1$. Peut-on prolonger $f$ par continuité en 1 ?`,
    etapes: [
      { t: R`Pour $x\neq1$ : $f(x)=\dfrac{(x-1)(x+1)}{x-1}=x+1$.`, pourquoi: R`On factorise pour lever la forme indéterminée $\frac00$ ; la simplification est permise car $x\neq1$.` },
      { t: R`$\displaystyle\lim_{x\to1}f(x)=2$, limite finie.`, pourquoi: R`Le prolongement par continuité existe exactement quand la limite est FINIE.` },
      { t: R`On pose $f(1)=2$ : la fonction ainsi prolongée est continue en 1 (c'est $x\mapsto x+1$).`, pourquoi: R`On donne la valeur, et on dit pourquoi c'est la seule possible.` },
    ],
    piege: R`Écrire $f(1)=\frac00$ « donc pas continue » : $f$ n'est pas définie en 1, la question est celle de sa limite.`,
  },
  complexes: {
    enonce: R`Écrire $z=\dfrac{1+2i}{3-i}$ sous forme algébrique.`,
    etapes: [
      { t: R`On multiplie en haut et en bas par le conjugué du dénominateur, $3+i$.`, pourquoi: R`$(3-i)(3+i)=|3-i|^2$ est un RÉEL : on se débarrasse du $i$ au dénominateur.` },
      { t: R`Dénominateur : $(3-i)(3+i)=9+1=10$. Numérateur : $(1+2i)(3+i)=3+i+6i+2i^2=1+7i$.`, pourquoi: R`$i^2=-1$ : c'est là qu'on se trompe le plus souvent.` },
      { t: R`$z=\dfrac{1+7i}{10}=\dfrac1{10}+\dfrac7{10}i$.`, pourquoi: R`Forme algébrique : partie réelle et partie imaginaire séparées.` },
    ],
    piege: R`Diviser terme à terme : $\frac{1+2i}{3-i}\neq\frac13+\frac{2i}{-i}$.`,
  },
  bornes: {
    enonce: R`Déterminer, s'ils existent, la borne supérieure, la borne inférieure, le maximum et le minimum de $A=\left\{(-1)^n+\frac1n,\ n\geq1\right\}$.`,
    etapes: [
      { t: R`On sépare les rangs pairs et impairs : pour $n$ pair, $u_n=1+\frac1n$ ; pour $n$ impair, $u_n=-1+\frac1n$.`, pourquoi: R`$(-1)^n$ ne prend que deux valeurs : on étudie chaque famille séparément, chacune est monotone.` },
      { t: R`Rangs pairs : $1+\frac1n\leq1+\frac12=\frac32$, atteint pour $n=2$. Rangs impairs : $-1+\frac1n\leq0<\frac32$. Donc $\max A=\sup A=\frac32$.`, pourquoi: R`Un majorant qui APPARTIENT à $A$ est le maximum, donc aussi le sup : pas besoin de $\varepsilon$.` },
      { t: R`Rangs impairs : $-1+\frac1n>-1$ et $-1+\frac1n\to-1$ ; rangs pairs : $u_n>1$. Donc $-1$ minore $A$ et pour tout $\varepsilon>0$ il existe $n$ impair avec $u_n<-1+\varepsilon$ : $\inf A=-1$.`, pourquoi: R`$-1$ n'est jamais atteint ($\frac1n>0$) : il faut la caractérisation avec $\varepsilon$, et $A$ n'a pas de minimum.` },
    ],
    piege: R`Croire que le sup est la limite : ici la suite n'a même pas de limite, et le sup ($\frac32$) est atteint en $n=2$.`,
  },
  "partie-entiere": {
    enonce: R`Soit $x\in\mathbb{R}$. Montrer que $\dfrac{E(nx)}{n}\to x$ quand $n\to+\infty$.`,
    etapes: [
      { t: R`Par définition de la partie entière, pour tout $n\geq1$ : $nx-1<E(nx)\leq nx$.`, pourquoi: R`C'est l'encadrement $y-1<E(y)\leq y$ appliqué à $y=nx$ : la seule chose qu'on sait vraiment sur $E$.` },
      { t: R`On divise par $n>0$ (le sens est conservé) : $x-\frac1n<\dfrac{E(nx)}{n}\leq x$.`, pourquoi: R`On fait apparaître la quantité étudiée au milieu.` },
      { t: R`$x-\frac1n\to x$ et $x\to x$ : d'après le théorème des gendarmes, $\dfrac{E(nx)}{n}\to x$.`, pourquoi: R`Les deux bornes ont la même limite : c'est exactement l'hypothèse du théorème.` },
    ],
    piege: R`Écrire $E(nx)=nE(x)$ : faux, $E(2\times0{,}6)=1$ alors que $2E(0{,}6)=0$.`,
  },
  "racines-n": {
    enonce: R`Résoudre dans $]0\,;+\infty[$ l'équation $x^{3/2}=27$, puis simplifier $8^{2/3}\times4^{-1/2}$.`,
    etapes: [
      { t: R`$x^{3/2}=27\iff\left(x^{3/2}\right)^{2/3}=27^{2/3}\iff x=27^{2/3}$.`, pourquoi: R`Sur $]0\,;+\infty[$, $t\mapsto t^{2/3}$ est une bijection : on peut l'appliquer aux deux membres, et $(x^a)^b=x^{ab}$ pour $x>0$.` },
      { t: R`$27^{2/3}=\left(\sqrt[3]{27}\right)^2=3^2=9$. Donc $x=9$.`, pourquoi: R`On lit l'exposant fractionnaire « racine d'abord, puissance ensuite » : les nombres restent petits.` },
      { t: R`$8^{2/3}=(\sqrt[3]8)^2=4$ et $4^{-1/2}=\frac1{\sqrt4}=\frac12$, donc $8^{2/3}\times4^{-1/2}=2$.`, pourquoi: R`Un exposant négatif donne un inverse, le dénominateur $2$ de l'exposant donne une racine carrée.` },
    ],
    piege: R`Écrire $x^{3/2}=27\iff x=\frac{27\times2}{3}$ : on ne « divise » pas par un exposant.`,
  },
  "suites-theoremes": {
    enonce: R`Montrer que $u_n=(-1)^n\dfrac{n}{n+1}$ diverge.`,
    etapes: [
      { t: R`$u_{2n}=\dfrac{2n}{2n+1}\to1$.`, pourquoi: R`On extrait les rangs pairs : $(-1)^{2n}=1$, il ne reste qu'une fraction rationnelle simple.` },
      { t: R`$u_{2n+1}=-\dfrac{2n+1}{2n+2}\to-1$.`, pourquoi: R`Rangs impairs : $(-1)^{2n+1}=-1$.` },
      { t: R`Si $(u_n)$ convergeait vers $\ell$, toutes ses suites extraites tendraient vers $\ell$, donc $\ell=1$ et $\ell=-1$ : absurde. $(u_n)$ diverge.`, pourquoi: R`Deux suites extraites de limites différentes : c'est LE critère de divergence.` },
    ],
    piege: R`Dire « $u_n$ oscille donc diverge » sans preuve : $\frac{(-1)^n}{n}$ oscille aussi, et converge vers 0.`,
  },
  "suites-recurrentes": {
    enonce: R`Soit $u_0=1$ et $u_{n+1}=\dfrac{u_n}{1+u_n}$. Montrer que $(u_n)$ converge et trouver sa limite.`,
    etapes: [
      { t: R`Par récurrence, $u_n>0$ pour tout $n$ : $u_0=1>0$, et si $u_n>0$ alors $u_{n+1}=\frac{u_n}{1+u_n}>0$.`, pourquoi: R`Il faut d'abord savoir que $u_n$ ne s'annule pas et que $1+u_n>0$ pour la suite du calcul.` },
      { t: R`$u_{n+1}-u_n=\dfrac{u_n-u_n(1+u_n)}{1+u_n}=\dfrac{-u_n^2}{1+u_n}<0$ : la suite est décroissante, minorée par 0, donc elle converge vers $\ell\geq0$.`, pourquoi: R`Décroissante et minorée : théorème de la limite monotone. L'existence de la limite AVANT de la chercher.` },
      { t: R`$x\mapsto\frac{x}{1+x}$ est continue sur $[0\,;+\infty[$, donc $\ell=\dfrac{\ell}{1+\ell}$, soit $\ell+\ell^2=\ell$, $\ell^2=0$ : $\ell=0$.`, pourquoi: R`La continuité permet de passer à la limite dans la relation de récurrence. (On peut même montrer que $u_n=\frac1{n+1}$.)` },
    ],
    piege: R`Résoudre $\ell=f(\ell)$ dès le début : sans convergence prouvée, cette équation ne dit rien.`,
  },
  "domaine-parite": {
    enonce: R`Soit $f(x)=\ln\left(\dfrac{1+x}{1-x}\right)$. Déterminer son domaine et sa parité.`,
    etapes: [
      { t: R`$f(x)$ existe si et seulement si $x\neq1$ et $\dfrac{1+x}{1-x}>0$. Tableau de signes : le quotient est positif exactement sur $]-1\,;1[$. Donc $D_f=]-1\,;1[$.`, pourquoi: R`Deux conditions : dénominateur non nul ET argument du ln strictement positif.` },
      { t: R`$D_f$ est symétrique par rapport à 0 : si $x\in D_f$, alors $-x\in D_f$.`, pourquoi: R`Sans domaine symétrique, la question de la parité n'a pas de sens : on le vérifie en premier.` },
      { t: R`$f(-x)=\ln\left(\dfrac{1-x}{1+x}\right)=-\ln\left(\dfrac{1+x}{1-x}\right)=-f(x)$ : $f$ est impaire.`, pourquoi: R`$\ln\frac1a=-\ln a$ : on reconnaît l'inverse de l'argument.` },
    ],
    piege: R`Tester $f(-1)$ et $f(1)$ : ils n'existent pas, et deux valeurs ne prouvent jamais une parité.`,
  },
  "limites-fonctions": {
    enonce: R`Calculer $\displaystyle\lim_{x\to+\infty}\left(\sqrt{x^2+x}-x\right)$.`,
    etapes: [
      { t: R`Forme indéterminée $\infty-\infty$. On multiplie par la quantité conjuguée : $\sqrt{x^2+x}-x=\dfrac{(x^2+x)-x^2}{\sqrt{x^2+x}+x}=\dfrac{x}{\sqrt{x^2+x}+x}$.`, pourquoi: R`Le conjugué transforme une différence de racines en quotient, où la forme devient $\frac\infty\infty$ et se lève en factorisant.` },
      { t: R`Pour $x>0$ : $\sqrt{x^2+x}=x\sqrt{1+\frac1x}$, donc l'expression vaut $\dfrac{1}{\sqrt{1+\frac1x}+1}$.`, pourquoi: R`On factorise par le terme dominant $x$ (et $\sqrt{x^2}=x$ car $x>0$).` },
      { t: R`Quand $x\to+\infty$, $\frac1x\to0$, donc la limite vaut $\dfrac{1}{1+1}=\dfrac12$.`, pourquoi: R`Plus de forme indéterminée : les opérations sur les limites s'appliquent.` },
    ],
    piege: R`« $\sqrt{x^2+x}\approx x$, donc la limite est 0 » : l'écart ne disparaît pas, il tend vers $\frac12$.`,
  },
  bijection: {
    enonce: R`Montrer que $f(x)=\dfrac{e^x}{1+e^x}$ est une bijection de $\mathbb{R}$ sur $]0\,;1[$ et donner sa réciproque.`,
    etapes: [
      { t: R`$f$ est dérivable et $f'(x)=\dfrac{e^x(1+e^x)-e^x\cdot e^x}{(1+e^x)^2}=\dfrac{e^x}{(1+e^x)^2}>0$ : $f$ est continue et strictement croissante.`, pourquoi: R`Les deux hypothèses du théorème de la bijection.` },
      { t: R`$\displaystyle\lim_{-\infty}f=0$ et $\displaystyle\lim_{+\infty}f=\lim\frac{1}{e^{-x}+1}=1$ : $f$ est une bijection de $\mathbb{R}$ sur $]0\,;1[$.`, pourquoi: R`L'image d'un intervalle par une fonction continue strictement croissante est l'intervalle des limites aux bornes.` },
      { t: R`Pour $y\in]0\,;1[$ : $y=\dfrac{e^x}{1+e^x}\iff y+ye^x=e^x\iff e^x=\dfrac{y}{1-y}\iff x=\ln\dfrac{y}{1-y}$. Donc $f^{-1}(y)=\ln\dfrac{y}{1-y}$.`, pourquoi: R`On résout $f(x)=y$ en isolant $x$ ; $\frac{y}{1-y}>0$ justement parce que $y\in]0\,;1[$.` },
    ],
    piege: R`Oublier de préciser l'ensemble d'arrivée : $f$ n'est pas une bijection de $\mathbb{R}$ sur $\mathbb{R}$.`,
  },
  derivabilite: {
    enonce: R`La fonction $f(x)=x|x|$ est-elle dérivable en 0 ?`,
    etapes: [
      { t: R`On forme le taux d'accroissement en 0 : pour $h\neq0$, $\dfrac{f(h)-f(0)}{h}=\dfrac{h|h|}{h}=|h|$.`, pourquoi: R`La dérivabilité en un point se prouve par la DÉFINITION : limite du taux d'accroissement.` },
      { t: R`$|h|\to0$ quand $h\to0$, à gauche comme à droite.`, pourquoi: R`Les limites à gauche et à droite sont égales (et finies) : c'est la condition.` },
      { t: R`Donc $f$ est dérivable en 0 et $f'(0)=0$, alors que $|x|$, elle, ne l'est pas.`, pourquoi: R`Le facteur $x$ « écrase » le point anguleux de $|x|$.` },
    ],
    piege: R`Dériver « $|x|'=1$ » ou appliquer la formule du produit en 0 : $|x|$ n'est pas dérivable en 0, la formule ne s'applique pas.`,
  },
  convexite: {
    enonce: R`Montrer que pour tout $x\in\mathbb{R}$, $e^x\geq1+x$, en utilisant la convexité.`,
    etapes: [
      { t: R`$f(x)=e^x$ est deux fois dérivable et $f''(x)=e^x>0$ : $f$ est convexe sur $\mathbb{R}$.`, pourquoi: R`Le critère pratique : $f''\geq0$ sur un intervalle donne la convexité sur cet intervalle.` },
      { t: R`La tangente en 0 a pour équation $y=f'(0)(x-0)+f(0)=1+x$.`, pourquoi: R`On cherche la droite qu'on veut comparer à $e^x$ : c'est la tangente en 0.` },
      { t: R`Une fonction convexe est au-dessus de ses tangentes, donc $e^x\geq1+x$ pour tout $x$.`, pourquoi: R`C'est la propriété clé des fonctions convexes (la corde est au-dessus, les tangentes en dessous).` },
    ],
    piege: R`Confondre : convexe = courbe au-dessus de ses TANGENTES mais en dessous de ses CORDES.`,
  },
  "fonctions-arc": {
    enonce: R`Calculer $\arcsin\left(\sin\dfrac{5\pi}{6}\right)$.`,
    etapes: [
      { t: R`$\sin\dfrac{5\pi}{6}=\sin\left(\pi-\dfrac{\pi}6\right)=\sin\dfrac\pi6=\dfrac12$.`, pourquoi: R`On calcule d'abord le sinus, avec $\sin(\pi-a)=\sin a$.` },
      { t: R`$\arcsin\dfrac12$ est l'unique réel de $\left[-\dfrac\pi2\,;\dfrac\pi2\right]$ dont le sinus vaut $\dfrac12$ : c'est $\dfrac\pi6$.`, pourquoi: R`$\arcsin$ renvoie TOUJOURS un angle de $[-\frac\pi2\,;\frac\pi2]$.` },
      { t: R`Donc $\arcsin\left(\sin\dfrac{5\pi}6\right)=\dfrac\pi6\neq\dfrac{5\pi}6$.`, pourquoi: R`$\arcsin(\sin\theta)=\theta$ seulement si $\theta\in[-\frac\pi2\,;\frac\pi2]$, et $\frac{5\pi}6$ n'y est pas.` },
    ],
    piege: R`Simplifier $\arcsin(\sin\theta)=\theta$ sans regarder si $\theta$ est dans $[-\frac\pi2\,;\frac\pi2]$.`,
  },
  binome: {
    enonce: R`Quel est le coefficient de $x^3$ dans le développement de $(2x-1)^5$ ?`,
    etapes: [
      { t: R`Binôme : $(a+b)^5=\displaystyle\sum_{k=0}^5\binom5k a^kb^{5-k}$ avec $a=2x$ et $b=-1$.`, pourquoi: R`On identifie $a$ et $b$ AVEC leur signe et leur coefficient : $b=-1$, pas $1$.` },
      { t: R`Le terme en $x^3$ correspond à $k=3$ : $\binom53(2x)^3(-1)^2$.`, pourquoi: R`La puissance de $x$ vient seulement de $a^k=(2x)^k$.` },
      { t: R`$\binom53=10$, $(2x)^3=8x^3$, $(-1)^2=1$ : le coefficient est $10\times8=80$.`, pourquoi: R`On n'oublie pas d'élever le 2 à la puissance 3.` },
    ],
    piege: R`Écrire $(2x)^3=2x^3$ : la puissance porte sur le 2 aussi.`,
  },
  ensembles: {
    enonce: R`Avec $A=[0\,;2]$ et $B=]1\,;3]$, déterminer $A\cap B$, $A\cup B$, $A\setminus B$ et le complémentaire de $A$ dans $\mathbb{R}$.`,
    etapes: [
      { t: R`$A\cap B=]1\,;2]$ (les réels dans les deux) et $A\cup B=[0\,;3]$ (dans l'un ou l'autre).`, pourquoi: R`On dessine les deux intervalles sur une droite : les crochets se lisent sur le dessin.` },
      { t: R`$A\setminus B=[0\,;1]$ : on garde les éléments de $A$ qui ne sont pas dans $B$, et $1\notin B$.`, pourquoi: R`$B$ est ouvert en 1 : 1 n'est pas retiré, le crochet est fermé.` },
      { t: R`$\overline{A}=]-\infty\,;0[\,\cup\,]2\,;+\infty[$.`, pourquoi: R`Le complémentaire inverse les crochets : $0$ et $2$ sont dans $A$, donc pas dans son complémentaire.` },
    ],
    piege: R`Écrire $A\setminus B=[0\,;1[$ : 1 n'appartient pas à $B$, il reste dans $A\setminus B$.`,
  },
  applications: {
    enonce: R`Soit $f:\mathbb{N}\to\mathbb{N}$, $f(n)=2n$. Est-elle injective ? surjective ?`,
    etapes: [
      { t: R`Soient $n,m\in\mathbb{N}$ avec $f(n)=f(m)$. Alors $2n=2m$, donc $n=m$ : $f$ est injective.`, pourquoi: R`On part de $f(n)=f(m)$ et on arrive à $n=m$ : c'est la définition, dans le bon sens.` },
      { t: R`$1\in\mathbb{N}$ n'a pas d'antécédent : $2n=1$ n'a pas de solution entière.`, pourquoi: R`Pour prouver « pas surjective », UN élément sans antécédent suffit.` },
      { t: R`Donc $f$ est injective mais pas surjective, donc pas bijective. (Vue de $\mathbb{N}$ dans les entiers pairs, elle serait bijective.)`, pourquoi: R`La surjectivité dépend de l'ensemble d'arrivée.` },
    ],
    piege: R`Prouver l'injectivité en partant de $n=m$ pour arriver à $f(n)=f(m)$ : c'est vrai pour toute fonction, ça ne prouve rien.`,
  },
  cardinaux: {
    enonce: R`Dans un jeu de 32 cartes (4 as), combien de mains de 5 cartes contiennent exactement 2 as ?`,
    etapes: [
      { t: R`Une main est un ensemble de 5 cartes : l'ordre ne compte pas, on compte avec des $\binom nk$.`, pourquoi: R`Ordre sans importance et sans répétition : combinaisons.` },
      { t: R`On choisit les 2 as parmi 4 : $\binom42=6$ façons ; puis les 3 autres cartes parmi les 28 qui ne sont pas des as : $\binom{28}3=3276$.`, pourquoi: R`« Exactement 2 as » : les 3 autres cartes doivent être choisies HORS des as.` },
      { t: R`Principe multiplicatif : $6\times3276=19\,656$ mains.`, pourquoi: R`Chaque choix d'as se combine avec chaque choix des autres cartes.` },
    ],
    piege: R`Prendre les 3 autres cartes parmi 30 : on pourrait alors tirer un troisième as.`,
  },
  "complexes-expo": {
    enonce: R`Calculer $(1+i)^8$.`,
    etapes: [
      { t: R`$|1+i|=\sqrt2$ et un argument est $\frac\pi4$, donc $1+i=\sqrt2\,e^{i\pi/4}$.`, pourquoi: R`Pour une puissance, la forme exponentielle est bien plus simple que le binôme.` },
      { t: R`$(1+i)^8=(\sqrt2)^8\,e^{i\,8\pi/4}=16\,e^{2i\pi}$.`, pourquoi: R`Moivre : on élève le module à la puissance, on multiplie l'argument.` },
      { t: R`$e^{2i\pi}=1$, donc $(1+i)^8=16$.`, pourquoi: R`On revient à la forme algébrique pour conclure.` },
    ],
    piege: R`Écrire $(1+i)^8=1+i^8=2$ : la puissance ne se distribue pas sur une somme.`,
  },
  "complexes-equations": {
    enonce: R`Résoudre dans $\mathbb{C}$ l'équation $z^2-2z+5=0$.`,
    etapes: [
      { t: R`$\Delta=(-2)^2-4\times5=-16<0$.`, pourquoi: R`Dans $\mathbb{C}$, un discriminant négatif donne quand même deux solutions.` },
      { t: R`$-16=(4i)^2$ : $\delta=4i$ est une racine carrée de $\Delta$.`, pourquoi: R`On cherche $\delta$ tel que $\delta^2=\Delta$ ; on n'écrit jamais $\sqrt{-16}$.` },
      { t: R`$z=\dfrac{2\pm4i}{2}$, soit $z_1=1+2i$ et $z_2=1-2i$.`, pourquoi: R`Coefficients réels : les solutions sont conjuguées, c'est une vérification rapide.` },
    ],
    piege: R`Conclure « pas de solution » comme au lycée : c'était dans $\mathbb{R}$.`,
  },
  polynomes: {
    enonce: R`Déterminer le degré et le coefficient dominant de $P=(X^2+1)^3-X^6$.`,
    etapes: [
      { t: R`$(X^2+1)^3=X^6+3X^4+3X^2+1$ (binôme).`, pourquoi: R`On développe pour voir les termes de plus haut degré.` },
      { t: R`$P=3X^4+3X^2+1$.`, pourquoi: R`Les termes en $X^6$ se simplifient.` },
      { t: R`$\deg P=4$ et son coefficient dominant est 3.`, pourquoi: R`$\deg(A-B)\leq\max(\deg A,\deg B)$ : l'égalité peut être stricte, comme ici.` },
    ],
    piege: R`Dire $\deg P=6$ parce que $\deg(X^2+1)^3=6$ : les termes dominants s'annulent.`,
  },
  "division-poly": {
    enonce: R`Effectuer la division euclidienne de $A=X^3+2X^2-X+1$ par $B=X^2+1$.`,
    etapes: [
      { t: R`$X^3=X\cdot X^2$ : premier terme du quotient $X$. $A-X\cdot B=2X^2-2X+1$.`, pourquoi: R`On élimine le terme de plus haut degré de $A$, exactement comme une division posée.` },
      { t: R`$2X^2=2\cdot X^2$ : terme suivant $+2$. $(2X^2-2X+1)-2B=-2X-1$.`, pourquoi: R`On recommence tant que le degré du reste est $\geq\deg B=2$.` },
      { t: R`$\deg(-2X-1)=1<2$ : on s'arrête. $A=(X+2)(X^2+1)+(-2X-1)$.`, pourquoi: R`Le reste a un degré STRICTEMENT inférieur à celui de $B$ : c'est ce qui rend la division unique.` },
    ],
    piege: R`Continuer la division alors que $\deg R<\deg B$, ou s'arrêter trop tôt.`,
  },
  "racines-poly": {
    enonce: R`Factoriser $P=X^3-3X+2$ dans $\mathbb{R}[X]$.`,
    etapes: [
      { t: R`$P(1)=1-3+2=0$ : 1 est racine. $P'=3X^2-3$ et $P'(1)=0$ : 1 est au moins racine double.`, pourquoi: R`On teste les racines évidentes ($\pm1$, $\pm2$), puis la dérivée pour la multiplicité.` },
      { t: R`$P''=6X$, $P''(1)=6\neq0$ : 1 est racine double exactement, donc $(X-1)^2$ divise $P$.`, pourquoi: R`Première dérivée non nulle en 1 : la seconde, donc ordre 2.` },
      { t: R`$P=(X-1)^2(X+c)$ ; le coefficient constant donne $c=2$ : $P=(X-1)^2(X+2)$.`, pourquoi: R`Identification rapide : $(-1)^2\times c=2$.` },
    ],
    piege: R`S'arrêter à « 1 est racine, donc $P=(X-1)Q$ » sans chercher la multiplicité.`,
  },
  "vecteurs-espace": {
    enonce: R`Soient $\vec u(1,2,-1)$ et $\vec v(0,1,3)$. Calculer $\vec u\cdot\vec v$, $\vec u\wedge\vec v$ et l'aire du parallélogramme qu'ils définissent.`,
    etapes: [
      { t: R`$\vec u\cdot\vec v=1\times0+2\times1+(-1)\times3=-1$.`, pourquoi: R`Le produit scalaire est un NOMBRE : somme des produits des coordonnées.` },
      { t: R`$\vec u\wedge\vec v=(2\times3-(-1)\times1,\ (-1)\times0-1\times3,\ 1\times1-2\times0)=(7,-3,1)$.`, pourquoi: R`Le produit vectoriel est un VECTEUR orthogonal aux deux. Vérification : $(7,-3,1)\cdot\vec u=7-6-1=0$.` },
      { t: R`Aire $=\|\vec u\wedge\vec v\|=\sqrt{49+9+1}=\sqrt{59}$.`, pourquoi: R`La norme du produit vectoriel est l'aire du parallélogramme.` },
    ],
    piege: R`Se tromper de signe dans la deuxième coordonnée du produit vectoriel : vérifie toujours l'orthogonalité.`,
  },
  "plans-droites": {
    enonce: R`Calculer la distance du point $A(1,2,3)$ au plan $\mathcal{P} : 2x-y+2z=3$.`,
    etapes: [
      { t: R`Formule : $d(A,\mathcal P)=\dfrac{|ax_A+by_A+cz_A-d|}{\sqrt{a^2+b^2+c^2}}$ pour $\mathcal P : ax+by+cz=d$.`, pourquoi: R`On écrit la formule avec l'équation sous la forme exacte utilisée (ici $=d$ à droite).` },
      { t: R`Numérateur : $|2\times1-2+2\times3-3|=|3|=3$. Dénominateur : $\sqrt{4+1+4}=3$.`, pourquoi: R`La valeur absolue au numérateur, la norme du vecteur normal au dénominateur.` },
      { t: R`$d(A,\mathcal P)=\dfrac33=1$.`, pourquoi: R`Une distance est toujours positive : c'est le rôle de la valeur absolue.` },
    ],
    piege: R`Oublier le $-d$ (ou son signe) au numérateur : on trouverait $\frac63=2$.`,
  },
};
