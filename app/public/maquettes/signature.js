/* Maquettes « Signature » (Nuit, Cahier, Atelier) : petits ajouts de structure communs.
   Une étiquette courte au-dessus des titres, et les 3 étapes du scan sous la zone de dépôt.
   Ne touche ni au scan ni à l'API : uniquement du texte affiché. */
(function () {
  function ajoute(parent, avant, cls, html) {
    if (!parent || parent.querySelector(":scope > ." + cls)) return;
    var el = document.createElement(avant ? "p" : "ol"); el.className = cls; el.innerHTML = html;
    if (avant) parent.insertBefore(el, avant); else parent.appendChild(el);
  }
  function retouche() {
    var h = document.querySelector("[data-view=accueil] .hero2 h1");
    if (h) ajoute(h.parentNode, h, "sg-eyebrow", "Maths · lycée et L1");
    var s = document.querySelector("#scan h1");
    if (s) ajoute(s.parentNode, s, "sg-eyebrow", "Scanner · étape 1 sur 3");
    var d = document.getElementById("drop");
    if (d && d.parentNode && !document.querySelector(".sg-steps"))
      d.insertAdjacentHTML("afterend", '<ol class="sg-steps"><li><b>01</b><span>Photo</span><small>Ton nom est masqué avant l\'envoi.</small></li><li><b>02</b><span>Lecture</span><small>Tu relis la copie numérique, en 3 s environ.</small></li><li><b>03</b><span>Correction</span><small>La ligne fausse, le pourquoi, et c\'est toi qui corriges.</small></li></ol>');
  }
  var t = 0;
  function plusTard() { clearTimeout(t); t = setTimeout(retouche, 40); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", retouche); else retouche();
  addEventListener("hashchange", plusTard);
  new MutationObserver(plusTard).observe(document.body || document.documentElement, { childList: true, subtree: true });
})();
