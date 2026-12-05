// aXio, scan d'erreur : scan de copie -> erreurs surlignées -> pop-up courbe -> auto-correction.
const $ = (s) => document.querySelector(s);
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

async function scanFile(file) {
  const url = URL.createObjectURL(file);
  showCopy(url, "Lecture de ta copie…");
  $("#scanbar").classList.add("on");
  try {
    const key = "scan:v4:" + (await sha256(await file.arrayBuffer()));
    let data = JSON.parse(localStorage.getItem(key) || "null");   // cache : 1 appel par copie
    if (!data) {
      const t0 = Date.now(), steps = ["L'IA lit ta copie", "Elle repère les réponses", "Elle vérifie chaque calcul", "Elle prépare les graphiques"];
      tick = setInterval(() => { const t = (Date.now() - t0) / 1000; $("#status").textContent = `${steps[Math.min(steps.length - 1, Math.floor(t / 4))]}… ${Math.round(t)} s`; }, 500);
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ image: await downscale(url), mime: "image/jpeg" }),
      });
      data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "Erreur " + res.status);
      localStorage.setItem(key, JSON.stringify(data));
    }
    loadResult(data);
  } catch (e) {
    console.error(e);
    reset();
    $("#err").hidden = false;
    $("#err").textContent = "Impossible de lire la copie (" + e.message + "). Tu peux essayer la démo.";
  } finally {
    clearInterval(tick);
    $("#scanbar").classList.remove("on");
  }
}
let tick = null;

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
  $("#img").src = src;
  $("#boxes").innerHTML = "";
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

function renderPop() {
  const i = openIdx, e = errors[i], s = state[i], pop = $("#pop");
  const why = pop.querySelector(".why"), act = pop.querySelector(".act");
  why.className = "why" + (s.solved ? " good" : "");
  if (s.solved) {
    why.innerHTML = `<b>Bien joué, c'est juste.</b> ${esc(e.pourquoi_juste)}`;
    const f = typeof findSection === "function" && findSection(e.cours);
    act.innerHTML = f
      ? (typeof LESSONS !== "undefined" && LESSONS[f.sec.id]
        ? `<a class="btn" href="#/lecon/${f.sec.id}/${e.bloc || 1}?from=scan">S'entraîner : ${f.sec.id}, bloc ${e.bloc || 1} →</a>`
        : `<a class="btn" href="#/cours/${f.chap.id}/${f.sec.id}?from=scan">Revoir le cours : ${f.sec.id} ${esc(f.sec.titre)} →</a>`)
      : `<a class="btn" href="#/explorer">Revoir le cours →</a>`;
  } else {
    why.innerHTML = `<b>Pourquoi c'est faux :</b> ${esc(e.pourquoi_faux)}`;
    act.innerHTML = `
      <p class="hint"><button class="btn ghost" style="min-height:32px;padding:4px 10px;font-size:13px">Un indice ?</button></p>
      <form class="fix"><span>${esc((FORM[visu(e)] || {}).pre || fnName(e))}</span><input placeholder="${(FORM[visu(e)] || FORM.fonction).ph}" autocomplete="off"><button class="btn">Vérifier</button></form>
      <p class="aide">${(FORM[visu(e)] || FORM.fonction).aide}</p>
      <p class="msg"></p>`;
    const hint = act.querySelector(".hint");
    hint.querySelector("button").onclick = () => (hint.textContent = "💡 " + e.indice);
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
  curve(D, "#3355ff", 2.5, [7, 5]);
  curve(G, "#6c4ad8", 3);
  const dot = (x, y, c, r = 6) => { g.fillStyle = c; g.beginPath(); g.arc(X(x), Y(y), r, 0, 7); g.fill(); };
  if (s.solved) for (const r of sols) { dot(r, G(r), "#19b36b", 7); g.fillStyle = "#19b36b"; g.font = "600 12px system-ui"; g.fillText("x = " + fr(r), X(r) + 8, Y(G(r)) - 8); }
  else for (const v of studentVals) { // valeurs de l'élève : l'écart entre les deux membres en rouge
    const gy = G(v), dy = D(v); if (!Number.isFinite(gy) || !Number.isFinite(dy)) continue;
    g.strokeStyle = "#ff5b4a"; g.lineWidth = 3; g.beginPath(); g.moveTo(X(v), Y(gy)); g.lineTo(X(v), Y(dy)); g.stroke();
    dot(v, gy, "#ff5b4a"); dot(v, dy, "#ff5b4a", 4);
    g.fillStyle = "#ff5b4a"; g.font = "600 12px system-ui"; g.fillText("x = " + fr(v), X(v) + 8, Y((gy + dy) / 2));
  }
  g.strokeStyle = "#16161d55"; g.setLineDash([4, 4]); g.lineWidth = 1;
  g.beginPath(); g.moveTo(X(cursorX), 0); g.lineTo(X(cursorX), H); g.stroke(); g.setLineDash([]);
  const [lg, rg] = [G(cursorX), D(cursorX)];
  $("#pop .legend").innerHTML = `<span><i style="background:#6c4ad8"></i>${esc(e.gauche)} (gauche)</span><span><i style="background:#3355ff"></i>${esc(e.droite)} (droite)</span>` +
    (s.solved ? `<span><i style="background:#19b36b"></i>solutions</span>` : `<span><i style="background:#ff5b4a"></i>tes valeurs</span>`) + `<span>↔ glisse</span>`;
  const out = $("#pop .readout");
  out.classList.toggle("good", s.solved);
  out.innerHTML = `x = ${fr(cursorX)} → gauche <b style="color:#6c4ad8">${fr(lg)}</b>, droite <b style="color:#3355ff">${fr(rg)}</b>` +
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
  if (fRef) curve(fRef, "#3355ff", 2, [3, 4]);
  tries.forEach((f) => curve(f, "#9aa0b5", 2, [6, 5]));
  if (fStudent) curve(fStudent, s.solved ? "#ff5b4a66" : "#ff5b4a", 3);
  if (fGood) curve(fGood, "#19b36b", 3.5);

  // Points clés (contraintes de l'énoncé)
  for (const p of pts) {
    g.fillStyle = "#fff"; g.strokeStyle = "#3355ff"; g.lineWidth = 3;
    g.beginPath(); g.arc(X(p.x), Y(p.y), 6, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#3355ff"; g.font = "600 12px system-ui";
    g.fillText(p.label, Math.min(X(p.x) + 9, W - g.measureText(p.label).width - 4), Y(p.y) - 9);
  }

  // Curseur
  g.strokeStyle = "#16161d55"; g.setLineDash([4, 4]); g.lineWidth = 1;
  g.beginPath(); g.moveTo(X(cursorX), 0); g.lineTo(X(cursorX), H); g.stroke(); g.setLineDash([]);
  const main = fGood || tries[0] || fStudent;
  if (main) {
    const y = main(cursorX);
    if (Number.isFinite(y)) {
      g.fillStyle = fGood ? "#19b36b" : "#ff5b4a";
      g.beginPath(); g.arc(X(cursorX), Y(y), 5, 0, 7); g.fill();
    }
  }

  // Légende + lecture du curseur
  $("#pop .legend").innerHTML =
    (fStudent ? `<span><i style="background:#ff5b4a"></i>ta formule</span>` : "") +
    (tries.length ? `<span><i style="background:#9aa0b5"></i>ton essai</span>` : "") +
    (fGood ? `<span><i style="background:#19b36b"></i>la bonne</span>` : "") +
    (fRef ? `<span><i style="background:#3355ff"></i>${esc(e.ref_label || "la fonction de l'énoncé")}</span>` : "") +
    (pts.length ? `<span><i style="background:#3355ff"></i>ce que dit l'énoncé</span>` : "") +
    `<span>↔ glisse sur le graphique</span>`;
  const near = pts.find((p) => Math.abs(p.x - cursorX) < (b - a) / 60);
  const out = $("#pop .readout");
  out.classList.toggle("good", !!fGood);
  const f = main;
  const who = fGood ? "la bonne formule donne" : tries[0] ? "ton essai donne" : "ta formule donne";
  if (!f) out.innerHTML = near ? `En x = ${fr(near.x)}, il faut obtenir <b>${fr(near.y)}</b> (${esc(near.label)}).` : `x = ${fr(cursorX)}`;
  else if (near && !fGood && Math.abs(f(near.x) - near.y) < 1e-6 * (1 + Math.abs(near.y))) out.innerHTML = `En x = ${fr(near.x)}, ${who} bien ${fr(near.y)} (${esc(near.label)}) ✓. Glisse vers les autres points.`;
  else if (near && !fGood) out.innerHTML = `En x = ${fr(near.x)}, ${who} <b>${fr(f(near.x))}</b>, mais il faut <b style="color:#3355ff">${fr(near.y)}</b> (${esc(near.label)}).`;
  else if (fRef) out.innerHTML = `x = ${fr(cursorX)} → ${who} <b>${fr(f(cursorX))}</b>, ${esc(e.ref_label || "la fonction")} vaut <b style="color:#3355ff">${fr(fRef(cursorX))}</b>`;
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
