// Démonstrations types rédigées comme sur une copie parfaite. Chaque ligne a, dans la marge, ce que le correcteur
// regarde à cet endroit. Les questions de partiel qui demandent ce type de preuve renvoient ici (par la notion).

export const DEMONSTRATIONS = [
  // ------------------------------------------------------------------ Analyse
  {
    id: "sup-epsilon", chapitre: "an-1", notions: ["bornes"], titre: "Montrer qu'un réel est la borne supérieure",
    quand: "« Montrer que sup A = M », « déterminer la borne supérieure ».",
    enonce: String.raw`Soit $A=\left\{1-\dfrac1n,\ n\in\mathbb{N}^*\right\}$. Montrer que $\sup A=1$.`,
    lignes: [
      { t: String.raw`Pour tout $n\in\mathbb{N}^*$, $\frac1n>0$ donc $1-\frac1n<1$ : 1 est un majorant de $A$.`, note: "Étape 1 obligatoire : M majore A." },
      { t: String.raw`Soit $\varepsilon>0$. Montrons qu'il existe $a\in A$ tel que $a>1-\varepsilon$.`, note: "On annonce la caractérisation. Le ε est quelconque : « soit », pas « prenons ε = 0,1 »." },
      { t: String.raw`Comme $\mathbb{N}$ n'est pas majoré, il existe un entier $n\geq1$ tel que $n>\frac1\varepsilon$.`, note: "On justifie l'existence de n (propriété d'Archimède)." },
      { t: String.raw`Alors $\frac1n<\varepsilon$, donc $a=1-\frac1n>1-\varepsilon$, avec $a\in A$.`, note: "On exhibe l'élément et on vérifie qu'il est dans A." },
      { t: String.raw`Aucun réel $1-\varepsilon<1$ ne majore $A$ : 1 est le plus petit des majorants, $\sup A=1$.`, note: "Conclusion qui cite la définition." },
    ],
    attention: [String.raw`Ne pas confondre avec le maximum : ici $1\notin A$, la borne n'est pas atteinte.`, String.raw`Donner des exemples ($n=10$, $n=100$) ne prouve rien : il faut un $\varepsilon$ quelconque.`],
  },
  {
    id: "recurrence", chapitre: "an-2", notions: ["raisonnement", "suites-recurrentes"], titre: "Rédiger une récurrence",
    quand: "« Montrer que pour tout n… » quand la propriété au rang n+1 se déduit du rang n.",
    enonce: String.raw`Soit $u_0=1$ et $u_{n+1}=\sqrt{2+u_n}$. Montrer que pour tout $n\in\mathbb{N}$, $0\leq u_n\leq2$.`,
    lignes: [
      { t: String.raw`Pour $n\in\mathbb{N}$, notons $\mathcal{P}(n)$ : « $0\leq u_n\leq2$ ».`, note: "On nomme la propriété, avec le n." },
      { t: String.raw`Initialisation : $u_0=1$ et $0\leq1\leq2$, donc $\mathcal{P}(0)$ est vraie.`, note: "Vérifiée au premier rang, en calculant." },
      { t: String.raw`Hérédité : soit $n\in\mathbb{N}$ tel que $\mathcal{P}(n)$ est vraie. Alors $2\leq2+u_n\leq4$.`, note: "« Soit n tel que… » : on suppose pour UN n fixé, pas pour tout n." },
      { t: String.raw`La fonction racine carrée est croissante sur $[0\,;+\infty[$, donc $\sqrt2\leq\sqrt{2+u_n}\leq2$, d'où $0\leq u_{n+1}\leq2$ : $\mathcal{P}(n+1)$ est vraie.`, note: "On cite l'argument (croissance) qui permet de passer à la racine." },
      { t: String.raw`Conclusion : par récurrence, pour tout $n\in\mathbb{N}$, $0\leq u_n\leq2$.`, note: "La phrase de conclusion rapporte des points." },
    ],
    attention: [String.raw`Supposer « pour tout $n$, $\mathcal P(n)$ » dans l'hérédité, c'est supposer ce qu'on veut montrer.`],
  },
  {
    id: "monotone-bornee", chapitre: "an-2", notions: ["suites-recurrentes", "suites-theoremes"], titre: "Suite récurrente : convergence et limite",
    quand: "Suite $u_{n+1}=f(u_n)$ : « montrer qu'elle converge et déterminer sa limite ».",
    enonce: String.raw`Avec $u_0=1$, $u_{n+1}=\sqrt{2+u_n}$ et $0\leq u_n\leq2$ (déjà montré), montrer que $(u_n)$ converge et trouver sa limite.`,
    lignes: [
      { t: String.raw`Pour tout $n$, $u_{n+1}-u_n=\sqrt{2+u_n}-u_n=\dfrac{2+u_n-u_n^2}{\sqrt{2+u_n}+u_n}=\dfrac{-(u_n-2)(u_n+1)}{\sqrt{2+u_n}+u_n}$.`, note: "Quantité conjuguée : on fait apparaître un signe lisible." },
      { t: String.raw`Comme $0\leq u_n\leq2$ : $-(u_n-2)\geq0$, $u_n+1>0$ et le dénominateur est $>0$. Donc $u_{n+1}\geq u_n$ : $(u_n)$ est croissante.`, note: "Chaque facteur est justifié par l'encadrement." },
      { t: String.raw`$(u_n)$ est croissante et majorée par 2 : d'après le théorème de la limite monotone, elle converge vers un réel $\ell\in[0\,;2]$.`, note: "Nommer le théorème. Sans lui, on ne peut pas passer à la limite." },
      { t: String.raw`La fonction $x\mapsto\sqrt{2+x}$ est continue sur $[0\,;2]$ ; en passant à la limite dans $u_{n+1}=\sqrt{2+u_n}$ : $\ell=\sqrt{2+\ell}$.`, note: "La continuité justifie le passage à la limite." },
      { t: String.raw`Donc $\ell^2=2+\ell$, soit $(\ell-2)(\ell+1)=0$. Comme $\ell\geq0$, $\ell=2$.`, note: "On élimine la solution parasite avec l'encadrement." },
    ],
    attention: [String.raw`Résoudre $\ell=f(\ell)$ AVANT d'avoir montré la convergence ne prouve rien : une suite peut diverger alors que $f$ a un point fixe.`],
  },
  {
    id: "encadrement", chapitre: "an-2", notions: ["suites-theoremes", "suites-limites"], titre: "Limite par le théorème d'encadrement",
    quand: "Un terme borné (sinus, cosinus, $(-1)^n$) multiplié ou divisé par quelque chose qui tend vers 0 ou l'infini.",
    enonce: String.raw`Montrer que $u_n=\dfrac{n+\cos n}{2n+1}$ converge vers $\frac12$.`,
    lignes: [
      { t: String.raw`Pour tout $n\in\mathbb{N}$, $-1\leq\cos n\leq1$, donc $\dfrac{n-1}{2n+1}\leq u_n\leq\dfrac{n+1}{2n+1}$ (car $2n+1>0$).`, note: "On part d'un encadrement connu et on dit pourquoi le sens des inégalités est conservé." },
      { t: String.raw`$\dfrac{n-1}{2n+1}=\dfrac{1-\frac1n}{2+\frac1n}\to\dfrac12$ et de même $\dfrac{n+1}{2n+1}\to\dfrac12$.`, note: "Les DEUX bornes doivent avoir la même limite." },
      { t: String.raw`D'après le théorème d'encadrement (des gendarmes), $(u_n)$ converge et $\lim u_n=\frac12$.`, note: "Le théorème donne à la fois l'existence et la valeur." },
    ],
    attention: [String.raw`On ne peut pas écrire « $\lim\cos n=\dots$ » : $\cos n$ n'a pas de limite.`],
  },
  {
    id: "continuite-point", chapitre: "an-3", notions: ["continuite", "limites-fonctions"], titre: "Continuité en un point d'une fonction définie par morceaux",
    quand: "« Déterminer a (et b) pour que f soit continue en 0 », « f est-elle continue en x₀ ? ».",
    enonce: String.raw`Soit $f(x)=\dfrac{e^{2x}-1}{x}$ si $x\neq0$ et $f(0)=a$. Pour quelle valeur de $a$ la fonction $f$ est-elle continue en 0 ?`,
    lignes: [
      { t: String.raw`$f$ est continue en 0 si et seulement si $\lim\limits_{x\to0}f(x)=f(0)$.`, note: "On rappelle la définition utilisée." },
      { t: String.raw`Pour $x\neq0$, $\dfrac{e^{2x}-1}{x}=2\times\dfrac{e^{2x}-1}{2x}$, et $\lim\limits_{h\to0}\dfrac{e^h-1}{h}=1$ (taux d'accroissement de $\exp$ en 0).`, note: "On se ramène à une limite de référence, et on la cite." },
      { t: String.raw`Donc $\lim\limits_{x\to0}f(x)=2$.`, note: "" },
      { t: String.raw`$f$ est continue en 0 si et seulement si $a=2$.`, note: "Réponse avec « si et seulement si »." },
    ],
    attention: [String.raw`Si les expressions sont différentes à gauche et à droite, il faut calculer les DEUX limites et les comparer à $f(0)$.`],
  },
  {
    id: "bijection-tvi", chapitre: "an-3", notions: ["bijection", "continuite"], titre: "Existence et unicité d'une solution (théorème de la bijection)",
    quand: "« Montrer que l'équation f(x) = k a une unique solution sur I ».",
    enonce: String.raw`Montrer que l'équation $x^3+x=1$ a une unique solution réelle $\alpha$, et que $\alpha\in\left]\frac12\,;1\right[$.`,
    lignes: [
      { t: String.raw`Soit $g(x)=x^3+x$. $g$ est dérivable sur $\mathbb{R}$ et $g'(x)=3x^2+1>0$ : $g$ est continue et strictement croissante sur $\mathbb{R}$.`, note: "Les DEUX hypothèses : continuité ET stricte monotonie." },
      { t: String.raw`$\lim\limits_{-\infty}g=-\infty$ et $\lim\limits_{+\infty}g=+\infty$, donc $g$ réalise une bijection de $\mathbb{R}$ sur $\mathbb{R}$.`, note: "On donne l'intervalle image grâce aux limites." },
      { t: String.raw`Comme $1\in\mathbb{R}$, l'équation $g(x)=1$ a une unique solution $\alpha$.`, note: "Existence ET unicité viennent de la bijection." },
      { t: String.raw`$g\left(\frac12\right)=\frac58<1$ et $g(1)=2>1$ ; $g$ étant strictement croissante, $\frac12<\alpha<1$.`, note: "Pour localiser : on encadre 1 par deux images." },
    ],
    attention: [String.raw`Le théorème des valeurs intermédiaires seul donne l'existence, pas l'unicité : c'est la stricte monotonie qui donne l'unicité.`],
  },
  {
    id: "derivee-nulle", chapitre: "an-4", notions: ["fonctions-arc", "derivabilite"], titre: "Prouver une identité en dérivant",
    quand: "« Montrer que pour tout x, arcsin x + arccos x = π/2 », « arctan x + arctan(1/x) = … ».",
    enonce: String.raw`Montrer que pour tout $x>0$, $\arctan x+\arctan\dfrac1x=\dfrac\pi2$.`,
    lignes: [
      { t: String.raw`Soit $g(x)=\arctan x+\arctan\frac1x$ sur $]0\,;+\infty[$. $g$ y est dérivable comme somme et composée de fonctions dérivables.`, note: "On justifie la dérivabilité avant de dériver." },
      { t: String.raw`$g'(x)=\dfrac1{1+x^2}+\dfrac{-\frac1{x^2}}{1+\frac1{x^2}}=\dfrac1{1+x^2}-\dfrac{1}{x^2+1}=0$.`, note: "Dérivée de arctan(u) : u'/(1+u²)." },
      { t: String.raw`$g'$ est nulle sur l'INTERVALLE $]0\,;+\infty[$, donc $g$ y est constante.`, note: "Le mot « intervalle » est essentiel : sur ℝ*, ce serait faux." },
      { t: String.raw`$g(1)=\arctan1+\arctan1=\frac\pi4+\frac\pi4=\frac\pi2$. Donc pour tout $x>0$, $g(x)=\frac\pi2$.`, note: "On trouve la constante en un point simple." },
    ],
    attention: [String.raw`Sur $]-\infty\,;0[$, la constante vaut $-\frac\pi2$ : une dérivée nulle sur deux intervalles disjoints donne deux constantes.`],
  },
  {
    id: "inegalite-etude", chapitre: "an-4", notions: ["logarithme", "exponentielle", "fonctions-arc"], titre: "Prouver une inégalité par étude de fonction",
    quand: "« Montrer que pour tout x ≥ 0, ln(1+x) ≤ x », « arctan x ≤ x », « eˣ ≥ 1+x ».",
    enonce: String.raw`Montrer que pour tout $x\geq0$, $\ln(1+x)\leq x$.`,
    lignes: [
      { t: String.raw`Soit $h(x)=x-\ln(1+x)$ sur $[0\,;+\infty[$, dérivable sur cet intervalle.`, note: "On passe tout du même côté : étudier le signe d'une différence." },
      { t: String.raw`$h'(x)=1-\dfrac{1}{1+x}=\dfrac{x}{1+x}\geq0$ pour $x\geq0$ : $h$ est croissante.`, note: "Dérivée mise sous forme d'un seul quotient, signe justifié." },
      { t: String.raw`Donc pour tout $x\geq0$, $h(x)\geq h(0)=0$, c'est-à-dire $\ln(1+x)\leq x$.`, note: "On conclut avec la valeur au bord de l'intervalle." },
    ],
    attention: [String.raw`Tracer les deux courbes à la calculatrice n'est pas une preuve.`],
  },
  // ------------------------------------------------------------------ Algèbre
  {
    id: "negation", chapitre: "al-1", notions: ["quantificateurs", "raisonnement-base"], titre: "Vrai ou faux, puis négation",
    quand: "« Dire si l'assertion est vraie ou fausse, puis écrire sa négation ».",
    enonce: String.raw`$\forall x\in\mathbb{R},\ \exists y\in\mathbb{R},\ y^2=x$. Vraie ou fausse ? Écrire sa négation.`,
    lignes: [
      { t: String.raw`Négation : $\exists x\in\mathbb{R},\ \forall y\in\mathbb{R},\ y^2\neq x$.`, note: "On échange ∀ et ∃, et on nie seulement la fin." },
      { t: String.raw`Prenons $x=-1$. Pour tout réel $y$, $y^2\geq0>-1$, donc $y^2\neq-1$.`, note: "Pour prouver un « il existe », un exemple bien choisi suffit." },
      { t: String.raw`La négation est vraie, donc l'assertion de départ est fausse.`, note: "Conclusion explicite." },
    ],
    attention: [String.raw`Pour prouver un « pour tout », un exemple ne suffit jamais. Pour le réfuter, un seul contre-exemple suffit.`, String.raw`La négation de « A ⇒ B » est « A et non B », pas une implication.`],
  },
  {
    id: "injective-surjective", chapitre: "al-1", notions: ["applications"], titre: "Injective ? Surjective ? Bijective et réciproque",
    quand: "« f est-elle injective, surjective ? », « montrer que g est bijective et donner g⁻¹ ».",
    enonce: String.raw`Soit $f:\mathbb{R}\to\mathbb{R}$, $f(x)=x^2+1$, et $g:[0\,;+\infty[\to[1\,;+\infty[$, $g(x)=x^2+1$.`,
    lignes: [
      { t: String.raw`$f(-1)=f(1)=2$ avec $-1\neq1$ : $f$ n'est pas injective.`, note: "Non injective : DEUX antécédents distincts d'une même image." },
      { t: String.raw`Pour tout $x$, $f(x)\geq1$, donc $0$ n'a pas d'antécédent : $f$ n'est pas surjective.`, note: "Non surjective : UNE valeur de l'ensemble d'arrivée sans antécédent." },
      { t: String.raw`Pour $g$ : soit $y\in[1\,;+\infty[$. On résout $g(x)=y$ avec $x\geq0$ : $x^2=y-1\geq0$, donc $x=\sqrt{y-1}$ (la racine négative est exclue car $x\geq0$).`, note: "Bijective : pour tout y de l'arrivée, UNE et une seule solution dans le départ." },
      { t: String.raw`Tout $y$ a exactement un antécédent : $g$ est bijective et $g^{-1}(y)=\sqrt{y-1}$.`, note: "On donne la formule de g⁻¹ avec sa variable." },
    ],
    attention: [String.raw`La même formule peut être bijective ou non selon les ensembles de départ et d'arrivée.`, String.raw`$g^{-1}$ (réciproque) n'est pas $\frac1g$.`],
  },
  {
    id: "racines-carrees-complexes", chapitre: "al-2", notions: ["complexes-equations"], titre: "Racines carrées d'un complexe, puis équation du second degré",
    quand: "« Déterminer les racines carrées de a+ib », « résoudre z² + bz + c = 0 dans ℂ ».",
    enonce: String.raw`Déterminer les racines carrées de $Z=-3+4i$, puis résoudre $z^2-iz-1+i=0$.`,
    lignes: [
      { t: String.raw`On cherche $\delta=x+iy$ avec $\delta^2=Z$ : $x^2-y^2=-3$ et $2xy=4$. De plus $|\delta|^2=|Z|$ : $x^2+y^2=\sqrt{9+16}=5$.`, note: "Les trois équations, dont celle du module qui simplifie tout." },
      { t: String.raw`En additionnant : $2x^2=2$, $x^2=1$ ; en soustrayant : $y^2=4$. Comme $xy=2>0$, $x$ et $y$ ont le même signe : $\delta=1+2i$ ou $\delta=-1-2i$.`, note: "Le signe de xy choisit les bonnes combinaisons." },
      { t: String.raw`Pour l'équation : $\Delta=(-i)^2-4(-1+i)=-1+4-4i=3-4i$. Ses racines carrées sont $\pm(2-i)$ (même méthode).`, note: "Δ est complexe : on ne parle pas de son signe." },
      { t: String.raw`$z=\dfrac{i\pm(2-i)}{2}$, soit $z_1=1$ et $z_2=-1+i$. Vérification : $z_1+z_2=i$ et $z_1z_2=-1+i$.`, note: "Vérifier par somme et produit des racines prend 10 secondes." },
    ],
    attention: [String.raw`Il y a toujours DEUX racines carrées opposées.`, String.raw`On n'écrit jamais $\sqrt{-3+4i}$ : le symbole $\sqrt{\ }$ est réservé aux réels positifs.`],
  },
  {
    id: "racines-n", chapitre: "al-2", notions: ["complexes-equations", "complexes-expo"], titre: "Racines n-ièmes par la méthode exponentielle",
    quand: "« Résoudre zⁿ = a », « déterminer les racines cubiques de … ».",
    enonce: String.raw`Résoudre dans $\mathbb{C}$ l'équation $z^3=-8i$.`,
    lignes: [
      { t: String.raw`$-8i=8e^{-i\pi/2}$. On cherche $z=re^{i\theta}$ avec $r>0$.`, note: "Forme exponentielle du second membre." },
      { t: String.raw`$z^3=-8i\iff r^3e^{3i\theta}=8e^{-i\pi/2}\iff r^3=8$ et $3\theta=-\frac\pi2+2k\pi$, $k\in\mathbb{Z}$.`, note: "Égalité de deux formes exponentielles : modules égaux, arguments égaux À 2kπ PRÈS." },
      { t: String.raw`Donc $r=2$ et $\theta=-\frac\pi6+\frac{2k\pi}3$ ; $k=0,1,2$ donnent trois solutions distinctes.`, note: "On divise aussi le 2kπ par 3 : c'est ce qui crée les trois solutions." },
      { t: String.raw`$S=\left\{2e^{-i\pi/6},\ 2e^{i\pi/2},\ 2e^{7i\pi/6}\right\}=\{\sqrt3-i,\ 2i,\ -\sqrt3-i\}$.`, note: "Formes algébriques si demandées." },
    ],
    attention: [String.raw`Oublier le $2k\pi$ fait perdre toutes les solutions sauf une.`],
  },
  {
    id: "multiplicite", chapitre: "al-3", notions: ["racines-poly"], titre: "Multiplicité d'une racine et factorisation",
    quand: "« Vérifier que a est racine et déterminer sa multiplicité », « factoriser dans ℝ[X] puis ℂ[X] ».",
    enonce: String.raw`Soit $P=X^3-3X+2$. Montrer que 1 est racine double et factoriser $P$.`,
    lignes: [
      { t: String.raw`$P(1)=1-3+2=0$ : 1 est racine.`, note: "" },
      { t: String.raw`$P'=3X^2-3$ et $P'(1)=0$ ; $P''=6X$ et $P''(1)=6\neq0$.`, note: "On s'arrête à la première dérivée NON nulle." },
      { t: String.raw`Donc 1 est racine de multiplicité exactement 2, et $(X-1)^2$ divise $P$.`, note: "« Exactement » grâce à P''(1) ≠ 0." },
      { t: String.raw`$P=(X-1)^2(X+2)$ (par division euclidienne ou en identifiant le terme constant : $1\times c=2$).`, note: "On montre d'où vient le dernier facteur." },
    ],
    attention: [String.raw`$P(1)=P'(1)=0$ donne « au moins double » ; sans $P''(1)\neq0$, on ne peut pas dire « exactement ».`],
  },
  {
    id: "intersection-plans", chapitre: "al-4", notions: ["plans-droites", "vecteurs-espace"], titre: "Intersection de deux plans",
    quand: "« Montrer que l'intersection de P₁ et P₂ est une droite ; en donner un point et un vecteur directeur ».",
    enonce: String.raw`$\mathcal P_1:x+y-z=1$ et $\mathcal P_2:2x-y+z=2$.`,
    lignes: [
      { t: String.raw`$\vec n_1=(1,1,-1)$ et $\vec n_2=(2,-1,1)$ ne sont pas colinéaires (pas proportionnels) : les plans sont sécants selon une droite $\mathcal D$.`, note: "On justifie que c'est une droite et pas un plan ou le vide." },
      { t: String.raw`En additionnant les équations : $3x=3$, $x=1$, puis $y=z$. Le point $A(1,0,0)$ appartient aux deux plans.`, note: "Un point : on fixe une coordonnée ou on combine les équations." },
      { t: String.raw`Un vecteur directeur est orthogonal aux deux normales : $\vec u=\vec n_1\wedge\vec n_2=(1\cdot1-(-1)(-1),\ (-1)\cdot2-1\cdot1,\ 1\cdot(-1)-1\cdot2)=(0,-3,-3)$, ou $(0,1,1)$.`, note: "Le produit vectoriel des normales dirige l'intersection." },
      { t: String.raw`$\mathcal D$ : $(x,y,z)=(1,t,t)$, $t\in\mathbb{R}$. Vérification : $1+t-t=1$ et $2-t+t=2$.`, note: "Vérifier dans les deux équations sécurise la réponse." },
    ],
    attention: [String.raw`Un vecteur normal n'est pas un vecteur directeur du plan.`],
  },
];

export const demonstration = (id) => DEMONSTRATIONS.find((d) => d.id === id) || null;
export const demonstrationsDe = (idNotion) => DEMONSTRATIONS.filter((d) => d.notions.includes(idNotion));
