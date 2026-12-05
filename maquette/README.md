# Maquette : Snap d'Erreur + Slingshot

Prototype cliquable du parcours phare (Hackathon Euratech 2026, « Éducation de demain »).

Ouvrir `index.html` dans un navigateur (double-clic). Aucune installation.

Parcours :
1. **Snap** : l'élève photographie sa copie, la formule est lue (démo : formule d'exemple).
2. **Conséquence** : la fusée suit *sa* formule `y(t) = ½·g·t² − v₀·sin α·t` et s'enterre à 13,7 m.
3. **Slingshot** : l'élève tire la fusée (glisser ou curseurs) jusqu'à toucher la plateforme, avec la vraie physique.
4. **Correction** : la bonne formule apparaît avec les valeurs de son tir, XP et badge.

La simulation est déterministe (canvas, g = 9,81). Dans la vraie app, l'IA (Gemini) ne fera que lire la formule sur la photo.
