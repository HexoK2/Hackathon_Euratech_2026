// Moteur de leçon : une étape à la fois, blocs débloqués à la réussite, widgets interactifs, exercices vérifiés par calcul.
let L = null; // { sec, bloc, step, solved }

function blocsDone(sec) { return (Store.s.blocs || {})[sec] || 0; }
function setBlocsDone(sec, n) { Store.s.blocs = Store.s.blocs || {}; Store.s.blocs[sec] = Math.max(blocsDone(sec), n); Store.save(); }
function lessonHref(sec, bloc) { return `#/lecon/${sec}/${bloc}`; }

function renderLesson(sec, blocN, fromScan) {
  const les = LESSONS[sec];
  if (!les) { location.hash = "#/explorer"; return; }
  let b = Math.min(Math.max(1, +blocN || 1), les.blocs.length);
  if (fromScan) { Store.s.unlocked = Store.s.unlocked || {}; Store.s.unlocked[sec + ":" + b] = true; Store.save(); }
  const open = (k) => k <= blocsDone(sec) + 1 || (Store.s.unlocked || {})[sec + ":" + k];
  if (!open(b)) b = blocsDone(sec) + 1;
  L = { sec, bloc: b, step: 0, solved: false, fromScan };
  const f = findSection(sec);
  qs("#lesson").innerHTML = `
    <a class="back" href="#/cours/${f.chap.id}/${sec}">← ${sec} ${esc(f.sec.titre)}</a>
    ${fromScan ? `<div class="banner">Tu viens de corriger cette erreur sur ta copie : voici le bloc qui t'entraîne dessus.</div>` : ""}
    <div class="blocs">${les.blocs.map((bl, i) => {
      const k = i + 1, done = blocsDone(sec) >= k;
      return `<a class="bloc ${k === b ? "on" : ""} ${done ? "done" : ""} ${open(k) ? "" : "locked"}" ${open(k) ? `href="${lessonHref(sec, k)}"` : ""}>
        <small>Bloc ${k} · ${bl.niveau}</small><b>${done ? "✓ " : open(k) ? "" : '<svg class="ic sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> '}${esc(bl.titre)}</b></a>`;
    }).join("")}</div>
    <div class="bar big"><i id="lprog"></i></div>
    <div id="lstep"></div>`;
  renderStep();
}

function renderStep() {
  const bl = LESSONS[L.sec].blocs[L.bloc - 1], st = bl.steps[L.step];
  qs("#lprog").style.width = (L.step / bl.steps.length) * 100 + "%";
  const kinds = { decouverte: "Découverte", exemple: "Exemple", cours: "Cours", drill: "Entraînement", exo: "Exercice" };
  L.solved = !st.quiz; L.onSolve = null;
  const box = qs("#lstep");
  box.innerHTML = `<article class="card step ${st.kind}">
      <div class="tags"><span class="tag">${kinds[st.kind]}</span><span class="tag soft">Étape ${L.step + 1}/${bl.steps.length}</span>
        ${st.source ? `<span class="tag soft">Source : p. ${st.source.join(", ")}</span>` : ""}</div>
      <h2>${esc(st.titre)}</h2>
      ${st.html ? `<div class="sbody">${st.html}</div>` : ""}
      ${st.kind === "decouverte" ? discoveryHtml(st) : ""}
      ${st.widget ? `<div class="widget"></div>` : ""}
      ${st.after ? `<p class="after">${st.after}</p>` : ""}
      ${st.reveal ? revealHtml([st.reveal]) : ""}
      ${st.reveals ? revealHtml(st.reveals) : ""}
      ${st.html2 ? `<div class="sbody">${st.html2}</div>` : ""}
      ${st.quiz || st.questions ? `<div class="lquiz" ${st.kind === "decouverte" ? "hidden" : ""}></div>` : ""}
      ${st.analogie ? `<div class="analogie" hidden><b>Pour bien comprendre</b><p>${st.analogie}</p></div>` : ""}
    </article>
    <div class="lnav">
      ${L.step > 0 ? `<button class="btn ghost" id="prev">← Retour</button>` : "<span></span>"}
      <a class="linkbtn" href="${PDF_URL}#page=${(st.source || [findSection(L.sec).sec.page])[0] + PDF_OFFSET}" target="_blank">Voir le cours complet (PDF)</a>
      <button class="btn" id="next">${L.step + 1 < bl.steps.length ? "Continuer" : "Terminer le bloc"}</button>
    </div>`;
  if (st.widget) plotWidget(qs(".widget", box), st.widget);
  box.querySelectorAll(".reveal").forEach((r) => (r.onclick = () => r.classList.add("open")));
  if (st.questions) { L.solved = false; drillQuiz(qs(".lquiz", box), st); }
  if (st.quiz) lessonQuiz(qs(".lquiz", box), st.quiz, st.kind === "exo" ? 10 : 5, `${L.sec}|${L.bloc}|${st.titre}|${st.quiz.q}`, st.kind === "exo" ? formulaPieces(bl) : null);
  if (st.kind === "decouverte") wireDiscovery(box, st);
  qs("#next").disabled = !L.solved;
  qs("#next").onclick = nextStep;
  const prev = qs("#prev");
  if (prev) prev.onclick = () => { L.step--; renderStep(); };
}
function discoveryHtml(st) {
  return `<table class="disc"><thead><tr><th>${esc(st.entete[0])}</th><th></th><th>${esc(st.entete[1])}</th></tr></thead><tbody>
    ${st.exemples.map((e, i) => `<tr ${i ? "hidden" : ""}><td>${esc(e[0])}</td><td class="arr">⟶</td><td>${esc(e[1])}</td></tr>`).join("")}</tbody></table>
    <button class="btn ghost" id="more">Exemple suivant ↓</button>`;
}
function wireDiscovery(box, st) {
  const rows = [...box.querySelectorAll(".disc tr[hidden]")], more = qs("#more", box), quiz = qs(".lquiz", box);
  const show = () => { const r = rows.shift(); if (r) { r.hidden = false; r.classList.add("rin"); } if (!rows.length) { more.hidden = true; quiz.hidden = false; } };
  more.onclick = show;
  if (!rows.length) show();
  L.onSolve = () => { const a = qs(".analogie", box); if (a) { a.hidden = false; a.scrollIntoView({ behavior: "smooth", block: "nearest" }); } };
  if (L.solved) { while (rows.length) show(); qs(".analogie", box) && (qs(".analogie", box).hidden = false); }
}
function revealHtml(list) {
  return `<div class="reveals">${list.map((r) => `<button class="reveal"><span>${esc(r.label)}</span><em>${r.html}</em></button>`).join("")}</div>`;
}

function nextStep() {
  const bl = LESSONS[L.sec].blocs[L.bloc - 1];
  if (L.step + 1 < bl.steps.length) { L.step++; renderStep(); scrollTo({ top: 0, behavior: "smooth" }); return; }
  const first = blocsDone(L.sec) < L.bloc;
  setBlocsDone(L.sec, L.bloc);
  if (first) Store.addXP(15, "bloc terminé");
  const nb = LESSONS[L.sec].blocs.length, f = findSection(L.sec);
  qs("#lprog").style.width = "100%";
  qs("#lstep").innerHTML = `<article class="card step done">
      <div class="big-done">✓</div><h2>Bloc ${L.bloc} réussi !</h2>
      <p>${L.bloc < nb ? `Le bloc ${L.bloc + 1} (${LESSONS[L.sec].blocs[L.bloc].niveau.toLowerCase()}) est débloqué.` : "Tu as terminé toute la leçon."}</p>
      <div class="lnav">${L.bloc < nb ? `<a class="btn" href="${lessonHref(L.sec, L.bloc + 1)}">Bloc suivant</a>` : `<a class="btn" href="#/cours/${f.chap.id}/${L.sec}">Retour à la section</a>`}</div>
    </article>`;
  if (L.bloc === nb) Store.markDone(L.sec);
  document.querySelectorAll(".bloc")[L.bloc - 1].classList.add("done");
}

// Morceaux de formule du cours du bloc, révélés un à un sur l'exercice final.
function formulaPieces(bl) {
  const d = document.createElement("div");
  d.innerHTML = bl.steps.filter((s) => s.kind === "cours").map((s) => s.html || "").join("");
  const f = [...d.querySelectorAll(".f")].map((e) => e.textContent.trim()).filter(Boolean);
  for (const st of bl.steps) if (st.kind === "cours") for (const r of st.reveals || (st.reveal ? [st.reveal] : [])) {
    const t = document.createElement("div"); t.innerHTML = r.html; f.push(`${r.label.replace(/\s*\?$/, "")} : ${t.textContent.trim()}`);
  }
  return f.length ? f.slice(0, 4) : [...d.querySelectorAll(".def")].map((e) => e.textContent.trim()).slice(0, 2);
}
const AIDE = {
  nombre: "Écris un nombre : 3, -1/2, 0,25… Tu peux aussi écrire pi, √3 ou sqrt(3).",
  expr: "Écris une expression en x, par exemple 2x + 1, x^2 (puissance), exp(x), ln(x), sin(x), √x.",
  primitive: "Écris une primitive en x (pas besoin du + C), par exemple x^3/3 ou ln(x).",
  choix: "Clique sur la bonne réponse.",
};
function xpDone(key) { return !!(Store.s.lq || {})[key]; }
function xpOnce(key, xp, why) {
  Store.s.lq = Store.s.lq || {};
  if (Store.s.lq[key]) return false;
  Store.s.lq[key] = 1; Store.addXP(xp, why); return true;
}

// Série de questions d'application, une à la fois.
function drillQuiz(box, st) {
  let i = 0;
  if (st.questions.every((q) => xpDone(`${L.sec}|${L.bloc}|drill|${q.q}`))) L.solved = true;
  const run = () => {
    if (i >= st.questions.length) {
      box.innerHTML = `<p class="drilldone"><b>Série terminée !</b> Tu as la formule en tête, place à l'exercice.</p>`;
      L.solved = true; qs("#next").disabled = false; return;
    }
    box.innerHTML = `<div class="dots">${st.questions.map((_, k) => `<i class="${k < i ? "ok" : k === i ? "on" : ""}"></i>`).join("")}<span>Question ${i + 1}/${st.questions.length}</span></div><div class="dq"></div>`;
    const q = st.questions[i];
    lessonQuiz(qs(".dq", box), q, 2, `${L.sec}|${L.bloc}|drill|${q.q}`, null, () => { i++; setTimeout(run, 700); });
  };
  run();
}

function lessonQuiz(box, q, xp, key, pieces, onOk) {
  const already = key && xpDone(key);
  let gain = xp, shown = 0;
  const body = q.type === "choix"
    ? `<div class="choices">${q.choix.map((c, k) => `<button class="chip" data-k="${k}">${esc(c)}</button>`).join("")}</div>`
    : `<form class="fix">${q.pre ? `<span>${esc(q.pre)}</span>` : ""}<input placeholder="ta réponse" autocomplete="off" inputmode="text"><button class="btn">Vérifier</button></form>`;
  const tag = () => (already ? "déjà gagné" : `+${gain} XP`);
  box.innerHTML = `<p class="qq"><b>${esc(q.q)}</b> <span class="tag soft xpt">${tag()}</span></p>
    <p class="aide">${esc(q.aide || AIDE[q.type] || "")}</p>${body}<p class="msg"></p>
    ${pieces && pieces.length ? `<div class="help"><button class="btn ghost small" type="button">Je bloque : montre-moi la formule (−3 XP)</button><ol></ol></div>` : ""}`;
  const msg = qs(".msg", box);
  if (already && !onOk) { L.solved = true; msg.innerHTML = "✓ Déjà réussi : tu peux continuer ou t'entraîner encore."; }
  const help = qs(".help button", box);
  if (help) help.onclick = () => {
    qs(".help ol", box).insertAdjacentHTML("beforeend", `<li>${esc(pieces[shown])}</li>`);
    shown++; gain = Math.max(1, gain - 3); qs(".xpt", box).textContent = tag();
    if (shown >= pieces.length) help.hidden = true;
    else help.textContent = "Encore un morceau (−3 XP)";
  };
  let tries = 0;
  const answer = (val, el) => {
    if (checkQuiz(q, val)) {
      msg.innerHTML = "<b>Juste.</b>";
      box.classList.add("ok");
      box.querySelectorAll("button, input").forEach((b) => { b.disabled = true; b.classList.remove("bad"); });
      if (key) xpOnce(key, gain, "bonne réponse");
      if (onOk) return onOk();
      L.solved = true; qs("#next").disabled = false;
      if (L.onSolve) L.onSolve();
    } else {
      tries++;
      msg.innerHTML = tries >= 2 && q.hint ? `Pas encore. <b>Indice :</b> ${esc(q.hint)}` : "Pas encore, réessaie.";
      if (el) { el.classList.remove("bad"); void el.offsetWidth; el.classList.add("bad"); }
    }
  };
  box.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => answer(b.dataset.k, b)));
  const form = qs("form", box);
  if (form) form.onsubmit = (ev) => { ev.preventDefault(); answer(qs("input", form).value, qs("input", form)); };
}

/* ---------- Widget graphique : curseurs de paramètres + point déplaçable ---------- */
function plotWidget(box, w) {
  const p = {};
  box.innerHTML = `${w.params.map((a) => `<label class="param"><span>${esc(a.label)}</span><input type="range" min="${a.min}" max="${a.max}" step="${a.step}" data-id="${a.id}"><output></output></label>`).join("")}
    <canvas></canvas><div class="legend"></div><div class="readout"></div>`;
  for (const a of w.params) {
    const r = qs(`[data-id="${a.id}"]`, box);
    const val = () => (a.invert ? +a.max + +a.min - +r.value : +r.value);
    r.value = a.invert ? a.max + a.min - a.value : a.value;
    p[a.id] = val();
    r.oninput = () => { p[a.id] = val(); draw(); };
  }
  const cv = qs("canvas", box);
  let cx = null;
  function draw() {
    const [a, b] = w.dom(p), [lo, hi] = w.y(p);
    if (cx === null || cx < a || cx > b) cx = a + (b - a) * 0.7;
    w.params.forEach((pa) => (qs(`[data-id="${pa.id}"] + output`, box).textContent = pa.fmt ? pa.fmt(p[pa.id]) : fr(p[pa.id])));
    const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const X = (x) => ((x - a) / (b - a)) * W, Y = (y) => H - ((y - lo) / (hi - lo)) * H;
    g.clearRect(0, 0, W, H);
    // axes
    g.strokeStyle = "#d9d6e8"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke();
    if (a < 0 && b > 0) { g.beginPath(); g.moveTo(X(0), 0); g.lineTo(X(0), H); g.stroke(); }
    // quadrillage semi-transparent + graduations
    const nice = (r) => { const t = r / 8, m = 10 ** Math.floor(Math.log10(t)), u = t / m; return (u < 1.5 ? 1 : u < 3.5 ? 2 : u < 7.5 ? 5 : 10) * m; };
    const sx = nice(b - a), sy = nice(hi - lo), lab = (v) => fr(Math.round(v * 1e6) / 1e6);
    const ay = Math.min(H - 4, Math.max(12, Y(0) + 13)), ax = Math.min(W - 24, Math.max(4, X(0) + 4));
    g.font = "12px system-ui"; g.lineWidth = 1;
    for (let v = Math.ceil(a / sx) * sx; v <= b + 1e-9; v += sx) {
      g.strokeStyle = "rgba(108,74,216,0.14)"; g.beginPath(); g.moveTo(X(v), 0); g.lineTo(X(v), H); g.stroke();
      if (Math.abs(v) > 1e-9) { g.fillStyle = "#6f7488"; g.fillText(lab(v), X(v) + 3, ay); }
    }
    for (let v = Math.ceil(lo / sy) * sy; v <= hi + 1e-9; v += sy) {
      g.strokeStyle = "rgba(108,74,216,0.14)"; g.beginPath(); g.moveTo(0, Y(v)); g.lineTo(W, Y(v)); g.stroke();
      if (Math.abs(v) > 1e-9) { g.fillStyle = "#6f7488"; g.fillText(lab(v), ax, Y(v) - 3); }
    }
    if (a <= 0 && b >= 0 && lo <= 0 && hi >= 0) { g.fillStyle = "#8a8fa3"; g.fillText("0", X(0) + 3, Y(0) + 13); }
    const curves = w.curves(p, cx);
    for (const c of curves) {
      g.strokeStyle = c.color; g.lineWidth = c.width || 2.5; g.setLineDash(c.dash || []); g.beginPath();
      let pen = false;
      for (let k = 0; k <= 400; k++) {
        const x = a + ((b - a) * k) / 400, y = c.f(x);
        if (!Number.isFinite(y) || y < lo - (hi - lo) || y > hi + (hi - lo)) { pen = false; continue; }
        pen ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); pen = true;
      }
      g.stroke(); g.setLineDash([]);
      if (c.fill) { // aire entre la courbe et l'axe
        g.fillStyle = c.color + "44"; g.beginPath(); let started = false, lastX = 0;
        for (let k = 0; k <= 400; k++) { const x = a + ((b - a) * k) / 400, y = c.f(x); if (!Number.isFinite(y)) continue;
          if (!started) { g.moveTo(X(x), Y(0)); started = true; } g.lineTo(X(x), Y(y)); lastX = x; }
        if (started) { g.lineTo(X(lastX), Y(0)); g.closePath(); g.fill(); }
      }
    }
    for (const pt of (w.points ? w.points(p) : [])) { g.fillStyle = C.p; g.beginPath(); g.arc(X(pt.x), Y(pt.y), 5, 0, 7); g.fill(); }
    // curseur
    const fc = w.cursorCurve || (curves[0] && curves[0].f);
    const cursor = fc && !(w.info && w.info.length < 2 && w.curves.length < 2);
    if (cursor) {
      g.strokeStyle = "#16161d44"; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(cx), 0); g.lineTo(X(cx), H); g.stroke(); g.setLineDash([]);
      const yc = fc(cx);
      if (Number.isFinite(yc)) { g.fillStyle = C.f; g.beginPath(); g.arc(X(cx), Y(yc), 6, 0, 7); g.fill(); }
    }
    qs(".legend", box).innerHTML = curves.filter((c) => c.label).map((c) => `<span><i style="background:${c.color}"></i>${esc(c.label)}</span>`).join("") + (cursor ? "<span>↔ glisse sur le graphique</span>" : "");
    qs(".readout", box).innerHTML = w.info ? w.info(p, cx) : "";
  }
  cv.onpointerdown = (ev) => { cv.setPointerCapture(ev.pointerId); move(ev); };
  cv.onpointermove = (ev) => ev.buttons && move(ev);
  function move(ev) { const r = cv.getBoundingClientRect(), [a, b] = w.dom(p); cx = Math.max(a, Math.min(b, a + ((ev.clientX - r.left) / r.width) * (b - a))); draw(); }
  requestAnimationFrame(draw);
}
