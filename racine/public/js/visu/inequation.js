// Visu « inequation » : résoudre une inéquation, c'est trouver TOUS les x qui la rendent vraie.
// negatif : −2x < 6 ⇒ x < −3 ; carre : x² > 4 ⇒ x > 2 ; inverse : x < 2 ⇒ 1/x > 1/2.
import { COUL, svgEl, cadreVisu, creerRepere, curseur, uneFois, largeurScene, nombre } from "./commun.js";
import { echapper, rendreMaths } from "../maths.js";

const P = "v-inequation";

export const meta = {
  id: "inequation",
  titre: "Inéquations : tester avant de conclure",
  cas: {
    "negatif": { titre: "Diviser par un nombre négatif", notion: "inequations", idee_fausse: "$-2x < 6 \\Rightarrow x < -3$" },
    "carre": { titre: "Une inéquation avec un carré", notion: "inequations", idee_fausse: "$x^2 > 4 \\Rightarrow x > 2$" },
    "inverse": { titre: "Passer à l'inverse", notion: "inequations", idee_fausse: "$x < 2 \\Rightarrow \\frac1x > \\frac12$" },
  },
};

// ------------------------------------------------------------------
// Outils locaux
// ------------------------------------------------------------------
const CSS = `
.${P}-racine>*{min-width:0}
.${P}-duel{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}
.${P}-carte{border:2px solid;border-radius:12px;padding:8px 12px 10px;display:grid;gap:4px;align-content:start}
.${P}-carte>span{font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
.${P}-carte>div{font-size:15px;line-height:1.6}.${P}-carte .katex{font-size:1.08em}
.${P}-faux{border-color:var(--faux);background:var(--fauxS)}.${P}-faux>span,.${P}-faux .katex{color:var(--faux)}
.${P}-vrai{border-color:var(--p);background:var(--pS)}.${P}-vrai>span,.${P}-vrai .katex{color:var(--p)}
.${P}-lecture{font-size:15px;line-height:1.5;min-height:3em;padding:8px 12px;border-radius:10px;background:#fff;border:2px solid var(--hair)}
.${P}-lecture .vrai{color:var(--p);font-weight:800}.${P}-lecture .faux{color:var(--mute);font-weight:800}
.${P}-lecture .alerte{color:var(--faux);font-weight:700}
.${P}-morceau{cursor:pointer;outline:none}
.${P}-morceau:hover rect.zone{fill:#efebff}
.${P}-morceau:focus-visible rect.zone{stroke:var(--sun);stroke-width:3}
`;
function injecterStyle() {
  if (document.getElementById(`${P}-style`)) return;
  const s = document.createElement("style");
  s.id = `${P}-style`; s.textContent = CSS;
  document.head.appendChild(s);
}
const fk = (x, d = 2) => nombre(x, d).replace("−", "-").replace(",", "{,}");
const html = (t) => echapper(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
function texteSVG(parent, x, y, s, { taille = 13, couleur = COUL.mute, ancre = "middle", poids = 700 } = {}) {
  const t = svgEl("text", { x, y, "text-anchor": ancre, style: `font-size:${taille}px;fill:${couleur};font-weight:${poids}` }, parent);
  t.textContent = s; return t;
}
function creerDuel(cadre) {
  const d = document.createElement("div");
  d.className = `${P}-duel`;
  d.innerHTML = `<div class="${P}-carte ${P}-faux"><span>Ton raisonnement</span><div></div></div><div class="${P}-carte ${P}-vrai"><span>La réalité</span><div></div></div>`;
  const [cf, cv] = d.querySelectorAll(`.${P}-carte>div`);
  cadre.racine.insertBefore(d, cadre.scene);
  const poser = (e, t) => { e.innerHTML = html(t); rendreMaths(e); };
  return { faux: (t) => poser(cf, t), vrai: (t) => poser(cv, t) };
}
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const par = (x) => (x < 0 ? `(${nombre(x)})` : nombre(x));
// Valeur affichée : « = 8 » si exacte au centième, sinon « ≈ 0,33 »
const egal = (v) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? "= " : "≈ ") + nombre(v);
const INF = Infinity;
// Intervalle ouvert en notation française (KaTeX)
const kInt = ([lo, hi]) => `\\left]${lo === -INF ? "-\\infty" : fk(lo)}\\,;\\,${hi === INF ? "+\\infty" : fk(hi)}\\right[`;
const kUnion = (L) => (L.length ? L.map(kInt).join(" \\cup ") : "\\varnothing");

// ------------------------------------------------------------------
// Les trois cas
// ------------------------------------------------------------------
const CONF = {
  negatif: {
    fen: { xmin: -6, xmax: 6, ymin: -6, ymax: 14 },
    f: (x) => -2 * x, seuil: 6, sens: "<", nomF: "y = −2x", nomSeuil: "y = 6",
    coupures: [-3], etudiant: [true, false], rouge: [[-INF, -3]], x0: -4,
    lire: (x) => `−2 × ${par(x)} = ${nombre(-2 * x)}`, symb: "<", seuilTxt: "6",
    duelFaux: "$-2x < 6$, donc $x < -3$",
    duelVrai: "Pour $x = -4$ : $-2 \\times (-4) = 8$ et $8 < 6$ est faux.\nPour $x = 0$ : $0 < 6$ est vrai.",
    consequence: "Avec ta solution, $x = -4$ serait solution. Or $-2 \\times (-4) = 8$, et $8 < 6$ est faux. Ton ensemble ne contient **aucune** vraie solution, et il les rate **toutes**.",
    repare: "Les solutions de $-2x < 6$ sont les $x > -3$. En divisant par $-2$, un nombre négatif, l'ordre se retourne : $1 < 2$ mais $-2 > -4$.",
    regle: "Multiplier ou diviser par un nombre négatif change le sens de l'inégalité. On divise par $-2$ : $$-2x < 6 \\iff x > -3$$",
    texteSolution: "$x > -3$",
  },
  carre: {
    fen: { xmin: -5, xmax: 5, ymin: -2, ymax: 12 },
    f: (x) => x * x, seuil: 4, sens: ">", nomF: "y = x²", nomSeuil: "y = 4",
    coupures: [-2, 2], etudiant: [false, false, true], rouge: [[2, INF]], x0: -3,
    lire: (x) => `${par(x)}² = ${nombre(x * x)}`, symb: ">", seuilTxt: "4",
    duelFaux: "$x^2 > 4$, donc $x > 2$",
    duelVrai: "Pour $x = -3$ : $(-3)^2 = 9$ et $9 > 4$ est vrai.\nPourtant $-3$ n'est pas plus grand que $2$.",
    consequence: "Ta solution oublie toute une moitié : $x = -3$ donne $(-3)^2 = 9 > 4$, et pourtant $-3$ n'est pas dans ton ensemble. **Tous les nombres négatifs qui conviennent sont perdus.**",
    repare: "Les solutions de $x^2 > 4$ forment deux morceaux : $x < -2$ ou $x > 2$. Un nombre négatif au carré devient positif, donc les grands nombres négatifs conviennent aussi.",
    regle: "Pour $k > 0$ : $$x^2 > k \\iff x < -\\sqrt k \\ \\text{ ou } \\ x > \\sqrt k$$",
    texteSolution: "$x < -2$ ou $x > 2$",
  },
  inverse: {
    fen: { xmin: -4, xmax: 6, ymin: -3, ymax: 3 },
    f: (x) => 1 / x, seuil: 0.5, sens: ">", nomF: "y = 1/x", nomSeuil: "y = 1/2", trou: 0,
    coupures: [0, 2], etudiant: [true, true, false], rouge: [[-INF, 2]], x0: -1,
    lire: (x) => `1/${par(x)} ${egal(1 / x)}`, symb: ">", seuilTxt: "0,5",
    duelFaux: "$x < 2$, donc $\\frac1x > \\frac12$",
    duelVrai: "Pour $x = -1$ : on a bien $-1 < 2$,\nmais $\\frac{1}{-1} = -1$, qui n'est pas plus grand que $\\frac12$.",
    consequence: "Ta règle accepte **tous les nombres négatifs** : pour $x = -1$, $\\frac1x = -1$, bien plus petit que $\\frac12$. Elle accepte même $x = 0$, où $\\frac1x$ n'existe pas.",
    repare: "Seuls les $x$ entre $0$ et $2$ conviennent. Pour $x < 0$, $\\frac1x$ est négatif, donc plus petit que $\\frac12$ ; et en $x = 0$, $\\frac1x$ n'existe pas.",
    regle: "On passe à l'inverse en changeant le sens seulement entre deux nombres de même signe (ici strictement positifs) : $$\\frac1x > \\frac12 \\iff 0 < x < 2$$",
    texteSolution: "$0 < x < 2$",
  },
};

// Version libre : paramètre réglable et ensemble des solutions calculé
const LIBRE = {
  negatif: {
    fen: { xmin: -6, xmax: 6, ymin: -12, ymax: 12 },
    params: [{ id: "a", label: "coefficient $a$", min: -3, max: 3, pas: 0.5, valeur: -2 }, { id: "c", label: "second membre $c$", min: -6, max: 6, pas: 1, valeur: 6 }],
    consigne: "Règle $a$ et $c$ dans $ax < c$ : regarde le sens de l'ensemble solution quand $a$ devient négatif.",
    f: (p) => (x) => p.a * x, seuil: (p) => p.c, sens: "<", vrai: (p) => (x) => p.a * x < p.c,
    solution: (p) => (p.a > 0 ? [[-INF, p.c / p.a]] : p.a < 0 ? [[p.c / p.a, INF]] : p.c > 0 ? [[-INF, INF]] : []),
    lire: (p) => (x) => `${nombre(p.a)} × ${par(x)} = ${nombre(p.a * x)}`, seuilTxt: (p) => nombre(p.c), symb: "<",
    texte: (p, S) => `$${fk(p.a)}x < ${fk(p.c)} \\iff ${p.a > 0 ? `x < ${fk(p.c / p.a)}` : p.a < 0 ? `x > ${fk(p.c / p.a)}` : p.c > 0 ? "\\text{tout } x" : "\\text{aucun } x"}$, ensemble $${kUnion(S)}$.\nLa règle : diviser par un nombre **négatif** change le sens de l'inégalité.`,
    nomF: (p) => `y = ${nombre(p.a)}x`,
  },
  carre: {
    fen: { xmin: -5, xmax: 5, ymin: -3, ymax: 12 },
    params: [{ id: "k", label: "seuil $k$", min: -2, max: 9, pas: 0.5, valeur: 4 }],
    consigne: "Règle $k$ dans $x^2 > k$ : il y a deux morceaux de solutions dès que $k > 0$.",
    f: () => (x) => x * x, seuil: (p) => p.k, sens: ">", vrai: (p) => (x) => x * x > p.k,
    solution: (p) => (p.k < 0 ? [[-INF, INF]] : p.k === 0 ? [[-INF, 0], [0, INF]] : [[-INF, -Math.sqrt(p.k)], [Math.sqrt(p.k), INF]]),
    lire: () => (x) => `${par(x)}² = ${nombre(x * x)}`, seuilTxt: (p) => nombre(p.k), symb: ">",
    texte: (p, S) => `$x^2 > ${fk(p.k)}$ : ensemble $${kUnion(S)}$.\nLa règle : pour $k > 0$, $x^2 > k \\iff x < -\\sqrt k$ ou $x > \\sqrt k$.`,
    nomF: () => "y = x²",
  },
  inverse: {
    fen: { xmin: -4, xmax: 6, ymin: -3, ymax: 3 }, trou: 0,
    params: [{ id: "m", label: "seuil $m$", min: -2, max: 2, pas: 0.25, valeur: 0.5 }],
    consigne: "Règle $m$ dans $\\frac1x > m$ : les nombres négatifs et positifs ne se comportent pas pareil.",
    f: () => (x) => 1 / x, seuil: (p) => p.m, sens: ">", vrai: (p) => (x) => x !== 0 && 1 / x > p.m,
    solution: (p) => (p.m > 0 ? [[0, 1 / p.m]] : p.m === 0 ? [[0, INF]] : [[-INF, 1 / p.m], [0, INF]]),
    lire: () => (x) => `1/${par(x)} ${egal(1 / x)}`, seuilTxt: (p) => nombre(p.m), symb: ">",
    texte: (p, S) => `$\\frac1x > ${fk(p.m)}$ : ensemble $${kUnion(S)}$.\nLa règle : sur $]0\\,;+\\infty[$, $0 < a < b \\iff \\frac1a > \\frac1b$ ; on n'inverse une inégalité qu'entre nombres de même signe.`,
    nomF: () => "y = 1/x",
  },
};

// ------------------------------------------------------------------
// Montage
// ------------------------------------------------------------------
export function monter(el, { cas, mode = "erreur", onReussite = () => {}, onEtat = () => {} } = {}) {
  if (!meta.cas[cas]) cas = Object.keys(meta.cas)[0];
  injecterStyle();
  const libre = mode === "libre";
  const C = CONF[cas], L = LIBRE[cas];
  const cadre = cadreVisu(el, {
    titre: meta.cas[cas].titre,
    consigne: libre ? L.consigne : "Déplace le point test $x$ sur l'axe pour vérifier l'inégalité de départ, puis touche les morceaux de la droite du bas pour construire le bon ensemble de solutions.",
  });
  cadre.racine.classList.add(`${P}-racine`);
  const reussir = uneFois(() => { onEtat("réparé"); onReussite(); });
  const duel = libre ? null : creerDuel(cadre);
  if (duel) { duel.faux(C.duelFaux); duel.vrai(C.duelVrai); }

  // paramètres (mode libre)
  const p = {};
  if (libre) for (const q of L.params) p[q.id] = q.valeur;
  const fen = libre ? L.fen : C.fen;
  const fCour = () => (libre ? L.f(p) : C.f);
  const seuil = () => (libre ? L.seuil(p) : C.seuil);
  const vrai = (x) => (libre ? L.vrai(p)(x) : (x !== C.trou && (C.sens === "<" ? C.f(x) < C.seuil : C.f(x) > C.seuil)));
  const trou = libre ? L.trou : C.trou;

  // --- scène : repère + droites graduées dessous
  const W = largeurScene(cadre.scene), etroit = W < 560;
  const Hg = Math.round(W * (etroit ? 0.62 : 0.42)), lignes = libre ? 1 : 2, hL = 46, Hb = 16 + lignes * hL;
  const r = creerRepere(cadre.scene, { ...fen, largeur: W, hauteur: Hg, pasX: 1 });
  const { svg, X, Y } = r;
  svg.setAttribute("viewBox", `0 0 ${W} ${Hg + Hb}`);
  svg.setAttribute("aria-label", "Courbe, seuil, point test et ensembles de solutions sur une droite graduée");
  const defs = svgEl("defs", {}, svg);
  const idClip = `${P}-clip-${Math.random().toString(36).slice(2, 8)}`;
  svgEl("rect", { x: 0, y: 0, width: W, height: Hg }, svgEl("clipPath", { id: idClip }, defs));
  for (const k of ["aires", "courbes"]) r.calques[k].setAttribute("clip-path", `url(#${idClip})`);
  svgEl("line", { x1: 0, x2: W, y1: Hg, y2: Hg, stroke: COUL.grille, "stroke-width": 1.5 }, svg);
  const gLignes = svgEl("g", {}, svg);
  const gSurb = svgEl("g", {}, r.calques.courbes);

  // courbe(s) et seuil
  const traceCourbe = (f, opts) => (trou === 0 ? [r.courbe(f, { ...opts, a: -1e-3 }), r.courbe(f, { ...opts, de: 1e-3 })] : [r.courbe(f, opts)]);
  const courbes = traceCourbe(fCour(), { couleur: COUL.ink, epaisseur: 2.5 });
  const ligneSeuil = r.droite(0, 0, seuil(), { couleur: COUL.mute, epaisseur: 2, tirets: "7 6" });
  const etiqF = texteSVG(r.calques.haut, 0, 0, "", { taille: 13, couleur: COUL.ink, ancre: "end" });
  const etiqS = texteSVG(r.calques.haut, X(fen.xmin) + 8, 0, "", { taille: 13, couleur: COUL.mute, ancre: "start" });
  function placerEtiquettes() {
    const f = fCour(), s = seuil();
    // étiquette de la courbe : un point visible près du bord droit
    let xe = fen.xmax - 0.4;
    for (; xe > fen.xmin; xe -= 0.1) { const y = f(xe); if (Number.isFinite(y) && y < fen.ymax - 0.6 && y > fen.ymin + 0.6) break; }
    const ye = f(xe);
    etiqF.setAttribute("x", X(xe) - 6); etiqF.setAttribute("y", Y(ye) + (ye > s ? -10 : 20));
    etiqF.textContent = libre ? L.nomF(p) : C.nomF;
    etiqS.setAttribute("y", Y(s) - 7); etiqS.textContent = libre ? `y = ${nombre(s)}` : C.nomSeuil;
  }

  // --- droites graduées
  const yLigne = (i) => Hg + 16 + hL * i + hL * 0.55;
  function crochet(x, y, ouvertVers, couleur) {
    // crochet ouvert (borne exclue) : les branches pointent hors de l'ensemble
    const d = ouvertVers * 6;
    svgEl("path", { d: `M${x + d} ${y - 10} H${x} V${y + 10} H${x + d}`, fill: "none", stroke: couleur, "stroke-width": 3, "stroke-linejoin": "round" }, gLignes);
  }
  function ensemble(y, intervalles, couleur, ep = 7) {
    for (const [lo, hi] of intervalles) {
      const a = Math.max(lo, fen.xmin), b = Math.min(hi, fen.xmax);
      if (b <= a) continue;
      svgEl("line", { x1: X(a), x2: X(b), y1: y, y2: y, stroke: couleur, "stroke-width": ep, "stroke-linecap": lo === -INF || hi === INF ? "butt" : "butt", opacity: 0.9 }, gLignes);
      if (lo > fen.xmin) crochet(X(lo), y, -1, couleur);
      if (hi < fen.xmax) crochet(X(hi), y, 1, couleur);
    }
  }
  function base(y) {
    svgEl("line", { x1: X(fen.xmin), x2: X(fen.xmax), y1: y, y2: y, stroke: COUL.mute, "stroke-width": 1.2 }, gLignes);
    for (let x = Math.ceil(fen.xmin); x <= fen.xmax; x++) svgEl("line", { x1: X(x), x2: X(x), y1: y - 3, y2: y + 3, stroke: COUL.mute, "stroke-width": 1 }, gLignes);
  }

  // morceaux entre les coupures (mode erreur)
  const coupures = libre ? [] : C.coupures;
  const morceaux = libre ? [] : coupures.length + 1;
  const bornesMorceau = (i) => [i === 0 ? -INF : coupures[i - 1], i === coupures.length ? INF : coupures[i]];
  const echantillon = (i) => { const [lo, hi] = bornesMorceau(i); return lo === -INF ? hi - 1 : hi === INF ? lo + 1 : (lo + hi) / 2; };
  const verite = libre ? [] : Array.from({ length: morceaux }, (_, i) => vrai(echantillon(i)));
  const choix = libre ? [] : [...C.etudiant];
  let fini = false;
  const juste = () => choix.every((c, i) => c === verite[i]);

  function dessinerLignes() {
    gLignes.innerHTML = "";
    if (libre) {
      const y = yLigne(0);
      texteSVG(gLignes, X(fen.xmin), y - 14, "Solutions", { taille: 12, couleur: COUL.p, ancre: "start" });
      base(y); ensemble(y, L.solution(p), COUL.p);
      return;
    }
    // 1 : ta solution (rouge)
    const y0 = yLigne(0);
    texteSVG(gLignes, X(fen.xmin), y0 - 14, "Ta solution", { taille: 12, couleur: COUL.faux, ancre: "start" });
    base(y0); ensemble(y0, C.rouge, COUL.faux);
    // 2 : ta correction (morceaux cliquables)
    const y1 = yLigne(1), coul = fini ? COUL.p : COUL.ink;
    texteSVG(gLignes, X(fen.xmin), y1 - 14, fini ? "Les vraies solutions" : "Ta correction : touche les morceaux", { taille: 12, couleur: fini ? COUL.p : COUL.ink, ancre: "start" });
    base(y1);
    for (let i = 0; i < morceaux; i++) {
      const [lo, hi] = bornesMorceau(i);
      const a = Math.max(lo, fen.xmin), b = Math.min(hi, fen.xmax);
      const gm = svgEl("g", { class: `${P}-morceau`, role: "button", tabindex: fini ? null : 0, "aria-pressed": String(choix[i]),
        "aria-label": `Morceau de ${lo === -INF ? "moins l'infini" : nombre(lo)} à ${hi === INF ? "plus l'infini" : nombre(hi)} : ${choix[i] ? "dans" : "hors de"} ta correction` }, gLignes);
      svgEl("rect", { class: "zone", x: X(a) + 3, y: y1 - 17, width: Math.max(0, X(b) - X(a) - 6), height: 34, rx: 8, fill: "transparent", stroke: "none" }, gm);
      if (choix[i]) ensembleDans(gm, y1, [lo, hi], coul);
      else svgEl("line", { x1: X(a) + 10, x2: X(b) - 10, y1, y2: y1, stroke: COUL.mute, "stroke-width": 3, "stroke-dasharray": "2 6", "stroke-linecap": "round" }, gm);
      if (!fini) {
        const basculer = () => { choix[i] = !choix[i]; onEtat("morceau " + (choix[i] ? "ajouté" : "retiré")); verifier(); };
        gm.addEventListener("click", basculer);
        gm.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); basculer(); gLignes.querySelectorAll(`.${P}-morceau`)[i]?.focus(); } });
      } else gm.style.pointerEvents = "none";
    }
  }
  function ensembleDans(parent, y, [lo, hi], couleur) {
    const a = Math.max(lo, fen.xmin), b = Math.min(hi, fen.xmax);
    svgEl("line", { x1: X(a), x2: X(b), y1: y, y2: y, stroke: couleur, "stroke-width": 7 }, parent);
    const crochetDans = (x, sensO) => svgEl("path", { d: `M${x + sensO * 6} ${y - 10} H${x} V${y + 10} H${x + sensO * 6}`, fill: "none", stroke: couleur, "stroke-width": 3 }, parent);
    if (lo > fen.xmin) crochetDans(X(lo), -1);
    if (hi < fen.xmax) crochetDans(X(hi), 1);
  }

  // surbrillance des parties de la courbe où l'inégalité est vraie
  function surbrillance() {
    gSurb.innerHTML = "";
    if (!libre && !fini) return;
    const S = libre ? L.solution(p) : bornesSolution();
    const f = fCour();
    for (const [lo, hi] of S) {
      const a = Math.max(lo, fen.xmin), b = Math.min(hi, fen.xmax);
      if (b <= a) continue;
      const d = [];
      const n = 160;
      for (let k = 0; k <= n; k++) {
        const x = a + ((b - a) * k) / n;
        if (trou === 0 && Math.abs(x) < 1e-3) continue;
        const y = f(x);
        if (!Number.isFinite(y)) continue;
        d.push(`${d.length ? "L" : "M"}${X(x).toFixed(1)} ${Y(borne(y, fen.ymin - 50, fen.ymax + 50)).toFixed(1)}`);
      }
      svgEl("path", { d: d.join(""), fill: "none", stroke: COUL.p, "stroke-width": 6, opacity: 0.5, "stroke-linecap": "round" }, gSurb);
      svgEl("line", { x1: X(a), x2: X(b), y1: Y(0), y2: Y(0), stroke: COUL.p, "stroke-width": 6, opacity: 0.85 }, gSurb);
    }
  }
  const bornesSolution = () => verite.map((v, i) => (v ? bornesMorceau(i) : null)).filter(Boolean);

  // --- point test
  const lecture = document.createElement("div");
  lecture.className = `${P}-lecture`; lecture.setAttribute("aria-live", "polite");
  cadre.racine.insertBefore(lecture, cadre.legendeEl);
  const vTest = svgEl("line", { y1: 0, y2: Hg + Hb - 4, stroke: COUL.ink, "stroke-width": 1.2, "stroke-dasharray": "3 4", opacity: 0.6 }, r.calques.fond);
  const segTest = svgEl("line", { stroke: COUL.mute, "stroke-width": 2 }, r.calques.haut);
  const ptCourbe = r.point(0, 0, { couleur: COUL.ink, rayon: 6 });
  const ptSeuil = r.point(0, 0, { couleur: COUL.mute, rayon: 4 });
  const etiqX = texteSVG(r.calques.haut, 0, 0, "", { taille: 13, couleur: COUL.ink });
  const xDepart = libre ? 1 : C.x0;
  const test = r.point(xDepart, 0, {
    deplacable: true, couleur: COUL.ink, rayon: 8, label: "Point test x", pasClavier: 0.1,
    contrainte: (x) => ({ x: Math.round(borne(x, fen.xmin, fen.xmax) * 10) / 10, y: 0 }),
    onDeplace: (q) => majTest(q.x),
  });
  // toucher la scène du graphe pour y amener le point test
  svg.addEventListener("pointerdown", (ev) => {
    if (ev.target.closest(".visu-poignee") || ev.target.closest(`.${P}-morceau`)) return;
    const q = r.pointeur(ev);
    if (q.py > Hg) return;
    const x = Math.round(borne(q.x, fen.xmin, fen.xmax) * 10) / 10;
    test.maj(x, 0); majTest(x);
  });

  function majTest(x) {
    const f = fCour(), s = seuil(), def = !(trou === 0 && x === 0);
    const v = def && vrai(x);
    vTest.setAttribute("x1", X(x)); vTest.setAttribute("x2", X(x));
    test.couleur(v ? COUL.p : COUL.ink);
    if (def) {
      const y = f(x), yc = borne(y, fen.ymin, fen.ymax);
      ptCourbe.maj(x, yc); ptCourbe.couleur(v ? COUL.p : COUL.ink); ptCourbe.style.display = y === yc ? "" : "none";
      ptSeuil.maj(x, s);
      segTest.setAttribute("x1", X(x)); segTest.setAttribute("x2", X(x));
      segTest.setAttribute("y1", Y(yc)); segTest.setAttribute("y2", Y(s));
      segTest.setAttribute("stroke", v ? COUL.p : COUL.mute); segTest.style.display = "";
    } else { ptCourbe.style.display = "none"; segTest.style.display = "none"; ptSeuil.maj(x, s); }
    etiqX.setAttribute("x", X(x)); etiqX.setAttribute("y", Y(0) + (Y(0) > Hg - 30 ? -14 : 30)); etiqX.textContent = `x = ${nombre(x)}`;
    // lecture en mots
    const lire = libre ? L.lire(p) : C.lire, symb = libre ? L.symb : C.symb, sTxt = libre ? L.seuilTxt(p) : C.seuilTxt;
    let t;
    if (!def) t = `<b>x = 0</b> : 1/x n'existe pas (on ne divise pas par 0). Ce n'est donc pas une solution.`;
    else {
      const val = f(x);
      t = `<b>x = ${echapper(nombre(x))}</b> : ${echapper(lire(x))}. Est-ce que ${echapper(nombre(val))} ${symb === "<" ? "&lt;" : "&gt;"} ${echapper(sTxt)} ? <span class="${v ? "vrai" : "faux"}">${v ? "Oui, c'est une solution." : "Non, ce n'est pas une solution."}</span>`;
    }
    if (!libre && !fini) {
      const dansRouge = C.rouge.some(([lo, hi]) => x > lo && x < hi);
      if (dansRouge && !v) t += ` <span class="alerte">Pourtant ${echapper(nombre(x))} est dans ta solution.</span>`;
      if (!dansRouge && v) t += ` <span class="alerte">Pourtant ${echapper(nombre(x))} n'est pas dans ta solution.</span>`;
    }
    lecture.innerHTML = t;
  }

  function verifier() {
    if (!fini && juste()) {
      fini = true;
      cadre.repare(C.repare, C.regle);
      cadre.legende([{ texte: "Ta solution", type: "faux" }, { texte: `Les vraies solutions : ${C.texteSolution}`, type: "juste" }, { texte: "Courbe et seuil", type: "ref" }]);
      reussir();
    }
    dessinerLignes(); surbrillance(); majTest(test.pos().x);
  }

  function majLibre() {
    const f = fCour();
    courbes.forEach((c) => c.maj(f));
    ligneSeuil.majDroite(0, 0, seuil());
    placerEtiquettes(); dessinerLignes(); surbrillance(); majTest(test.pos().x);
    cadre.message(html(L.texte(p, L.solution(p))), "info");
  }

  if (libre) {
    cadre.legende([{ texte: "Là où l'inégalité est vraie", type: "juste" }, { texte: "Courbe et seuil", type: "ref" }]);
    for (const q of L.params) curseur(cadre.controles, { label: q.label, min: q.min, max: q.max, pas: q.pas, valeur: q.valeur, onInput: (v) => { p[q.id] = v; majLibre(); } });
    majLibre();
  } else {
    cadre.legende([{ texte: "Ta solution", type: "faux" }, { texte: "Point test : vrai", type: "juste" }, { texte: "Courbe, seuil, ta correction", type: "ref" }]);
    cadre.message(html(C.consequence), "consequence");
    placerEtiquettes(); dessinerLignes(); surbrillance(); majTest(xDepart);
    onEtat("observation");
  }

  return { detruire() { el.innerHTML = ""; } };
}
