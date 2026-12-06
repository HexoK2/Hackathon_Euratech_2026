// Navigation (#/vue/...), répertoire des cours, page de cours, défis, favoris, profil.
const qs = (s, r = document) => r.querySelector(s);
const ALL_SECTIONS = CHAPTERS.flatMap((c) => c.sections.map((s) => ({ ...s, chap: c })));
let filter = "tous", fCat = "Tous", fDiff = "Tous", fFil = null;
// Classement des chapitres du polycopié M11 (catégorie, difficulté, filières conseillées).
const ALL_F = typeof FILIERES !== "undefined" ? FILIERES : [];
const noEco = ALL_F.filter((f) => !/Économie|ECG/.test(f));
const CHAP_META = {
  1: { cat: "Analyse", diff: "Débutant", fil: ALL_F },
  2: { cat: "Algèbre", diff: "Intermédiaire", fil: noEco.filter((f) => !/BUT/.test(f)) },
  3: { cat: "Analyse", diff: "Débutant", fil: ALL_F },
  4: { cat: "Analyse", diff: "Intermédiaire", fil: ALL_F },
  5: { cat: "Analyse", diff: "Intermédiaire", fil: ALL_F },
  6: { cat: "Analyse", diff: "Intermédiaire", fil: ALL_F.filter((f) => !/BUT/.test(f)) },
  7: { cat: "Analyse", diff: "Avancé", fil: ALL_F.filter((f) => /MPSI|PCSI|ECG|Généraliste|Licence Math/.test(f)) },
  8: { cat: "Équations différentielles", diff: "Avancé", fil: ALL_F.filter((f) => /MPSI|PCSI|Généraliste|Licence Math/.test(f)) },
};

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
  const book = '<svg class="ic sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>';
  return `<article class="card course cc">
    <div class="tags"><span class="tag">Chap. ${c.id}</span><span class="tag soft">${CHAP_META[c.id].diff}</span>${heart("ch:" + c.id)}</div>
    <h3><a href="#/cours/${c.id}">${esc(c.titre)}</a></h3>
    <p class="cc-desc">${(matches || c.sections).map((s) => `<a href="#/cours/${c.id}/${s.id}">${esc(s.titre)}</a>`).join(" · ")}</p>
    <small class="meta">${book} ${c.sections.length} notions · ${nQuiz} défis · ${c.heures} h</small>
    <div class="cc-prog"><div class="bar"><i style="width:${p}%"></i></div><small>${p}%</small></div>
    <a class="go" href="#/cours/${c.id}">Accéder au cours →</a>
  </article>`;
}

function renderExplorer() {
  const q = qs("#q").value.trim().toLowerCase();
  const opts = { tous: "Tous", favoris: "Favoris", encours: "En cours", termines: "Terminés" };
  qs("#fShow").innerHTML = Object.entries(opts).map(([k, v]) => `<button class="chip ${filter === k ? "on" : ""}" data-filter="${k}">${v}</button>`).join("");
  if (fFil === null) fFil = Store.s.filiere || "Tous";
  const chips = (id, list, cur, attr) => (qs(id).innerHTML = list.map((v) => `<button class="chip ${cur === v ? "on" : ""}" ${attr}="${esc(v)}">${esc(v)}</button>`).join(""));
  chips("#fFil", ["Tous", ...ALL_F], fFil, "data-ffil");
  chips("#fCat", ["Tous", "Analyse", "Algèbre", "Équations différentielles"], fCat, "data-fcat");
  chips("#fDiff", ["Tous", "Débutant", "Intermédiaire", "Avancé"], fDiff, "data-fdiff");
  const list = CHAPTERS.map((c) => {
    const hit = !q || c.titre.toLowerCase().includes(q);
    const secs = q ? c.sections.filter((s) => s.titre.toLowerCase().includes(q)) : null;
    if (!hit && !secs.length) return null;
    const p = chapProgress(c), m = CHAP_META[c.id];
    if (fFil !== "Tous" && !m.fil.includes(fFil)) return null;
    if (fCat !== "Tous" && m.cat !== fCat) return null;
    if (fDiff !== "Tous" && m.diff !== fDiff) return null;
    if (filter === "favoris" && !Store.isFav("ch:" + c.id) && !c.sections.some((s) => Store.isFav("sec:" + s.id))) return null;
    if (filter === "encours" && !(p > 0 && p < 1)) return null;
    if (filter === "termines" && p < 1) return null;
    return chapterCard(c, hit ? null : secs);
  }).filter(Boolean);
  qs("#count").textContent = list.length + " chapitre" + (list.length > 1 ? "s" : "") + (fFil !== "Tous" ? ` conseillé${list.length > 1 ? "s" : ""} pour ${fFil}` : "");
  qs("#chapters").innerHTML = list.join("") || `<p class="lead">Aucun cours ne correspond.</p>`;
}
qs("#q").addEventListener("input", () => { if (!location.hash.startsWith("#/explorer")) location.hash = "#/explorer"; else renderExplorer(); });

/* ---------- Page de cours ---------- */
function renderCourse(chapId, secId, fromScan) {
  const c = CHAPTERS.find((x) => x.id === chapId) || CHAPTERS[0];
  const sec = c.sections.find((s) => s.id === secId) || c.sections[0];
  const quiz = QUIZ.map((q, i) => ({ ...q, i })).filter((q) => q.sec === sec.id);
  qs("#course").innerHTML = `
    ${fromScan ? `<div class="banner">Tu viens de corriger une erreur : voici la partie du cours qui en parle.</div>` : ""}
    <div class="card chead">
      <div class="tags"><span class="tag">Chapitre ${c.id}</span><span class="tag soft">${CHAP_META[c.id].diff}</span><span class="tag soft">${c.heures} h</span>${heart("ch:" + c.id)}</div>
      <h1>${esc(c.titre)}</h1>
      <div class="chips">${c.sections.map((s) => `<a class="chip ${s.id === sec.id ? "on" : ""}" href="#/cours/${c.id}/${s.id}">${Store.isDone(s.id) ? "✓ " : ""}${s.id} ${esc(s.titre)}</a>`).join("")}</div>
    </div>
    <div class="secgrid">
      <div>
        <div class="sechead"><h2>${sec.id} ${esc(sec.titre)}</h2>${heart("sec:" + sec.id)}</div>
        ${LESSONS[sec.id] ? lessonPanel(sec.id) : ""}
        ${LESSONS[sec.id] ? "" : `<p class="note">La leçon interactive de cette section arrive bientôt. En attendant, entraîne-toi avec les défis.</p>`}
        <p class="readst ${Store.isDone(sec.id) ? "ok" : ""}" id="doneBtn">${Store.isDone(sec.id) ? "✓ Section lue" : "Reste quelques secondes sur la section : +5 XP automatiquement."}</p>
      </div>
      <aside class="quizcol">
        <h2>Défis</h2>
        <p class="note">Chaque défi est tiré d'un passage précis du cours. Ta réponse est vérifiée par calcul, pas par l'IA.</p>
        ${quiz.length ? quiz.map(quizCard).join("") : `<div class="card q"><p class="note">Pas encore de défi pour cette section. Les défis existent pour : ${[...new Set(QUIZ.map((q) => q.sec))].map((s) => `<a href="#/cours/${s.split(".")[0]}/${s}">${s}</a>`).join(", ")}.</p></div>`}
      </aside>
    </div>`;
  // XP gagnée toute seule : après 8 s passées sur la section, elle compte comme lue.
  clearTimeout(window.__readTimer);
  if (!Store.isDone(sec.id)) window.__readTimer = setTimeout(() => {
    if (!location.hash.startsWith("#/cours/" + c.id) || Store.isDone(sec.id)) return;
    Store.markDone(sec.id);
    const d = qs("#doneBtn"); if (d) { d.classList.add("ok"); d.textContent = "✓ Section lue"; }
    qs("#course").querySelectorAll(".chips .chip.on").forEach((a) => { if (!a.textContent.startsWith("✓")) a.textContent = "✓ " + a.textContent; });
  }, 8000);
  quiz.forEach((q) => wireQuiz(q));

}


function lessonPanel(sec) {
  const les = LESSONS[sec], done = blocsDone(sec);
  return `<div class="card lpanel"><p><b>Leçon interactive</b> · 3 blocs de difficulté croissante, une étape à la fois.</p>
    <div class="blocs">${les.blocs.map((b, i) => {
      const k = i + 1, open = k <= done + 1;
      return `<a class="bloc ${k <= done ? "done" : ""} ${open ? "" : "locked"}" ${open ? `href="#/lecon/${sec}/${k}"` : ""}><small>Bloc ${k} · ${b.niveau}</small><b>${k <= done ? "✓ " : open ? "" : '<svg class="ic sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> '}${esc(b.titre)}</b></a>`;
    }).join("")}</div>
    <a class="btn" href="#/lecon/${sec}/${Math.min(done + 1, les.blocs.length)}">${done ? (done >= les.blocs.length ? "Revoir la leçon" : "Continuer la leçon") : "Commencer la leçon"}</a></div>`;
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
// Remplace la variable du quiz (ex. « t ») par x quand c'est un mot isolé, sans expression régulière.
function renommerVar(txt, v) {
  const lettre = (c) => c >= "a" && c <= "z";
  let out = "";
  for (let i = 0; i < txt.length; ) {
    if (txt.startsWith(v, i) && !lettre(txt[i - 1] || "") && !lettre(txt[i + v.length] || "")) { out += "x"; i += v.length; }
    else out += txt[i++];
  }
  return out;
}
function checkQuiz(q, val) {
  try {
    if (q.var) val = renommerVar(String(val).slice(0, 200), q.var);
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

/* ---------- Demande de connexion (Profil, Favoris) ---------- */
const GOOGLE_G = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
// Sans compte Google, Profil et Favoris affichent une invitation à se connecter (l'app reste utilisable en invité).
function needLogin() { return !!window.FIREBASE_CONFIG && !window.snapUser; }
function loginGate(titre) {
  return `<div class="gate">
    <h2>${titre}</h2>
    <p>Connecte-toi pour retrouver ta progression, tes favoris et ton Axio sur tous tes appareils.</p>
    <div class="gate-owl">${typeof myOwl === "function" ? myOwl(120) : ""}</div>
    <button class="gate-g" onclick="document.getElementById('login').click()">${GOOGLE_G}<span>Continuer avec Google</span></button>
    <button class="gate-del" id="gateDel">Supprimer mes données d'invité</button>
  </div>`;
}
function wireGateDel() {
  const b = qs("#gateDel"); if (b) b.onclick = resetGuest;
}
function resetGuest() {
  if (confirm("Supprimer toutes tes données gardées sur cet appareil (XP, favoris, progression, copies) ?")) { if (window.effacerCopies) window.effacerCopies(); localStorage.removeItem("snap:state"); location.reload(); }
}

/* ---------- Favoris ---------- */
function renderFavs() {
  qs('[data-view="favoris"]').classList.toggle("gated", needLogin());
  if (needLogin()) { qs("#favs").innerHTML = loginGate("Retrouvez vos favoris"); wireGateDel(); return; }
  const chaps = CHAPTERS.filter((c) => Store.isFav("ch:" + c.id));
  const secs = ALL_SECTIONS.filter((s) => Store.isFav("sec:" + s.id));
  qs("#favs").innerHTML = !chaps.length && !secs.length
    ? `<div class="card empty"><p>Aucun favori pour l'instant. Clique sur ♡ dans un cours pour le garder ici.</p><a class="btn" href="#/explorer">Explorer les cours</a></div>`
    : (chaps.length ? `<h2>Chapitres</h2><div class="grid3">${chaps.map((c) => chapterCard(c)).join("")}</div>` : "") +
      (secs.length ? `<h2>Sections</h2><div class="list">${secs.map((s) => `<div class="card row"><a href="#/cours/${s.chap.id}/${s.id}"><b>${s.id} ${esc(s.titre)}</b><small>${esc(s.chap.titre)} · p. ${s.page}</small></a>${heart("sec:" + s.id)}</div>`).join("")}</div>` : "");
}

/* ---------- Profil ---------- */
function renderProfile() {
  qs('[data-view="profil"]').classList.toggle("gated", needLogin());
  if (needLogin()) { qs("#profile").innerHTML = loginGate("Bienvenue sur Axio"); wireGateDel(); return; }
  const l = Store.level(), s = Store.s;
  const badges = [
    ['<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>', "Premier déclic", "Corriger une erreur de ta copie", s.fixed >= 1],
    ['<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>', "Chasseur d'erreurs", "Corriger 4 erreurs", s.fixed >= 4],
    ['<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>', "Défieur", "Réussir 5 défis", s.quiz.length >= 5],
    ['<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>', "Chapitre bouclé", "Lire toutes les sections d'un chapitre", CHAPTERS.some((c) => chapProgress(c) === 1)],
  ];
  const u = window.snapUser;
  const ICON_OUT = '<svg class="ic sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>';
  const ICON_PEN = '<svg class="ic sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/></svg>';
  const ICON_LOCK = '<svg class="ic sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
  const cats = {};
  CHAPTERS.forEach((c) => { const k = (CHAP_META[c.id] || {}).cat || "Autres"; (cats[k] = cats[k] || []).push(chapProgress(c)); });
  const prog = Object.entries(cats).slice(0, 5).map(([k, v]) => [k, Math.round(100 * v.reduce((x, y) => x + y, 0) / v.length)]);
  const fini = CHAPTERS.filter((c) => chapProgress(c) === 1).length;
  const acc = ((s.owl || {}).acc || "aucun"), col = ((s.owl || {}).color || "violet");
  qs("#profile").innerHTML = `
    <div class="pf-head">
      <div class="pf-owl">${myOwl(96)}</div>
      <div class="pf-id">
        <h2>${esc((u && u.displayName) || "Invité")}</h2>
        <p class="note">Niveau ${l.n} · ${l.name}</p>
        <div class="pf-xp"><div class="bar"><i style="width:${l.pct}%"></i></div><b>${s.xp || 0} XP</b></div>
        <a class="pf-link" href="#/profil" onclick="document.getElementById('pfStatuts').hidden=!document.getElementById('pfStatuts').hidden;return false">Voir les statuts</a>
      </div>
      <div class="pf-act">${u
        ? `<button class="btn ghost" onclick="snapSignOut()">${ICON_OUT} Se déconnecter</button>`
        : window.FIREBASE_CONFIG ? `<button class="btn ghost" onclick="document.getElementById('login').click()">Se connecter avec Google</button>` : `<small class="note">Mode local</small>`}</div>
    </div>
    <div class="pf-statuts" id="pfStatuts" hidden>${OWL_ACC.map((a) => `<span class="${a.lvl <= l.n ? "ok" : ""}">Niveau ${a.lvl}</span>`).join("")}<small class="note">Encore ${100 - l.pct} XP pour le niveau suivant.</small></div>
    <div class="pf-row">
      <div><h3>Mes préférences</h3><p class="pf-fil">${esc(s.filiere || "Filière non choisie")}</p></div>
      <button class="btn ghost" onclick="document.getElementById('pfFil').hidden=!document.getElementById('pfFil').hidden">${ICON_PEN} Modifier</button>
    </div>
    <div class="chips pf-filchips" id="pfFil" hidden>${FILIERES.map((f) => `<button class="chip ${s.filiere === f ? "on" : ""}" data-fil="${esc(f)}">${esc(f)}</button>`).join("")}</div>
    <h2 class="pf-h">Personnaliser Axio</h2>
    <h3 class="pf-sub">Couleur</h3>
    <div class="owlpick">${OWL_COLORS.map((c) => `<button class="owlc ${col === c.id ? "on" : ""}" data-owlc="${c.id}" title="${c.id}" aria-label="Couleur ${c.id}">${owlSVG(c.id, "aucun", 48)}</button>`).join("")}</div>
    <h3 class="pf-sub">Accessoires</h3>
    <div class="pf-acc">${OWL_ACC.map((a) => { const ok = a.lvl <= l.n; return `<button class="pf-acc-c ${acc === a.id ? "on" : ""}" data-owla="${a.id}" ${ok ? "" : "disabled"}>${owlSVG(col, a.id, 64)}<b>${a.label}</b><small>${ok ? "Disponible" : ICON_LOCK + " " + (a.lvl - 1) * 100 + " XP · niv. " + a.lvl}</small></button>`; }).join("")}</div>
    <div class="pf-2">
      <div><h3 class="pf-sub">Progression par matière</h3>${prog.map(([k, v]) => `<div class="pf-p"><span>${esc(k)}</span><span>${v}%</span><div class="bar"><i style="width:${v}%"></i></div></div>`).join("")}<small class="note">${fini} cours terminé${fini > 1 ? "s" : ""}</small></div>
      <div><h3 class="pf-sub">Mon activité</h3><div class="pf-stats"><div><b>${s.fixed}</b><small>erreurs corrigées par toi</small></div><div><b>${s.quiz.length}/${QUIZ.length}</b><small>défis réussis</small></div><div><b>${s.done.length}/${ALL_SECTIONS.length}</b><small>sections lues</small></div></div></div>
    </div>
    <h2 class="pf-h">Badges</h2>
    <div class="pf-badges">${badges.map(([i, t, d, ok]) => `<div class="pf-b ${ok ? "ok" : "locked"}"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join("")}</div>
    <button class="btn ghost pf-reset" id="resetAll">${u ? "Supprimer mes données de cet appareil" : "Supprimer mes données (invité)"}</button>`;
  qs("#resetAll").onclick = resetGuest;
}

/* ---------- Clics globaux ---------- */
document.addEventListener("click", (ev) => {
  const fav = ev.target.closest("[data-fav]");
  if (fav) { ev.preventDefault(); Store.toggleFav(fav.dataset.fav); const on = Store.isFav(fav.dataset.fav); document.querySelectorAll(`[data-fav="${fav.dataset.fav}"]`).forEach((h) => { h.classList.toggle("on", on); h.textContent = on ? "♥" : "♡"; }); if (location.hash.startsWith("#/favoris")) renderFavs(); if (location.hash.startsWith("#/explorer")) renderExplorer(); return; }
  const ff = ev.target.closest("[data-ffil],[data-fcat],[data-fdiff]");
  if (ff) { if (ff.dataset.ffil) fFil = ff.dataset.ffil; if (ff.dataset.fcat) fCat = ff.dataset.fcat; if (ff.dataset.fdiff) fDiff = ff.dataset.fdiff; renderExplorer(); return; }
  const oc = ev.target.closest("[data-owlc],[data-owla],[data-fil]");
  if (oc) {
    if (oc.disabled) return;
    Store.s.owl = Store.s.owl || {};
    if (oc.dataset.owlc) Store.s.owl.color = oc.dataset.owlc;
    if (oc.dataset.owla) Store.s.owl.acc = oc.dataset.owla;
    if (oc.dataset.fil) { Store.s.filiere = oc.dataset.fil; fFil = null; }
    Store.save(); renderProfile(); return;
  }
  const f = ev.target.closest("[data-filter]");
  if (f) { filter = f.dataset.filter; renderExplorer(); return; }
  const g = ev.target.closest("[data-goto]");
  if (g) { ev.preventDefault(); const el = qs("#page-" + g.dataset.goto); if (el) el.scrollIntoView({ behavior: "smooth" }); }
});
