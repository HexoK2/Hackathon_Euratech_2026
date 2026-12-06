/* Démo animée en haut de l'accueil : le scan et l'apprentissage par l'erreur en 5 étapes,
   avec le masquage du nom (RGPD) visible, puis le même principe dans d'autres domaines (bientôt). */
(function () {
  const hero = document.querySelector('[data-view="accueil"] .hero2');
  if (!hero) return;
  const ETAPES = [
    ["Tu photographies ta copie", "Ou une capture, un brouillon, un énoncé."],
    ["Ton nom est masqué sur ton téléphone", "Avant l'envoi. La photo n'est jamais stockée."],
    ["aXio lit chaque ligne", "Tu vérifies la copie numérique, en 3 secondes."],
    ["La ligne qui coince est repérée", "Avec le pourquoi, pas la réponse."],
    ["Tu le vois en mouvement", "La balade d'Axio : la vitesse, c'est la pente de la courbe."],
    ["Tu corriges toi-même", "Et tu gagnes de l'XP en comprenant."],
  ];
  const DOMAINES = [
    { nom: "Maths", dispo: true, faux: "x(x − 4) = 1, <u>soit x = 1</u>", vrai: "Le produit nul ne marche qu'avec = 0." },
    { nom: "Physique", faux: "<u>v = d × t</u>", vrai: "v = d / t : une vitesse s'exprime en m/s." },
    { nom: "Langues", faux: "Yesterday I <u>have went</u> to school.", vrai: "Yesterday I went : prétérit avec « yesterday »." },
    { nom: "Code", faux: "if (<u>x = 1</u>) { … }", vrai: "x === 1 : « = » affecte, « === » compare." },
    { nom: "Compta", faux: "Achat de marchandises : <u>crédit 607</u>", vrai: "Débit 607, crédit 401 : une charge se débite." },
    { nom: "Formation pro", faux: "Consignation : <u>ouvrir l'armoire</u>, puis couper", vrai: "Couper et verrouiller d'abord, ouvrir ensuite." },
  ];
  const ic = (d) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
  const PLAY = ic('<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/>'), PAUSE = ic('<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>');
  // Le lecteur « vidéo » remplace l'extrait de copie à côté du titre.
  const sec = document.createElement("figure");
  sec.className = "dm dmv"; sec.setAttribute("aria-label", "Démo : ce que fait aXio");
  sec.innerHTML = `
    <figcaption class="dmv-bar"><span>Démo · une copie corrigée en 18 s</span><span class="dmv-t">0:00 / 0:18</span></figcaption>
    <div class="dm-stage" data-e="1">
      <div class="dm-photo">
        <div class="dm-nom">Léa Martin · 1re B<i class="dm-noir"></i></div>
        <div class="dm-ml">x² − 4x = 1</div>
        <div class="dm-ml">x(x − 4) = 1</div>
        <div class="dm-ml dm-bad">soit x = 1</div>
        <div class="dm-ml">ou x − 4 = 1 donc x = 5</div>
        <i class="dm-flash"></i>
      </div>
      <div class="dm-rgpd"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>Nom masqué avant l'envoi · photo jamais stockée</div>
      <ol class="dm-num">
        <li>x² − 4x = 1</li><li>x(x − 4) = 1</li><li class="dm-bad"><span class="dm-old">soit x = 1</span><span class="dm-new">x² − 4x − 1 = 0</span></li><li>ou x − 4 = 1 donc x = 5</li>
      </ol>
      <div class="dm-note"><b>Ligne 3.</b> Le produit vaut 1, pas 0 : la règle du produit nul ne s'applique pas.</div>
      <div class="dm-xp">Corrigé · +10 XP</div>
      <p class="dm-cap" aria-live="polite"></p>
    </div>
    <div class="dmv-ctl">
      <button type="button" class="dm-pause" aria-label="Pause">${PAUSE}</button>
      <div class="dm-steps">${ETAPES.map((e, i) => `<button type="button" data-e="${i + 1}" title="${e[0]}" aria-label="${i + 1}. ${e[0]}"><i class="dm-bar"></i></button>`).join("")}</div>
    </div>`;
  const dom = document.createElement("section");
  dom.className = "dm-dom card"; dom.setAttribute("aria-label", "Le même principe dans d'autres domaines");
  dom.innerHTML = `
      <p class="dm-dom-t">Le même principe marche partout : une erreur repérée, expliquée, corrigée par toi.</p>
      <div class="dm-tabs" role="tablist">${DOMAINES.map((d, i) => `<button type="button" role="tab" data-d="${i}">${d.nom}${d.dispo ? "" : ' <em>Bientôt</em>'}</button>`).join("")}</div>
      <div class="dm-ex" aria-live="polite"><p class="dm-faux"></p><p class="dm-vrai"></p></div>`;
  const extrait = hero.querySelector(".copy-demo");
  if (extrait) extrait.replaceWith(sec); else hero.appendChild(sec);
  hero.classList.add("avec-demo");
  hero.after(dom);

  const stage = sec.querySelector(".dm-stage"), steps = [...sec.querySelectorAll(".dm-steps button")];
  const tabs = [...dom.querySelectorAll(".dm-tabs button")], faux = dom.querySelector(".dm-faux"), vrai = dom.querySelector(".dm-vrai");
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let e = 1, d = 0, pause = reduit, tE = null, tD = null;
  const DUREE = 3000;
  function montrer(n) {
    e = n; stage.dataset.e = n;
    if (n === 5) { const b = document.getElementById("balade"); if (b) { if (b.parentNode !== stage) { b.classList.add("dm-viz"); stage.appendChild(b); dispatchEvent(new Event("resize")); } const r = document.getElementById("blReset"), pl = document.getElementById("blPlay"); if (r && pl && !pause) { r.click(); pl.click(); } } } sec.querySelector(".dm-cap").textContent = ETAPES[n - 1][0];
    const t = (n - 1) * 3; sec.querySelector(".dmv-t").textContent = `0:${String(t).padStart(2, "0")} / 0:18`;
    steps.forEach((b, i) => { b.classList.toggle("on", i + 1 === n); b.classList.toggle("fait", i + 1 < n); b.style.setProperty("--dur", pause ? "0ms" : DUREE + "ms"); });
    clearTimeout(tE); if (!pause) tE = setTimeout(() => montrer(n % ETAPES.length + 1), n === ETAPES.length ? DUREE + 1200 : n === 5 ? DUREE + 1500 : DUREE);
  }
  function domaine(n) {
    d = n; tabs.forEach((t, i) => { t.classList.toggle("on", i === n); t.setAttribute("aria-selected", i === n); });
    faux.innerHTML = DOMAINES[n].faux; vrai.textContent = DOMAINES[n].vrai;
    dom.querySelector(".dm-ex").classList.remove("in"); void faux.offsetWidth; dom.querySelector(".dm-ex").classList.add("in");
    clearTimeout(tD); if (!pause) tD = setTimeout(() => domaine((n + 1) % DOMAINES.length), 3600);
  }
  steps.forEach((b) => b.addEventListener("click", () => { pause = true; majPause(); montrer(+b.dataset.e); }));
  tabs.forEach((t) => t.addEventListener("click", () => { pause = true; majPause(); domaine(+t.dataset.d); }));
  const bp = sec.querySelector(".dm-pause");
  function majPause() { bp.innerHTML = pause ? PLAY : PAUSE; bp.setAttribute("aria-label", pause ? "Lecture" : "Pause"); sec.classList.toggle("paused", pause); }
  bp.addEventListener("click", () => { pause = !pause; majPause(); montrer(e); domaine(d); });
  // On n'anime que si la démo est à l'écran.
  if ("IntersectionObserver" in window && !reduit) {
    new IntersectionObserver(([x]) => { if (!x.isIntersecting) { clearTimeout(tE); clearTimeout(tD); } else if (!pause) { montrer(e); domaine(d); } }).observe(sec);
  }
  majPause(); montrer(reduit ? 4 : 1); domaine(0);
})();
