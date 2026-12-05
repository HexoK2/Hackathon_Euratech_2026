// Accueil (maquette Figma) : « La balade d'Axio » (mouvement accéléré + courbe), favoris, statut / XP / progression, récemment consultés.
(() => {
const $ = (s, r = document) => r.querySelector(s);
const cssv = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#2340d0";
const nf = (v, d = 2) => v.toLocaleString("fr-FR", { maximumFractionDigits: d });
const A = 1, V0 = 0.75, TMAX = 4, LEN = 12;              // x(t) = V0·t + A·t²/2, en mètres
const pos = (t) => V0 * t + (A * t * t) / 2, vit = (t) => V0 + A * t;
let t = 1.5, playing = false, raf = 0, last = 0;

function balade() {
  const box = $("#balade");
  if (!box || box.dataset.ready) return draw();
  box.dataset.ready = 1;
  box.innerHTML = `
    <div class="bl-head"><div><b>La balade d'Axio</b> <span class="bl-tag">Axio accélère</span><small>Un extrait des visualisations d'Axio</small></div>
      <div class="bl-ctl"><button class="bl-btn" id="blPlay" aria-label="Lecture">▶</button><button class="bl-btn" id="blReset" aria-label="Recommencer">↺</button></div></div>
    <div class="bl-body">
      <div class="bl-track"><div class="bl-owl" id="blOwl"></div><div class="bl-line"></div><small class="bl-l">0 m</small><small class="bl-r">${LEN} m</small>
        <div class="bl-time"><input type="range" id="blT" min="0" max="${TMAX}" step="0.01" value="${t}"><span id="blTv"></span></div></div>
      <canvas id="blCv" width="460" height="240"></canvas>
    </div>
    <div class="bl-foot">Position <b class="c-p" id="blX"></b> · Vitesse <b class="c-g" id="blV"></b> · Accélération <b class="c-o">${A} m/s²</b> <small>(la vitesse, c'est la pente de la courbe)</small></div>`;
  $("#blOwl").innerHTML = typeof myOwl === "function" ? myOwl(48) : "🦉";
  $("#blT").oninput = (e) => { t = +e.target.value; stop(); draw(); };
  $("#blPlay").onclick = () => (playing ? stop() : play());
  $("#blReset").onclick = () => { stop(); t = 0; draw(); };
  draw();
}
function play() { if (t >= TMAX) t = 0; playing = true; $("#blPlay").textContent = "❚❚"; last = performance.now(); raf = requestAnimationFrame(step); }
function stop() { playing = false; cancelAnimationFrame(raf); const b = $("#blPlay"); if (b) b.textContent = "▶"; }
function step(now) { t = Math.min(TMAX, t + (now - last) / 1000); last = now; draw(); if (t >= TMAX) stop(); else if (playing) raf = requestAnimationFrame(step); }

function draw() {
  const cv = $("#blCv"); if (!cv) return;
  $("#blT").value = t; $("#blTv").textContent = nf(t, 1) + " s";
  $("#blOwl").style.left = `calc(${(pos(t) / LEN) * 100}% - 24px)`;
  $("#blX").textContent = nf(pos(t)) + " m"; $("#blV").textContent = nf(vit(t)) + " m/s";
  const dpr = devicePixelRatio || 1, W = cv.clientWidth || 460, H = cv.clientHeight || 240;
  cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const L = 34, R = W - 12, T = 14, B = H - 26, X = (s) => L + (s / TMAX) * (R - L), Y = (m) => B - (m / LEN) * (B - T);
  g.font = "11px DM Sans, system-ui"; g.fillStyle = "#6b7280"; g.strokeStyle = "#e7eaef"; g.lineWidth = 1;
  for (let s = 0; s <= TMAX; s++) { g.beginPath(); g.moveTo(X(s), T); g.lineTo(X(s), B); g.stroke(); g.fillText(s, X(s) - 3, B + 14); }
  for (let m = 0; m <= LEN; m += 3) { g.beginPath(); g.moveTo(L, Y(m)); g.lineTo(R, Y(m)); g.stroke(); g.fillText(m, L - 20, Y(m) + 4); }
  g.fillText("x (s)", R - 26, B - 6); g.fillText("y (m)", L + 4, T + 4);
  g.strokeStyle = cssv("--p"); g.lineWidth = 2.5; g.beginPath();
  for (let s = 0; s <= TMAX; s += 0.02) g[s ? "lineTo" : "moveTo"](X(s), Y(pos(s)));
  g.stroke();
  // tangente : sa pente est la vitesse à l'instant t
  const v = vit(t), p = pos(t), b = p - v * t;
  g.strokeStyle = "#0e9f6e"; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath();
  const t0 = Math.max(0, t - 1), t1 = Math.min(TMAX, t + 1); g.moveTo(X(t0), Y(v * t0 + b)); g.lineTo(X(t1), Y(v * t1 + b)); g.stroke(); g.setLineDash([]);
  g.fillStyle = cssv("--p"); g.beginPath(); g.arc(X(t), Y(p), 5, 0, 7); g.fill();
  g.fillStyle = "#0e9f6e"; g.font = "600 12px DM Sans, system-ui";
  const lbl = `y = ${nf(v)}x ${b < 0 ? "−" : "+"} ${nf(Math.abs(b))}`;
  g.fillText(lbl, Math.min(X(t) + 12, R - g.measureText(lbl).width), Math.min(B - 6, Y(p) + 20));
}

const ICON = {
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
};
const ic = (k) => `<svg class="ic sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
const DIFF = { 1: "Débutant", 2: "Intermédiaire", 3: "Débutant", 4: "Intermédiaire", 5: "Intermédiaire", 6: "Intermédiaire", 7: "Avancé", 8: "Avancé" };

function courseCard(c) {
  const done = c.sections.filter((s) => Store.isDone(s.id)).length, p = Math.round((done / c.sections.length) * 100), fav = Store.isFav("ch:" + c.id);
  return `<article class="card hcourse">
    <div class="tags"><span class="tag">L1</span><span class="tag soft">${DIFF[c.id] || "Débutant"}</span><button class="heart ${fav ? "on" : ""}" data-fav="ch:${c.id}" aria-label="Favori">${fav ? "♥" : "♡"}</button></div>
    <h3>${esc(c.titre)}</h3>
    <small class="meta">${ic("book")} ${c.sections.length} sections · ${c.heures} h</small>
    <div class="hbar"><div class="bar"><i style="width:${p}%"></i></div><small>${p}%</small></div>
    <a class="go" href="#/cours/${c.id}">Accéder au cours →</a>
  </article>`;
}

function renderHome() {
  const u = window.snapUser;
  $("#hello").textContent = "Bonjour" + (u && u.displayName ? " " + u.displayName : "");
  balade();
  const favs = CHAPTERS.filter((c) => Store.isFav("ch:" + c.id));
  $("#homeFavs").innerHTML = favs.length
    ? `<div class="grid3">${favs.map(courseCard).join("")}</div>`
    : `<div class="hempty">Tu n'as pas encore de favoris. <a href="#/explorer">Explorer les cours →</a></div>`;
  const l = Store.level(), s = Store.s, total = ALL_SECTIONS.length, done = s.done.length;
  const next = LEVELS[Math.min(l.n, LEVELS.length - 1)];
  $("#homeStats").innerHTML = `
    <a class="card stat" href="#/profil"><small>${ic("trophy")} Statut</small><b>${esc(l.name)}</b><span class="lnk">Voir les statuts</span><div class="bar"><i style="width:${l.pct}%"></i></div><small>${100 - l.pct} XP avant « ${esc(next)} »</small></a>
    <div class="card stat"><small>${ic("flame")} Expérience</small><b>${s.xp} <em>XP</em></b><small>Gagne des XP en corrigeant tes erreurs et en réussissant les exercices.</small></div>
    <div class="card stat"><small>${ic("chart")} Progression globale</small><b>${Math.round((done / total) * 100)}%</b><div class="bar"><i style="width:${(done / total) * 100}%"></i></div><small>${done} section${done > 1 ? "s" : ""} lue${done > 1 ? "s" : ""} sur ${total}</small></div>`;
  const rec = (s.recent || []).map((id) => CHAPTERS.find((c) => c.id === id)).filter(Boolean).slice(0, 3);
  const list = rec.length ? rec : CHAPTERS.slice(0, 2);
  $("#homeRecent").innerHTML = `<h2 class="hsec">${rec.length ? "Récemment consultés" : "Pour commencer"}</h2><div class="grid3">${list.map(courseCard).join("")}</div>`;
  const resume = $("#resume"); if (resume && rec[0]) resume.href = `#/cours/${rec[0].id}`;
  document.querySelectorAll("#homeFavs [data-fav], #homeRecent [data-fav]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); Store.toggleFav(b.dataset.fav); renderHome(); }));
}
window.renderHome = renderHome;

// garde en mémoire les 6 derniers chapitres ouverts
function track() {
  const m = (location.hash || "").match(/^#\/(?:cours|lecon)\/(\d+)/);
  const id = m && (location.hash.startsWith("#/lecon") ? m[1].split(".")[0] : m[1]);
  if (id && CHAPTERS.some((c) => c.id === id)) {
    Store.s.recent = [id, ...(Store.s.recent || []).filter((x) => x !== id)].slice(0, 6);
    localStorage.setItem("snap:state", JSON.stringify(Store.s));
  }
  const h = location.hash || "#/accueil";
  if (h.startsWith("#/accueil") || h === "#/" || h === "#") renderHome(); else stop();
}
addEventListener("hashchange", track);
addEventListener("DOMContentLoaded", track);
addEventListener("resize", () => !$("#balade")?.closest("[hidden]") && draw());
})();
