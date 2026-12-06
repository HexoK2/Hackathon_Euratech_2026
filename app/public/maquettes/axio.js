/* Style par défaut aXio (Atelier revisité) : la mascotte remplace la lettre du profil en haut,
   la barre de recherche n'apparaît que là où on cherche (Explorer, Favoris, cours). */
(function () {
  var SANS = /^(accueil|scanner|profil|vitrine|plus|confidentialite|mentions)$/;
  function vue() { return ((location.hash || "#/accueil").slice(2).split(/[/?]/)[0]) || "accueil"; }
  function maj() {
    document.documentElement.classList.toggle("sans-recherche", SANS.test(vue()));
    var a = document.getElementById("avatar");
    if (a && typeof myOwl === "function" && !a.querySelector("img,svg")) { a.innerHTML = myOwl(34); a.setAttribute("aria-label", "Mon profil"); }
  }
  addEventListener("hashchange", maj);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", maj); else maj();
  setTimeout(maj, 600); setTimeout(maj, 2000);
})();
