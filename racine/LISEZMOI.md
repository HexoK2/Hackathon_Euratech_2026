# Racine (nom de code)

Le futur produit d'aXio : on remonte à l'erreur derrière l'erreur, on montre sa conséquence, on la répare.

## Lancer en local
1. Ouvre un terminal dans ce dossier.
2. `node serveur.mjs`
3. Ouvre http://localhost:5173

Aucune installation (pas de npm install). Il faut seulement Node 18 ou plus.

## IA (facultatif)
Sans clé, tout marche en mode démo. Pour activer le scan de vraies copies et le coach Gemini :
copie `.env.exemple` en `.env` et mets ta clé. Si ce dossier est à la racine du dépôt aXio, la clé de `app/.dev.vars` est reprise automatiquement.

## Pour une démo rapide
Sur l'accueil, clique « Voir avec un profil de démo ».

## Où sont les choses
- `SPEC.md` : l'idée produit et les schémas de données.
- `public/js/donnees/` : 35 notions, 67 idées fausses, test express, 126 exercices.
- `public/js/visu/` : les 13 visualisations (page de test : http://localhost:5173/galerie-visu.html).
- `public/js/vues/` : les écrans. `public/js/moteur/` : profil, vraies causes, parcours, partiel.
- `node outils/verifier-donnees.mjs` vérifie la cohérence du contenu (demande KaTeX en local, facultatif).
- Le nom du produit est écrit une seule fois, dans `public/js/config.js`.

## Partiels du S1 (L1 MIASHS Lille)

- 22 notions du programme d'Analyse 1 et d'Algèbre 1 ajoutées (`donnees/notions-l1.js`), avec 46 idées fausses (`erreurs-l1.js`) et 70 exercices (`exercices-l1.js`).
- `donnees/programme.js` : les chapitres des deux cours et les notions qui les couvrent.
- `donnees/examens.js` : 24 exercices d'examen blanc (4 chapitres × 2 matières × 3 niveaux), sujets de 2 h sur 20.
- Écrans : Réviser (`#/revision`, répétition espacée), Programme (`#/programme`), Examens blancs (`#/examens`).
- Les réponses tapées acceptent des expressions : `sqrt(2)`, `pi/4`, `e^2`, `ln(3)`, `2/3`.

### Vérifier les maths

```
node outils/verifier-donnees.mjs     # cohérence + chaque formule KaTeX
pip install sympy
python3 outils/verifier-maths.py     # recalcule chaque réponse numérique avec sympy
```

### Partiels blancs complets (public/js/donnees/partiels.js)
Format d'un vrai sujet : 2 h, sur 20, quatre exercices en plusieurs questions (surtout des démonstrations à rédiger sur papier, auto-corrigées au barème). Chaque question a un coup de pouce : le révéler divise ses points par deux. Les sujets courts adaptatifs de examens.js deviennent « Entraînement ciblé » (45 min).

### Démonstrations types, visualisations de L1, essai d'informatique
- `#/demonstrations` (donnees/demonstrations.js) : 14 preuves rédigées ligne par ligne, avec en marge ce que le correcteur vérifie. Les corrigés de partiels et les pages de notions y renvoient.
- visu/l1.js : borne sup et ε, suite récurrente en escalier, suites adjacentes, asymptotes, bijection et dichotomie, arcsin(sin θ), racines n-ièmes.
- `#/info` (donnees/info.js) : essai Python, 27 programmes « qu'affiche ce programme ? » et un mini-partiel sur 20. `python3 outils/verifier-info.py` exécute chaque programme et vérifie la bonne réponse.

### Version « tout pour les partiels » (épurée)
- Navigation réduite à 5 entrées : Aujourd'hui (la séance du jour en 4 étapes), Maths, Rédiger, Info, Examens blancs.
- `#/ateliers` (donnees/ateliers.js) : 13 démonstrations NOUVELLES à rédiger, soit sur sa feuille puis auto-correction ligne par ligne, soit en choisissant chaque ligne. Chaque mauvaise ligne dit pourquoi elle perd des points et renvoie à la notion racine.
- `#/info/code/:id` (donnees/info-code.js) : 24 fonctions ou programmes à écrire. Python tourne dans le navigateur (Pyodide, public/vendor/pyodide, dans un Web Worker avec délai pour les boucles infinies). Quand le code se comporte comme une copie fausse connue, on affiche l'idée fausse ; sinon l'erreur Python est traduite. `python3 outils/verifier-info.py` vérifie solutions et copies fausses.
- donnees/exemples-l1.js : un exemple corrigé, dévoilé étape par étape avec le « pourquoi », pour chaque notion de L1 du programme.
- visu/l1b.js : sécantes et dérivée, diagramme à flèches injective/surjective, produit de complexes, multiplicité, partie entière, convexité.
- public/_headers : le code est revalidé à chaque visite (plus besoin de Ctrl+F5 après une mise en ligne).
