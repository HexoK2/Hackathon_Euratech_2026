// Navigation (#/vue/...), répertoire des cours, page de cours (vraies pages du PDF), défis, favoris, profil.
const qs = (s, r = document) => r.querySelector(s);
const ALL_SECTIONS = CHAPTERS.flatMap((c) => c.sections.map((s) => ({ ...s, chap: c })));
let filter = "tous";

function route() {
  const [path, query] = (location.hash || "#/accueil").slice(2).split("?");
  const [view, a, b] = path.split("/");
  const v = qs(`[data-view="${view}"]`) ? view : "accueil";
  document.querySelectorAll(".view").forEach((s) => (s.hidden = s.dataset.view !== v));
  document.querySelectorAll("[data-nav]").forEach((n) => n.classList.toggle("on", n.dataset.nav === (v === "cours" || v === "lecon" ? "explorer" : v)));
  if (v === "explorer") renderExplorer();
  if (v === "cours") renderCourse(a || "1", b, new URLSearchParams(query).get("from") === "scan");
  if (v === "lecon") renderLesson(a, b, new URLSearchParams(query).get("from") === "scan");
  if (v === "favoris") renderFavs();
  if (v === "profil") renderProfile();
  scrollTo({ top: 0, behavior: "instant" });
}
addEventListener("hashchange", route);
addEventListener("DOMContentLoaded", () => { renderXP(); route(); });

/* ---------- Explorer ---------- */
const chapProgress = (c) => c.sections.filter((s) => Store.isDone(s.id)).length / c.sections.length;
const heart = (id) => `<button class="heart ${Store.isFav(id) ? "on" : ""}" data-fav="${id}" aria-label="Favori">${Store.isFav(id) ? "♥" : "♡"}</button>`;

function chapterCard(c, matches) {
  const p = Math.round(chapProgress(c) * 100);
  const nQuiz = QUIZ.filter((q) => q.sec.split(".")[0] === c.id).length;
  return `<article class="card course">
    <div class="tags"><span class="tag">Chapitre ${c.id}</span><span class="tag soft">${c.heures} h cours-TD</span>${heart("ch:" + c.id)}</div>
    <h3>${esc(c.titre)}</h3>
    <p class="desc">${(matches || c.sections).map((s) => `<a href="#/cours/${c.id}/${s.id}">${s.id} ${esc(s.titre)}</a>`).join("")}</p>
    <small class="meta">▤ ${c.sections.length} sections · ${nQuiz} défis · p. ${c.sections[0].page}</small>
    <div class="bar"><i style="width:${p}%"></i></div><small class="pct">${p}%</small>
    <a class="go" href="#/cours/${c.id}">Accéder au cours →</a>
  </article>`;
}

function renderExplorer() {
  const q = qs("#q").value.trim().toLowerCase();
  const opts = { tous: "Tous", favoris: "Favoris", encours: "En cours", termines: "Terminés" };
  qs("#fShow").innerHTML = Object.entries(opts).map(([k, v]) => `<button class="chip ${filter === k ? "on" : ""}" data-filter="${k}">${v}</button>`).join("");
  const list = CHAPTERS.map((c) => {
    const hit = !q || c.titre.toLowerCase().includes(q);
    const secs = q ? c.sections.filter((s) => s.titre.toLowerCase().includes(q)) : null;
    if (!hit && !secs.length) return null;
    const p = chapProgress(c);
    if (filter === "favoris" && !Store.isFav("ch:" + c.id) && !c.sections.some((s) => Store.isFav("sec:" + s.id))) return null;
    if (filter === "encours" && !(p > 0 && p < 1)) return null;
    if (filter === "termines" && p < 1) return null;
    return chapterCard(c, hit ? null : secs);
  }).filter(Boolean);
  qs("#count").textContent = list.length + " cours";
  qs("#chapters").innerHTML = list.join("") || `<p class="lead">Aucun cours ne correspond.</p>`;
}
qs("#q").addEventListener("input", () => { if (!location.hash.startsWith("#/explorer")) location.hash = "#/explorer"; else renderExplorer(); });

/* ---------- Page de cours ---------- */
function renderCourse(chapId, secId, fromScan) {
  const c = CHAPTERS.find((x) => x.id === chapId) || CHAPTERS[0];
  const sec = c.sections.find((s) => s.id === secId) || c.sections[0];
  const quiz = QUIZ.map((q, i) => ({ ...q, i })).filter((q) => q.sec === sec.id);
  qs("#course").innerHTML = `
    ${fromScan ? `<div class="banner">🎯 Tu viens de corriger une erreur : voici la partie du cours qui en parle.</div>` : ""}
    <div class="card chead">
      <div class="tags"><span class="tag">Chapitre ${c.id}</span><span class="tag soft">${c.heures} h cours-TD</span>${heart("ch:" + c.id)}</div>
      <h1>${esc(c.titre)}</h1>
      <div class="chips">${c.sections.map((s) => `<a class="chip ${s.id === sec.id ? "on" : ""}" href="#/cours/${c.id}/${s.id}">${Store.isDone(s.id) ? "✓ " : ""}${s.id} ${esc(s.titre)}</a>`).join("")}</div>
    </div>
    <div class="secgrid">
      <div>
        <div class="sechead"><h2>${sec.id} ${esc(sec.titre)}</h2>${heart("sec:" + sec.id)}</div>
        ${LESSONS[sec.id] ? lessonPanel(sec.id) : ""}
        <details class="pdfbox" ${LESSONS[sec.id] ? "" : "open"}><summary>Voir le cours complet (PDF, p. ${sectionPages(sec.id).join(", ")})</summary>
        <p class="note">Extrait du polycopié M11. Contenu d'origine, sans ajout.</p>
        <div id="pages" class="pages"><p class="note">Chargement des pages…</p></div></details>
        <button class="btn ${Store.isDone(sec.id) ? "ok" : ""}" id="doneBtn">${Store.isDone(sec.id) ? "✓ Section lue" : "J'ai lu cette section (+5 XP)"}</button>
      </div>
      <aside class="quizcol">
        <h2>Défis ⚡</h2>
        <p class="note">Chaque défi est tiré d'un passage précis du cours. Ta réponse est vérifiée par calcul, pas par l'IA.</p>
        ${quiz.length ? quiz.map(quizCard).join("") : `<div class="card q"><p class="note">Pas encore de défi pour cette section. Les défis existent pour : ${[...new Set(QUIZ.map((q) => q.sec))].map((s) => `<a href="#/cours/${s.split(".")[0]}/${s}">${s}</a>`).join(", ")}.</p></div>`}
      </aside>
    </div>`;
  qs("#doneBtn").onclick = () => { Store.markDone(sec.id); renderCourse(chapId, sec.id, fromScan); };
  quiz.forEach((q) => wireQuiz(q));
  const pdfBox = qs(".pdfbox");
  if (pdfBox.open) renderPages(sectionPages(sec.id));
  else pdfBox.addEventListener("toggle", () => pdfBox.open && !qs(".pg") && renderPages(sectionPages(sec.id)));
}

// Rendu des vraies pages du PDF avec pdf.js
let pdfDoc;
async function renderPages(pages) {
  const box = qs("#pages");
  try {
    if (!pdfDoc) {
      const lib = await import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs");
      lib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
      pdfDoc = await lib.getDocument(PDF_URL).promise;
    }
    box.innerHTML = "";
    for (const p of pages) {
      const page = await pdfDoc.getPage(p + PDF_OFFSET);
      const w = box.clientWidth || 700, vp0 = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: (w / vp0.width) * (devicePixelRatio || 1) });
      const cv = document.createElement("canvas");
      cv.width = vp.width; cv.height = vp.height; cv.id = "page-" + p;
      cv.dataset.page = "p. " + p;
      const wrap = document.createElement("div"); wrap.className = "pg"; wrap.dataset.page = "p. " + p; wrap.appendChild(cv);
      box.appendChild(wrap);
      await page.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
    }
  } catch (e) {
    console.error(e);
    box.innerHTML = `<p class="note">Impossible d'afficher le PDF ici. <a href="${PDF_URL}#page=${pages[0] + PDF_OFFSET}" target="_blank">Ouvrir le polycopié à la page ${pages[0]}</a></p>`;
  }
}

function lessonPanel(sec) {
  const les = LESSONS[sec], done = blocsDone(sec);
  return `<div class="card lpanel"><p><b>Leçon interactive</b> · 3 blocs de difficulté croissante, une étape à la fois.</p>
    <div class="blocs">${les.blocs.map((b, i) => {
      const k = i + 1, open = k <= done + 1;
      return `<a class="bloc ${k <= done ? "done" : ""} ${open ? "" : "locked"}" ${open ? `href="#/lecon/${sec}/${k}"` : ""}><small>Bloc ${k} · ${b.niveau}</small><b>${k <= done ? "✓ " : open ? "" : "🔒 "}${esc(b.titre)}</b></a>`;
    }).join("")}</div>
    <a class="btn" href="#/lecon/${sec}/${Math.min(done + 1, les.blocs.length)}">${done ? (done >= les.blocs.length ? "Revoir la leçon" : "Continuer la leçon →") : "Commencer la leçon →"}</a></div>`;
}

/* ---------- Défis ---------- */
function quizCard(q) {
  const solved = Store.s.quiz.includes(q.i);
  const body = q.type === "choix"
    ? `<div class="choices">${q.choix.map((c, k) => `<button class="chip" data-k="${k}">${esc(c)}</button>`).join("")}</div>`
    : `<form class="fix">${q.pre ? `<span>${esc(q.pre)}</span>` : ""}<input placeholder="ta réponse" autocomplete="off"><button class="btn">OK</button></form>`;
  return `<div class="card q ${solved ? "solved" : ""}" id="q${q.i}">
    <p><b>${esc(q.q)}</b> <span class="tag soft">+10 XP</span></p>
    ${solved ? "" : body}
    <p class="msg"></p>
    <div class="src" ${solved ? "" : "hidden"}>✓ Vérifié dans le cours, p. ${q.source.page} : « ${esc(q.source.extrait)} » <a href="#" data-goto="${q.source.page}">voir la page</a></div>
  </div>`;
}
function checkQuiz(q, val) {
  try {
    if (q.var) val = String(val).replace(new RegExp("(^|[^a-z])" + q.var + "(?![a-z])", "g"), "$1x");
    if (q.type === "choix") return Number(val) === q.rep;
    if (q.type === "nombre") return Math.abs(math.evaluate(normalize(val)) - math.evaluate(q.rep)) < 1e-9;
    const f = compile(val), g = compile(q.rep);
    if (!f || !g) return false;
    if (q.type === "expr") return sameFunction(f, g, q.dom);
    // primitive : même fonction à une constante près
    const xs = [0.13, 0.71, 1.37, -0.9, -1.6].filter((x) => x >= q.dom[0] && x <= q.dom[1]);
    const d = xs.map((x) => f(x) - g(x));
    return d.every((v) => Number.isFinite(v) && Math.abs(v - d[0]) < 1e-6);
  } catch { return false; }
}
function wireQuiz(q) {
  const card = qs("#q" + q.i);
  const msg = qs(".msg", card), src = qs(".src", card);
  let tries = 0;
  const answer = (val, el) => {
    if (checkQuiz(q, val)) {
      Store.solveQuiz(q.i);
      card.classList.add("solved");
      msg.textContent = "Juste ! Bien joué.";
      src.hidden = false;
      card.querySelectorAll("button:not(.heart), input").forEach((b) => (b.disabled = true));
    } else {
      tries++;
      msg.textContent = tries >= 2 ? "Pas encore. Le passage du cours ci-dessous t'aide." : "Pas encore, réessaie.";
      if (tries >= 2) src.hidden = false;
      if (el) { el.classList.remove("bad"); void el.offsetWidth; el.classList.add("bad"); }
    }
  };
  card.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => answer(b.dataset.k, b)));
  const form = qs("form", card);
  if (form) form.onsubmit = (ev) => { ev.preventDefault(); answer(qs("input", form).value, qs("input", form)); };
}

/* ---------- Favoris ---------- */
function renderFavs() {
  const chaps = CHAPTERS.filter((c) => Store.isFav("ch:" + c.id));
  const secs = ALL_SECTIONS.filter((s) => Store.isFav("sec:" + s.id));
  qs("#favs").innerHTML = !chaps.length && !secs.length
    ? `<div class="card empty"><p>Aucun favori pour l'instant. Clique sur ♡ dans un cours pour le garder ici.</p><a class="btn" href="#/explorer">Explorer les cours</a></div>`
    : (chaps.length ? `<h2>Chapitres</h2><div class="grid3">${chaps.map((c) => chapterCard(c)).join("")}</div>` : "") +
      (secs.length ? `<h2>Sections</h2><div class="list">${secs.map((s) => `<div class="card row"><a href="#/cours/${s.chap.id}/${s.id}"><b>${s.id} ${esc(s.titre)}</b><small>${esc(s.chap.titre)} · p. ${s.page}</small></a>${heart("sec:" + s.id)}</div>`).join("")}</div>` : "");
}

/* ---------- Profil ---------- */
function renderProfile() {
  const l = Store.level(), s = Store.s;
  const badges = [
    ["🎯", "Premier déclic", "Corriger une erreur de ta copie", s.fixed >= 1],
    ["🔍", "Chasseur d'erreurs", "Corriger 4 erreurs", s.fixed >= 4],
    ["⚡", "Défieur", "Réussir 5 défis", s.quiz.length >= 5],
    ["📘", "Chapitre bouclé", "Lire toutes les sections d'un chapitre", CHAPTERS.some((c) => chapProgress(c) === 1)],
  ];
  const u = window.snapUser;
  qs("#profile").innerHTML = `
    <div class="card account">${u
      ? `<span>Connecté : <b>${esc(u.displayName || "")}</b> ${esc(u.email || "")} · progression synchronisée</span><button class="btn ghost small" onclick="snapSignOut()">Se déconnecter</button>`
      : window.FIREBASE_CONFIG ? `<span>Connecte-toi pour retrouver ta progression sur tous tes appareils.</span><button class="btn small" onclick="document.getElementById('login').click()">Se connecter avec Google</button>`
      : `<span>Mode local : ta progression est gardée sur cet appareil.</span>`}</div>
    <div class="card">
      <p><span class="tag">Niveau ${l.n}</span> <b>${l.name}</b> · ${s.xp} XP</p>
      <div class="bar big"><i style="width:${l.pct}%"></i></div>
      <small class="note">${100 - l.pct} XP avant le niveau ${l.n + 1}</small>
    </div>
    <div class="grid3 stats">
      <div class="card"><b>${s.fixed}</b><small>erreurs corrigées par toi</small></div>
      <div class="card"><b>${s.quiz.length}/${QUIZ.length}</b><small>défis réussis</small></div>
      <div class="card"><b>${s.done.length}/${ALL_SECTIONS.length}</b><small>sections lues</small></div>
    </div>
    <h2>Badges</h2>
    <div class="grid3">${badges.map(([i, t, d, ok]) => `<div class="card badge ${ok ? "" : "locked"}"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join("")}</div>
    <button class="btn ghost" id="resetAll">Remettre à zéro</button>`;
  qs("#resetAll").onclick = () => { if (confirm("Effacer XP, favoris et progression ?")) { localStorage.removeItem("snap:state"); location.reload(); } };
}

/* ---------- Clics globaux ---------- */
document.addEventListener("click", (ev) => {
  const fav = ev.target.closest("[data-fav]");
  if (fav) { ev.preventDefault(); Store.toggleFav(fav.dataset.fav); const on = Store.isFav(fav.dataset.fav); document.querySelectorAll(`[data-fav="${fav.dataset.fav}"]`).forEach((h) => { h.classList.toggle("on", on); h.textContent = on ? "♥" : "♡"; }); if (location.hash.startsWith("#/favoris")) renderFavs(); if (location.hash.startsWith("#/explorer")) renderExplorer(); return; }
  const f = ev.target.closest("[data-filter]");
  if (f) { filter = f.dataset.filter; renderExplorer(); return; }
  const g = ev.target.closest("[data-goto]");
  if (g) { ev.preventDefault(); const el = qs("#page-" + g.dataset.goto); el ? el.scrollIntoView({ behavior: "smooth" }) : window.open(`${PDF_URL}#page=${+g.dataset.goto + PDF_OFFSET}`); }
});
