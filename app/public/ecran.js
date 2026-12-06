// Adapte la taille de l'interface à l'écran (ordinateurs seulement) : même rendu sur un portable 1280 px et un écran 2560 px.
// Référence : un écran de 1440 x 820 px affiché tel quel. Plus grand : on agrandit ; plus bas : on réduit un peu. Téléphones et tablettes : inchangés.
(function () {
  var reel = window.devicePixelRatio || 1, root = document.documentElement;
  function calc() {
    var w = window.innerWidth, h = window.innerHeight, z = 1;
    if (w >= 1024) z = Math.max(0.85, Math.min(w / 1440, h / 820, 2.4));
    if (z > 0.97 && z < 1.06) z = 1;
    z = Math.round(z * 100) / 100;
    root.style.zoom = z === 1 ? "" : z;
    root.style.setProperty("--z", z);
  }
  // Les canvas lisent devicePixelRatio : on y inclut le zoom pour garder des courbes nettes.
  try { Object.defineProperty(window, "devicePixelRatio", { configurable: true, get: function () { return reel * (parseFloat(root.style.zoom) || 1); } }); } catch (e) {}
  calc();
  var t; window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(calc, 120); });
})();
