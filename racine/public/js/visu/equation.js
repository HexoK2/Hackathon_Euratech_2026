// Visu « equation » : résoudre une équation, c'est trouver TOUTES les abscisses où les deux membres sont égaux,
// c'est-à-dire où la courbe y = (membre de gauche) croise la courbe y = (membre de droite).
// produit-non-nul : x(x−4) = 1 ⇒ x = 1 ou x − 4 = 1 ; diviser-par-x : x² = 3x ⇒ x = 3 ; racine : x² = 9 ⇒ x = 3.
import { COUL, svgEl, cadreVisu, creerRepere, curseur, uneFois, largeurScene, nombre } from "./commun.js";
import { echapper, rendreMaths } from "../maths.js";

const P = "v-equation";

export const meta = {
  id: "equation",
  titre: "Équations : là où les courbes se croisent",
  cas: {
    "produit-non-nul": { titre: "Un produit égal à 1", notion: "second-degre", idee_fausse: "$x(x-4)=1 \\Rightarrow x=1$ ou $x-4=1$" },
    "diviser-par-x": { titre: "Diviser par l'inconnue", notion: "equations", idee_fausse: "$x^2=3x \\Rightarrow x=3$" },
    "racine": { titre: "Une équation avec un carré", notion: "equations", idee_fausse: "$x^2=9 \\Rightarrow x=3$" },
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
.${P}-onde{fill:none;stroke:var(--p);stroke-width:3;pointer-events:none;transform-box:fill-box;transform-origin:center;animation:${P}-onde .8s ease-out forwards}
@keyframes ${P}-onde{from{opacity:.9;transform:scale(1)}to{opacity:0;transform:scale(3)}}
`;
function injecterStyle() {
  if (document.getElementById(`${P}-style`)) return;
  const s = document.createElement("style");
  s.id = `${P}-style`; s.textContent = CSS;
  document.head.appendChild(s);
}
const fk = (x, d = 2) => nombre(x, d).replace("−", "-").replace(",", "{,}");
const html = (t) => echapper(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const par = (x) => (x < 0 ? `(${nombre(x)})` : nombre(x));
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
// √n pour n entier > 0 : { carre: true, v } si n est un carré parfait, sinon forme simplifiée k√m (texte et KaTeX)
function racineEntiere(n) {
  const s = Math.round(Math.sqrt(n));
  if (s * s === n) return { carre: true, v: s };
  let k = 1, m = n;
  for (let d = 2; d * d <= m; d++) while (m % (d * d) === 0) { m /= d * d; k *= d; }
  return { carre: false, txt: `${k > 1 ? k : ""}√${m}`, tex: `${k > 1 ? k : ""}\\sqrt{${m}}` };
}
// a ± √n (n entier > 0) sous forme exacte
function aPlusMoinsRacine(a, signe, n) {
  const r = racineEntiere(n), x = a + signe * Math.sqrt(n);
  if (r.carre) return { x: a + signe * r.v, txt: nombre(a + signe * r.v), tex: fk(a + signe * r.v), approx: false };
  const s = signe < 0 ? "−" : "+", st = signe < 0 ? "-" : "+";
  return { x, txt: a === 0 ? `${signe < 0 ? "−" : ""}${r.txt}` : `${nombre(a)} ${s} ${r.txt}`, tex: a === 0 ? `${signe < 0 ? "-" : ""}${r.tex}` : `${fk(a)} ${st} ${r.tex}`, approx: true };
}
const exacte = (x) => ({ x, txt: nombre(x), tex: fk(x), approx: false });

// ------------------------------------------------------------------
// Les trois cas. Le membre de gauche g est fixe ; le membre de droite dépend d'un paramètre v
// (fixé en mode erreur, réglable en mode libre).
// ------------------------------------------------------------------
const R5 = Math.sqrt(5);
const CAS = {
  "produit-non-nul": {
    fen: { xmin: -2.5, xmax: 6.5, ymin: -6, ymax: 8 },
    param: { label: "second membre $c$", min: -5, max: 6, pas: 1, valeur: 1 },
    g: (x) => x * (x - 4), d: (c) => () => c,
    nomG: "y = x(x − 4)", nomD: (c) => `y = ${nombre(c)}`, posG: "droite", posD: "gauche",
    lireG: (x) => `x(x − 4) = ${par(x)} × ${par(x - 4)} = ${nombre(x * (x - 4))}`,
    lireD: (x, c) => nombre(c),
    racines(c) {
      const s = 4 + c; // x² − 4x − c = 0, Δ = 16 + 4c = 4(4 + c), x = 2 ± √(4 + c)
      if (s < 0) return [];
      if (s === 0) return [exacte(2)];
      return [aPlusMoinsRacine(2, -1, s), aPlusMoinsRacine(2, 1, s)].map((r) => ({ ...r, verif: `à gauche x(x − 4) = ${nombre(c)}, à droite ${nombre(c)}` }));
    },
    // mode erreur
    eleve: [1, 5], eleveTex: "$x = 1$ et $x = 5$",
    verifs: {
      "2 − √5": "à gauche x(x − 4) = (2 − √5)(−2 − √5) = −(4 − 5) = 1, à droite 1",
      "2 + √5": "à gauche x(x − 4) = (2 + √5)(√5 − 2) = 5 − 4 = 1, à droite 1",
    },
    x0: 1,
    duelFaux: "$x(x-4) = 1$\ndonc $x = 1$ ou $x - 4 = 1$,\nsoit $x = 1$ ou $x = 5$.",
    duelVrai: "Pour $x = 1$ : $1 \\times (1-4) = -3$, pas $1$.\nPour $x = 5$ : $5 \\times (5-4) = 5$, pas $1$.",
    consequence: "Tu annonces $1$ et $5$, mais **aucun des deux ne vérifie l'équation** : $1 \\times (-3) = -3$ et $5 \\times 1 = 5$. Tes points rouges ne sont pas sur la parabole, et les deux vraies solutions sont ratées.",
    repare: "Les courbes se croisent en $x = 2 - \\sqrt5 \\approx -0{,}24$ et $x = 2 + \\sqrt5 \\approx 4{,}24$. La règle du produit nul ne marche qu'avec $0$ : savoir qu'un produit vaut $1$ ne dit rien de chacun de ses facteurs.",
    regle: "Un produit est nul si et seulement si l'un de ses facteurs est nul : $$AB = 0 \\iff A = 0 \\text{ ou } B = 0$$ Avec $1$ à droite, on se ramène d'abord à $0$ : $x^2 - 4x - 1 = 0$, $\\Delta = 20$, donc $x = 2 \\pm \\sqrt5$.",
    texteSolutions: "$x = 2 - \\sqrt5$ et $x = 2 + \\sqrt5$",
    // mode libre
    titreLibre: "L'équation $x(x-4) = c$",
    consigneLibre: "Règle le second membre $c$ de $x(x-4) = c$ : les solutions sont les abscisses des croisements. Déplace le point $x$ pour comparer les deux membres.",
    texteLibre(c, R) {
      const poly = `x^2 - 4x${c === 0 ? "" : c > 0 ? ` - ${fk(c)}` : ` + ${fk(-c)}`} = 0`;
      const sol = R.length === 2 ? `$x = ${R[0].tex}$ ou $x = ${R[1].tex}$` : R.length === 1 ? `une seule solution, $x = ${R[0].tex}$` : "aucune solution : la droite passe sous la parabole";
      const nul = c === 0 ? "\nIci le second membre vaut $0$ : le produit nul s'applique, $x = 0$ ou $x - 4 = 0$." : "\nLe produit nul ne s'applique pas ici : $c \\neq 0$, on passe par $\\Delta$.";
      return `$x(x-4) = ${fk(c)} \\iff ${poly}$, $\\Delta = 16 + 4c = ${fk(16 + 4 * c)}$ : ${sol}.\nLa règle : $AB = 0 \\iff A = 0$ ou $B = 0$, **seulement avec $0$**.${nul}`;
    },
  },
  "diviser-par-x": {
    fen: { xmin: -3.5, xmax: 5.5, ymin: -4, ymax: 14 },
    param: { label: "coefficient $k$", min: -3, max: 3.5, pas: 0.5, valeur: 3 },
    g: (x) => x * x, d: (k) => (x) => k * x,
    nomG: "y = x²", nomD: (k) => `y = ${k === 1 ? "" : k === -1 ? "−" : nombre(k)}x`, posG: "gauche", posD: { x: 1.2, ancre: "end", dx: -8, dy: -6 },
    lireG: (x) => `x² = ${par(x)}² = ${nombre(x * x)}`,
    lireD: (x, k) => `${nombre(k)}x = ${nombre(k)} × ${par(x)} = ${nombre(k * x)}`,
    racines: (k) => (k === 0 ? [exacte(0)] : [exacte(Math.min(0, k)), exacte(Math.max(0, k))]),
    eleve: [3], eleveTex: "$x = 3$",
    verifs: {},
    x0: 1.5,
    duelFaux: "$x^2 = 3x$ : je divise par $x$ des deux côtés.\nDonc $x = 3$.",
    duelVrai: "Pour $x = 0$ : $0^2 = 0$ et $3 \\times 0 = 0$.\n$0$ est aussi solution, et ta division l'a effacée.",
    consequence: "En divisant par $x$, tu as supposé sans le dire que $x \\neq 0$ : **la solution $x = 0$ a disparu**. La parabole et la droite se coupent en deux points, tu n'en gardes qu'un.",
    repare: "Les courbes se croisent en $x = 0$ et en $x = 3$. Diviser par $x$ n'est permis que si $x \\neq 0$ : c'est justement la solution que la division avait effacée.",
    regle: "On ne divise pas par l'inconnue : on factorise. $$x^2 = 3x \\iff x(x-3) = 0$$ $$\\iff x = 0 \\text{ ou } x = 3$$",
    texteSolutions: "$x = 0$ et $x = 3$",
    titreLibre: "L'équation $x^2 = kx$",
    consigneLibre: "Règle $k$ dans $x^2 = kx$ : quel que soit $k$, l'un des croisements reste en $x = 0$.",
    texteLibre(k) {
      if (k === 0) return "$x^2 = 0 \\iff x = 0$ : une seule solution.\nLa règle : on ne divise pas par $x$ (il peut valoir $0$), on factorise : $x^2 = kx \\iff x(x - k) = 0$.";
      const fac = k > 0 ? `x(x - ${fk(k)})` : `x(x + ${fk(-k)})`;
      return `$x^2 = ${fk(k)}x \\iff ${fac} = 0 \\iff x = 0$ ou $x = ${fk(k)}$.\nLa règle : on ne divise pas par $x$ (il peut valoir $0$), on factorise.`;
    },
  },
  "racine": {
    fen: { xmin: -5, xmax: 5, ymin: -3, ymax: 13 },
    param: { label: "second membre $k$", min: -3, max: 12, pas: 1, valeur: 9 },
    g: (x) => x * x, d: (k) => () => k,
    nomG: "y = x²", nomD: (k) => `y = ${nombre(k)}`, posG: "gauche", posD: "gauche",
    lireG: (x) => `x² = ${par(x)}² = ${nombre(x * x)}`,
    lireD: (x, k) => nombre(k),
    racines(k) {
      if (k < 0) return [];
      if (k === 0) return [exacte(0)];
      return [aPlusMoinsRacine(0, -1, k), aPlusMoinsRacine(0, 1, k)].map((r) => ({ ...r, verif: r.approx ? `à gauche x² = (${r.txt})² = ${nombre(k)}, à droite ${nombre(k)}` : null }));
    },
    eleve: [3], eleveTex: "$x = 3$",
    verifs: {},
    x0: 1,
    duelFaux: "$x^2 = 9$, donc $x = \\sqrt9 = 3$.",
    duelVrai: "Pour $x = -3$ : $(-3)^2 = 9$ aussi.\n$-3$ est une deuxième solution.",
    consequence: "$\\sqrt9 = 3$ est un seul nombre, mais l'équation $x^2 = 9$ a deux solutions : **tu perds $x = -3$**. La parabole coupe la droite $y = 9$ en deux points, tu n'en vois qu'un.",
    repare: "Les courbes se croisent en $x = -3$ et en $x = 3$ : $(-3)^2 = 3^2 = 9$. Le nombre $\\sqrt9$ ne donne que la solution positive ; l'autre est son opposé.",
    regle: "Pour $k > 0$ : $$x^2 = k \\iff x = \\sqrt k \\text{ ou } x = -\\sqrt k$$",
    texteSolutions: "$x = -3$ et $x = 3$",
    titreLibre: "L'équation $x^2 = k$",
    consigneLibre: "Règle $k$ dans $x^2 = k$ : compte les croisements quand $k$ est positif, nul, puis négatif.",
    texteLibre(k, R) {
      const sol = k > 0 ? `$x = ${R[0].tex}$ ou $x = ${R[1].tex}$` : k === 0 ? "une seule solution, $x = 0$" : "aucune solution : un carré n'est jamais négatif";
      return `$x^2 = ${fk(k)}$ : ${sol}.\nLa règle : pour $k > 0$, $x^2 = k \\iff x = \\sqrt k$ ou $x = -\\sqrt k$.`;
    },
  },
};

// ------------------------------------------------------------------
// Montage
// ------------------------------------------------------------------
export function monter(el, { cas, mode = "erreur", onReussite = () => {}, onEtat = () => {} } = {}) {
  if (!meta.cas[cas]) cas = Object.keys(meta.cas)[0];
  injecterStyle();
  const libre = mode === "libre";
  const C = CAS[cas];
  const cadre = cadreVisu(el, {
    titre: libre ? C.titreLibre : meta.cas[cas].titre,
    consigne: libre ? C.consigneLibre
      : "Les solutions sont les abscisses où les deux courbes se croisent. Déplace le point $x$ sur l'axe (ou touche le graphique) pour comparer les deux membres, et trouve tous les croisements.",
  });
  cadre.racine.classList.add(`${P}-racine`);
  const reussir = uneFois(() => { onEtat("réparé"); onReussite(); });
  if (!libre) { const duel = creerDuel(cadre); duel.faux(C.duelFaux); duel.vrai(C.duelVrai); }

  let v = C.param.valeur;
  const fen = C.fen, G = C.g;
  const D = () => C.d(v);
  const visible = (rc) => rc.x > fen.xmin && rc.x < fen.xmax && G(rc.x) > fen.ymin && G(rc.x) < fen.ymax;
  const racines = () => C.racines(v).filter(visible);
  const trouvees = new Set();
  let fini = false;
  const refTex = () => `$${C.nomG.replace("²", "^2").replace(/−/g, "-")}$ et $${C.nomD(v).replace(/−/g, "-")}$`;

  // --- scène
  const W = largeurScene(cadre.scene), etroit = W < 560;
  const H = Math.round(W * (etroit ? 0.7 : 0.55));
  const r = creerRepere(cadre.scene, { ...fen, largeur: W, hauteur: H, pasX: 1, pasY: etroit || fen.ymax - fen.ymin > 15 ? 2 : 1 });
  const { svg, X, Y } = r;
  svg.setAttribute("aria-label", `Courbes ${C.nomG} et ${C.nomD(v)} ; leurs croisements donnent les solutions`);
  r.courbe(G, { couleur: COUL.ink, epaisseur: 2.5 });
  const courbeD = r.courbe(D(), { couleur: COUL.mute, epaisseur: 2.5, tirets: "8 6" });
  const gTrouve = svgEl("g", {}, r.calques.haut);
  const etiqG = texteSVG(r.calques.haut, 0, 0, "", { couleur: COUL.ink });
  const etiqD = texteSVG(r.calques.haut, 0, 0, "", { couleur: COUL.mute });

  // étiquette d'une courbe : premier point visible en partant du bord indiqué
  function placerEtiquette(t, f, cote, texte) {
    t.textContent = texte;
    if (typeof cote === "object") {
      t.setAttribute("text-anchor", cote.ancre); t.setAttribute("x", X(cote.x) + cote.dx); t.setAttribute("y", Y(f(cote.x)) + cote.dy); return;
    }
    const m = (fen.ymax - fen.ymin) * 0.06, pas = (fen.xmax - fen.xmin) / 200;
    let x = cote === "droite" ? fen.xmax - pas : fen.xmin + pas;
    for (let i = 0; i < 200; i++, x += cote === "droite" ? -pas : pas) { const y = f(x); if (y < fen.ymax - m && y > fen.ymin + m) break; }
    const y = f(x), constante = Math.abs(f(x + 1) - y) < 1e-12;
    if (constante) { t.setAttribute("text-anchor", "start"); t.setAttribute("x", X(fen.xmin) + 6); t.setAttribute("y", Y(y) - 8); return; }
    // texte à l'intérieur de la fenêtre, à côté du point trouvé
    const versDedans = cote === "droite" ? -1 : 1;
    t.setAttribute("text-anchor", versDedans < 0 ? "end" : "start");
    t.setAttribute("x", X(x) + versDedans * 10);
    t.setAttribute("y", Y(y) + 5);
  }
  function placerEtiquettes() {
    placerEtiquette(etiqG, G, C.posG, C.nomG);
    placerEtiquette(etiqD, D(), C.posD, C.nomD(v));
  }

  // --- solutions de l'étudiant (rouge) : le point annoncé sur la droite, et l'écart avec la vraie courbe
  function dessinerEleve() {
    gEleve.innerHTML = "";
    if (libre) return;
    gEleve.setAttribute("opacity", fini ? 0.4 : 1);
    for (const xs of C.eleve) {
      const yd = D()(xs), yg = G(xs);
      if (Math.abs(yg - yd) > 1e-9) {
        svgEl("line", { x1: X(xs), x2: X(xs), y1: Y(yd), y2: Y(yg), stroke: COUL.faux, "stroke-width": 2.5, "stroke-dasharray": "5 4" }, gEleve);
        svgEl("circle", { cx: X(xs), cy: Y(yg), r: 4, fill: COUL.ink, stroke: "#fff", "stroke-width": 1.5 }, gEleve);
      }
      svgEl("circle", { cx: X(xs), cy: Y(yd), r: 7, fill: COUL.faux, stroke: "#fff", "stroke-width": 2 }, gEleve);
    }
  }

  // --- croisements trouvés (violet)
  function dessinerTrouvees(nouvelle = null) {
    gTrouve.innerHTML = "";
    const liste = libre ? racines() : racines().filter((rc) => trouvees.has(rc.txt));
    for (const rc of liste) {
      const y = G(rc.x), px = X(rc.x), py = Y(y);
      svgEl("line", { x1: px, x2: px, y1: py, y2: Y(0), stroke: COUL.p, "stroke-width": 2, "stroke-dasharray": "3 4" }, gTrouve);
      svgEl("circle", { cx: px, cy: Y(0), r: 4, fill: COUL.p }, gTrouve);
      svgEl("circle", { cx: px, cy: py, r: 7, fill: COUL.p, stroke: "#fff", "stroke-width": 2 }, gTrouve);
      if (nouvelle === rc.txt) svgEl("circle", { cx: px, cy: py, r: 9, class: `${P}-onde` }, gTrouve);
      const ancre = px < 56 ? "start" : px > W - 56 ? "end" : "middle";
      const dessus = py > 30;
      const fond = texteSVG(gTrouve, px + (ancre === "start" ? -4 : ancre === "end" ? 4 : 0), dessus ? py - 14 : py + 26, `x = ${rc.txt}`, { taille: 13, couleur: COUL.p, ancre, poids: 800 });
      fond.setAttribute("paint-order", "stroke"); fond.setAttribute("stroke", COUL.fond); fond.setAttribute("stroke-width", 4); fond.setAttribute("stroke-linejoin", "round");
    }
  }

  // --- point test x
  const lecture = document.createElement("div");
  lecture.className = `${P}-lecture`; lecture.setAttribute("aria-live", "polite");
  cadre.racine.insertBefore(lecture, cadre.legendeEl);
  const vSonde = svgEl("line", { y1: 0, y2: H, stroke: COUL.ink, "stroke-width": 1.2, "stroke-dasharray": "3 4", opacity: 0.55 }, r.calques.fond);
  const ecart = svgEl("line", { stroke: COUL.mute, "stroke-width": 4, "stroke-linecap": "round", opacity: 0.55 }, r.calques.courbes);
  const ptG = r.point(0, 0, { couleur: COUL.ink, rayon: 5 });
  const ptD = r.point(0, 0, { couleur: COUL.mute, rayon: 5 });
  const gEleve = svgEl("g", {}, r.calques.haut); // au-dessus des points de lecture, sous la poignée
  // aimant : grille de 0,1 ; une racine à moins de 0,05 attire le point exactement sur elle
  const aimanter = (x) => {
    x = Math.round(borne(x, fen.xmin + 0.1, fen.xmax - 0.1) * 10) / 10;
    for (const rc of racines()) if (Math.abs(x - rc.x) <= 0.0501) return rc.x;
    return x;
  };
  const sonde = r.point(libre ? 1 : C.x0, 0, {
    deplacable: true, couleur: COUL.ink, rayon: 8, label: "Abscisse x à tester", pasClavier: 0.1,
    contrainte: (x) => ({ x: aimanter(x), y: 0 }),
    onDeplace: (q) => majSonde(q.x),
  });
  const placerSonde = (x) => { sonde.maj(x, 0); majSonde(x); };
  // toucher le graphique : amène le point test (directement sur un croisement si on touche près de lui)
  let glisse = false;
  svg.addEventListener("pointerdown", (ev) => {
    if (ev.target.closest(".visu-poignee")) return;
    const q = r.pointeur(ev);
    const proche = racines().find((rc) => Math.hypot(X(rc.x) - q.px, Y(G(rc.x)) - q.py) < 26);
    placerSonde(proche ? proche.x : aimanter(q.x));
    glisse = true;
    try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* pointeur synthétique */ }
  });
  svg.addEventListener("pointermove", (ev) => { if (glisse) placerSonde(aimanter(r.pointeur(ev).x)); });
  const finGlisse = () => { glisse = false; };
  svg.addEventListener("pointerup", finGlisse); svg.addEventListener("pointercancel", finGlisse);

  function majSonde(x) {
    const yg = G(x), yd = D()(x);
    const dansF = (y) => y >= fen.ymin && y <= fen.ymax;
    vSonde.setAttribute("x1", X(x)); vSonde.setAttribute("x2", X(x));
    ptG.maj(x, yg); ptG.style.display = dansF(yg) ? "" : "none";
    ptD.maj(x, yd); ptD.style.display = dansF(yd) ? "" : "none";
    ecart.setAttribute("x1", X(x)); ecart.setAttribute("x2", X(x));
    ecart.setAttribute("y1", Y(borne(yg, fen.ymin, fen.ymax))); ecart.setAttribute("y2", Y(borne(yd, fen.ymin, fen.ymax)));
    const rc = racines().find((t) => t.x === x);
    sonde.couleur(rc ? COUL.p : COUL.ink);
    let nouvelle = false;
    if (rc && !libre && !trouvees.has(rc.txt)) {
      trouvees.add(rc.txt); nouvelle = true;
      dessinerTrouvees(rc.txt);
      onEtat("solution trouvée");
    }
    // lecture en mots
    let t;
    if (rc) {
      const verif = C.verifs[rc.txt] || rc.verif || `à gauche ${C.lireG(x)}, à droite ${C.lireD(x, v)}`;
      t = `<b>x = ${echapper(rc.txt)}</b>${rc.approx ? ` ≈ ${echapper(nombre(x))}` : ""} : ${echapper(verif)}. <span class="vrai">Les deux membres sont égaux : c'est une solution.</span>`;
      if (!libre && !fini) {
        const reste = racines().length - trouvees.size;
        if (nouvelle && C.eleve.includes(x)) t += " C'est ta réponse : elle est juste. Mais est-ce la seule ?";
        else if (nouvelle && reste > 0) t += " Croisement marqué. Y en a-t-il d'autres ?";
      }
    } else {
      t = `<b>x = ${echapper(nombre(x))}</b> : à gauche ${echapper(C.lireG(x))}, à droite ${echapper(C.lireD(x, v))}. Comme ${echapper(nombre(yg))} ≠ ${echapper(nombre(yd))}, <span class="faux">ce n'est pas une solution.</span>`;
      if (!libre && C.eleve.some((e) => Math.abs(e - x) < 1e-9)) t += ` <span class="alerte">C'est pourtant une de tes réponses.</span>`;
    }
    lecture.innerHTML = t;
    if (!libre && !fini && racines().every((t2) => trouvees.has(t2.txt))) reparer();
  }

  function reparer() {
    fini = true;
    dessinerEleve();
    cadre.legende([
      { texte: `Tes solutions : ${C.eleveTex}`, type: "faux" },
      { texte: `Toutes les solutions : ${C.texteSolutions}`, type: "juste" },
      { texte: refTex(), type: "ref" },
    ]);
    cadre.repare(C.repare, C.regle);
    reussir();
  }

  function majLibre() {
    courbeD.maj(D());
    placerEtiquettes(); dessinerTrouvees();
    svg.setAttribute("aria-label", `Courbes ${C.nomG} et ${C.nomD(v)} ; leurs croisements donnent les solutions`);
    placerSonde(aimanter(sonde.pos().x));
    cadre.message(html(C.texteLibre(v, racines())), "info");
  }

  if (libre) {
    cadre.legende([{ texte: "Croisements : les solutions", type: "juste" }, { texte: "Membre de gauche et membre de droite", type: "ref" }]);
    const q = C.param;
    curseur(cadre.controles, { label: q.label, min: q.min, max: q.max, pas: q.pas, valeur: q.valeur, onInput: (nv) => { v = nv; majLibre(); } });
    majLibre();
  } else {
    cadre.legende([{ texte: `Tes solutions : ${C.eleveTex}`, type: "faux" }, { texte: "Croisements trouvés", type: "juste" }, { texte: refTex(), type: "ref" }]);
    cadre.message(html(C.consequence), "consequence");
    placerEtiquettes(); dessinerEleve(); dessinerTrouvees(); placerSonde(C.x0);
    onEtat("observation");
  }
  return { detruire() { el.innerHTML = ""; } };
}
