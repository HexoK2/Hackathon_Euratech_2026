# Snap d'Erreur : scan de copie

Scanne une copie de maths (DS/DM, faite ou non). Gemini repère les erreurs, elles sont surlignées en jaune.
Au survol : pop-up avec la courbe de *ta* formule et les points imposés par l'énoncé (curseur déplaçable).
Pas de correction donnée : tu tapes ta correction, elle est vérifiée par calcul local (math.js), et seulement là
on montre la bonne courbe, l'explication et le lien vers le cours.

## Lancer en local

```
cd app
npm install
copy .dev.vars.example .dev.vars   # puis colle ta clé Google AI Studio dedans
npm run dev                        # http://localhost:8788
```

Sans clé, le bouton « copie de Léa » marche (mode démo, zéro appel API).

## Économie de quota

- Une copie déjà scannée est en cache (localStorage, clé = hash de l'image) : 0 appel la 2e fois.
- L'image est réduite à 1600 px avant envoi.
- Mode démo : `public/demo/scan.json` + `public/demo/copie.svg`.

## Fichiers

- `public/app.js` : scan, surlignage, pop-up, graphique, vérification.
- `functions/api/scan.js` : appel Gemini (clé côté serveur, modèle via `GEMINI_MODEL`).
- `public/cours.html` : mini-cours ciblés par le lien « Revoir le cours ».

## Déployer (Cloudflare Pages)

`npm run deploy`, puis ajouter `GEMINI_API_KEY` dans les variables du projet Cloudflare.
