# Racine (nom de code) : spec de construction

> Nom de code « Racine ». Le vrai nom sera choisi plus tard : il ne doit apparaître QUE via `NOM` dans `public/js/config.js`.

## L'idée en une phrase
Les autres corrigent l'étape fausse. Racine remonte à **l'erreur derrière l'erreur** (la notion du lycée qui manque vraiment), te fait **voir la conséquence** de ton erreur dans une visualisation interactive que tu répares toi-même, et tient une **carte vivante** de ce que tu sais. Cible : étudiants de L1 (MIASHS, Polytech, sciences, éco) qui galèrent à cause des trous du lycée. Matière de départ : les maths (de la Seconde à la L1).

## Les angles que personne n'a (à rendre évidents dans l'interface)
1. **Diagnostic à la racine** : chaque erreur est reliée à une « idée fausse » du catalogue, puis on remonte le graphe des prérequis jusqu'à la notion racine. On affiche la chaîne : « ton erreur → ce qui la cause → la vraie racine ».
2. **Labo des conséquences** : chaque idée fausse a une visualisation où l'on voit ce qu'elle provoque (la tangente quitte la courbe, le placement bancaire s'effondre, la solution disparaît…) et où l'étudiant **répare** à la main (glisser, ajuster) avant de voir la bonne règle.
3. **Carte vivante** : graphe des notions Seconde → L1, coloré selon l'état (inconnue, trou, fragile, solide). C'est le profil ET le jeu.
4. **Cours sur-mesure** : court, centré sur TON erreur : la visualisation, la règle, 3 exercices dont un **piège construit sur ton idée fausse**.
5. **Mode partiel** : date du partiel → plan jour par jour construit sur tes erreurs récurrentes + partiel blanc qui vise tes pièges.
6. **Promo** : vue enseignant (données simulées, clairement marquées comme telles) : « 62 % de la promo tombe dans ce piège », carte des lacunes de la promo, quoi refaire en TD.
7. **Coach socratique** : ne donne jamais la réponse, pose des questions ; connaît ta carte. Avec Gemini si une clé est présente, sinon échelle d'indices tirée du catalogue.

## Technique
- Aucune dépendance npm. `node serveur.mjs` sert `public/` sur http://localhost:5173 et expose `/api/*`.
- Front : HTML + CSS + modules ES natifs (`<script type="module">`), routeur par hash. Pas de framework, pas de build.
- Formules : KaTeX vendu localement (`public/vendor/katex/`). Dans les données, les maths s'écrivent entre `$...$` (en ligne) ou `$$...$$` (bloc). Fonction `rendreMaths(el)` dans `public/js/maths.js`.
- Données en modules ES purs (aucun accès au DOM) pour pouvoir aussi être importées côté serveur (Node).
- Tout est en français, tutoiement pour l'étudiant. Pas d'emoji. Pas de dégradés. Pas de flèches décoratives sur les cartes. Pas de mot coloré dans les titres. Le rouge est réservé aux erreurs.
- État de l'étudiant : `localStorage` (clé préfixée `racine:`).

## Arborescence
```
serveur.mjs                 (Claude principal)
public/index.html           (agent Application)
public/css/                 (agent Application) ; tokens de base dans css/tokens.css (fourni)
public/js/config.js         (fourni)
public/js/maths.js          (fourni)
public/js/donnees/notions.js, erreurs.js, diagnostic.js, exercices.js   (agent Contenu)
public/js/visu/commun.js    (fourni : petit kit de tracé SVG)
public/js/visu/index.js     (fourni : registre)
public/js/visu/<id>.js      (agents Visu A et Visu B)
public/galerie-visu.html    (fourni : page de test de toutes les visus)
public/js/moteur/*.js, public/js/vues/*.js, public/js/app.js, public/js/donnees/promo.js  (agent Application)
outils/verifier-donnees.mjs (fourni : vérifie le contenu et le KaTeX)
```

## Identifiants des notions (fixés, à utiliser tels quels)
| id | titre | niveau |
|---|---|---|
| fractions | Calcul fractionnaire | Seconde |
| puissances | Puissances | Seconde |
| racines | Racines carrées | Seconde |
| developpement | Développer, factoriser, identités remarquables | Seconde |
| equations | Équations (1er degré, produit nul) | Seconde |
| inequations | Inéquations et signes | Seconde |
| fonctions | Fonctions : image, antécédent, courbe | Seconde |
| valeur-absolue | Valeur absolue et distance | Seconde |
| raisonnement-base | Implication, réciproque, contre-exemple | Seconde |
| second-degre | Second degré | Première |
| transformations | Courbes translatées et dilatées | Première |
| derivee | Nombre dérivé et tangente | Première |
| derivees-regles | Dérivées : somme, produit, quotient | Première |
| suites | Suites arithmétiques et géométriques | Première |
| exponentielle | Fonction exponentielle | Première |
| trigo | Cercle trigonométrique, cos et sin | Première |
| composition | Fonctions composées | Terminale |
| derivee-composee | Dérivée d'une composée | Terminale |
| logarithme | Logarithme népérien | Terminale |
| limites | Limites et formes indéterminées | Terminale |
| croissances-comparees | Croissances comparées | Terminale |
| suites-limites | Convergence des suites | Terminale |
| primitives | Primitives | Terminale |
| integrales | Intégrales et aires | Terminale |
| quantificateurs | Quantificateurs et négation | L1 |
| raisonnement | Contraposée, absurde, récurrence | L1 |
| sommes | Sommes et symbole Σ | L1 |
| inegalites-reels | Majorer, minorer, inégalités | L1 |
| limites-formelles | Définition formelle des limites | L1 |
| continuite | Continuité et TVI | L1 |
| dl | Développements limités | L1 |
| ipp | Intégration par parties | L1 |
| equa-diff | Équations différentielles du 1er ordre | L1 |
| complexes | Nombres complexes | L1 |
| systemes | Systèmes linéaires | L1 |

## Catalogue des visualisations (fixé)
Chaque module `public/js/visu/<id>.js` exporte :
```js
export const meta = { id, titre, cas: { <casId>: { titre, notion, idee_fausse } } };
export function monter(el, { cas, mode = "erreur", onReussite = () => {}, onEtat = () => {} } = {}) { ...; return { detruire() {} }; }
```
- `mode: "erreur"` : on montre d'abord la version de l'étudiant (rouge, idée fausse) superposée à la réalité, une phrase qui dit la conséquence concrète, puis l'étudiant **répare** par une manipulation (glisser un point, un curseur, cliquer les bonnes solutions…). Quand c'est réparé : la bonne règle apparaît (KaTeX), et `onReussite()` est appelé une seule fois.
- `mode: "libre"` : exploration pour une leçon (pas de version fausse imposée, manipulations libres, la règle est visible).
- `onEtat(texte)` : facultatif, pour signaler à l'app une étape (ex. « réparé »).
- Doit marcher à la souris ET au doigt (pointer events), au clavier si possible (curseurs `<input type=range>` accessibles), s'adapter à la largeur de `el` (360 px à 900 px), et respecter `prefers-reduced-motion`.
- Les mathématiques affichées doivent être EXACTES (fonctions, pentes, aires, valeurs). Vérifie chaque calcul.

| visu id | cas (casId : idée fausse) | notion |
|---|---|---|
| tangente | chaine-sinus : $(\sin x^2)' = \cos x^2$ ; chaine-puissance : $((2x-1)^3)' = 3(2x-1)^2$ ; produit : $(x e^x)' = e^x$ ; quotient : $(1/x)' = 1/x^2$ | derivee-composee / derivees-regles |
| aire | primitive-puissance : $\int x^2 = x^3$ ; signe : aire sous l'axe comptée positive ($\int_{-1}^{2}(x^2-1)dx$) ; bornes : bornes inversées | integrales / primitives |
| limite | fi-quotient : $\frac{2x^2+1}{x^2+3} \to 1$ (« ∞/∞ = 1 ») ; fi-produit : $x e^{-x} \to +\infty$ ; fi-difference : $\sqrt{x^2+x}-x \to 0$ | limites / croissances-comparees |
| suite | geo-arith : placement à 5 % calculé $u_n = u_0 + 1{,}05n$ ; raison : $u_n=u_0 q^{n+1}$ (décalage d'indice) ; somme-geo : somme des $q^k$ fausse | suites / sommes |
| exp-log | ln-somme : $\ln(a+b)=\ln a+\ln b$ ; exp-somme : $e^{a+b}=e^a+e^b$ ; ln-puissance : $\ln(a^n) = (\ln a)^n$ | logarithme / exponentielle |
| cercle-trigo | sin-cos : inverser cos et sin ; signe : signe de cos/sin dans le mauvais quadrant ; radians : confondre degrés et radians | trigo |
| identites | carre-somme : $(a+b)^2=a^2+b^2$ (preuve géométrique avec les rectangles $ab$ manquants) ; difference : $(a-b)^2=a^2-b^2$ | developpement |
| fractions | somme : $\frac1a+\frac1b=\frac1{a+b}$ ; simplification : $\frac{a+b}{a}=b$ | fractions |
| inequation | negatif : $-2x<6 \Rightarrow x<-3$ ; carre : $x^2>4 \Rightarrow x>2$ ; inverse : $x<2 \Rightarrow \frac1x>\frac12$ | inequations |
| equation | produit-non-nul : $x(x-4)=1 \Rightarrow x=1$ ou $x-4=1$ ; diviser-par-x : $x^2=3x \Rightarrow x=3$ ; racine : $x^2=9 \Rightarrow x=3$ | equations / second-degre |
| transformation | translation : $f(x+2)$ décale à droite ; dilatation : $f(2x)$ étire | transformations |
| racine-carree | somme : $\sqrt{a+b}=\sqrt a+\sqrt b$ ; carre : $\sqrt{x^2}=x$ | racines / valeur-absolue |
| logique | reciproque : « si $P$ alors $Q$ » donc « si $Q$ alors $P$ » ; negation : $\neg(\forall x, P(x)) = \forall x, \neg P(x)$ | raisonnement-base / quantificateurs |

## Schémas de données (agent Contenu)

`notions.js`
```js
export const NIVEAUX = ["Seconde", "Première", "Terminale", "L1"];
export const NOTIONS = [
  { id: "derivee-composee", titre: "Dérivée d'une composée", niveau: "Terminale", domaine: "Analyse",
    prerequis: ["composition", "derivees-regles"],           // ids de notions, graphe sans cycle
    resume: "Une phrase simple.",
    regle: "$$(u \\circ v)' = (u' \\circ v)\\times v'$$",    // la règle clé (KaTeX)
    explication: "3 à 6 phrases claires, tutoiement, avec $...$",
    visu: { id: "tangente", cas: "chaine-sinus" } }         // ou null
];
```
`erreurs.js` (l'atlas des idées fausses, au moins 40)
```js
export const ERREURS = [
  { id: "chaine-oubli", notion: "derivee-composee", racine: "composition",  // racine = notion à la vraie cause (ancêtre de notion dans le graphe, ou notion elle-même)
    titre: "Oublier de dériver l'intérieur",                                   // court, sans jargon
    faux: "$(\\sin x^2)' = \\cos x^2$", juste: "$(\\sin x^2)' = 2x\\cos x^2$",
    pourquoi: "1 à 2 phrases : pourquoi c'est faux, sans faire la leçon.",
    pourquoi_racine: "1 phrase : pourquoi la vraie cause est la notion racine.",
    consequence: "1 phrase concrète : ce que cette erreur provoque.",
    visu: { id: "tangente", cas: "chaine-sinus" },                            // ou null si aucune visu ne colle
    indices: ["question socratique 1", "indice 2 plus précis", "indice 3 presque la réponse"],
    frequence: 0.41 }                                                          // part de la promo simulée qui tombe dedans (0..1)
];
```
`diagnostic.js` : le test express (12 à 16 questions, 10 minutes, du lycée vers la L1). Chaque mauvais choix est un **distracteur diagnostique** relié à une idée fausse.
```js
export const TEST_EXPRESS = [
  { id: "q-chaine", notion: "derivee-composee", enonce: "Dérivée de $f(x) = (2x-1)^3$ ?",
    choix: [ { texte: "$6(2x-1)^2$", juste: true },
             { texte: "$3(2x-1)^2$", erreur: "chaine-oubli" },
             { texte: "$6x^2$", erreur: "..." } ] }
];
```
`exercices.js` : au moins 3 exercices par notion de Seconde à Terminale, au moins 2 par notion de L1.
```js
export const EXERCICES = [
  { id: "ex-dc-1", notion: "derivee-composee", type: "qcm", enonce: "...", choix: [ ... comme ci-dessus ... ], explication: "..." },
  { id: "ex-dc-2", notion: "derivee-composee", type: "valeur", enonce: "Calcule $f'(0)$ pour ...", reponse: 6, tolerance: 0.001,
    pieges: [ { valeur: 3, erreur: "chaine-oubli" } ], explication: "..." },
  // piege: true => exercice construit spécialement sur une idée fausse (champ cible: "<erreur id>")
  { id: "ex-dc-3", notion: "derivee-composee", type: "qcm", piege: true, cible: "chaine-oubli", enonce: "...", choix: [...], explication: "..." }
];
```
Chaque idée fausse de `ERREURS` doit avoir au moins un exercice `piege: true, cible: <son id>`.

## Moteur (agent Application)
- Profil : maîtrise par notion (0..1) + journal des preuves ; états : `inconnue` (aucune preuve), `trou` (< 0,35), `fragile`, `solide` (≥ 0,75). Erreurs récurrentes = idées fausses vues ≥ 2 fois.
- Racine : chemin dans le graphe des prérequis de `notion` jusqu'à `racine` (BFS), affiché comme une chaîne.
- Parcours : les notions faibles nécessaires à l'objectif, dans l'ordre topologique (racines d'abord).
- Partiel : date → plan jour par jour (répétition espacée sur les idées fausses récurrentes), partiel blanc de 8 questions qui privilégie les pièges.

## API locale (Claude principal)
- `GET /api/statut` → `{ ia: boolean }`
- `POST /api/scan` `{ image: base64, mime }` → `{ titre, lignes: [{texte}], erreurs: [{ ligne, reponse_eleve, enonce, erreur: <id catalogue>|null, notion: <id>, titre, pourquoi }] }` ; 503 `{ demo: true }` sans clé.
- `POST /api/coach` `{ messages: [{role:"user"|"model", texte}], contexte: { erreur, notion, carte } }` → `{ texte }` ; 503 `{ demo: true }` sans clé.
- Le front doit toujours avoir un repli sans IA (copies de démo pré-analysées dans `public/demo/`, coach par indices).
