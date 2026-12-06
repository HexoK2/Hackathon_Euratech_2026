// aXio, scan d'erreur : scan de copie -> erreurs surlignées -> pop-up courbe -> auto-correction.
const $ = (s) => document.querySelector(s);
const cssv = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#2340d0";
const fr = (n) => (Number.isFinite(n) ? n.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) : "—");

let errors = [];       // erreurs renvoyées par Gemini (ou la démo)
let state = [];        // par erreur : { solved, tries: [expr] }
let openIdx = -1;

/* ---------- Maths ---------- */
function normalize(s) {
  return String(s || "")
    .replace(/^[^=]*=/, "")          // enlève "f(x) =" / "y ="
    .replace(/²/g, "^2").replace(/³/g, "^3")
    .replace(/[−–]/g, "-").replace(/×|·/g, "*").replace(/÷/g, "/")
    .replace(/,/g, ".").replace(/\bln\b/g, "log")
    .replace(/π/g, "pi").replace(/√\s*\(/g, "sqrt(").replace(/√\s*([a-z0-9.]+)/g, "sqrt($1)")
    .replace(/\barc(sin|cos|tan)\b/g, "a$1").replace(/\|([^|]+)\|/g, "(abs($1))")
    .replace(/\b(sin|cos|tan|asin|acos|atan|log|exp|sqrt)\s+([a-z0-9.]+)/g, "$1($2)")   // "sin x" -> "sin(x)"
    .replace(/([0-9x)])\s*(sin|cos|tan|exp|log|sqrt)/g, "$1*$2")           // "2xcos" -> "2x*cos"
    .replace(/([0-9x)])\s*\(/g, "$1*(")                                   // "x(1+x)" -> "x*(1+x)"
    .trim();
}
function compile(expr) {
  if (!expr) return null;
  try {
    const c = math.compile(normalize(expr));
    const f = (x) => { try { const y = c.evaluate({ x }); return typeof y === "number" ? y : NaN; } catch { return NaN; } };
    return Number.isNaN(f(0.37)) && Number.isNaN(f(1.3)) ? null : f;
  } catch { return null; }
}
// Même fonction ? On compare sur plusieurs points du domaine (calcul local, pas d'IA).
function sameFunction(f, g, [a, b]) {
  let ok = 0;
  for (let i = 0; i <= 10; i++) {
    const x = a + ((b - a) * (i + 0.137)) / 10.3;
    const y1 = f(x), y2 = g(x);
    if (!Number.isFinite(y1) || !Number.isFinite(y2)) continue;
    if (Math.abs(y1 - y2) > 1e-6 * (1 + Math.abs(y2))) return false;
    ok++;
  }
  return ok >= 5;
}
function passesPoints(f, pts) {
  return pts.length > 0 && pts.every((p) => Math.abs(f(p.x) - p.y) < 1e-6 * (1 + Math.abs(p.y)));
}

/* ---------- Scan ---------- */
async function sha256(buf) {
  const h = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
// Réduit l'image avant envoi (moins de tokens, plus rapide).
function downscale(url, max = 1280) {
  return new Promise((ok, ko) => {
    const im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height));
      const c = document.createElement("canvas");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      ok(c.toDataURL("image/jpeg", 0.8).split(",")[1]);
    };
    im.onerror = ko;
    im.src = url;
  });
}

/* ---------- Scan en 2 étapes : recadrage -> lecture (transcription) -> copie numérique éditable -> analyse ---------- */
let tick = null, lignes = [], photoURL = null, cropBox = null, times = {};
const sec = (ms) => (ms / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " s";
const hashTxt = (t) => sha256(new TextEncoder().encode(t));

function timer(steps, each = 3) {
  const t0 = Date.now();
  clearInterval(tick);
  const f = () => { const t = (Date.now() - t0) / 1000; $("#status").textContent = `${steps[Math.min(steps.length - 1, Math.floor(t / each))]}… ${Math.round(t)} s`; };
  f(); tick = setInterval(f, 400);
  return t0;
}
async function api(body) {
  const res = await fetch("/api/scan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({ error: "Réponse illisible" }));
  if (!res.ok || data.error) throw new Error(data.error || "Erreur " + res.status);
  return data;
}

// 1) La photo s'affiche, l'élève peut encadrer l'exercice (facultatif), puis « Lire la copie ».
async function scanFile(file) {
  photoURL = URL.createObjectURL(file);
  showCopy(photoURL, "Encadre l'exercice à corriger avec le doigt ou la souris (facultatif), puis lis la copie.");
  cropBox = null;
  $("#crop").hidden = true;
  $("#lire").hidden = false;
  $("#sheet").classList.add("cropping");
}
function cropImage(url, box, max = 1280) {
  return new Promise((ok, ko) => {
    const im = new Image();
    im.onload = () => {
      const [x0, y0, x1, y1] = box ? [box.x0 * im.width, box.y0 * im.height, box.x1 * im.width, box.y1 * im.height] : [0, 0, im.width, im.height];
      const w = x1 - x0, h = y1 - y0, k = Math.min(1, max / Math.max(w, h));
      const c = document.createElement("canvas");
      c.width = Math.round(w * k); c.height = Math.round(h * k);
      const g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(im, x0, y0, w, h, 0, 0, c.width, c.height);
      ok(c.toDataURL("image/jpeg", 0.8));
    };
    im.onerror = ko;
    im.src = url;
  });
}
async function lireCopie() {
  $("#lire").hidden = true;
  $("#sheet").classList.remove("cropping");
  $("#crop").hidden = true;
  try {
    const dataURL = await cropImage(photoURL, cropBox);
    $("#img").src = dataURL;
    const image = dataURL.split(",")[1];
    $("#scanbar").classList.add("on");
    const t0 = timer(["L'IA lit ta copie", "Elle recopie chaque ligne", "Presque fini"]);
    const key = "lire:v4:" + (await hashTxt(image));
    let data = JSON.parse(localStorage.getItem(key) || "null");
    if (!data) { data = await api({ mode: "lire", image, mime: "image/jpeg" }); localStorage.setItem(key, JSON.stringify(data)); }
    times = { lire: data.cache ? null : Date.now() - t0 };
    if (data.type_image && data.type_image !== "copie_maths") return refuse(data);
    if (window.masquerPerso) data = await window.masquerPerso(data);
    showLines(data.lignes || []);
  } catch (e) {
    fail(e);
  } finally { clearInterval(tick); $("#scanbar").classList.remove("on"); }
}

// Image refusée avant l'analyse : pas des maths, illisible ou vide. On le dit clairement, sans inventer d'erreurs.
const REFUS = {
  pas_maths: ["Ce n'est pas une copie de maths.", "Réessaie avec une photo de ta copie, de ton DS ou de ton DM."],
  illisible: ["Je vois des maths, mais je n'arrive pas à les lire.", "Reprends la photo bien à plat, nette et avec plus de lumière, ou encadre seulement l'exercice."],
  vide: ["La copie a l'air vide.", "Je ne trouve aucune réponse écrite. Prends en photo une copie où tu as rédigé quelque chose."],
};
function refuse(data) {
  const [t, h] = REFUS[data.type_image] || REFUS.pas_maths;
  $("#numerique").hidden = true;
  $("#status").innerHTML = `<b>${esc(t)}</b> ${esc(h)}${data.raison ? `<br><small class="why-refus">Ce que je vois : ${esc(data.raison)}</small>` : ""}`;
  $("#sheet").classList.add("refused");
}

// 2) Copie numérique : une ligne par ligne écrite, modifiable.
function showLines(ls) {
  lignes = ls.map((l) => ({ texte: l.texte, bbox: l.bbox || null }));
  errors = []; state = [];
  $("#boxes").innerHTML = "";
  if (!lignes.length) {
    $("#status").textContent = "Je n'ai pas trouvé de maths sur cette photo. Essaie une photo plus nette, bien à plat.";
    return;
  }
  $("#numerique").hidden = false;
  $("#analyse").hidden = false;
  $("#analyse").textContent = "Analyser";
  const ol = $("#lines");
  ol.innerHTML = "";
  lignes.forEach((l, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="n">${i + 1}</span><span class="t" contenteditable="true" spellcheck="false"></span><span class="mk"></span>`;
    li.querySelector(".t").textContent = l.texte;
    li.querySelector(".t").addEventListener("input", (ev) => { lignes[i].texte = ev.target.textContent; $("#analyse").hidden = false; $("#analyse").textContent = "Réanalyser"; });
    li.addEventListener("mouseenter", () => ghost(l.bbox));
    li.addEventListener("mouseleave", () => ghost(null));
    li.addEventListener("click", (ev) => { const k = errors.findIndex((e) => e.lignes.includes(i)); if (k >= 0 && !ev.target.isContentEditable) openPop(k); });
    ol.appendChild(li);
  });
  showTimes();
  $("#status").innerHTML = `<b>Copie lue${times.lire ? " en " + sec(times.lire) : ""}.</b> Vérifie la lecture à droite, puis lance l'analyse.`;
}
function ghost(b) {
  let g = $("#ghost");
  if (!b) { if (g) g.remove(); return; }
  if (!g) { g = document.createElement("div"); g.id = "ghost"; g.className = "lghost"; $("#boxes").appendChild(g); }
  const [y0, x0, y1, x1] = b;
  g.style.cssText = `top:${y0 / 10}%;left:${x0 / 10}%;height:${(y1 - y0) / 10}%;width:${(x1 - x0) / 10}%`;
}
function showTimes() {
  const parts = [];
  if (times.lire != null) parts.push("lecture " + sec(times.lire));
  if (times.analyse != null) parts.push("analyse " + sec(times.analyse));
  $("#times").textContent = parts.join(" · ");
  $("#times").className = parts.length ? "pill" : "";
}

// 3) Analyse du texte : les erreurs sont rattachées aux lignes, donc surlignées sur la photo ET sur la copie numérique.
async function analyser() {
  const txt = lignes.map((l) => l.texte.replace(/\s+/g, " ").trim());
  $("#analyse").hidden = true;
  closePop();
  $("#boxes").innerHTML = "";
  document.querySelectorAll("#lines li").forEach((li) => (li.className = ""));
  try {
    $("#scanbar").classList.add("on");
    const t0 = timer(["L'IA refait chaque calcul", "Elle repère les erreurs", "Elle prépare les visualisations"], 4);
    const key = "analyse:v3:" + (await hashTxt(txt.join("\n")));
    let data = JSON.parse(localStorage.getItem(key) || "null");
    if (!data) { data = await api({ mode: "analyser", lignes: txt }); localStorage.setItem(key, JSON.stringify(data)); }
    times.analyse = data.cache ? (times.demoAnalyse ?? null) : Date.now() - t0;
    showTimes();
    loadAnalyse(data);
  } catch (e) {
    $("#analyse").hidden = false;
    fail(e, true);
  } finally { clearInterval(tick); $("#scanbar").classList.remove("on"); }
}
function loadAnalyse(data) {
  const list = (data.erreurs || []).map((e) => {
    const bs = e.lignes.map((i) => lignes[i] && lignes[i].bbox).filter(Boolean);
    const bbox = bs.length ? [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))] : [0, 0, 60, 1000];
    return { ...e, bbox };
  });
  loadResult({ erreurs: list });
  const lis = document.querySelectorAll("#lines li");
  errors.forEach((e, k) => e.lignes.forEach((i, j) => {
    if (!lis[i]) return;
    lis[i].classList.add("err");
    if (j === e.etape_fausse || (e.etape_fausse < 0 && j === 0)) { lis[i].classList.add("wrong"); lis[i].querySelector(".mk").textContent = k + 1; }
  }));
  if (errors.length) $("#status").innerHTML = `<b>${errors.length} point${errors.length > 1 ? "s" : ""} à revoir</b>${times.lire != null || times.analyse != null ? " (" + [times.lire != null && "lu en " + sec(times.lire), times.analyse != null && "analysé en " + sec(times.analyse)].filter(Boolean).join(", ") + ")" : ""}. Clique sur une zone jaune ou une ligne rouge pour comprendre, puis corrige-toi.`;
}
function fail(e, keep) {
  console.error(e);
  if (keep) { $("#status").textContent = "L'analyse a échoué (" + e.message + "). Réessaie."; return; }
  reset();
  $("#err").hidden = false;
  $("#err").textContent = "Impossible de lire la copie (" + e.message + "). Tu peux essayer une copie de démo.";
}

// Recadrage : on trace un rectangle sur la photo.
(function crop() {
  const sheet = $("#sheet");
  let start = null;
  const pt = (ev) => { const r = $("#img").getBoundingClientRect(); return { x: Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height)) }; };
  const draw = () => { const c = $("#crop"); c.hidden = false; c.style.cssText = `left:${cropBox.x0 * 100}%;top:${cropBox.y0 * 100}%;width:${(cropBox.x1 - cropBox.x0) * 100}%;height:${(cropBox.y1 - cropBox.y0) * 100}%`; };
  sheet.addEventListener("pointerdown", (ev) => { if (!sheet.classList.contains("cropping")) return; ev.preventDefault(); start = pt(ev); sheet.setPointerCapture(ev.pointerId); });
  sheet.addEventListener("pointermove", (ev) => {
    if (!start) return;
    const p = pt(ev);
    cropBox = { x0: Math.min(start.x, p.x), y0: Math.min(start.y, p.y), x1: Math.max(start.x, p.x), y1: Math.max(start.y, p.y) };
    draw();
    $("#lire").textContent = "Lire la zone encadrée";
  });
  sheet.addEventListener("pointerup", () => {
    if (start && cropBox && ((cropBox.x1 - cropBox.x0) < 0.05 || (cropBox.y1 - cropBox.y0) < 0.05)) { cropBox = null; $("#crop").hidden = true; $("#lire").textContent = "Lire la copie"; }
    start = null;
  });
})();

// Copies de démo déjà lues et analysées (mêmes données qu'un vrai scan, servies instantanément).
async function runDemo2(name) {
  const d = await (await fetch(`demo/${name}.json`)).json();
  photoURL = `demo/${name}.jpg`;
  showCopy(photoURL, "Lecture de ta copie…");
  $("#scanbar").classList.add("on");
  await new Promise((r) => setTimeout(r, 700));
  $("#scanbar").classList.remove("on");
  times = { lire: d.lire.ms || null };
  showLines(d.lire.lignes);
  $("#status").innerHTML = `<b>Copie de démo lue</b> (scan réel mesuré : lecture ${sec(d.lire.ms)}, analyse ${sec(d.analyse.ms)}). Clique sur Analyser.`;
  // l'analyse de démo est mise en cache local : même texte => résultat instantané
  const txt = d.lire.lignes.map((l) => l.texte.replace(/\s+/g, " ").trim());
  localStorage.setItem("analyse:v3:" + (await hashTxt(txt.join("\n"))), JSON.stringify({ ...d.analyse, cache: true }));
  times.analyse = null;
  times.demoAnalyse = d.analyse.ms;
}

async function runDemo() {
  showCopy("demo/copie.svg", "Lecture de ta copie…");
  $("#scanbar").classList.add("on");
  const data = await (await fetch("demo/scan.json")).json();
  await new Promise((r) => setTimeout(r, 1400));   // petit effet "scan" pour la démo
  $("#scanbar").classList.remove("on");
  loadResult(data);
}

function showCopy(src, msg) {
  $("#scan").hidden = true;
  $("#copy").hidden = false;
  $("#err").hidden = true;
  $("#numerique").hidden = true;
  $("#lire").hidden = true;
  $("#lire").textContent = "Lire la copie";
  $("#sheet").classList.remove("cropping", "refused");
  $("#crop").hidden = true;
  $("#img").src = src;
  $("#boxes").innerHTML = "";
  errors = []; state = [];
  $("#score").hidden = true;
  closePop();
  $("#status").textContent = msg;
}
function reset() {
  $("#scan").hidden = false;
  $("#copy").hidden = true;
  $("#score").hidden = true;
  $("#file").value = ""; $("#cam").value = "";
  closePop();
}

/* ---------- Copie annotée ---------- */
function loadResult(data) {
  errors = fiabilise((data.erreurs || []).filter((e) => Array.isArray(e.bbox) && e.bbox.length === 4));
  state = errors.map(() => ({ solved: false, tries: [] }));
  if (!errors.length) {
    $("#status").textContent = "Aucune erreur trouvée sur cette copie. Bravo !";
    return;
  }
  $("#status").innerHTML = `<b>${errors.length} point${errors.length > 1 ? "s" : ""} à revoir.</b> Survole une zone jaune pour comprendre ce qui cloche, puis corrige-toi.`;
  const boxes = $("#boxes");
  errors.forEach((e, i) => {
    const [y0, x0, y1, x1] = e.bbox.map(Number);
    const d = document.createElement("div");
    d.className = "hl";
    d.style.cssText = `top:${y0 / 10}%;left:${x0 / 10}%;height:${(y1 - y0) / 10}%;width:${(x1 - x0) / 10}%`;
    d.innerHTML = `<span class="tag">${i + 1}</span>`;
    d.title = e.exercice || "";
    d.addEventListener("mouseenter", () => openIdx < 0 && openPop(i));   // survol : seulement si rien n'est ouvert
    d.addEventListener("click", () => openPop(i));
    boxes.appendChild(d);
  });
  updateScore();
}
function updateScore() {
  const n = state.filter((s) => s.solved).length;
  $("#score").hidden = false;
  $("#score").textContent = `${n}/${errors.length} corrigée${n > 1 ? "s" : ""}`;
  document.querySelectorAll(".hl").forEach((d, i) => {
    d.classList.toggle("ok", state[i].solved);
    d.querySelector(".tag").textContent = state[i].solved ? "✓" : i + 1;
  });
  if (n === errors.length) $("#status").innerHTML = "<b>Tout est corrigé, par toi.</b> C'est comme ça qu'on retient.";
}

/* ---------- Pop-up ---------- */
function fnName(e) {
  const r = e.reponse_eleve || "";
  if (r.includes("=") && !/[a-zA-Z]'?\(x\)/.test(r)) return r.split("=")[0].trim() + " =";
  const m = (e.reponse_eleve || "").match(/[a-zA-Z]'?\(x\)/) || [...(e.enonce || "").matchAll(/[a-zA-Z]'?\(x\)/g)].pop();
  return (m ? m[0] : "f(x)") + " =";
}

function openPop(i) {
  if (openIdx === i) return;
  openIdx = i;
  cursorX = null;
  const e = errors[i], s = state[i];
  document.querySelectorAll(".hl").forEach((d, j) => d.classList.toggle("on", j === i));
  const pop = $("#pop");
  const student = e.type === "non_fait" ? "<i>pas de réponse</i>" : esc(e.reponse_eleve || "");
  pop.innerHTML = `
    <button class="x" aria-label="Fermer">×</button>
    <h3>${esc(e.exercice)} · ta réponse : ${student}</h3>
    <div class="note">${esc(e.enonce)}</div>
    ${stepsHTML(e)}
    <div class="tab"></div>
    <canvas></canvas>
    <div class="legend"></div>
    <div class="readout"></div>
    <div class="why ${s.solved ? "good" : ""}"></div>
    <div class="act"></div>`;
  pop.querySelector(".x").onclick = closePop;
  pop.hidden = false;
  placePop(i);
  renderPop();
}

// Le scan renvoie un domaine générique (theme) ; c'est l'app qui le relie à ses propres leçons.
const THEME_SECTION = { nombres: "1.2", inequations: "1.2", suites: "1.3", complexes: "2.1", equations: "2.4", fonctions: "3.1", exp_log: "3.2",
  trigonometrie: "3.3", limites: "4.1", derivees: "5.1", primitives_integrales: "6.1", developpements_limites: "7.1", equations_differentielles: "8.1" };

function renderPop() {
  const i = openIdx, e = errors[i], s = state[i], pop = $("#pop");
  const why = pop.querySelector(".why"), act = pop.querySelector(".act");
  why.className = "why" + (s.solved ? " good" : "");
  if (s.solved) {
    why.innerHTML = `<b>Bien joué, c'est juste.</b> ${esc(e.pourquoi_juste)}`;
    const f = typeof findSection === "function" && findSection(e.cours || THEME_SECTION[e.theme]);
    act.innerHTML = f
      ? (typeof LESSONS !== "undefined" && LESSONS[f.sec.id]
        ? `<a class="btn" href="#/lecon/${f.sec.id}/${e.bloc || 1}?from=scan">S'entraîner : ${f.sec.id}, bloc ${e.bloc || 1}</a>`
        : `<a class="btn" href="#/cours/${f.chap.id}/${f.sec.id}?from=scan">Revoir le cours : ${f.sec.id} ${esc(f.sec.titre)}</a>`)
      : `<a class="btn" href="#/explorer">Revoir le cours</a>`;
  } else {
    why.innerHTML = `<b>Pourquoi c'est faux :</b> ${esc(e.pourquoi_faux)}`;
    act.innerHTML = `
      <p class="hint"><button class="btn ghost" style="min-height:32px;padding:4px 10px;font-size:13px">Un indice ?</button></p>
      <form class="fix"><span>${esc((FORM[visu(e)] || {}).pre || fnName(e))}</span><input placeholder="${(FORM[visu(e)] || FORM.fonction).ph}" autocomplete="off"><button class="btn">Vérifier</button></form>
      <p class="aide">${(FORM[visu(e)] || FORM.fonction).aide}</p>
      <p class="msg"></p>`;
    const hint = act.querySelector(".hint");
    hint.querySelector("button").onclick = () => (hint.textContent = "Indice : " + e.indice);
    act.querySelector("form").onsubmit = (ev) => { ev.preventDefault(); check(act.querySelector("input"), act.querySelector(".msg")); };
  }
  drawGraph();
}

const FORM = {
  fonction: { pre: null, ph: "ta correction, ex. 2x + 1", aide: "Une expression en x : 2x + 1, x^2, exp(x), ln(x)…" },
  equation: { pre: "x =", ph: "tes solutions, ex. 2 + √5 ; 2 − √5", aide: "Sépare les solutions par « ; ». Tu peux écrire √, ±, pi. Aucune solution : écris « aucune »." },
  valeur: { pre: "=", ph: "ta valeur, ex. 1/2", aide: "Un nombre : 3, -1/2, pi/4, √2…" },
  signe: { pre: "signes :", ph: "de gauche à droite, ex. + − +", aide: "Un signe par intervalle, de −∞ vers +∞ : + ou −." },
  inequation: { pre: "S =", ph: "ex. ]-inf ; 1[ U ]3 ; +inf[", aide: "Crochet tourné vers l'intérieur : borne incluse. Écris inf pour ∞, U pour l'union, ∅ si aucune solution." },
};
function check(input, msg) {
  const e = errors[openIdx], s = state[openIdx];
  if (visu(e) === "equation") return checkEquation(input, msg);
  if (visu(e) === "valeur") return checkValue(input, msg);
  if (visu(e) === "signe") {
    const r = checkSigns(e, input.value);
    if (r.ok) return solved(s);
    s.tries.push(input.value);
    msg.textContent = !r.got.length ? "Écris des + et des −, un par intervalle." : r.got.length !== r.n ? `Il faut ${r.n} signes : un par intervalle délimité par les valeurs du tableau.` : "Pas encore : les cases en rouge ne collent pas. Teste une valeur de x dans chaque intervalle.";
    if (r.got.length === r.n) s.signTry = r.got;
    bad(input); return drawGraph();
  }
  if (visu(e) === "inequation") {
    const r = checkIneq(e, input.value);
    if (r.ok) return solved(s);
    if (r.unreadable) { msg.textContent = "Je n'arrive pas à lire ton ensemble. Exemple : ]-inf ; 1[ U ]3 ; +inf["; bad(input); return; }
    s.tries.push(input.value); s.setTry = r.S;
    msg.textContent = "Pas encore : compare ton ensemble (rouge) aux endroits où l'inégalité est vraie sur le graphique.";
    bad(input); return drawGraph();
  }
  const f = compile(input.value);
  if (!f) { msg.textContent = "Je n'arrive pas à lire ta formule. Exemple : 2x + 3, x^2 - 1"; bad(input); return; }
  if (/d[ée]velopp/i.test(e.enonce || "") && /\(\s*x/.test(input.value.replace(/^[^=]*=/, ""))) {
    msg.textContent = "Même fonction, mais elle n'est pas développée : enlève les parenthèses."; bad(input); return;
  }
  const good = compile(e.expr_correcte);
  const dom = domain(e);
  const ok = good ? sameFunction(f, good, dom) : passesPoints(f, e.points_cles || []);
  if (ok) solved(s);
  else {
    s.tries.push(input.value);
    const miss = (e.points_cles || []).find((p) => Math.abs(f(p.x) - p.y) > 1e-6 * (1 + Math.abs(p.y)));
    if (miss) cursorX = miss.x;   // curseur sur le point que l'essai rate
    msg.textContent = "Pas encore : regarde ta nouvelle courbe (en gris) par rapport aux points bleus.";
    bad(input);
    drawGraph();
  }
}
function solved(s) { s.solved = true; Store.s.fixed++; Store.addXP(20, "erreur corrigée par toi"); updateScore(); renderPop(); }
function visu(e) {
  if (e.visu === "signe" && compile(e.expr_signe)) return "signe";
  if (e.visu === "inequation" && compile(e.gauche) && compile(e.droite) && /^[<>]=?$/.test(e.relation || "")) return "inequation";
  if (e.visu === "equation" && compile(e.gauche) && compile(e.droite)) return "equation";
  if (e.visu === "valeur" && e.valeur_correcte != null) return "valeur";
  return "fonction";
}
const evalNum = (t) => { const v = math.evaluate(normalize(t)); return typeof v === "number" ? v : NaN; };
// "2 ± √5", "1 ; 3", "S = {1 ; 3}", "x = 1 ou x = 3" -> [nombres]
function parseSolutions(txt) {
  const t = String(txt).replace(/S\s*=/i, "").replace(/[{}]/g, "").trim();
  if (/^(aucune|pas de solution|∅|\{\s*\})/i.test(t)) return [];
  const out = [];
  for (let part of t.split(/;|\bou\b|\bet\b|\|/)) {
    part = part.replace(/^\s*x\s*[=₁₂12]*\s*=?/, "").trim();
    if (!part) continue;
    if (part.includes("±")) { out.push(evalNum(part.replace("±", "+")), evalNum(part.replace("±", "-"))); continue; }
    out.push(evalNum(part));
  }
  return out;
}
function checkEquation(input, msg) {
  const e = errors[openIdx], s = state[openIdx], G = compile(e.gauche), D = compile(e.droite);
  let vals;
  try { vals = parseSolutions(input.value); } catch { vals = [NaN]; }
  if (vals.some((v) => !Number.isFinite(v))) { msg.textContent = "Je n'arrive pas à lire une de tes valeurs. Exemple : 2 + √5 ; 2 − √5"; bad(input); return; }
  const sols = (e.solutions || []).map(Number).filter(Number.isFinite);
  const isSol = (v) => Math.abs(G(v) - D(v)) <= 1e-6 * (1 + Math.abs(G(v)) + Math.abs(D(v)));
  const wrong = vals.find((v) => !isSol(v));
  const uniq = vals.filter((v, k) => vals.findIndex((w) => Math.abs(w - v) < 1e-6) === k);
  s.tries.push(input.value); s.vals = vals;
  if (wrong === undefined && uniq.length === sols.length && sols.every((r) => uniq.some((v) => Math.abs(v - r) < 1e-4))) return solved(s);
  if (wrong !== undefined) { cursorX = wrong; msg.textContent = `En x = ${fr(wrong)}, les deux membres ne sont pas égaux : regarde l'écart rouge sur le graphique.`; }
  else msg.textContent = uniq.length < sols.length ? "Tes valeurs sont justes, mais il en manque : regarde tous les endroits où les deux courbes se croisent." : "Il y a une valeur en trop.";
  bad(input); drawGraph();
}
function checkValue(input, msg) {
  const e = errors[openIdx], s = state[openIdx];
  let v, good;
  try { v = evalNum(input.value); good = evalNum(e.valeur_correcte); } catch { v = NaN; }
  if (!Number.isFinite(v)) { msg.textContent = "Je n'arrive pas à lire ta valeur. Exemple : 1/2, pi/4, √2"; bad(input); return; }
  if (Math.abs(v - good) <= 1e-6 * (1 + Math.abs(good))) return solved(s);
  s.tries.push(input.value);
  msg.textContent = "Pas encore. Reprends le calcul étape par étape.";
  bad(input); drawGraph();
}
function bad(input) { input.classList.remove("bad"); void input.offsetWidth; input.classList.add("bad"); }

function placePop(i) {
  const pop = $("#pop"), sheet = $("#sheet"), box = document.querySelectorAll(".hl")[i];
  const W = sheet.clientWidth, pw = pop.offsetWidth;
  let left = box.offsetLeft;
  if (left + pw > W) left = Math.max(0, W - pw);
  pop.style.left = left + "px";
  pop.style.top = box.offsetTop + box.offsetHeight + 10 + "px";
  // garde la pop-up visible à l'écran
  setTimeout(() => pop.scrollIntoView({ block: "nearest", behavior: "smooth" }), 50);
}
function closePop() {
  openIdx = -1;
  $("#pop").hidden = true;
  document.querySelectorAll(".hl").forEach((d) => d.classList.remove("on"));
}
document.addEventListener("keydown", (ev) => ev.key === "Escape" && closePop());
document.addEventListener("pointerdown", (ev) => {
  if (openIdx >= 0 && !ev.target.closest(".pop,.hl")) closePop();
});

/* ---------- Graphique avec curseur ---------- */
let cursorX = null;
function domain(e) {
  const d = (e.domaine || []).map(Number);
  let [a, b] = d.length === 2 && d[0] < d[1] ? d : [-5, 5];
  // la fenêtre englobe toujours les points utiles (points clés, solutions)
  const xs = [...(e.points_cles || []).map((p) => +p.x), ...(e.solutions || []).map(Number), ...(e.solutions_eleve || []).map(Number)].filter(Number.isFinite);
  if (xs.length) {
    const m = Math.min(...xs), M = Math.max(...xs), pad = Math.max(1, (M - m) * 0.35);
    a = Math.min(a, m - pad); b = Math.max(b, M + pad);
    if (b - a > 8 * Math.max(2, M - m + 2 * pad)) { a = m - pad; b = M + pad; }
  }
  return [a, b];
}

/* ---------- Équation : on trace les deux membres, les solutions sont les croisements ---------- */
function drawEquation(cv, e, s) {
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const G = compile(e.gauche), D = compile(e.droite);
  const sols = (e.solutions || []).map(Number).filter(Number.isFinite);
  const studentVals = (s.vals || (e.solutions_eleve || []).map(Number)).filter(Number.isFinite);
  const [a, b] = domain({ ...e, solutions_eleve: studentVals });
  if (cursorX === null || cursorX < a || cursorX > b) cursorX = studentVals[0] ?? (a + b) / 2;
  const ys = [];
  for (let k = 0; k <= 80; k++) { const x = a + ((b - a) * k) / 80; for (const f of [G, D]) { const y = f(x); if (Number.isFinite(y)) ys.push(y); } }
  ys.sort((p, q) => p - q);
  let lo = ys[Math.floor(ys.length * 0.03)], hi = ys[Math.ceil(ys.length * 0.97) - 1];
  if (!(hi - lo >= 1)) { hi = (hi || 0) + 1; lo = (lo || 0) - 1; }
  const pad = (hi - lo) * 0.15; lo -= pad; hi += pad;
  const X = (x) => ((x - a) / (b - a)) * W, Y = (y) => H - ((y - lo) / (hi - lo)) * H;
  g.clearRect(0, 0, W, H);
  g.font = "11px system-ui"; g.fillStyle = "#8a8fa3"; g.lineWidth = 1;
  const step = (r) => { const p = 10 ** Math.floor(Math.log10(r / 5)); return [1, 2, 5, 10].map((m) => m * p).find((v) => r / v <= 8); };
  const sx = step(b - a), sy = step(hi - lo);
  g.strokeStyle = "#e3e5ee";
  for (let x = Math.ceil(a / sx) * sx; x <= b; x += sx) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), H); g.stroke(); g.fillText(fr(x), X(x) + 2, H - 4); }
  for (let y = Math.ceil(lo / sy) * sy; y <= hi; y += sy) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); g.fillText(fr(y), 4, Y(y) - 3); }
  g.strokeStyle = "#9aa0b5"; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke();
  if (a < 0 && b > 0) { g.beginPath(); g.moveTo(X(0), 0); g.lineTo(X(0), H); g.stroke(); }
  const curve = (f, color, width, dash = []) => {
    g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash); g.beginPath(); let pen = false;
    for (let k = 0; k <= 300; k++) { const x = a + ((b - a) * k) / 300, y = f(x); if (!Number.isFinite(y) || y < lo - (hi - lo) * 3 || y > hi + (hi - lo) * 3) { pen = false; continue; } pen ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); pen = true; }
    g.stroke(); g.setLineDash([]);
  };
  curve(D, "#c98a00", 2.5, [7, 5]);
  curve(G, cssv("--p"), 3);
  const dot = (x, y, c, r = 6) => { g.fillStyle = c; g.beginPath(); g.arc(X(x), Y(y), r, 0, 7); g.fill(); };
  if (s.solved) for (const r of sols) { dot(r, G(r), "#0e9f6e", 7); g.fillStyle = "#0e9f6e"; g.font = "600 12px system-ui"; g.fillText("x = " + fr(r), X(r) + 8, Y(G(r)) - 8); }
  else for (const v of studentVals) { // valeurs de l'élève : l'écart entre les deux membres en rouge
    const gy = G(v), dy = D(v); if (!Number.isFinite(gy) || !Number.isFinite(dy)) continue;
    g.strokeStyle = "#d92d20"; g.lineWidth = 3; g.beginPath(); g.moveTo(X(v), Y(gy)); g.lineTo(X(v), Y(dy)); g.stroke();
    dot(v, gy, "#d92d20"); dot(v, dy, "#d92d20", 4);
    g.fillStyle = "#d92d20"; g.font = "600 12px system-ui"; g.fillText("x = " + fr(v), X(v) + 8, Y((gy + dy) / 2));
  }
  g.strokeStyle = "#16161d55"; g.setLineDash([4, 4]); g.lineWidth = 1;
  g.beginPath(); g.moveTo(X(cursorX), 0); g.lineTo(X(cursorX), H); g.stroke(); g.setLineDash([]);
  const [lg, rg] = [G(cursorX), D(cursorX)];
  $("#pop .legend").innerHTML = `<span><i style="background:${cssv("--p")}"></i>${esc(e.gauche)} (gauche)</span><span><i style="background:#c98a00"></i>${esc(e.droite)} (droite)</span>` +
    (s.solved ? `<span><i style="background:#0e9f6e"></i>solutions</span>` : `<span><i style="background:#d92d20"></i>tes valeurs</span>`) + `<span>↔ glisse</span>`;
  const out = $("#pop .readout");
  out.classList.toggle("good", s.solved);
  out.innerHTML = `x = ${fr(cursorX)} → gauche <b style="color:${cssv("--p")}">${fr(lg)}</b>, droite <b style="color:#c98a00">${fr(rg)}</b>` +
    (Math.abs(lg - rg) < 1e-6 * (1 + Math.abs(lg)) ? " ✓ égaux : c'est une solution" : ` (écart ${fr(lg - rg)})`) +
    (s.solved ? "" : "<br><small>Les solutions sont les x où les deux courbes se croisent.</small>");
  cv.onpointerdown = (ev) => { cv.setPointerCapture(ev.pointerId); move(ev); };
  cv.onpointermove = (ev) => ev.buttons && move(ev);
  function move(ev) {
    const r = cv.getBoundingClientRect(); let x = a + ((ev.clientX - r.left) / r.width) * (b - a);
    const snap = [...studentVals, ...(s.solved ? sols : [])].find((p) => Math.abs(p - x) < (b - a) / 40);
    cursorX = snap ?? Math.max(a, Math.min(b, x)); drawEquation(cv, e, s);
  }
}

function drawGraph() {
  const i = openIdx, e = errors[i], s = state[i];
  const cv = $("#pop canvas");
  if (!cv) return;
  const v = visu(e);
  const tab = $("#pop .tab");
  tab.innerHTML = v === "signe" ? signsHTML(e, s) : v === "inequation" ? inequationHTML(e, s) : "";
  if (v === "signe") return drawSignCurve(cv, e, s);
  if (v === "inequation") return drawSignCurve(cv, { ...e, expr_signe: /^\s*0\s*$/.test(e.droite) ? e.gauche : `(${e.gauche}) - (${e.droite})` }, s);
  const noPlot = (v === "valeur" && !compile(e.expr_reference)) || (v === "fonction" && !compile(e.expr_eleve) && !compile(e.expr_correcte) && !compile(e.expr_reference) && !(e.points_cles || []).length);
  cv.hidden = noPlot; $("#pop .legend").hidden = noPlot; $("#pop .readout").hidden = noPlot;
  if (noPlot) return;
  if (v === "equation") return drawEquation(cv, e, s);
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);

  const [a, b] = domain(e);
  const pts = e.points_cles || [];
  const fStudent = compile(e.expr_eleve);
  const fGood = s.solved ? compile(e.expr_correcte) : null;
  const fRef = compile(e.expr_reference);
  const tries = s.solved ? [] : s.tries.map(compile).filter(Boolean).slice(-1);
  if (cursorX === null || cursorX < a || cursorX > b) cursorX = pts.length ? pts[0].x : a + (b - a) * 0.85;

  // Échelle verticale : on regarde toutes les courbes + les points clés
  const ys = pts.map((p) => p.y);
  for (const f of [fStudent, fGood, fRef, ...tries]) if (f) for (let k = 0; k <= 60; k++) { const y = f(a + ((b - a) * k) / 60); if (Number.isFinite(y)) ys.push(y); }
  ys.push(0);
  ys.sort((p, q) => p - q);
  let lo = ys[Math.floor(ys.length * 0.02)], hi = ys[Math.ceil(ys.length * 0.98) - 1];
  if (hi - lo < 1) { hi += 1; lo -= 1; }
  const pad = (hi - lo) * 0.15; lo -= pad; hi += pad;
  const X = (x) => ((x - a) / (b - a)) * W, Y = (y) => H - ((y - lo) / (hi - lo)) * H;

  // Grille + axes
  g.clearRect(0, 0, W, H);
  g.font = "11px system-ui"; g.fillStyle = "#8a8fa3"; g.lineWidth = 1;
  const step = (r) => { const p = 10 ** Math.floor(Math.log10(r / 5)); return [1, 2, 5, 10].map((m) => m * p).find((v) => r / v <= 8); };
  const sx = step(b - a), sy = step(hi - lo);
  g.strokeStyle = "#e3e5ee";
  for (let x = Math.ceil(a / sx) * sx; x <= b; x += sx) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), H); g.stroke(); g.fillText(fr(x), X(x) + 2, H - 4); }
  for (let y = Math.ceil(lo / sy) * sy; y <= hi; y += sy) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); g.fillText(fr(y), 4, Y(y) - 3); }
  g.strokeStyle = "#9aa0b5"; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke();
  if (a < 0 && b > 0) { g.beginPath(); g.moveTo(X(0), 0); g.lineTo(X(0), H); g.stroke(); }

  const curve = (f, color, width, dash = []) => {
    g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash); g.beginPath();
    let pen = false;
    for (let k = 0; k <= 300; k++) {
      const x = a + ((b - a) * k) / 300, y = f(x);
      if (!Number.isFinite(y) || y < lo - (hi - lo) * 3 || y > hi + (hi - lo) * 3) { pen = false; continue; }
      pen ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); pen = true;
    }
    g.stroke(); g.setLineDash([]);
  };
  if (fRef) curve(fRef, "#c98a00", 2, [3, 4]);
  tries.forEach((f) => curve(f, "#9aa0b5", 2, [6, 5]));
  if (fStudent) curve(fStudent, s.solved ? "#ff5b4a66" : "#d92d20", 3);
  if (fGood) curve(fGood, "#0e9f6e", 3.5);

  // Points clés (contraintes de l'énoncé)
  for (const p of pts) {
    g.fillStyle = "#fff"; g.strokeStyle = "#c98a00"; g.lineWidth = 3;
    g.beginPath(); g.arc(X(p.x), Y(p.y), 6, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#c98a00"; g.font = "600 12px system-ui";
    g.fillText(p.label, Math.min(X(p.x) + 9, W - g.measureText(p.label).width - 4), Y(p.y) - 9);
  }

  // Curseur
  g.strokeStyle = "#16161d55"; g.setLineDash([4, 4]); g.lineWidth = 1;
  g.beginPath(); g.moveTo(X(cursorX), 0); g.lineTo(X(cursorX), H); g.stroke(); g.setLineDash([]);
  const main = fGood || tries[0] || fStudent;
  if (main) {
    const y = main(cursorX);
    if (Number.isFinite(y)) {
      g.fillStyle = fGood ? "#0e9f6e" : "#d92d20";
      g.beginPath(); g.arc(X(cursorX), Y(y), 5, 0, 7); g.fill();
    }
  }

  // Légende + lecture du curseur
  $("#pop .legend").innerHTML =
    (fStudent ? `<span><i style="background:#d92d20"></i>ta formule</span>` : "") +
    (tries.length ? `<span><i style="background:#9aa0b5"></i>ton essai</span>` : "") +
    (fGood ? `<span><i style="background:#0e9f6e"></i>la bonne</span>` : "") +
    (fRef ? `<span><i style="background:#c98a00"></i>${esc(e.ref_label || "la fonction de l'énoncé")}</span>` : "") +
    (pts.length ? `<span><i style="background:#c98a00"></i>ce que dit l'énoncé</span>` : "") +
    `<span>↔ glisse sur le graphique</span>`;
  const near = pts.find((p) => Math.abs(p.x - cursorX) < (b - a) / 60);
  const out = $("#pop .readout");
  out.classList.toggle("good", !!fGood);
  const f = main;
  const who = fGood ? "la bonne formule donne" : tries[0] ? "ton essai donne" : "ta formule donne";
  if (!f) out.innerHTML = near ? `En x = ${fr(near.x)}, il faut obtenir <b>${fr(near.y)}</b> (${esc(near.label)}).` : `x = ${fr(cursorX)}`;
  else if (near && !fGood && Math.abs(f(near.x) - near.y) < 1e-6 * (1 + Math.abs(near.y))) out.innerHTML = `En x = ${fr(near.x)}, ${who} bien ${fr(near.y)} (${esc(near.label)}) ✓. Glisse vers les autres points.`;
  else if (near && !fGood) out.innerHTML = `En x = ${fr(near.x)}, ${who} <b>${fr(f(near.x))}</b>, mais il faut <b style="color:#c98a00">${fr(near.y)}</b> (${esc(near.label)}).`;
  else if (fRef) out.innerHTML = `x = ${fr(cursorX)} → ${who} <b>${fr(f(cursorX))}</b>, ${esc(e.ref_label || "la fonction")} vaut <b style="color:#c98a00">${fr(fRef(cursorX))}</b>`;
  else out.innerHTML = `x = ${fr(cursorX)} → ${who} ${fr(f(cursorX))}`;

  // Glisser le curseur (aimanté sur les points clés)
  cv.onpointerdown = (ev) => { cv.setPointerCapture(ev.pointerId); move(ev); };
  cv.onpointermove = (ev) => ev.buttons && move(ev);
  function move(ev) {
    const r = cv.getBoundingClientRect();
    let x = a + ((ev.clientX - r.left) / r.width) * (b - a);
    const snap = pts.find((p) => Math.abs(p.x - x) < (b - a) / 30);
    cursorX = snap ? snap.x : Math.max(a, Math.min(b, x));
    drawGraph();
  }
}


/* ---------- Branchements ---------- */
for (const id of ["#file", "#cam"]) $(id).addEventListener("change", (ev) => ev.target.files[0] && scanFile(ev.target.files[0]));
$("#camBtn").addEventListener("click", () => $("#cam").click());
$("#fileBtn").addEventListener("click", () => $("#file").click());
$("#demo").addEventListener("click", runDemo);
// lien « Voir un exemple corrigé » de l'accueil : #/scanner?demo=manuscrite-1
function demoFromHash() { const m = location.hash.match(/^#\/scanner\?demo=([\w-]+)/); if (m) runDemo2(m[1]).then(() => setTimeout(analyser, 300)); }
addEventListener("hashchange", demoFromHash); addEventListener("DOMContentLoaded", demoFromHash);
document.querySelectorAll(".demo2").forEach((b) => b.addEventListener("click", () => runDemo2(b.dataset.demo)));
$("#lire").addEventListener("click", lireCopie);
$("#analyse").addEventListener("click", analyser);
$("#again").addEventListener("click", reset);
const drop = $("#drop");
drop.addEventListener("dragover", (ev) => { ev.preventDefault(); drop.classList.add("over"); });
drop.addEventListener("dragleave", () => drop.classList.remove("over"));
drop.addEventListener("drop", (ev) => {
  ev.preventDefault(); drop.classList.remove("over");
  const f = ev.dataTransfer.files[0];
  if (f && f.type.startsWith("image/")) scanFile(f);
});
addEventListener("resize", () => openIdx >= 0 && (placePop(openIdx), drawGraph()));
