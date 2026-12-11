// Visu « limite » : vue de loin, la courbe dit elle-même sa limite.
// Mode erreur : ta limite (ligne rouge) face à la courbe ; tu dézoomes jusqu'à x = 100 000 puis tu poses ta ligne violette là où la courbe se stabilise.
// Mode libre : dézoom + bande de largeur 2ε autour de la limite, et le seuil A à partir duquel la courbe y reste.
import { COUL, cadreVisu, creerRepere, curseur, animer, uneFois, largeurScene, nombre, svgEl } from "./commun.js";
import { tex, rendreMaths } from "../maths.js";

const P = "v-limite-";
const K0 = 0.7, KMAX = 5, KMIN_OK = 2; // dézoom : X = 10^k ; il faut voir au moins jusqu'à x = 100 pour conclure

const CAS = {
  "fi-quotient": {
    titre: "Limite de (2x² + 1)/(x² + 3)",
    notion: "limites",
    idee_fausse: "$\\lim_{x\\to+\\infty}\\frac{2x^2+1}{x^2+3} = 1$ (« $\\frac{\\infty}{\\infty} = 1$ »)",
    fTex: "\\frac{2x^2+1}{x^2+3}",
    f: (x) => (2 * x * x + 1) / (x * x + 3),
    L: 2, LTex: "2",
    faux: 1, fauxTex: "1",
    calcFaux: "$\\lim_{x\\to+\\infty}\\frac{2x^2+1}{x^2+3} = \\frac{+\\infty}{+\\infty} = 1$",
    fen: { ymin: -0.35, ymax: 2.75 }, pasY: 0.5, l0: 0.4, dyF: 20,
    // écart |f(x) - L| = 5/(x² + 3), décroissant sur [0 ; +∞[
    seuil: (e) => Math.sqrt(Math.max(0, 5 / e - 3)),
    valeur: (x) => "= " + tronque((2 * x * x + 1) / (x * x + 3)),
    conseq: "Ta limite dit que la courbe s'approche de la droite rouge $y = 1$. Or elle la <b>traverse dès $x = \\sqrt2$</b> et continue de monter. Si ce quotient compare deux populations qui grandissent, tu annonces qu'elles finissent à égalité alors que <b>la première distance nettement la seconde</b>.",
    repare: "Vue de loin, la courbe se colle à la droite $y = 2$ : $f(10\\,000) = 1{,}999999\\ldots$ Numérateur et dénominateur tendent vers $+\\infty$, mais le numérateur est environ deux fois plus grand : $\\frac{2x^2+1}{x^2+3} = \\frac{2+\\frac{1}{x^2}}{1+\\frac{3}{x^2}} \\to \\frac{2}{1} = 2$.",
    regle: "$\\frac{\\infty}{\\infty}$ est une forme indéterminée, pas $1$. Pour un quotient de polynômes en $+\\infty$, factorise par le terme de plus haut degré : la limite est celle de $\\frac{2x^2}{x^2} = 2$.",
  },
  "fi-produit": {
    titre: "Limite de x·e⁻ˣ",
    notion: "croissances-comparees",
    idee_fausse: "$\\lim_{x\\to+\\infty} x\\,e^{-x} = +\\infty$",
    fTex: "x\\,e^{-x}",
    f: (x) => x * Math.exp(-x),
    L: 0, LTex: "0",
    faux: Infinity, fauxTex: "+\\infty",
    calcFaux: "$x \\to +\\infty$, donc $\\lim_{x\\to+\\infty} x\\,e^{-x} = +\\infty$",
    fen: { ymin: -0.13, ymax: 1.05 }, pasY: 0.2, l0: 0.62,
    // écart x e^{-x} : maximum 1/e en x = 1, puis décroissant
    seuil: (e) => {
      if (e >= 1 / Math.E) return 0;
      let a = 1, b = 60; // x e^{-x} = e  <=>  ln x - x = ln e
      for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (Math.log(m) - m > Math.log(e)) a = m; else b = m; }
      return (a + b) / 2;
    },
    valeur: (x) => {
      if (x <= 0) return "= 0";
      const l10 = Math.log10(x) - x * Math.LOG10E;
      if (l10 > -3) return "= " + tronque(x * Math.exp(-x));
      let e = Math.floor(l10), m = 10 ** (l10 - e);
      if (m >= 9.95) { m = 1; e += 1; }
      return `\\approx ${m.toFixed(1).replace(".", "{,}")} \\times 10^{${e}}`;
    },
    conseq: "Ta limite annonce une courbe qui monte sans fin. Or elle <b>redescend et s'écrase sur l'axe</b> : $f(20) \\approx 4{,}1 \\times 10^{-8}$. Si $x\\,e^{-x}$ est la concentration d'un médicament dans le sang ($x$ en heures), tu prédis une <b>surdose</b> là où le corps l'élimine.",
    repare: "Vue de loin, la courbe s'écrase sur l'axe : la droite $y = 0$ est asymptote. Le facteur $x$ grandit, mais $e^{-x}$ tend vers $0$ bien plus vite : $f(20) \\approx 4{,}1 \\times 10^{-8}$.",
    regle: "$0 \\times \\infty$ est une forme indéterminée. Croissances comparées : $\\lim_{x\\to+\\infty} \\frac{x}{e^x} = 0$, l'exponentielle l'emporte sur toute puissance de $x$, donc $x\\,e^{-x} = \\frac{x}{e^x} \\to 0$.",
  },
  "fi-difference": {
    titre: "Limite de √(x² + x) − x",
    notion: "limites",
    idee_fausse: "$\\lim_{x\\to+\\infty}\\left(\\sqrt{x^2+x}-x\\right) = 0$",
    fTex: "\\sqrt{x^2+x}-x",
    // forme conjuguée, numériquement stable pour x grand
    f: (x) => (x <= 0 ? 0 : x / (Math.sqrt(x * x + x) + x)),
    L: 0.5, LTex: "\\frac12",
    faux: 0, fauxTex: "0",
    calcFaux: "$\\sqrt{x^2+x} \\approx \\sqrt{x^2} = x$, donc $\\lim_{x\\to+\\infty}\\left(\\sqrt{x^2+x}-x\\right) = 0$",
    fen: { ymin: -0.13, ymax: 0.8 }, pasY: 0.1, l0: 0.68, dyF: -9,
    // écart 1/2 - f(x), décroissant ; f(x) = 1/2 - e  <=>  x = 1/(s² - 1) avec s = 1/(1/2 - e) - 1
    seuil: (e) => {
      if (e >= 0.5) return 0;
      const s = 1 / (0.5 - e) - 1;
      return 1 / (s * s - 1);
    },
    valeur: (x) => "= " + tronque(x <= 0 ? 0 : x / (Math.sqrt(x * x + x) + x)),
    conseq: "Ta limite dit que l'écart entre $\\sqrt{x^2+x}$ et $x$ disparaît. Or la courbe <b>se stabilise au-dessus de la droite rouge $y = 0$</b>. Si ce sont les distances (en km) parcourues par deux coureurs, tu les vois finir côte à côte alors que <b>l'un garde toujours de l'avance</b>.",
    repare: "Vue de loin, l'écart se stabilise à $\\frac12$, il ne s'annule pas : $f(10\\,000) = 0{,}499987\\ldots$ La racine $\\sqrt{x^2+x}$ grandit un tout petit peu plus vite que $x$, et ce « petit peu » ne disparaît pas.",
    regle: "$\\infty - \\infty$ est une forme indéterminée. Multiplie par la quantité conjuguée : $\\sqrt{x^2+x}-x = \\frac{x}{\\sqrt{x^2+x}+x} = \\frac{1}{\\sqrt{1+\\frac1x}+1} \\to \\frac12$.",
  },
};

export const meta = {
  id: "limite",
  titre: "Limites vues de loin",
  cas: Object.fromEntries(Object.entries(CAS).map(([k, c]) => [k, { titre: c.titre, notion: c.notion, idee_fausse: c.idee_fausse }])),
};

const CSS = `
.${P}duel{display:flex;flex-wrap:wrap;gap:10px}
.${P}carte{flex:1 1 230px;min-width:0;border:2px solid var(--ink);border-radius:12px;padding:8px 12px;background:#fff;display:grid;gap:2px;align-content:start}
.${P}carte>span{font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
.${P}carte>div{font-size:15px;line-height:1.5;overflow-x:auto;overflow-y:hidden}
.${P}carte.faux{border-color:var(--faux);background:var(--fauxS)}.${P}carte.faux>span{color:var(--faux)}
.${P}carte.vrai{border-color:var(--p);background:var(--pS)}.${P}carte.vrai>span{color:var(--p)}
.${P}lecture{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:14px;color:var(--ink)}
.${P}lecture>div{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-height:26px}
.${P}lecture i{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--ink);flex:none}
.${P}lecture .faux{color:var(--faux)}.${P}lecture .faux i{background:var(--faux)}
.${P}lecture .juste i{background:var(--p)}
.${P}msgs{display:grid;gap:8px}
.${P}halo{paint-order:stroke;stroke:#f7faf7;stroke-width:5px;stroke-linejoin:round}
`;
function injecterStyle() {
  if (document.getElementById(P + "style")) return;
  const s = document.createElement("style");
  s.id = P + "style";
  s.textContent = CSS;
  document.head.appendChild(s);
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const nk = (x, d = 2) => nombre(x, d).replace("−", "-").replace(",", "{,}");
const hauteurPour = (W) => Math.round(W * (W < 520 ? 0.78 : 0.55));
function pasPour(etendue, nb) {
  const brut = etendue / Math.max(2, nb), p = 10 ** Math.floor(Math.log10(brut)), q = brut / p;
  return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 5 ? 5 : 10) * p;
}
// Décimales tronquées (jamais arrondies vers la limite) suivies de « … » si la valeur n'est pas exacte
function tronque(v, d = 6) {
  const m = 10 ** d, t = Math.trunc(v * m) / m;
  return t.toFixed(d).replace(".", "{,}") + (Math.abs(t - v) > 1e-15 ? "\\ldots" : "");
}
// X arrondi à deux chiffres significatifs
function arrondi(v) { const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; }
function entier(x) { return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); }
const fmtX = (x) => (x < 10 ? nombre(x, 1) : entier(x));
const texX = (x) => fmtX(x).replace(",", "{,}").replace(/\u00a0/g, "\\,");

export function monter(el, { cas, mode = "erreur", onReussite = () => {}, onEtat = () => {} } = {}) {
  injecterStyle();
  const c = CAS[cas] || CAS["fi-quotient"];
  const libre = mode === "libre";
  const arrets = new Set();
  const reussite = uneFois(() => onReussite?.());
  const infini = !Number.isFinite(c.faux);

  const cadre = cadreVisu(el, {
    titre: libre ? `Limite de $${c.fTex}$ en $+\\infty$` : `Ta limite de $${c.fTex}$ face à la courbe`,
    consigne: libre
      ? "Dézoome pour regarder la courbe de très loin, puis resserre la bande autour de la limite : il existe toujours un seuil $A$ au-delà duquel la courbe reste dans la bande."
      : "Dézoome avec le premier curseur pour voir la courbe de très loin, puis amène ta ligne violette (poignée ou curseur) à la hauteur où la courbe se stabilise.",
  });
  cadre.messages.classList.add(P + "msgs");

  // --- Duel : ton calcul / la réalité
  let carteVrai = null;
  if (!libre) {
    const duel = document.createElement("div");
    duel.className = P + "duel";
    duel.innerHTML = `<div class="${P}carte faux"><span>Ton calcul</span><div>${c.calcFaux}</div></div>
      <div class="${P}carte vrai"><span>La réalité</span><div>La courbe de $f(x) = ${c.fTex}$ : vers quelle hauteur se stabilise-t-elle quand $x$ devient très grand ?</div></div>`;
    cadre.racine.insertBefore(duel, cadre.scene);
    rendreMaths(duel);
    carteVrai = duel.querySelector(".vrai>div");
  }

  // --- Scène
  const W = largeurScene(cadre.scene), H = hauteurPour(W);
  const { ymin, ymax } = c.fen;
  let k = K0, X = arrondi(10 ** k);
  const fenetre = () => ({ xmin: -0.08 * X, xmax: 1.04 * X });
  const r = creerRepere(cadre.scene, { ...fenetre(), ymin, ymax, largeur: W, hauteur: H, graduations: false, pasY: c.pasY });
  r.svg.setAttribute("aria-label", `Courbe de f(x) = ${c.titre.replace("Limite de ", "")} vue sur une fenêtre de plus en plus large`);
  const gGrad = svgEl("g", {}, r.calques.aires);
  function graduer() {
    gGrad.innerHTML = "";
    const b = r.bornes, px = pasPour(X, Math.max(2, Math.floor(W / 95)));
    for (let x = px; x <= X + 1e-9; x += px) {
      if (r.X(x) > W - 14) continue;
      const t = svgEl("text", { x: r.X(x), y: Math.min(r.Y(0) + 17, H - 5), "text-anchor": "middle" }, gGrad);
      t.textContent = fmtX(x);
    }
    for (let y = Math.ceil(b.ymin / c.pasY) * c.pasY; y <= b.ymax + 1e-9; y += c.pasY) {
      if (Math.abs(y) < 1e-9 || r.Y(y) < 12) continue;
      const t = svgEl("text", { x: Math.max(r.X(0) - 6, 24), y: r.Y(y) + 4, "text-anchor": "end" }, gGrad);
      t.textContent = nombre(y, 2);
    }
  }

  const courbe = svgEl("path", { fill: "none", stroke: COUL.ink, "stroke-width": 2.5, "stroke-linejoin": "round", "stroke-linecap": "round" }, r.calques.courbes);
  // Échantillonnage mixte (uniforme + géométrique) pour garder le début de la courbe même à x = 100 000
  function dessinerCourbe() {
    const xs = [0];
    for (let i = 1; i <= 500; i++) xs.push((X * 1.04 * i) / 500);
    for (let i = 0; i <= 260; i++) xs.push(1e-3 * (X * 1.04 / 1e-3) ** (i / 260));
    xs.sort((a, b) => a - b);
    const marge = ymax - ymin;
    let d = "", dernier = -1;
    for (const x of xs) {
      const px = r.X(x);
      if (px - dernier < 0.25 && x !== 0) continue;
      dernier = px;
      const y = clamp(c.f(x), ymin - marge, ymax + marge);
      d += (d ? "L" : "M") + px.toFixed(2) + " " + r.Y(y).toFixed(2);
    }
    courbe.setAttribute("d", d);
  }

  // Bande ε (mode libre)
  let eps = 0.1, A = 0;
  const bande = libre ? svgEl("rect", { fill: COUL.p, opacity: 0.13 }, r.calques.aires) : null;
  const ligneA = libre ? r.segment(0, ymin, 0, ymax, { couleur: COUL.p, epaisseur: 2, tirets: "5 5" }) : null;
  const tA = libre ? r.texte(0, ymax, "A", { couleur: COUL.p, gras: true, taille: 15, dy: 18, dx: 7 }) : null;
  if (tA) tA.classList.add(P + "halo");

  // Ta limite (rouge)
  let ligneF = null, tF = null;
  if (!libre && !infini) {
    ligneF = r.droite(0, 0, c.faux, { couleur: COUL.faux, epaisseur: 3, tirets: "10 7" });
    tF = r.texte(0, c.faux, `ta limite : ${c.fauxTex}`, { couleur: COUL.faux, gras: true, taille: 14, ancre: "end", dy: c.dyF });
    tF.classList.add(P + "halo");
  } else if (!libre) {
    // +∞ : une flèche rouge qui monte sans fin
    const g = svgEl("g", {}, r.calques.haut);
    const xf = W - 34;
    svgEl("line", { x1: xf, y1: H * 0.62, x2: xf, y2: 30, stroke: COUL.faux, "stroke-width": 3, "stroke-dasharray": "10 7", "stroke-linecap": "round" }, g);
    svgEl("path", { d: `M${xf - 9} 34 L${xf} 16 L${xf + 9} 34 Z`, fill: COUL.faux }, g);
    const t = svgEl("text", { x: xf - 16, y: 30, "text-anchor": "end", "font-size": 14, "font-weight": 800, style: `fill:${COUL.faux}` }, g);
    t.textContent = "ta limite : +∞";
    t.classList.add(P + "halo");
  }

  // Ta ligne (violette) ou l'asymptote (mode libre)
  let l = libre ? c.L : c.l0, repare = libre;
  const ligne = r.droite(0, 0, l, { couleur: COUL.p, epaisseur: 3, tirets: libre ? "9 6" : null });
  const tL = r.texte(0, l, libre ? `y = ${nombre(c.L, 2)}` : "", { couleur: COUL.p, gras: true, taille: 15, ancre: "end", dy: -9 });
  tL.classList.add(P + "halo");
  const xPoignee = () => 0.8 * X;
  const lMin = ymin + 0.03 * (ymax - ymin), lMax = ymax - 0.03 * (ymax - ymin);
  const pL = libre ? null : r.point(xPoignee(), l, {
    couleur: COUL.p, deplacable: true, label: "Hauteur de ta ligne (flèches haut et bas)",
    contrainte: (x, y) => ({ x: xPoignee(), y: clamp(y, lMin, lMax) }),
    onDeplace: (q) => { if (repare) return; l = q.y; maj(); },
    onLache: () => verifier(),
  });
  if (pL) pL.dataset.role = "poignee-l";

  // --- Lecture
  const lecture = document.createElement("div");
  lecture.className = P + "lecture";
  cadre.legendeEl.after(lecture);

  // --- Contrôles
  const cK = curseur(cadre.controles, {
    label: "Dézoom : fenêtre $0 \\le x \\le X$", min: K0, max: KMAX, pas: 0.01, valeur: k,
    format: (v) => "X = " + fmtX(arrondi(10 ** v)),
    onInput: (v) => { k = v; X = arrondi(10 ** v); zoomer(); if (!repare && Math.abs(l - c.L) <= tol()) verifier(); },
  });
  cK.input.dataset.role = "curseur-zoom";
  cK.input.addEventListener("change", () => verifier());
  let cL = null, cE = null;
  if (libre) {
    cE = curseur(cadre.controles, {
      label: "Demi-largeur $\\varepsilon$ de la bande", min: -4, max: -0.5, pas: 0.1, valeur: -1,
      format: (v) => "ε = " + fmtEps(10 ** v),
      onInput: (v) => { eps = +(10 ** v).toPrecision(2); maj(); majMessages(); },
    });
    eps = 0.1;
  } else {
    cL = curseur(cadre.controles, {
      label: "Hauteur $\\ell$ de ta ligne", min: lMin, max: lMax, pas: 0.005, valeur: l,
      onInput: (v) => { if (repare) return; l = v; maj(false); },
    });
    cL.input.dataset.role = "curseur-l";
    cL.input.addEventListener("change", () => verifier());
  }
  function fmtEps(e) { return String(+e.toPrecision(2)).replace(".", ","); }
  const tol = () => 0.018 * (ymax - ymin);

  cadre.legende(libre
    ? [{ texte: `Courbe de $f(x) = ${c.fTex}$`, type: "ref" }, { texte: `Asymptote $y = ${c.LTex}$ et bande de demi-largeur $\\varepsilon$`, type: "juste" }]
    : [{ texte: `Courbe de $f(x) = ${c.fTex}$`, type: "ref" }, { texte: `Ta limite : $${c.fauxTex}$`, type: "faux" }, { texte: "Ta ligne : amène-la où la courbe se stabilise", type: "juste" }]);

  // --- Messages
  let info = "";
  function majMessages() {
    if (repare && !libre) return;
    if (libre) {
      const seuil = A > 0 ? `Ici, pour $\\varepsilon = ${fmtEps(eps).replace(",", "{,}")}$, la courbe reste dans la bande dès que $x > A \\approx ${A < 10 ? nk(A) : texX(Math.ceil(A))}$${A > X ? " : dézoome pour voir ce seuil" : ""}.` : `Ici, pour $\\varepsilon = ${fmtEps(eps).replace(",", "{,}")}$, la courbe est dans la bande sur tout $[0\\,;+\\infty[$.`;
      cadre.messages.innerHTML = `<div class="visu-message info">$\\lim_{x\\to+\\infty} f(x) = ${c.LTex}$ signifie : aussi étroite que soit la bande autour de $y = ${c.LTex}$, la courbe finit par y rester. ${seuil}<br>Règle : ${c.regle}</div>`;
    } else {
      cadre.messages.innerHTML = `<div class="visu-message consequence">${c.conseq}</div>` + (info ? `<div class="visu-message info">${info}</div>` : "");
    }
    rendreMaths(cadre.messages);
  }

  // --- Mises à jour
  function zoomer() {
    r.fixerBornes(fenetre());
    graduer();
    dessinerCourbe();
    if (pL) pL.maj(xPoignee(), l);
    maj();
  }
  function majLecture() {
    let h = `<div><i></i>Au bord droit : ${tex(`f(${texX(X)}) ${c.valeur(X)}`)}</div>`;
    if (libre) {
      h += `<div class="juste"><i></i>Limite : ${tex(`\\ell = ${c.LTex}`)}</div>`;
      h += `<div class="juste"><i></i>Seuil : ${tex(A > 0 ? `A \\approx ${A < 10 ? nk(A) : texX(Math.ceil(A))}` : "A = 0")}</div>`;
    } else {
      h += `<div class="faux"><i></i>Ta limite : ${tex(c.fauxTex)}</div>`;
      h += repare ? `<div class="juste"><i></i>Vraie limite : ${tex(`y = ${c.LTex}`)}</div>` : `<div class="juste"><i></i>Ta ligne : ${tex(`y = ${nk(l)}`)}</div>`;
    }
    lecture.innerHTML = h;
  }
  function maj(syncCurseur = true) {
    const b = r.bornes;
    ligne.majDroite(0, 0, l);
    tL.maj(b.xmax - 0.02 * (b.xmax - b.xmin), l);
    if (tF) tF.maj(b.xmax - 0.02 * (b.xmax - b.xmin), c.faux);
    if (pL) pL.maj(xPoignee(), l);
    if (cL && syncCurseur) cL.fixer(Math.round(l * 1000) / 1000);
    if (libre) {
      A = c.seuil(eps);
      bande.setAttribute("x", r.X(b.xmin)); bande.setAttribute("width", r.X(b.xmax) - r.X(b.xmin));
      bande.setAttribute("y", r.Y(c.L + eps)); bande.setAttribute("height", Math.max(0.6, r.Y(c.L - eps) - r.Y(c.L + eps)));
      const vis = A > 0 && A <= X * 1.02;
      ligneA.style.display = tA.style.display = vis ? "" : "none";
      ligneA.maj(A, ymin, A, ymax); tA.maj(A, ymax);
    }
    majLecture();
  }

  function verifier() {
    if (repare) return;
    const e = Math.abs(l - c.L);
    if (e <= tol()) {
      if (X >= 10 ** KMIN_OK - 1e-9) { reparer(); return; }
      info = "Bonne intuition. Mais une limite en $+\\infty$ parle de $x$ <b>très grand</b> : dézoome au moins jusqu'à $X = 100$ pour vérifier que la courbe se colle vraiment à ta ligne.";
    } else if (!infini && Math.abs(l - c.faux) <= tol()) {
      info = "Ta ligne est sur ta limite de départ : regarde, la courbe ne s'en approche pas. Dézoome et suis-la des yeux.";
    } else if (X >= 1000) {
      info = "Regarde le bord droit : de si loin, la courbe est devenue plate. Amène ta ligne exactement sur elle.";
    } else {
      info = "Dézoome avec le premier curseur (jusqu'à $X = 100\\,000$), puis amène ta ligne violette à la hauteur où la courbe se stabilise.";
    }
    majMessages();
  }

  function reparer() {
    repare = true;
    if (pL) pL.style.display = "none";
    if (cL) cL.input.disabled = true;
    const l0 = l;
    const stop = animer(350, (t) => { l = l0 + (c.L - l0) * (1 - (1 - t) ** 3); maj(false); }, () => {
      l = c.L; ligne.setAttribute("stroke-dasharray", "9 6");
      tL.textContent = `y = ${nombre(c.L, 2)}`;
      maj(false); if (cL) cL.fixer(c.L);
    });
    arrets.add(stop);
    if (carteVrai) { carteVrai.innerHTML = `$\\lim_{x\\to+\\infty} ${c.fTex} = ${c.LTex}$`; rendreMaths(carteVrai); }
    cadre.legende([{ texte: `Courbe de $f(x) = ${c.fTex}$`, type: "ref" }, { texte: `Ta limite : $${c.fauxTex}$`, type: "faux" }, { texte: `Asymptote $y = ${c.LTex}$ : la vraie limite`, type: "juste" }]);
    cadre.repare(c.repare, c.regle);
    onEtat("réparé");
    reussite();
  }

  zoomer();
  if (!libre) info = "Commence par dézoomer avec le premier curseur : que devient la courbe quand $x$ va jusqu'à $100\\,000$ ?";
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
