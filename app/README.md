# aXio : scan d'erreur et cours de maths

Scanne une copie de maths (DS/DM, faite ou non). Gemini repère les erreurs, elles sont surlignées en jaune.
Au survol : pop-up avec la courbe de *ta* formule et les points imposés par l'énoncé (curseur déplaçable).
Pas de correction donnée : tu tapes ta correction, elle est vérifiée par calcul local (math.js), et seulement là
on montre la bonne courbe, l'explication et le lien vers le cours.

## Cours (Explorer, Favoris, Profil)

- `public/courses.js` : chapitres et sections **recopiés de la table des matières** du polycopié M11 (le PDF n'est plus dans le dépôt).
  La page d'une section affiche les vraies pages du PDF (pdf.js) : aucun contenu inventé.
- Défis gamifiés (+10 XP) : chaque défi cite le passage et la page du PDF qui le justifie ; la réponse est vérifiée par calcul (math.js).
- Favoris, XP, niveaux et badges : gardés dans le navigateur (localStorage).
- Le scan renvoie vers la section précise (`cours` = id de section, ex. "5.2"), choisie par Gemini dans une liste fermée.
- Attention : déployer en public rend le PDF du cours accessible à tous.

## Leçons progressives (façon Brilliant)

- `public/lessons.js` : leçons par section (pour l'instant **7.1** et **5.2**), 3 blocs (facile, moyen, difficile).
  Chaque bloc : exemple interactif → cours (définitions citées avec leur page) → exercice vérifié par calcul.
- `public/lesson.js` : moteur (une étape à la fois, bloc suivant débloqué à la réussite, indice après 2 échecs, XP).
- Le scan ouvre `#/lecon/<section>/<bloc>` (champ `bloc` renvoyé par Gemini).

## Connexion Google + Firestore

- Colle le `firebaseConfig` dans `public/firebase-config.js` (config publique, la sécurité vient des règles).
- Règles : `firestore.rules` (chaque utilisateur ne lit/écrit que `users/{uid}`).
- Sans config : tout reste en localStorage.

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
- `public/nav.js` : navigation, répertoire, page de cours, défis, favoris, profil.
- `public/store.js` : XP, favoris, progression.

## Déployer (Cloudflare Pages)

Projet Pages `axio-school` → https://axio-school.pages.dev

```
npx.cmd wrangler pages deploy --branch main
npx.cmd wrangler pages secret put GEMINI_API_KEY --project-name axio-school
```
