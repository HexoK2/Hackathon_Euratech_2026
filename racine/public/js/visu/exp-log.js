// Visu « exp-log » : les deux membres d'une égalité, mesurés sur la courbe.
// ln-somme : la pile ln a + ln b ne tombe pas sur la courbe en a + b ; tu la fais glisser jusqu'à ce qu'elle la touche (en x = ab).
// exp-somme : la pile e^a + e^b reste sous la courbe en a + b ; tu règles k dans k × e^a pour l'atteindre (k = e^b).
// ln-puissance : (ln a)^n est minuscule ; tu empiles k fois ln a jusqu'à la courbe en x = a^n (k = n).
import { COUL, cadreVisu, creerRepere, curseur, animer, uneFois, largeurScene, nombre, svgEl } from "./commun.js";
import { tex, rendreMaths } from "../maths.js";

const P = "v-exp-log-";
const VIOLET_CLAIR = "#b9acf8"; // 1er morceau d'une pile (le 2e est COUL.p)

const CAS = {
  "ln-somme": {
    titre: "Logarithme d'une somme",
    notion: "logarithme",
    idee_fausse: "$\\ln(a+b) = \\ln a + \\ln b$",
    f: Math.log, fNom: "ln", fTex: "\\ln x",
    params: [{ nom: "a", min: 1.2, max: 3.5, pas: 0.05, v0: 2 }, { nom: "b", min: 1.2, max: 3.5, pas: 0.05, v0: 3.5 }],
    fen: () => ({ xmin: -0.7, xmax: 13, ymin: -1.3, ymax: 2.9 }), pasY: 1,
    manip: "deplacer",
    xF: (p) => p.a + p.b, xFNom: "a + b", xVrai: (p) => p.a * p.b, xVraiNom: "ab",
    ingredients: (p) => [{ x: p.a, nom: "a", hNom: "ln a" }, { x: p.b, nom: "b", hNom: "ln b" }],
    pileFaux: (p) => [Math.log(p.a), Math.log(p.b)],
    regleFaux: "\\ln(a+b) = \\ln a + \\ln b",
    regleVraie: "\\ln(ab) = \\ln a + \\ln b",
    vraiCarte: "La courbe de $\\ln$ : en $x = a + b$, sa hauteur est $\\ln(a+b)$. La pile $\\ln a + \\ln b$ y arrive-t-elle ?",
    conseq: "Les décibels sont un logarithme de l'intensité du son. Avec ta règle, deux enceintes de 60 dB chacune feraient <b>120 dB</b>, le bruit d'un avion au décollage. En réalité, on mesure <b>environ 63 dB</b>.",
    info: "Glisse ta pile $\\ln a + \\ln b$ le long de l'axe (poignée ou curseur) : pour quelle abscisse son sommet touche-t-il la courbe ?",
    regle: "$\\ln(ab) = \\ln a + \\ln b$ et $\\ln\\frac{a}{b} = \\ln a - \\ln b$ (pour $a, b > 0$). Il n'existe aucune formule pour $\\ln(a+b)$.",
  },
  "exp-somme": {
    titre: "Exponentielle d'une somme",
    notion: "exponentielle",
    idee_fausse: "$e^{a+b} = e^a + e^b$",
    f: Math.exp, fNom: "exp", fTex: "e^x",
    params: [{ nom: "a", min: 0.2, max: 1.5, pas: 0.05, v0: 1 }, { nom: "b", min: 0.2, max: 1.5, pas: 0.05, v0: 1.3 }],
    fen: () => ({ xmin: -1.4, xmax: 3.45, ymin: -3.4, ymax: 22 }), pasY: 5,
    manip: "facteur", kMax: 5,
    unite: (p) => Math.exp(p.a), uniteNom: "e^a", uniteTxt: "eᵃ", kVrai: (p) => Math.exp(p.b), kVraiTex: "e^b",
    xF: (p) => p.a + p.b, xFNom: "a + b",
    ingredients: (p) => [{ x: p.a, nom: "a", hNom: "eᵃ" }, { x: p.b, nom: "b", hNom: "eᵇ" }],
    pileFaux: (p) => [Math.exp(p.a), Math.exp(p.b)],
    regleFaux: "e^{a+b} = e^a + e^b",
    regleVraie: "e^{a+b} = e^a \\times e^b",
    vraiCarte: "La courbe de $\\exp$ : en $x = a + b$, sa hauteur est $e^{a+b}$. La pile $e^a + e^b$ y arrive-t-elle ?",
    conseq: "Une culture de bactéries croît comme $e^t$ ($t$ en heures). Avec ta règle, en 10 h elle serait multipliée par $e^5 + e^5 \\approx 297$. En réalité, elle l'est par $e^{10} \\approx 22\\,026$ : <b>74 fois plus</b> que ta prévision.",
    info: "Règle la hauteur de ta barre violette, $k \\times e^a$ (poignée ou curseur) : combien de fois $e^a$ faut-il pour atteindre la courbe en $x = a + b$ ?",
    regle: "$e^{a+b} = e^a \\times e^b$, $e^{a-b} = \\frac{e^a}{e^b}$ et $(e^a)^n = e^{na}$ : l'exponentielle transforme les sommes en produits.",
  },
  "ln-puissance": {
    titre: "Logarithme d'une puissance",
    notion: "logarithme",
    idee_fausse: "$\\ln(a^n) = (\\ln a)^n$",
    f: Math.log, fNom: "ln", fTex: "\\ln x",
    params: [{ nom: "a", min: 1.2, max: 2.2, pas: 0.05, v0: 2 }, { nom: "n", min: 2, max: 4, pas: 1, v0: 3 }],
    fen: (p) => { const xm = 1.1 * 2.2 ** p.n; return { xmin: -0.08 * xm, xmax: xm, ymin: -0.9, ymax: 3.45 }; }, pasY: 1,
    manip: "facteur", kMax: 5,
    unite: (p) => Math.log(p.a), uniteNom: "ln a", uniteTxt: "ln a", kVrai: (p) => p.n, kVraiTex: "n",
    xF: (p) => p.a ** p.n, xFNom: "aⁿ",
    ingredients: (p) => [{ x: p.a, nom: "a", hNom: "ln a" }],
    pileFaux: (p) => [Math.log(p.a) ** p.n],
    regleFaux: "\\ln(a^n) = (\\ln a)^n",
    regleVraie: "\\ln(a^n) = n\\ln a",
    vraiCarte: "La courbe de $\\ln$ : en $x = a^n$, sa hauteur est $\\ln(a^n)$. La barre $(\\ln a)^n$ y arrive-t-elle ?",
    conseq: "Avec ta règle, $\\ln(2^{10}) = (\\ln 2)^{10} \\approx 0{,}026$ alors que $\\ln 1024 \\approx 6{,}93$ : <b>270 fois trop petit</b>. Et pour savoir en combien d'années un placement à 5 % double ($1{,}05^n = 2$), tu ne pourrais plus faire « descendre » l'exposant $n$.",
    info: "Empile des copies de $\\ln a$ (poignée ou curseur) : combien en faut-il pour atteindre la courbe en $x = a^n$ ?",
    regle: "$\\ln(a^n) = n\\ln a$ (pour $a > 0$) : l'exposant « descend » devant le logarithme. Ne le confonds pas avec $(\\ln a)^n$.",
  },
};

export const meta = {
  id: "exp-log",
  titre: "Exponentielle et logarithme sur la courbe",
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

export function monter(el, { cas, mode = "erreur", onReussite = () => {}, onEtat = () => {} } = {}) {
  injecterStyle();
  const c = CAS[cas] || CAS["ln-somme"];
  const libre = mode === "libre";
  const arrets = new Set();
  const reussite = uneFois(() => onReussite?.());
  const deplacer = c.manip === "deplacer";

  const cadre = cadreVisu(el, {
    titre: libre ? `La règle $${c.regleVraie}$ sur la courbe` : `Ta règle $${c.regleFaux}$ face à la courbe`,
    consigne: libre
      ? "Fais varier les curseurs : la construction violette retombe toujours exactement sur la courbe."
      : deplacer
        ? "La courbe mesure la vraie valeur. Fais glisser ta pile violette le long de l'axe jusqu'à ce que son sommet touche la courbe."
        : "La courbe mesure la vraie valeur. Règle la hauteur de ta barre violette jusqu'à ce qu'elle atteigne la courbe.",
  });
  cadre.messages.classList.add(P + "msgs");

  let carteVrai = null;
  if (!libre) {
    const duel = document.createElement("div");
    duel.className = P + "duel";
    duel.innerHTML = `<div class="${P}carte faux"><span>Ta règle</span><div>$${c.regleFaux}$</div></div>
      <div class="${P}carte vrai"><span>La réalité</span><div>${c.vraiCarte}</div></div>`;
    cadre.racine.insertBefore(duel, cadre.scene);
    rendreMaths(duel);
    carteVrai = duel.querySelector(".vrai>div");
  }

  // --- État
  const p = Object.fromEntries(c.params.map((q) => [q.nom, q.v0]));
  const kVrai = () => c.kVrai(p);
  let m = deplacer ? (libre ? c.xVrai(p) : c.xF(p)) : (libre ? kVrai() : 1); // position de la pile, ou facteur k
  let repare = libre;

  // --- Scène
  const W = largeurScene(cadre.scene), H = hauteurPour(W);
  const r = creerRepere(cadre.scene, { ...c.fen(p), largeur: W, hauteur: H, graduations: false, pasY: c.pasY });
  r.svg.setAttribute("aria-label", `Courbe de ${c.fNom} et construction des deux membres de l'égalité`);
  const gGrad = svgEl("g", {}, r.calques.aires);
  function graduer() {
    gGrad.innerHTML = "";
    const b = r.bornes, px = pasPour(b.xmax - b.xmin, Math.max(3, Math.floor(W / 70)));
    for (let x = Math.ceil(b.xmin / px) * px; x <= b.xmax + 1e-9; x += px) {
      if (Math.abs(x) < 1e-9 || r.X(x) > W - 14 || r.X(x) < 14) continue;
      const t = svgEl("text", { x: r.X(x), y: r.Y(0) + 17, "text-anchor": "middle" }, gGrad);
      t.textContent = nombre(x, 2);
    }
    for (let y = Math.ceil(b.ymin / c.pasY) * c.pasY; y <= b.ymax + 1e-9; y += c.pasY) {
      if (Math.abs(y) < 1e-9 || r.Y(y) < 12 || r.Y(y) > H - 8) continue;
      const t = svgEl("text", { x: Math.max(r.X(0) - 6, 20), y: r.Y(y) + 4, "text-anchor": "end" }, gGrad);
      t.textContent = nombre(y, 2);
    }
  }
  r.courbe(c.f, { couleur: COUL.ink, epaisseur: 2.5, n: 600 });
  const tCourbe = r.texte(0, 0, c.fNom === "ln" ? "y = ln x" : "y = eˣ", { gras: true, taille: 14, ancre: "end", dx: -8 });
  tCourbe.classList.add(P + "halo");

  const wB = Math.round(clamp(W * 0.02, 9, 16)); // largeur d'une barre (px)
  const g = svgEl("g", {}, r.calques.courbes);
  const gHaut = svgEl("g", {}, r.calques.haut);
  const texte = (attrs, parent = gHaut) => { const t = svgEl("text", { "font-size": 13, "font-weight": 700, ...attrs }, parent); t.classList.add(P + "halo"); return t; };

  // Ingrédients : segments verticaux en x = a, x = b
  const ingr = c.ingredients(p).map((_, i) => ({
    seg: svgEl("line", { stroke: i ? COUL.p : VIOLET_CLAIR, "stroke-width": 4, "stroke-linecap": "round" }, g),
    tx: texte({ "text-anchor": "middle", style: `fill:${COUL.mute}` }),
    th: texte({ "text-anchor": "start", style: `fill:${COUL.p}` }),
  }));
  // Marque de x = a + b (ou aⁿ) et point de la courbe
  const repereF = svgEl("line", { stroke: libre ? COUL.mute : COUL.faux, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
  const tRepF = texte({ "text-anchor": "middle", style: `fill:${libre ? COUL.mute : COUL.faux}` });
  const pCourbe = svgEl("circle", { r: 5, fill: COUL.ink, stroke: "#fff", "stroke-width": 2 }, gHaut);
  // Pile rouge (ta règle)
  const pileF = libre ? [] : c.pileFaux(p).map(() => svgEl("rect", { fill: COUL.faux, stroke: "#fff", "stroke-width": 1 }, g));
  const ecartF = svgEl("line", { stroke: COUL.faux, "stroke-width": 2.5, "stroke-dasharray": "3 4" }, g);
  const tF = libre ? null : texte({ "text-anchor": "end", style: `fill:${COUL.faux}` });
  if (libre) ecartF.style.display = "none";
  // Construction violette
  const pileV = [0, 1, 2, 3, 4, 5].map(() => svgEl("rect", { stroke: "#fff", "stroke-width": 1 }, g));
  const ecartV = svgEl("line", { stroke: COUL.faux, "stroke-width": 2.5, "stroke-dasharray": "3 4" }, g);
  const niveau = svgEl("line", { stroke: COUL.ink, "stroke-width": 1.5, "stroke-dasharray": "2 4" }, g);
  const tV = texte({ "text-anchor": "start", style: `fill:${COUL.p}` });

  // Poignée : en bas de la pile (déplacer) ou au sommet de la barre (facteur)
  let poignee = null;
  if (!libre) {
    if (deplacer) {
      poignee = r.point(m, 0, {
        couleur: COUL.p, deplacable: true, label: "Position de ta pile (flèches gauche et droite)", pasClavier: 0.05,
        contrainte: (x) => ({ x: clamp(x, 0.3, r.bornes.xmax - 0.3), y: 0 }),
        onDeplace: (q) => { if (repare) return; m = q.x; maj(); },
        onLache: () => verifier(),
      });
    } else {
      poignee = r.point(0, 0, {
        couleur: COUL.p, deplacable: true, label: `Hauteur de ta barre, k × ${c.uniteTxt} (flèches haut et bas)`,
        contrainte: (x, y) => ({ x: xBarreV(), y: clamp(y, 0, c.kMax * c.unite(p)) }),
        onDeplace: (q) => { if (repare) return; m = q.y / c.unite(p); maj(); },
        onLache: () => verifier(),
      });
    }
    poignee.dataset.role = "poignee";
  }
  // abscisse (math) de la barre violette en mode facteur : juste à droite de la pile rouge
  function xBarreV() { return r.inv(r.X(c.xF(p)) + wB * (libre ? 0 : 1.1), 0).x; }

  // --- Lecture
  const lecture = document.createElement("div");
  lecture.className = P + "lecture";
  cadre.legendeEl.after(lecture);

  // --- Contrôles
  const cP = c.params.map((q) => {
    const cc = curseur(cadre.controles, {
      label: `$${q.nom}$`, min: q.min, max: q.max, pas: q.pas, valeur: q.v0,
      format: (v) => `${q.nom} = ${nombre(v, 2)}`,
      onInput: (v) => { p[q.nom] = v; changerParams(); },
    });
    cc.input.dataset.role = "curseur-" + q.nom;
    return cc;
  });
  let cM = null;
  if (!libre) {
    cM = deplacer
      ? curseur(cadre.controles, { label: "Position $x$ de ta pile", min: 0.3, max: 12.7, pas: 0.05, valeur: m, format: (v) => "x = " + nombre(v, 2), onInput: (v) => { if (repare) return; m = v; maj(false); } })
      : curseur(cadre.controles, { label: `Hauteur de ta barre : $k \\times ${c.uniteNom === "e^a" ? "e^a" : "\\ln a"}$`, min: 0, max: c.kMax, pas: 0.01, valeur: m, format: (v) => "k = " + nombre(v, 2), onInput: (v) => { if (repare) return; m = v; maj(false); } });
    cM.input.dataset.role = "curseur-m";
    cM.input.addEventListener("change", () => verifier());
  }

  cadre.legende(libre
    ? [{ texte: `Courbe de $y = ${c.fTex}$`, type: "ref" }, { texte: `Construction : $${c.regleVraie}$`, type: "juste" }]
    : [{ texte: `Courbe de $y = ${c.fTex}$ : la vraie valeur`, type: "ref" }, { texte: `Ta règle : $${c.regleFaux}$`, type: "faux" }, { texte: deplacer ? "Ta pile $\\ln a + \\ln b$ : fais-la glisser" : `Ta barre $k \\times ${c.uniteNom === "e^a" ? "e^a" : "\\ln a"}$ : règle-la`, type: "juste" }]);

  // --- Dessin
  function barre(rect, xPx, de, a, couleur, opac = 1) {
    const y1 = r.Y(Math.max(de, a)), y0 = r.Y(Math.min(de, a));
    rect.setAttribute("x", xPx - wB / 2); rect.setAttribute("width", wB);
    rect.setAttribute("y", y1); rect.setAttribute("height", Math.max(0, y0 - y1));
    rect.setAttribute("fill", couleur); rect.setAttribute("fill-opacity", opac);
  }
  function ligne(l, x1, y1, x2, y2) { l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2); }

  function maj(syncCurseur = true) {
    const b = r.bornes, xF = c.xF(p), yF = c.f(xF);
    // étiquette de la courbe
    const xt = c.fNom === "ln" ? b.xmax - 0.04 * (b.xmax - b.xmin) : Math.log(b.ymax * 0.93);
    tCourbe.maj(xt, c.f(xt) + (c.fNom === "ln" ? 0.18 : 0), c.fNom === "ln" ? "y = ln x" : "y = eˣ");
    // ingrédients
    c.ingredients(p).forEach((it, i) => {
      const o = ingr[i], px = r.X(it.x);
      ligne(o.seg, px, r.Y(0), px, r.Y(c.f(it.x)));
      o.tx.setAttribute("x", px); o.tx.setAttribute("y", r.Y(0) + 17); o.tx.textContent = it.nom;
      o.th.setAttribute("x", px + 6); o.th.setAttribute("y", r.Y(c.f(it.x) / 2) + 4); o.th.textContent = it.hNom;
    });
    // repère x = a + b
    const pxF = r.X(xF);
    ligne(repereF, pxF, r.Y(0), pxF, r.Y(b.ymax) + 4);
    tRepF.setAttribute("x", pxF); tRepF.setAttribute("y", r.Y(0) + 32); tRepF.textContent = c.xFNom;
    pCourbe.setAttribute("cx", pxF); pCourbe.setAttribute("cy", r.Y(yF));
    // pile rouge, à gauche du repère
    let haut = 0;
    if (!libre) {
      const morceaux = c.pileFaux(p);
      morceaux.forEach((h, i) => { barre(pileF[i], pxF - wB * 0.55, haut, haut + h, COUL.faux, morceaux.length > 1 && i === 0 ? 0.55 : 0.9); haut += h; });
      ligne(ecartF, pxF - wB * 0.55, r.Y(haut), pxF - wB * 0.55, r.Y(yF));
      ecartF.style.display = Math.abs(r.Y(haut) - r.Y(yF)) > 3 ? "" : "none";
      tF.setAttribute("x", pxF - wB * 1.3); tF.setAttribute("y", r.Y(haut) + (haut > yF ? -4 : 14));
      tF.textContent = "ta règle";
    }
    // construction violette
    pileV.forEach((e) => { e.style.display = "none"; });
    if (deplacer) {
      const xs = m, px = r.X(xs) + (!libre && Math.abs(r.X(xs) - pxF) < wB * 1.2 ? wB * 0.55 : 0);
      const morceaux = c.pileFaux(p);
      let h = 0;
      morceaux.forEach((hh, i) => { pileV[i].style.display = ""; barre(pileV[i], px, h, h + hh, i ? COUL.p : VIOLET_CLAIR, 1); h += hh; });
      const yC = c.f(xs);
      ligne(ecartV, px, r.Y(h), px, r.Y(yC));
      ecartV.style.display = !libre && Math.abs(r.Y(h) - r.Y(yC)) > 3 ? "" : "none";
      niveau.style.display = "none";
      tV.setAttribute("x", px + wB * 0.8); tV.setAttribute("y", r.Y(h) - 6);
      tV.textContent = repare ? "x = ab" : "ta pile";
      if (poignee) poignee.maj(xs, 0);
    } else {
      const u = c.unite(p), k = m, px = r.X(xBarreV());
      const nPleins = Math.floor(k + 1e-9);
      let h = 0;
      for (let i = 0; i < pileV.length && h < k * u - 1e-9; i++) {
        const hh = Math.min(u, k * u - h);
        pileV[i].style.display = "";
        barre(pileV[i], px, h, h + hh, i % 2 ? COUL.p : VIOLET_CLAIR, 1);
        h += hh;
      }
      ligne(niveau, pxF - wB * 1.4, r.Y(yF), px + wB * 1.4, r.Y(yF));
      niveau.style.display = "";
      ligne(ecartV, px, r.Y(k * u), px, r.Y(yF));
      ecartV.style.display = !libre && Math.abs(r.Y(k * u) - r.Y(yF)) > 3 ? "" : "none";
      tV.setAttribute("x", px + wB * 0.8); tV.setAttribute("y", r.Y(k * u) + (k * u > yF ? -6 : 16));
      tV.textContent = `${nombre(k, 2)} × ${c.uniteTxt}`;
      if (poignee) poignee.maj(xBarreV(), k * u);
      void nPleins;
    }
    if (cM && syncCurseur) cM.fixer(Math.round(m * 100) / 100);
    majLecture();
  }

  function majLecture() {
    const xF = c.xF(p), yF = c.f(xF);
    const A = nk(p.a), B = c.params[1].nom === "b" ? nk(p.b) : String(p.n);
    let h = "";
    if (cas === "ln-puissance" || c === CAS["ln-puissance"]) {
      h += `<div><i></i>${tex(`\\ln(${A}^{${B}}) = \\ln ${nk(xF)} \\approx ${nk(yF)}`)}</div>`;
      if (!libre) h += `<div class="faux"><i></i>Ta règle : ${tex(`\\ln(${A}^{${B}}) = (\\ln ${A})^{${B}} \\approx ${nk(Math.log(p.a) ** p.n, 3)}`)}</div>`;
      h += `<div class="juste"><i></i>${tex(`${repare ? B : nk(m)} \\times \\ln ${A} \\approx ${nk((repare ? p.n : m) * Math.log(p.a))}`)}</div>`;
    } else if (c.fNom === "exp") {
      h += `<div><i></i>${tex(`e^{${A} + ${B}} = e^{${nk(xF)}} \\approx ${nk(yF)}`)}</div>`;
      if (!libre) h += `<div class="faux"><i></i>Ta règle : ${tex(`e^{${A} + ${B}} = e^{${A}} + e^{${B}} \\approx ${nk(Math.exp(p.a) + Math.exp(p.b))}`)}</div>`;
      h += `<div class="juste"><i></i>${tex(`k \\times e^{${A}} \\approx ${nk(m * Math.exp(p.a))}`)} avec ${tex(`k = ${nk(m)}`)}${repare ? " = " + tex(`e^{${B}}`) : ""}</div>`;
    } else {
      h += `<div><i></i>${tex(`\\ln(${A} + ${B}) = \\ln ${nk(xF)} \\approx ${nk(yF)}`)}</div>`;
      if (!libre) h += `<div class="faux"><i></i>Ta règle : ${tex(`\\ln(${A} + ${B}) = \\ln ${A} + \\ln ${B} \\approx ${nk(Math.log(p.a) + Math.log(p.b))}`)}</div>`;
      h += `<div class="juste"><i></i>Ta pile est en ${tex(`x = ${nk(m)}`)}${repare ? " = " + tex(`${A} \\times ${B}`) : ""}, où la courbe vaut ${tex(`\\ln ${nk(m)} \\approx ${nk(Math.log(m))}`)}</div>`;
    }
    lecture.innerHTML = h;
  }

  function changerParams() {
    if (cas === "ln-puissance" || c === CAS["ln-puissance"]) { r.fixerBornes(c.fen(p)); graduer(); }
    if (repare) m = deplacer ? c.xVrai(p) : kVrai();
    maj();
    if (!repare) verifier(true);
  }

  // --- Messages
  let info = "";
  function majMessages() {
    if (repare && !libre) return;
    if (libre) {
      cadre.messages.innerHTML = `<div class="visu-message info">La construction violette retombe toujours sur la courbe : $${c.regleVraie}$.<br>Règle : ${c.regle}</div>`;
    } else {
      const xF = c.xF(p), ecart = c.pileFaux(p).reduce((s, h) => s + h, 0) - c.f(xF);
      const hasard = Math.abs(ecart) < 0.015 * (r.bornes.ymax - r.bornes.ymin)
        ? `<div class="visu-message info">Ici, par hasard, les deux membres sont presque égaux. Bouge $a$ ou $b$ : l'égalité casse aussitôt.</div>` : "";
      cadre.messages.innerHTML = `<div class="visu-message consequence">${c.conseq}</div>${hasard}` + (info ? `<div class="visu-message info">${info}</div>` : "");
    }
    rendreMaths(cadre.messages);
  }

  function verifier(silencieux = false) {
    if (repare) return;
    if (deplacer) {
      const xv = c.xVrai(p), e = m - xv;
      if (Math.abs(e) <= 0.2) return reparer();
      if (!silencieux) info = Math.abs(m - c.xF(p)) < 0.05
        ? "Ta pile est en $x = a + b$ : son sommet dépasse la courbe. Fais-la glisser."
        : e < 0 ? "Le sommet de ta pile dépasse encore la courbe : va plus à droite." : "Ta pile n'atteint plus la courbe : reviens vers la gauche.";
    } else {
      const kv = kVrai(), e = m - kv;
      if (Math.abs(e) <= Math.max(0.03, 0.015 * kv)) return reparer();
      if (!silencieux) info = e < 0 ? "Ta barre n'atteint pas encore la courbe : augmente $k$." : "Ta barre dépasse la courbe : diminue $k$.";
    }
    majMessages();
  }

  function reparer() {
    repare = true;
    if (poignee) poignee.style.display = "none";
    if (cM) cM.input.disabled = true;
    const m0 = m, m1 = deplacer ? c.xVrai(p) : kVrai();
    const stop = animer(350, (t) => { m = m0 + (m1 - m0) * (1 - (1 - t) ** 3); maj(); }, () => { m = m1; maj(); });
    arrets.add(stop);
    if (carteVrai) { carteVrai.innerHTML = `$${c.regleVraie}$` + (c.fNom === "ln" && deplacer ? " ; $\\ln(a+b)$ ne se simplifie pas." : ""); rendreMaths(carteVrai); }
    cadre.legende([{ texte: `Courbe de $y = ${c.fTex}$ : la vraie valeur`, type: "ref" }, { texte: `Ta règle : $${c.regleFaux}$`, type: "faux" }, { texte: `Bonne règle : $${c.regleVraie}$`, type: "juste" }]);
    const A = nombre(p.a, 2).replace(",", "{,}"), B = nombre(c.params[1].nom === "b" ? p.b : p.n, 2).replace(",", "{,}");
    let texte = "";
    if (deplacer) {
      texte = `Ta pile $\\ln a + \\ln b$ touche la courbe en $x = ${nk(p.a * p.b)}$, c'est-à-dire en $x = a \\times b$ : $\\ln(${A} \\times ${B}) = \\ln ${A} + \\ln ${B}$. Le logarithme transforme les produits en sommes. En $x = a + b$, la courbe est plus basse : $\\ln(a+b)$ ne se simplifie pas. Bouge $a$ et $b$ : la pile suit $ab$.`;
    } else if (c.fNom === "exp") {
      texte = `Ta barre atteint la courbe pour $k \\approx ${nk(kVrai())}$, et c'est exactement $e^b = e^{${B}}$ : $e^{a+b}$ vaut $e^a$ multiplié par $e^b$. Avancer de $b$ sur l'axe multiplie la hauteur par $e^b$, ça n'ajoute pas $e^b$. Bouge $a$ et $b$ pour vérifier.`;
    } else {
      texte = `Il faut empiler exactement $${p.n}$ copies de $\\ln a$ pour atteindre la courbe en $x = a^{${p.n}}$ : $\\ln(a^{${p.n}}) = ${p.n}\\ln a$. Normal : $a^{${p.n}}$ est un produit de $${p.n}$ facteurs $a$, et le logarithme transforme ce produit en la somme $\\ln a + \\dots + \\ln a$. Change $a$ et $n$ pour vérifier.`;
    }
    cadre.repare(texte, c.regle);
    onEtat("réparé");
    reussite();
  }

  graduer();
  maj();
  if (!libre) info = c.info;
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
