/* Maquette « Copie corrigée » : réécriture des textes. Tutoiement partout, phrases courtes,
   un seul verbe par bouton, pas de deux-points dans les titres. Ne touche qu'au texte. */
(function () {
  var T = [
    ["[data-view=accueil] .hero2 p.sub", "Prends ta copie en photo. aXio trouve la ligne qui coince, te montre pourquoi sur une courbe, et c'est toi qui corriges."],
    ["[data-view=accueil] .ctas .btn:not(.ghost)", "Scanner ma copie"],
    ["[data-view=accueil] .ctas .btn.ghost", "Voir un exemple"],
    ["#resume b", "Reprendre mon cours"],
    ["#resume small", "Tu repars là où tu t'es arrêté."],
    [".tiles .tile:not(#resume):not(.dark) b", "Explorer les cours"],
    [".tiles .tile:not(#resume):not(.dark) small", "Tous les chapitres, du plus simple au plus costaud."],
    [".tiles .tile.dark b", "Scanner un exercice"],
    [".tiles .tile.dark small", "Une photo suffit."],
    [".px-banner b", "Ce qu'on prépare après le scan"],
    [".px-banner small", "Des tuteurs, un parcours de révision, des classes virtuelles et des défis entre lycées."],
    [".px-banner .px-go", "Voir ce qui arrive"],
    ["[data-view=explorer] .lead", "Le module M11, Mathématiques élémentaires (L1 PEIP, semestre 1), chapitre par chapitre. Tout vient du polycopié."],
    ["#scan h1", "Scanner une copie"],
    ["#scan .lead", "Une photo de ta copie, de ton DS ou de ton DM. aXio te montre où ça coince, sans te donner la réponse."],
    ["#drop > b", "Dépose ta photo ici"],
    ["#drop > small", "PNG, JPG ou capture d'écran"],
    ["#demo", "un exemple"],
    ["[data-view=favoris] .lead", "Les chapitres que tu gardes sous le coude."],
    ["[data-view=plus] > .pill", "Bientôt"],
    ["[data-view=plus] > h1", "Et après le scan ?"],
    ["[data-view=plus] > .lead", "Aujourd'hui, aXio te montre tes erreurs. Demain, elles serviront à réviser seul, à réserver un tuteur qui les connaît déjà, et à montrer à ton prof où toute la classe bloque."],
    [".px-prev", "Aperçu, pas encore cliquable."],
  ];
  // Libellés en majuscules des filtres -> casse normale
  var CASSE = { "FILIÈRE": "Filière", "CATÉGORIE": "Catégorie", "DIFFICULTÉ": "Difficulté", "AFFICHER": "Afficher" };
  function setText(el, t) {
    // garde les icônes (svg) devant le texte
    var n = el.lastChild;
    if (n && n.nodeType === 3 && el.children.length) { if (n.textContent.trim() !== t) n.textContent = " " + t; }
    else if (!el.children.length && el.textContent !== t) el.textContent = t;
  }
  function retouche() {
    T.forEach(function (p) { document.querySelectorAll(p[0]).forEach(function (el) { setText(el, p[1]); }); });
    var note = document.querySelector(".copy-demo .note");
    if (note && !note.dataset.mq) { note.dataset.mq = 1; note.innerHTML = "<b>Ligne 3.</b> Ici le produit vaut 1, pas 0 : la règle du produit nul ne marche pas. Trace x² − 4x et la droite y = 1 pour voir où elles se croisent."; }
    var d = document.querySelector("#drop .demos");
    if (d && d.firstChild && d.firstChild.nodeType === 3) d.firstChild.textContent = "Pas de copie sous la main ? Essaie ";
    document.querySelectorAll(".filters small").forEach(function (s) { if (CASSE[s.textContent]) s.textContent = CASSE[s.textContent]; });
  }
  var t = 0;
  function plusTard() { clearTimeout(t); t = setTimeout(retouche, 30); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", retouche); else retouche();
  addEventListener("hashchange", plusTard);
  new MutationObserver(plusTard).observe(document.documentElement, { childList: true, subtree: true });
})();
