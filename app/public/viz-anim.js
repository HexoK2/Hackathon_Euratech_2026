// Animations de chapitre (fichiers locaux dans /viz, ouverts dans des iframes sandbox sans CDN).
// 1) Vignette animée à droite du titre (page de cours et étapes de leçon).
// 2) Au survol d'une question d'exercice (ordinateur), petite fenêtre en bas avec l'animation du chapitre.
(function () {
  const VIZ = {
    ensembles: { f: "ensembles.html", t: "Les ensembles de nombres" },
    suites: { f: "suites.html", t: "Suites en escalier" },
    complexes: { f: "complexes.html", t: "Module, argument et rotations" },
    fonctions: { f: "fonctions.html", t: "Fonctions usuelles" },
    limites: { f: "limites.html", t: "Une limite qui converge" },
    continuite: { f: "continuite.html", t: "Continuité" },
    integrales: { f: "integrales.html", t: "Comprendre l'intégrale" },
  };
  const BY_SEC = { "1.1": "ensembles", "1.2": "ensembles", "1.3": "suites", "4.1": "limites", "4.2": "limites", "4.3": "continuite" };
  const BY_CHAP = { 2: "complexes", 3: "fonctions", 6: "integrales" };
  const vizFor = (sec) => (sec ? VIZ[BY_SEC[sec] || BY_CHAP[sec.split(".")[0]]] : null);
  const SANDBOX = "allow-scripts";
  const desktop = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 760px)");

  // Section affichée, lue dans l'adresse (#/cours/2/2.1 ou #/lecon/2.1/1).
  function currentSec() {
    const [view, a, b] = (location.hash || "").slice(2).split("?")[0].split("/");
    if (view === "lecon") return a;
    if (view === "cours") { const c = CHAPTERS.find((x) => x.id === (a || "1")) || CHAPTERS[0]; return (c.sections.find((s) => s.id === b) || c.sections[0]).id; }
    return null;
  }
  function frame(v, cls) {
    const f = document.createElement("iframe");
    f.className = cls; f.src = "viz/" + v.f.replace(".html", ""); f.title = "Animation : " + v.t;
    f.setAttribute("sandbox", SANDBOX); f.setAttribute("loading", "lazy"); f.setAttribute("referrerpolicy", "no-referrer"); f.tabIndex = -1;
    return f;
  }

  /* ---------- Grande fenêtre ---------- */
  let modal = null;
  function openModal(v) {
    closeModal();
    modal = document.createElement("div");
    modal.className = "vz-modal";
    modal.innerHTML = `<div class="vz-box" role="dialog" aria-modal="true" aria-label="${v.t}"><div class="vz-bar"><b>${v.t}</b><button class="vz-x" aria-label="Fermer">✕</button></div></div>`;
    const f = frame(v, "vz-full"); f.tabIndex = 0; modal.firstChild.appendChild(f);
    modal.onclick = (e) => { if (e.target === modal || e.target.closest(".vz-x")) closeModal(); };
    document.body.appendChild(modal);
    modal.querySelector(".vz-x").focus();
  }
  function closeModal() { if (modal) { modal.remove(); modal = null; } }
  addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); hidePop(true); } });

  /* ---------- Vignette à côté du titre ---------- */
  function thumb(v) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "vz-thumb";
    b.setAttribute("aria-label", "Ouvrir l'animation : " + v.t);
    if (desktop.matches) {
      const w = document.createElement("span"); w.className = "vz-win"; w.appendChild(frame(v, "vz-mini")); b.appendChild(w);
    }
    const cap = document.createElement("span"); cap.className = "vz-cap";
    const ic = document.createElement("i"); ic.textContent = "▶";
    cap.append(ic, " " + v.t); b.appendChild(cap);
    b.onclick = () => openModal(v);
    return b;
  }
  // Place la vignette en haut à droite : le titre et ses étiquettes passent dans une colonne à gauche.
  function decorate(card, titleSel, sec) {
    const v = vizFor(sec), h = card && card.querySelector(titleSel);
    if (!v || !h || card.querySelector(".vz-thumb")) return;
    const row = document.createElement("div"); row.className = "vz-row";
    const left = document.createElement("div"); left.className = "vz-left";
    const tags = card.querySelector(":scope > .tags");
    card.insertBefore(row, tags || h);
    if (tags) left.appendChild(tags);
    left.appendChild(h);
    row.append(left, thumb(v));
  }

  if (typeof renderCourse === "function") {
    const orig = renderCourse;
    renderCourse = function () { orig.apply(this, arguments); hidePop(true); decorate(document.querySelector("#course .chead"), "h1", currentSec()); };
  }
  if (typeof renderStep === "function") {
    const orig = renderStep;
    renderStep = function () { orig.apply(this, arguments); hidePop(true); decorate(document.querySelector("#lstep .step"), "h2", L && L.sec); };
  }

  /* ---------- Fenêtre au survol d'une question ---------- */
  let pop = null, popSrc = "", tShow = 0, tHide = 0;
  const Q_SEL = ".quizcol .card.q, #lesson .lquiz, #lesson .step.exo";
  function showPop(target) {
    const v = vizFor(currentSec());
    if (!v) return;
    if (!pop) {
      pop = document.createElement("div"); pop.className = "vz-pop"; pop.hidden = true;
      pop.innerHTML = `<div class="vz-bar"><b></b><button class="vz-big" type="button">Agrandir</button></div><div class="vz-win"></div>`;
      pop.onmouseenter = () => clearTimeout(tHide);
      pop.onmouseleave = () => hidePop();
      pop.querySelector(".vz-big").onclick = () => { const k = pop.dataset.k; hidePop(true); openModal(VIZ[k]); };
      document.body.appendChild(pop);
    }
    if (popSrc !== v.f) { const w = pop.querySelector(".vz-win"); w.innerHTML = ""; w.appendChild(frame(v, "vz-mid")); popSrc = v.f; }
    pop.dataset.k = Object.keys(VIZ).find((k) => VIZ[k] === v);
    pop.querySelector(".vz-bar b").textContent = v.t;
    const r = target.getBoundingClientRect();
    pop.classList.toggle("left", r.left + r.width / 2 > innerWidth / 2);
    pop.hidden = false; requestAnimationFrame(() => pop && pop.classList.add("on"));
  }
  function hidePop(now) {
    clearTimeout(tShow); clearTimeout(tHide);
    if (!pop) return;
    const go = () => { pop.classList.remove("on"); pop.hidden = true; };
    if (now) go(); else tHide = setTimeout(go, 350);
  }
  document.addEventListener("mouseover", (e) => {
    if (!desktop.matches || modal) return;
    const q = e.target.closest && !e.target.closest(".vz-thumb") && e.target.closest(Q_SEL);
    if (q) { clearTimeout(tHide); if (!pop || pop.hidden) { clearTimeout(tShow); tShow = setTimeout(() => showPop(q), 250); } }
  });
  document.addEventListener("mouseout", (e) => {
    const q = e.target.closest && e.target.closest(Q_SEL);
    if (q && !(e.relatedTarget && q.contains(e.relatedTarget))) { clearTimeout(tShow); hidePop(); }
  });
})();
