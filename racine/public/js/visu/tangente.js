// Visu « tangente » : avec ta dérivée, la tangente quitte la courbe.
// Mode erreur : tu fais pivoter ta droite autour de A jusqu'à ce qu'elle frôle la courbe (une loupe aide à juger).
// Mode libre : A se déplace sur la courbe, la tangente le suit, on peut tracer f'.
import { COUL, cadreVisu, creerRepere, curseur, bouton, animer, uneFois, largeurScene, nombre, svgEl } from "./commun.js";
import { tex, rendreMaths } from "../maths.js";

const P = "v-tangente-";
const DEG = Math.PI / 180;
const TOL = 3.5; // tolérance (degrés d'écart à l'écran) pour juger que la droite frôle la courbe

const CAS = {
  "chaine-sinus": {
    titre: "Dérivée de sin(x²)",
    notion: "derivee-composee",
    idee_fausse: "$(\\sin x^2)' = \\cos x^2$",
    fCourt: "\\sin(x^2)",
    f: (x) => Math.sin(x * x),
    d: (x) => 2 * x * Math.cos(x * x),
    dF: (x) => Math.cos(x * x),
    dTex: "(\\sin x^2)' = 2x\\cos(x^2)",
    dFTex: "(\\sin x^2)' = \\cos(x^2)",
    dA: "2a\\cos(a^2)",
    dFA: "\\cos(a^2)",
    fen: { xmin: -0.5, xmax: 2.9, ymin: -1.7, ymax: 1.7 },
    dom: [-0.3, 2.7], a0: 1.6, pmax: 8,
    oubli: "le facteur $2x$, la dérivée de l'intérieur $x^2$",
    regle: "$(\\sin u)' = u'\\cos u$, donc $(\\sin x^2)' = 2x\\cos(x^2)$",
  },
  "chaine-puissance": {
    titre: "Dérivée de (2x − 1)³",
    notion: "derivee-composee",
    idee_fausse: "$((2x-1)^3)' = 3(2x-1)^2$",
    fCourt: "(2x-1)^3",
    f: (x) => (2 * x - 1) ** 3,
    d: (x) => 6 * (2 * x - 1) ** 2,
    dF: (x) => 3 * (2 * x - 1) ** 2,
    dTex: "((2x-1)^3)' = 6(2x-1)^2",
    dFTex: "((2x-1)^3)' = 3(2x-1)^2",
    dA: "6(2a-1)^2",
    dFA: "3(2a-1)^2",
    fen: { xmin: -0.6, xmax: 1.6, ymin: -7, ymax: 7 },
    dom: [-0.3, 1.3], a0: 1, pmax: 30,
    oubli: "le facteur $2$, la dérivée de l'intérieur $2x-1$",
    regle: "$(u^n)' = n\\,u'\\,u^{n-1}$, donc $((2x-1)^3)' = 3\\times 2\\times(2x-1)^2 = 6(2x-1)^2$",
  },
  produit: {
    titre: "Dérivée de x·eˣ",
    notion: "derivees-regles",
    idee_fausse: "$(x e^x)' = e^x$",
    fCourt: "x\\,e^x",
    f: (x) => x * Math.exp(x),
    d: (x) => (x + 1) * Math.exp(x),
    dF: (x) => Math.exp(x),
    dTex: "(x\\,e^x)' = (x+1)\\,e^x",
    dFTex: "(x\\,e^x)' = e^x",
    dA: "(a+1)\\,e^a",
    dFA: "e^a",
    fen: { xmin: -4, xmax: 1.6, ymin: -1.2, ymax: 4.2 },
    dom: [-3.6, 1.2], a0: 0.8, pmax: 12,
    oubli: "le terme $x\\,e^x$ : un produit ne se dérive pas facteur par facteur",
    regle: "$(uv)' = u'v + uv'$, donc $(x\\,e^x)' = 1\\times e^x + x\\,e^x = (x+1)\\,e^x$",
  },
  quotient: {
    titre: "Dérivée de 1/x",
    notion: "derivees-regles",
    idee_fausse: "$\\left(\\frac{1}{x}\\right)' = \\frac{1}{x^2}$",
    fCourt: "\\frac{1}{x}",
    f: (x) => 1 / x,
    d: (x) => -1 / (x * x),
    dF: (x) => 1 / (x * x),
    dTex: "\\left(\\frac{1}{x}\\right)' = -\\frac{1}{x^2}",
    dFTex: "\\left(\\frac{1}{x}\\right)' = \\frac{1}{x^2}",
    dA: "-\\frac{1}{a^2}",
    dFA: "\\frac{1}{a^2}",
    fen: { xmin: -0.5, xmax: 5, ymin: -0.6, ymax: 3 },
    dom: [0.42, 4.6], a0: 1, pmax: 8,
    oubli: "le signe moins : $\\frac{1}{x}$ décroît sur $]0\\,;+\\infty[$, sa pente est négative",
    regle: "$\\left(\\frac{1}{v}\\right)' = -\\frac{v'}{v^2}$, donc $\\left(\\frac{1}{x}\\right)' = -\\frac{1}{x^2}$",
  },
};

export const meta = {
  id: "tangente",
  titre: "La tangente qui quitte la courbe",
  cas: Object.fromEntries(Object.entries(CAS).map(([k, c]) => [k, { titre: c.titre, notion: c.notion, idee_fausse: c.idee_fausse }])),
};

const CSS = `
.${P}duel{display:flex;flex-wrap:wrap;gap:10px}
.${P}carte{flex:1 1 230px;min-width:0;border:2px solid var(--ink);border-radius:12px;padding:8px 12px;background:#fff;display:grid;gap:2px;align-content:start}
.${P}carte>span{font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
.${P}carte>div{font-size:15px;line-height:1.45;overflow-x:auto;overflow-y:hidden}
.${P}carte.faux{border-color:var(--faux);background:var(--fauxS)}.${P}carte.faux>span{color:var(--faux)}
.${P}carte.vrai{border-color:var(--p);background:var(--pS)}.${P}carte.vrai>span{color:var(--p)}
.${P}lecture{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:14px;color:var(--ink)}
.${P}lecture>div{display:flex;align-items:center;gap:6px;min-height:26px}
.${P}lecture i{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--ink);flex:none}
.${P}lecture .faux i{background:var(--faux)}.${P}lecture .faux{color:var(--faux)}
.${P}lecture .juste i{background:var(--p)}
.${P}lecture .katex{font-size:1.05em}
.${P}msgs{display:grid;gap:8px}
`;
function injecterStyle() {
  if (document.getElementById(P + "style")) return;
  const s = document.createElement("style");
  s.id = P + "style";
  s.textContent = CSS;
  document.head.appendChild(s);
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Retire les étiquettes de graduation coupées par le bord du repère
function nettoyerGraduations(r) {
  for (const t of r.calques.fond.querySelectorAll("text")) {
    const x = +t.getAttribute("x"), y = +t.getAttribute("y");
    if (x < 16 || x > r.largeur - 16 || y < 12 || y > r.hauteur - 2) t.remove();
  }
}
const nk = (x, d = 2) => nombre(x, d).replace("−", "-").replace(",", "{,}");
const hauteurPour = (W) => Math.round(W * (W < 520 ? 0.78 : 0.55));
// Pas de graduation « rond » pour qu'il n'y ait pas plus de nb étiquettes
function pasPour(etendue, nb) {
  const brut = etendue / Math.max(2, nb), p = 10 ** Math.floor(Math.log10(brut)), q = brut / p;
  return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 5 ? 5 : 10) * p;
}

export function monter(el, { cas, mode = "erreur", onReussite = () => {}, onEtat = () => {} } = {}) {
  injecterStyle();
  const c = CAS[cas] || CAS["chaine-sinus"];
  const libre = mode === "libre";
  const arrets = new Set();
  const reussite = uneFois(() => onReussite?.());

  const cadre = cadreVisu(el, {
    titre: libre ? `Tangente à la courbe de $${c.fCourt}$` : `Ta dérivée de $${c.fCourt}$ face à la courbe`,
    consigne: libre
      ? "Déplace A sur la courbe : la tangente le suit, et sa pente est le nombre dérivé $f'(a)$. La loupe montre que, de près, la courbe se confond avec sa tangente."
      : "Fais pivoter ta droite violette autour de A (poignée ou curseur) jusqu'à ce qu'elle frôle la courbe. La loupe t'aide à juger.",
  });
  cadre.messages.classList.add(P + "msgs");

  // --- Duel : ta formule / la réalité
  let carteVrai = null;
  if (!libre) {
    const duel = document.createElement("div");
    duel.className = P + "duel";
    duel.innerHTML = `<div class="${P}carte faux"><span>Ta dérivée</span><div>$${c.dFTex}$</div></div>
      <div class="${P}carte vrai"><span>La réalité</span><div>La courbe de $f(x) = ${c.fCourt}$ : sa vraie pente en A est à mesurer.</div></div>`;
    cadre.racine.insertBefore(duel, cadre.scene);
    rendreMaths(duel);
    carteVrai = duel.querySelector(".vrai>div");
  }

  // --- Scène
  const W = largeurScene(cadre.scene), H = hauteurPour(W);
  const { xmin, xmax, ymin, ymax } = c.fen;
  const r = creerRepere(cadre.scene, { xmin, xmax, ymin, ymax, largeur: W, hauteur: H, pasX: pasPour(xmax - xmin, Math.floor(W / 62)), pasY: pasPour(ymax - ymin, Math.floor(H / 40)) });
  nettoyerGraduations(r);
  r.svg.setAttribute("aria-label", `Courbe de f(x) = ${c.titre.replace("Dérivée de ", "")} et tangente au point A`);
  const sx = (W - 16) / (xmax - xmin), sy = (H - 16) / (ymax - ymin);
  const angle = (m) => Math.atan((m * sy) / sx); // angle à l'écran (radians, sens direct)
  const pente = (t) => (Math.tan(t) * sx) / sy;
  const LIM = 86 * DEG;

  let a = c.a0;
  let m = libre ? c.d(a) : 0; // pente de la droite violette
  let repare = false, loupeOn = true, deriveeOn = false;

  const courbeF = r.courbe(c.f, { couleur: COUL.ink, epaisseur: 2.5, n: 700 });
  const courbeD = libre ? r.courbe(c.d, { couleur: COUL.mute, epaisseur: 2, tirets: "7 6", n: 500 }) : null;
  if (courbeD) courbeD.style.display = "none";
  const ligneF = libre ? null : r.droite(c.dF(a), a, c.f(a), { couleur: COUL.faux, epaisseur: 2.5 });
  const ligne = r.droite(m, a, c.f(a), { couleur: COUL.p, epaisseur: 3 });
  const vertD = libre ? r.segment(a, c.f(a), a, c.d(a), { couleur: COUL.mute, epaisseur: 1.5, tirets: "3 4" }) : null;
  if (vertD) vertD.style.display = "none";

  // Loupe (dessinée avant les poignées pour rester dessous)
  const Z = 5, RL = Math.round(clamp(W * 0.11, 46, 80));
  const uid = P + Math.random().toString(36).slice(2, 8);
  const defs = svgEl("defs", {}, r.svg);
  const clip = svgEl("clipPath", { id: uid }, defs);
  svgEl("circle", { cx: 0, cy: 0, r: RL - 1 }, clip);
  const zone = svgEl("circle", { r: RL / Z, fill: "none", stroke: COUL.ink, "stroke-width": 1.5, opacity: 0.6 }, r.calques.haut);
  const lien = svgEl("line", { stroke: COUL.ink, "stroke-width": 1.2, opacity: 0.45, "stroke-dasharray": "4 4" }, r.calques.haut);
  const gL = svgEl("g", {}, r.calques.haut);
  svgEl("circle", { r: RL, fill: "#fff" }, gL);
  const dedans = svgEl("g", { "clip-path": `url(#${uid})` }, gL);
  const cL = svgEl("path", { fill: "none", stroke: COUL.ink, "stroke-width": 5, "stroke-linecap": "round" }, dedans);
  const lFL = libre ? null : svgEl("line", { stroke: COUL.faux, "stroke-width": 2.5, "stroke-linecap": "round" }, dedans);
  const lEL = svgEl("line", { stroke: COUL.p, "stroke-width": 2.5, "stroke-linecap": "round" }, dedans);
  svgEl("circle", { r: 3.5, fill: COUL.ink }, dedans);
  svgEl("circle", { r: RL, fill: "none", stroke: COUL.ink, "stroke-width": 2 }, gL);
  const tL = svgEl("text", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, style: `fill:${COUL.mute}` }, gL);
  tL.textContent = `loupe ×${Z}`;
  let coin = null;

  const pA = r.point(a, c.f(a), {
    couleur: COUL.ink, deplacable: true, label: "Point A sur la courbe (flèches gauche et droite)",
    contrainte: (x) => { const xx = clamp(x, c.dom[0], c.dom[1]); return { x: xx, y: c.f(xx) }; },
    onDeplace: (q) => { a = q.x; if (repare || libre) m = c.d(a); maj(); },
    onLache: () => { placerLoupe(); maj(); verifier(); },
  });
  const tA = r.texte(a, c.f(a), "A", { taille: 15, gras: true, ancre: "middle" });
  const pD = libre ? r.point(a, c.d(a), { couleur: COUL.mute, rayon: 4.5 }) : null;
  if (pD) pD.style.display = "none";

  // Poignée de pente : pivote autour de A
  const RH = Math.round(clamp(W * 0.14, 62, 110));
  let cote = 1;
  const gH = svgEl("g", { class: "visu-poignee", tabindex: 0, role: "slider", "aria-label": "Pente de ta droite (flèches haut et bas)", "data-role": "poignee-pente" }, r.calques.haut);
  svgEl("circle", { r: 22, fill: "transparent" }, gH);
  svgEl("circle", { r: 8, fill: "#fff", stroke: COUL.p, "stroke-width": 4 }, gH);
  if (libre) gH.style.display = "none";

  function placerPoignee() {
    const ax = r.X(a), ay = r.Y(c.f(a)), t = angle(m);
    const pos = (s) => [ax + s * RH * Math.cos(t), ay - s * RH * Math.sin(t)];
    const dans = ([x, y]) => x > 12 && x < W - 12 && y > 12 && y < H - 12;
    let p = pos(cote);
    if (!dans(p) && dans(pos(-cote))) { cote = -cote; p = pos(cote); }
    gH.setAttribute("transform", `translate(${p[0].toFixed(1)},${p[1].toFixed(1)})`);
  }
  let saisie = false;
  gH.addEventListener("pointerdown", (ev) => { if (repare) return; saisie = true; gH.setPointerCapture(ev.pointerId); ev.preventDefault(); });
  gH.addEventListener("pointermove", (ev) => {
    if (!saisie) return;
    const q = r.pointeur(ev), ax = r.X(a), ay = r.Y(c.f(a));
    let dx = q.px - ax; const dy = ay - q.py;
    if (Math.abs(dx) < 4) dx = dx < 0 ? -4 : 4;
    cote = dx < 0 ? -1 : 1;
    m = pente(clamp(Math.atan(dy / dx), -LIM, LIM));
    maj();
  });
  const finSaisie = () => { if (saisie) { saisie = false; verifier(); } };
  gH.addEventListener("pointerup", finSaisie);
  gH.addEventListener("pointercancel", finSaisie);
  gH.addEventListener("keydown", (ev) => {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[ev.key];
    if (!d || repare) return;
    ev.preventDefault();
    m = pente(clamp(angle(m) + d * (ev.shiftKey ? 5 : 1) * DEG, -LIM, LIM));
    maj(); verifier();
  });

  // --- Lecture des valeurs
  const lecture = document.createElement("div");
  lecture.className = P + "lecture";
  cadre.legendeEl.after(lecture);

  // --- Contrôles
  let cA = null, cM = null;
  if (libre) {
    cA = curseur(cadre.controles, { label: "Abscisse $a$ du point A", min: c.dom[0], max: c.dom[1], pas: 0.01, valeur: a, onInput: (v) => { a = v; m = c.d(a); pA.maj(a, c.f(a)); maj(); } });
    cA.input.addEventListener("change", () => { placerLoupe(); maj(); });
  } else {
    cM = curseur(cadre.controles, { label: "Pente $m$ de ta droite", min: -c.pmax, max: c.pmax, pas: 0.01, valeur: m, onInput: (v) => { if (repare) return; m = v; maj(false); } });
    cM.input.addEventListener("change", () => verifier());
    cM.input.dataset.role = "curseur-pente";
  }
  const bLoupe = bouton(cadre.controles, "Loupe", () => { loupeOn = !loupeOn; bLoupe.classList.toggle("on", loupeOn); maj(); });
  bLoupe.classList.add("on");
  if (libre) {
    const bD = bouton(cadre.controles, "Courbe de $f'$", () => {
      deriveeOn = !deriveeOn; bD.classList.toggle("on", deriveeOn);
      for (const e of [courbeD, vertD, pD]) e.style.display = deriveeOn ? "" : "none";
      maj();
    });
  }

  cadre.legende(libre
    ? [{ texte: `Courbe de $f(x) = ${c.fCourt}$`, type: "ref" }, { texte: "Tangente en A, de pente $f'(a)$", type: "juste" }]
    : [{ texte: `Courbe de $f(x) = ${c.fCourt}$`, type: "ref" }, { texte: "Tangente avec ta dérivée", type: "faux" }, { texte: "Ta droite : fais-la pivoter", type: "juste" }]);

  // --- Messages
  let info = "";
  function consequence() {
    const pf = nk(c.dF(a));
    if (c === CAS.quotient && c.d(a) < 0) {
      return `Avec ta dérivée, la droite rouge <b>monte alors que la courbe descend</b> : en A, ta pente vaut $${pf}$ et tu conclurais que $\\frac{1}{x}$ est croissante. Si la courbe était une route, ta voiture partirait dans le décor.`;
    }
    return `Avec ta dérivée, la droite rouge <b>coupe la courbe au lieu de la frôler</b> : en A, ta pente vaut $${pf}$, ce n'est pas celle de la courbe. Si la courbe était une route, ta voiture sortirait du virage.`;
  }
  function majMessages() {
    if (repare) return;
    if (libre) {
      cadre.messages.innerHTML = `<div class="visu-message info">La pente de la tangente en A est le nombre dérivé $f'(a)$.<br>Règle : ${c.regle}.</div>`;
    } else {
      cadre.messages.innerHTML = `<div class="visu-message consequence">${consequence()}</div>` + (info ? `<div class="visu-message info">${info}</div>` : "");
    }
    rendreMaths(cadre.messages);
  }

  // --- Mises à jour
  function majLoupe() {
    const vis = loupeOn ? "" : "none";
    for (const e of [gL, zone, lien]) e.style.display = vis;
    if (!loupeOn || !coin) return;
    const ax = r.X(a), ay = r.Y(c.f(a));
    gL.setAttribute("transform", `translate(${coin.x},${coin.y})`);
    tL.setAttribute("y", coin.haut ? RL + 15 : -RL - 7);
    const dxm = (RL / (Z * sx)) * 1.25;
    let d = "";
    for (let i = 0; i <= 90; i++) {
      const x = a - dxm + (2 * dxm * i) / 90, y = c.f(x);
      if (!Number.isFinite(y)) continue;
      const px = Z * (r.X(x) - ax), py = clamp(Z * (r.Y(y) - ay), -4 * RL, 4 * RL);
      d += (d ? "L" : "M") + px.toFixed(1) + " " + py.toFixed(1);
    }
    cL.setAttribute("d", d);
    const seg = (ln, mm) => { const t = angle(mm), ux = Math.cos(t) * RL * 1.3, uy = -Math.sin(t) * RL * 1.3; ln.setAttribute("x1", -ux); ln.setAttribute("y1", -uy); ln.setAttribute("x2", ux); ln.setAttribute("y2", uy); };
    seg(lEL, m);
    if (lFL) seg(lFL, c.dF(a));
    zone.setAttribute("cx", ax); zone.setAttribute("cy", ay);
    const vx = coin.x - ax, vy = coin.y - ay, n = Math.hypot(vx, vy) || 1;
    if (n > RL + RL / Z + 4) {
      lien.setAttribute("x1", ax + (vx / n) * (RL / Z)); lien.setAttribute("y1", ay + (vy / n) * (RL / Z));
      lien.setAttribute("x2", coin.x - (vx / n) * RL); lien.setAttribute("y2", coin.y - (vy / n) * RL);
    } else lien.style.display = "none";
  }
  function placerLoupe() {
    const e = RL + 10;
    const coins = [{ x: W - e, y: e, haut: true }, { x: e, y: e, haut: true }, { x: W - e, y: H - e, haut: false }, { x: e, y: H - e, haut: false }];
    const ax = r.X(a), ay = r.Y(c.f(a));
    let mieux = null, score = Infinity;
    for (const k of coins) {
      let s = 0;
      for (let i = 0; i <= 160; i++) {
        const x = xmin + ((xmax - xmin) * i) / 160, y = c.f(x);
        if (Number.isFinite(y) && Math.hypot(r.X(x) - k.x, r.Y(y) - k.y) < RL + 6) s++;
      }
      if (Math.hypot(ax - k.x, ay - k.y) < RL + 26) s += 1000;
      if (!k.haut) s += 3; // léger avantage aux coins du haut (lisibilité de l'étiquette)
      if (s < score) { score = s; mieux = k; }
    }
    coin = mieux;
  }
  function majLecture() {
    const fa = c.f(a);
    let h = `<div><i></i>${tex(`A = (${nk(a)}\\,;\\,${nk(fa)})`)}</div>`;
    if (!libre) h += `<div class="faux"><i></i>Pente avec ta dérivée : ${tex(`${c.dFA} = ${nk(c.dF(a))}`)}</div>`;
    if (libre || repare) h += `<div class="juste"><i></i>Pente de la tangente : ${tex(`f'(a) = ${c.dA} = ${nk(c.d(a))}`)}</div>`;
    else h += `<div class="juste"><i></i>Pente de ta droite : ${tex(`m = ${nk(m)}`)}</div>`;
    lecture.innerHTML = h;
  }
  function maj(syncCurseur = true) {
    const fa = c.f(a);
    ligne.majDroite(m, a, fa);
    if (ligneF) ligneF.majDroite(c.dF(a), a, fa);
    // étiquette A du côté convexe (là où la courbe ne passe pas)
    const h = (xmax - xmin) / 2000, f2 = (c.f(a + h) - 2 * fa + c.f(a - h)) / (h * h);
    const t = angle(c.d(a)), s = f2 < 0 ? 1 : -1;
    tA.maj(a, fa); tA.setAttribute("x", r.X(a) - s * 21 * Math.sin(t)); tA.setAttribute("y", r.Y(fa) - s * 21 * Math.cos(t) + 5);
    if (libre) {
      if (cA && Math.abs(cA.valeur() - a) > 1e-9) cA.fixer(a);
      vertD.maj(a, fa, a, c.d(a));
      pD.maj(a, c.d(a));
    } else if (syncCurseur && cM) cM.fixer(Math.round(m * 100) / 100);
    placerPoignee();
    majLoupe();
    majLecture();
  }

  function verifier() {
    if (libre || repare) return;
    const vrai = c.d(a);
    const e = Math.abs(angle(m) - angle(vrai)) / DEG;
    const eF = Math.abs(angle(c.dF(a)) - angle(vrai)) / DEG;
    if (e <= TOL) {
      if (eF < 2 * TOL) {
        info = "En ce point précis, ta formule donne presque la bonne pente : c'est un cas particulier. Déplace A ailleurs pour voir ta formule échouer, puis règle ta droite là-bas.";
        majMessages();
        return;
      }
      reparer();
      return;
    }
    if (e <= 4 * TOL) {
      const sens = angle(m) > angle(vrai) ? "dans le sens des aiguilles d'une montre" : "dans le sens inverse des aiguilles d'une montre";
      info = `Presque : dans la loupe, ta droite coupe encore la courbe. Fais-la tourner un peu ${sens}.`;
    } else info = "";
    majMessages();
  }

  function reparer() {
    repare = true;
    gH.style.display = "none";
    if (cM) { cM.input.disabled = true; }
    const t0 = angle(m);
    const stop = animer(350, (k) => {
      const t1 = angle(c.d(a));
      m = pente(t0 + (t1 - t0) * (1 - (1 - k) ** 3));
      maj(false);
    }, () => { m = c.d(a); maj(false); if (cM) cM.fixer(Math.round(m * 100) / 100); });
    arrets.add(stop);
    if (carteVrai) { carteVrai.innerHTML = `$${c.dTex}$`; rendreMaths(carteVrai); }
    cadre.legende([{ texte: `Courbe de $f(x) = ${c.fCourt}$`, type: "ref" }, { texte: "Tangente avec ta dérivée", type: "faux" }, { texte: "Vraie tangente : elle suit A", type: "juste" }]);
    cadre.repare(
      `Ta droite frôle la courbe : sa pente est le nombre dérivé $f'(${nk(a)}) \\approx ${nk(c.d(a))}$. La bonne dérivée est $${c.dTex}$ ; ta formule oubliait ${c.oubli}. Déplace A : la vraie tangente colle à la courbe partout.`,
      c.regle,
    );
    onEtat("réparé");
    reussite();
  }

  placerLoupe();
  maj();
  if (!libre) info = "Attrape la poignée violette (ou le curseur) pour faire pivoter ta droite autour de A.";
  majMessages();
  onEtat(libre ? "exploration" : "erreur montrée");

  return {
    detruire() {
      arrets.forEach((f) => f());
      arrets.clear();
      cadre.racine.remove();
    },
  };
}
