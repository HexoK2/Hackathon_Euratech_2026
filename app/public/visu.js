// Visualisations adaptées au type d'erreur : tableau de signes, droite graduée (inéquations), étapes du calcul.
// Tout est recalculé localement (math.js) à partir de l'expression : on ne fait pas confiance à l'IA pour les racines.
/* global compile, fr, esc, normalize */

/* ---------- Recherche numérique des zéros et valeurs interdites ---------- */
function zerosOf(f, a = -60, b = 60, n = 6000) {
  const xs = [], ys = [];
  for (let k = 0; k <= n; k++) { const x = a + ((b - a) * k) / n; xs.push(x); ys.push(f(x)); }
  const scale = Math.max(1e-9, ...ys.filter(Number.isFinite).map(Math.abs).sort((p, q) => p - q).slice(0, Math.ceil(n / 2)));
  const zeros = [], poles = [];
  const bisect = (lo, hi) => {
    let flo = f(lo);
    for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2, fm = f(m); if (!Number.isFinite(fm)) break; if (Math.sign(fm) === Math.sign(flo)) { lo = m; flo = fm; } else hi = m; }
    return (lo + hi) / 2;
  };
  for (let k = 0; k < n; k++) {
    const y0 = ys[k], y1 = ys[k + 1];
    if (!Number.isFinite(y0) || !Number.isFinite(y1)) {
      if (Number.isFinite(y0) !== Number.isFinite(y1) || (!Number.isFinite(y0) && !Number.isFinite(y1))) {
        // trou dans le domaine (division par 0 exacte sur un point d'échantillon)
        if (!Number.isFinite(y1) && Number.isFinite(y0) && Number.isFinite(ys[k + 2])) poles.push(xs[k + 1]);
      }
      continue;
    }
    if (y0 === 0) { zeros.push(xs[k]); continue; }
    if (Math.sign(y0) !== Math.sign(y1) && y1 !== 0) {
      const r = bisect(xs[k], xs[k + 1]);
      Math.abs(f(r)) < 1e-6 * (1 + scale) ? zeros.push(r) : poles.push(r);
    }
  }
  // zéros doubles (la courbe touche l'axe sans le traverser)
  for (let k = 1; k < n; k++) {
    const y = Math.abs(ys[k]);
    if (!(y <= Math.abs(ys[k - 1]) && y <= Math.abs(ys[k + 1])) || Math.sign(ys[k - 1]) !== Math.sign(ys[k + 1]) || !Number.isFinite(y)) continue;
    let lo = xs[k - 1], hi = xs[k + 1];
    for (let j = 0; j < 100; j++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; Math.abs(f(m1)) < Math.abs(f(m2)) ? (hi = m2) : (lo = m1); }
    const r = (lo + hi) / 2;
    if (Math.abs(f(r)) < 1e-9 * (1 + scale)) zeros.push(r);
  }
  const nice = (x) => { for (const q of [1, 2, 3, 4, 5, 6, 8, 10, 12]) { const v = Math.round(x * q) / q; if (Math.abs(v - x) < 1e-6) return v; } return x; };
  const uniq = (arr) => arr.map(nice).sort((p, q) => p - q).filter((v, i, t) => i === 0 || Math.abs(v - t[i - 1]) > 1e-6);
  return { zeros: uniq(zeros), poles: uniq(poles) };
}

// Tableau de signes : points critiques (zéros "0" et valeurs interdites "||") et signe sur chaque intervalle.
function signTable(f) {
  const { zeros, poles } = zerosOf(f);
  const pts = [...zeros.map((x) => ({ x, k: "0" })), ...poles.map((x) => ({ x, k: "||" }))].sort((p, q) => p.x - q.x);
  const bounds = [-Infinity, ...pts.map((p) => p.x), Infinity];
  const signs = [];
  for (let i = 0; i < bounds.length - 1; i++) {
    let lo = bounds[i], hi = bounds[i + 1];
    const m = !Number.isFinite(lo) ? (Number.isFinite(hi) ? hi - 1 : 0) : !Number.isFinite(hi) ? lo + 1 : (lo + hi) / 2;
    const y = f(m);
    signs.push(!Number.isFinite(y) ? "∅" : y > 0 ? "+" : y < 0 ? "-" : "0");
  }
  return { pts, signs };
}
const pretty = (t) => String(t || "").replace(/\^2\b/g, "²").replace(/\^3\b/g, "³").replace(/(\d)\*([a-z(])/g, "$1$2").replace(/\*/g, "×").replace(/-/g, "−");
const showNum = (x) => (Number.isInteger(x) ? String(x) : fr(x));
const signTxt = (s) => (s === "-" ? "−" : s);

/* ---------- Ensembles solutions (inéquations) ---------- */
// Intervalle : { a, b, ia (a inclus), ib (b inclus) }, a/b peuvent valoir ±Infinity.
function solveIneq(G, D, rel) {
  const h = (x) => G(x) - D(x);
  const { pts, signs } = signTable(h);
  const want = rel[0] === "<" ? "-" : "+", large = rel.length === 2;
  const bounds = [-Infinity, ...pts.map((p) => p.x), Infinity];
  const out = [];
  signs.forEach((s, i) => {
    const okZero = (j) => large && pts[j] && pts[j].k === "0";
    if (s === want) {
      const iv = { a: bounds[i], b: bounds[i + 1], ia: okZero(i - 1), ib: okZero(i) };
      const last = out[out.length - 1];
      if (last && last.b === iv.a && (last.ib || iv.ia)) { last.b = iv.b; last.ib = iv.ib; } else out.push(iv);
    }
  });
  // points isolés (ex. (x−1)² ≤ 0 donne {1})
  if (large) pts.forEach((p, j) => {
    if (p.k !== "0") return;
    if (!out.some((iv) => (iv.a < p.x && p.x < iv.b) || (iv.a === p.x && iv.ia) || (iv.b === p.x && iv.ib))) {
      const touch = out.find((iv) => iv.b === p.x || iv.a === p.x);
      if (touch) { if (touch.b === p.x) touch.ib = true; else touch.ia = true; } else out.push({ a: p.x, b: p.x, ia: true, ib: true });
    }
  });
  return out.sort((p, q) => p.a - q.a);
}
// "]-inf ; 1[ U ]3 ; +inf[", "[2;5]", "R", "∅", "{1}"
function parseIntervals(txt) {
  let t = String(txt || "").replace(/^\s*S\s*=\s*/i, "").replace(/−|–/g, "-").replace(/∞/g, "inf").replace(/\binfini\b/gi, "inf").trim();
  if (/^(∅|aucune?|pas de solution|\{\s*\})$/i.test(t)) return [];
  if (/^(r|ℝ)$/i.test(t)) return [{ a: -Infinity, b: Infinity, ia: false, ib: false }];
  const out = [];
  for (const part of t.split(/\s*(?:∪|\bU\b|\bu\b|\bou\b)\s*/)) {
    const p = part.trim();
    if (!p) continue;
    const single = p.match(/^\{\s*([^}]+)\s*\}$/);
    if (single) { for (const v of single[1].split(/[;,]/)) { const x = num(v); if (!Number.isFinite(x)) return null; out.push({ a: x, b: x, ia: true, ib: true }); } continue; }
    const m = p.match(/^([\[\]])\s*([^;,]+?)\s*[;,]\s*([^;,]+?)\s*([\[\]])$/);
    if (!m) return null;
    const a = num(m[2]), b = num(m[3]);
    if (Number.isNaN(a) || Number.isNaN(b) || a > b) return null;
    out.push({ a, b, ia: m[1] === "[" && Number.isFinite(a), ib: m[4] === "]" && Number.isFinite(b) });
  }
  return out.sort((p, q) => p.a - q.a);
  function num(s) {
    const v = s.trim().toLowerCase().replace(/\s/g, "");
    if (/^(\+)?inf$/.test(v)) return Infinity;
    if (/^-inf$/.test(v)) return -Infinity;
    try { const r = math.evaluate(normalize(v)); return typeof r === "number" ? r : NaN; } catch { return NaN; }
  }
}
function sameSets(A, B) {
  if (!A || !B || A.length !== B.length) return false;
  const eq = (x, y) => (x === y) || Math.abs(x - y) < 1e-4;
  return A.every((p, i) => { const q = B[i]; return eq(p.a, q.a) && eq(p.b, q.b) && (!Number.isFinite(p.a) || p.ia === q.ia) && (!Number.isFinite(p.b) || p.ib === q.ib); });
}
function setTxt(S) {
  if (!S) return "?";
  if (!S.length) return "∅";
  return S.map((iv) => (iv.a === iv.b ? `{${showNum(iv.a)}}` : `${iv.ia ? "[" : "]"}${Number.isFinite(iv.a) ? showNum(iv.a) : "−∞"} ; ${Number.isFinite(iv.b) ? showNum(iv.b) : "+∞"}${iv.ib ? "]" : "["}`)).join(" ∪ ");
}

/* ---------- Rendus ---------- */
function stepsHTML(e) {
  const st = e.etapes_eleve || [];
  if (st.length < 2) return "";
  return `<ol class="steps">${st.map((l, i) => `<li class="${e.etape_fausse < 0 ? "" : i < e.etape_fausse ? "ok" : i === e.etape_fausse ? "ko" : "after"}">${esc(l)}${i === e.etape_fausse ? `<small>← c'est ici que ça se casse</small>` : ""}</li>`).join("")}</ol>`;
}

function signsHTML(e, s) {
  const f = compile(e.expr_signe);
  if (!f) return "";
  const T = signTable(f);
  const head = [`<td>−∞</td>`];
  T.pts.forEach((p) => head.push(`<td></td><td><b>${showNum(p.x)}</b></td>`));
  head.push(`<td></td><td>+∞</td>`);
  const row = (signs, cls, mark) => {
    const cells = [`<td></td>`];
    signs.forEach((sg, i) => {
      const bad = mark && mark[i];
      cells.push(`<td class="sg ${sg === "+" ? "pos" : sg === "-" ? "neg" : ""} ${bad ? "bad" : ""}">${signTxt(sg || "?")}</td>`);
      if (i < T.pts.length) cells.push(`<td class="z">${T.pts[i].k === "0" ? "0" : "‖"}</td>`);
    });
    cells.push(`<td></td>`);
    return `<tr class="${cls}">${cells.join("")}</tr>`;
  };
  const studentRaw = (s.signTry || e.signes_eleve || []);
  const student = T.signs.map((_, i) => studentRaw[i] || "?");
  const mark = student.map((sg, i) => sg !== T.signs[i]);
  return `<div class="signes-wrap"><table class="signes">
    <tr class="xr"><th>x</th>${head.join("")}</tr>
    ${studentRaw.length ? `<tr class="lbl"><th colspan="99">${s.signTry ? "ton essai" : "ta ligne de signes"}</th></tr>${row(student, "eleve", s.solved ? null : mark).replace("<td></td>", `<th>${esc(pretty(e.expr_signe))}</th>`)}` : ""}
    ${s.solved ? `<tr class="lbl"><th colspan="99">la bonne ligne</th></tr>${row(T.signs, "juste").replace("<td></td>", `<th>${esc(pretty(e.expr_signe))}</th>`)}` : ""}
  </table></div>`;
}

function numberLineSVG(sets) {
  // sets : [{ S, color, label }] ; on choisit une fenêtre qui englobe toutes les bornes finies
  const xs = sets.flatMap((o) => (o.S || []).flatMap((iv) => [iv.a, iv.b])).filter(Number.isFinite);
  const m = xs.length ? Math.min(...xs) : -1, M = xs.length ? Math.max(...xs) : 1, pad = Math.max(1, (M - m) * 0.4);
  const a = m - pad, b = M + pad, W = 440, row = 26, H = 30 + row * sets.length;
  const X = (x) => 20 + ((Math.max(a, Math.min(b, x)) - a) / (b - a)) * (W - 40);
  let svg = `<svg viewBox="0 0 ${W} ${H}" class="nline" role="img"><line x1="10" x2="${W - 10}" y1="${H - 14}" y2="${H - 14}" stroke="#9aa0b5" stroke-width="1.5"/>`;
  const ticks = [...new Set(xs)];
  for (const t of ticks) svg += `<line x1="${X(t)}" x2="${X(t)}" y1="${H - 18}" y2="${H - 10}" stroke="#9aa0b5"/><text x="${X(t)}" y="${H - 1}" text-anchor="middle" font-size="11" fill="#6b6e7c">${showNum(t)}</text>`;
  sets.forEach((o, r) => {
    const y = 16 + row * r;
    svg += `<text x="${W - 10}" y="${y - 6}" text-anchor="end" font-size="11" font-weight="600" fill="${o.color}">${esc(o.label)}</text>`;
    for (const iv of o.S || []) {
      const x0 = X(iv.a), x1 = X(iv.b);
      svg += `<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${o.color}" stroke-width="6" stroke-linecap="round" opacity=".85"/>`;
      for (const [x, inc, fin] of [[x0, iv.ia, Number.isFinite(iv.a)], [x1, iv.ib, Number.isFinite(iv.b)]]) if (fin) svg += `<circle cx="${x}" cy="${y}" r="5.5" fill="${inc ? o.color : "#fff"}" stroke="${o.color}" stroke-width="2.5"/>`;
    }
  });
  return svg + "</svg>";
}

function inequationHTML(e, s) {
  const G = compile(e.gauche), D = compile(e.droite);
  const good = solveIneq(G, D, e.relation);
  const student = s.setTry !== undefined ? s.setTry : parseIntervals(e.intervalle_eleve);
  const sets = [];
  if (student) sets.push({ S: student, color: s.solved ? "#ff5b4a66" : "#ff5b4a", label: s.setTry !== undefined ? "ton essai : " + setTxt(student) : "ta réponse : " + setTxt(student) });
  if (s.solved) sets.push({ S: good, color: "#19b36b", label: "solutions : " + setTxt(good) });
  return `<p class="note">On cherche les x où ${esc(pretty(e.gauche))} ${esc(e.relation.replace("<=", "≤").replace(">=", "≥"))} ${esc(pretty(e.droite))}. Sur le graphique : gauche − droite, en vert là où c'est positif. Point plein : borne incluse, point vide : exclue.</p>${sets.length ? numberLineSVG(sets) : ""}`;
}

/* ---------- Vérifications locales ---------- */
function checkSigns(e, txt) {
  const T = signTable(compile(e.expr_signe));
  const got = String(txt).replace(/[−–]/g, "-").match(/[+-]/g) || [];
  return { ok: got.length === T.signs.length && got.every((g, i) => g === T.signs[i]), got, n: T.signs.length };
}
function checkIneq(e, txt) {
  const S = parseIntervals(txt);
  if (!S) return { ok: false, unreadable: true };
  return { ok: sameSets(S, solveIneq(compile(e.gauche), compile(e.droite), e.relation)), S };
}

// Fiabilisation après lecture : on recalcule ce qui se calcule, et on écarte les « erreurs » qui n'en sont pas.
// Si l'IA n'a pas rempli les membres, on les retrouve dans l'énoncé (« Résoudre l'équation x^2 - 4x = 1 »).
function infereDepuisEnonce(e) {
  const t = String(e.enonce || "").replace(/[≤⩽]/g, "<=").replace(/[≥⩾]/g, ">=").replace(/−/g, "-");
  const m = t.match(/([^:;,.]*?x[^:;,]*?)\s*(<=|>=|<|>|=)\s*([^:;,]+?)\s*(?:[.;,]|sur |dans |$)/);
  if (!m) return;
  const g = m[1].replace(/^.*(équation|inéquation|resoudre|résoudre|r[ée]sous)\s*(l'|:)?\s*/i, "").trim(), d = m[3].trim();
  if (!compile(g) || !compile(d)) return;
  if (m[2] === "=") { if (e.visu !== "equation" || !compile(e.gauche) || !compile(e.droite)) Object.assign(e, { visu: "equation", gauche: g, droite: d }); }
  else if (e.visu !== "inequation" || !compile(e.gauche) || !compile(e.droite) || !e.relation) Object.assign(e, { visu: "inequation", gauche: g, droite: d, relation: m[2] });
}
// Une expression est factorisée si c'est un produit (ou une puissance) de facteurs non constants.
function estFactorise(expr) {
  try {
    let n = math.parse(normalize(expr));
    while (n.type === "ParenthesisNode") n = n.content;
    if (n.type === "OperatorNode" && n.fn === "unaryMinus") n = n.args[0];
    while (n.type === "ParenthesisNode") n = n.content;
    if (n.type !== "OperatorNode") return false;
    if (n.op === "^") return /x/.test(n.args[0].toString());
    return n.op === "*" && n.args.filter((a) => /x/.test(a.toString())).length >= 1 && n.args.some((a) => /[+-]/.test(a.toString()));
  } catch { return false; }
}

function fiabilise(list) {
  list.forEach((e) => { if (/[ée]quation|r[ée]soudre|r[ée]sous/i.test(e.enonce || "") && !["signe"].includes(e.visu)) infereDepuisEnonce(e); });
  return list.filter((e) => {
    if (e.type === "non_fait") return true;
    const fs = compile(e.expr_eleve), fc = compile(e.expr_correcte);
    if (fs && fc && e.visu === "fonction" && sameFunction(fs, fc, e.domaine || [-3, 3])) {
      const why = e.enonce + " " + e.pourquoi_faux;
      if (!/d[ée]velopp|factoris|simplifi|forme|r[ée]dig|justifi/i.test(why)) return false;   // la réponse était juste
      if (/factoris/i.test(why) && estFactorise(e.expr_eleve)) return false;                   // bonne factorisation, écrite autrement
      if (/d[ée]velopp/i.test(why) && !/\(/.test(e.expr_eleve)) return false;                  // bien développé
    }
    if (e.visu === "valeur" && e.valeur_eleve && e.valeur_correcte) {
      try { const a = math.evaluate(normalize(e.valeur_eleve)), b = math.evaluate(normalize(e.valeur_correcte)); if (typeof a === "number" && Math.abs(a - b) < 1e-9 * (1 + Math.abs(b))) return false; } catch { /* lecture impossible : on garde */ }
    }
    if (e.visu === "equation") {
      const G = compile(e.gauche), D = compile(e.droite);
      if (G && D) {
        e.solutions = zerosOf((x) => G(x) - D(x)).zeros;
        const st = (e.solutions_eleve || []).slice().sort((a, b) => a - b);
        if (st.length && st.length === e.solutions.length && st.every((v, i) => Math.abs(v - e.solutions[i]) < 1e-4 + 0.006 * Math.max(1, Math.abs(e.solutions[i])))) return false;   // tolère un arrondi à 2 décimales (√3 ≈ 1,73)
      }
    }
    if (e.visu === "signe" && compile(e.expr_signe) && (e.signes_eleve || []).length) {
      const T = signTable(compile(e.expr_signe));
      if (e.signes_eleve.length === T.signs.length && e.signes_eleve.every((g, i) => g === T.signs[i])) return false;
    }
    if (e.visu === "inequation" && compile(e.gauche) && compile(e.droite) && e.relation) {
      const S = parseIntervals(e.intervalle_eleve);
      if (S && sameSets(S, solveIneq(compile(e.gauche), compile(e.droite), e.relation))) return false;
    }
    return true;
  });
}



// Courbe de l'expression étudiée : au-dessus de l'axe = signe +, en dessous = signe −. Curseur pour tester une valeur.
let signCursor = null;
function drawSignCurve(cv, e, s) {
  const f = compile(e.expr_signe), T = signTable(f);
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const xs = T.pts.map((p) => p.x);
  const m = xs.length ? Math.min(...xs) : -2, M = xs.length ? Math.max(...xs) : 2, pad = Math.max(1.5, (M - m) * 0.5);
  const a = m - pad, b = M + pad;
  if (signCursor === null || signCursor < a || signCursor > b) signCursor = a + (b - a) * 0.08;
  const ys = []; for (let k = 0; k <= 200; k++) { const y = f(a + ((b - a) * k) / 200); if (Number.isFinite(y)) ys.push(y); }
  ys.sort((p, q) => p - q);
  let lo = Math.min(0, ys[Math.floor(ys.length * 0.05)] ?? -1), hi = Math.max(0, ys[Math.ceil(ys.length * 0.95) - 1] ?? 1);
  if (hi - lo < 1) { hi += 0.5; lo -= 0.5; }
  const pd = (hi - lo) * 0.15; lo -= pd; hi += pd;
  const X = (x) => ((x - a) / (b - a)) * W, Y = (y) => H - ((y - lo) / (hi - lo)) * H;
  g.clearRect(0, 0, W, H);
  // bandes colorées selon le signe
  const bounds = [a, ...xs, b];
  T.signs.forEach((sg, i) => { if (sg === "+" || sg === "-") { g.fillStyle = sg === "+" ? "#19b36b14" : "#ff5b4a14"; g.fillRect(X(bounds[i]), 0, X(bounds[i + 1]) - X(bounds[i]), H); } });
  g.strokeStyle = "#9aa0b5"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke();
  // courbe : verte au-dessus, rouge en dessous
  for (let k = 0; k < 300; k++) {
    const x0 = a + ((b - a) * k) / 300, x1 = a + ((b - a) * (k + 1)) / 300, y0 = f(x0), y1 = f(x1);
    if (!Number.isFinite(y0) || !Number.isFinite(y1) || Math.abs(Y(y1) - Y(y0)) > H) continue;
    g.strokeStyle = (y0 + y1) / 2 >= 0 ? "#19b36b" : "#ff5b4a"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(X(x0), Y(y0)); g.lineTo(X(x1), Y(y1)); g.stroke();
  }
  g.font = "600 12px system-ui";
  for (const p of T.pts) {
    g.fillStyle = p.k === "0" ? "#16161d" : "#ff5b4a";
    if (p.k === "0") { g.beginPath(); g.arc(X(p.x), Y(0), 5, 0, 7); g.fill(); }
    else { g.setLineDash([4, 4]); g.strokeStyle = "#ff5b4a"; g.beginPath(); g.moveTo(X(p.x), 0); g.lineTo(X(p.x), H); g.stroke(); g.setLineDash([]); }
    g.fillText(showNum(p.x), X(p.x) + 6, Y(0) + 16);
  }
  const yc = f(signCursor);
  g.strokeStyle = "#16161d55"; g.setLineDash([4, 4]); g.lineWidth = 1; g.beginPath(); g.moveTo(X(signCursor), 0); g.lineTo(X(signCursor), H); g.stroke(); g.setLineDash([]);
  if (Number.isFinite(yc)) { g.fillStyle = yc >= 0 ? "#19b36b" : "#ff5b4a"; g.beginPath(); g.arc(X(signCursor), Y(yc), 5, 0, 7); g.fill(); }
  document.querySelector("#pop .legend").innerHTML = `<span><i style="background:#19b36b"></i>positif (+)</span><span><i style="background:#ff5b4a"></i>négatif (−)</span><span>● zéro</span><span>↔ glisse pour tester un x</span>`;
  const out = document.querySelector("#pop .readout");
  out.classList.toggle("good", !!s.solved);
  out.innerHTML = `x = ${fr(signCursor)} → ${esc(pretty(e.expr_signe))} = <b style="color:${yc >= 0 ? "#19b36b" : "#ff5b4a"}">${fr(yc)}</b> : signe <b>${yc > 0 ? "+" : yc < 0 ? "−" : "0"}</b>`;
  cv.onpointerdown = (ev) => { cv.setPointerCapture(ev.pointerId); move(ev); };
  cv.onpointermove = (ev) => ev.buttons && move(ev);
  function move(ev) { const r = cv.getBoundingClientRect(); signCursor = Math.max(a, Math.min(b, a + ((ev.clientX - r.left) / r.width) * (b - a))); drawSignCurve(cv, e, s); }
}
if (typeof module !== "undefined") module.exports = { zerosOf, signTable, solveIneq, parseIntervals, sameSets, setTxt, checkSigns, checkIneq, fiabilise };
