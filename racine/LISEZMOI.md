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
