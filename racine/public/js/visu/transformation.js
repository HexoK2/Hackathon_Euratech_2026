// Visu « transformation » : la courbe de x ↦ f(x+2) ou x ↦ f(2x) à partir de celle de f.
// translation : croire que f(x+2) décale vers la droite ; dilatation : croire que f(2x) étire la courbe.
// Fonction de travail : f(x) = (x − 1)² − 2, sommet S(1 ; −2), A(−1 ; 2) et B(3 ; 2).
import { COUL, svgEl, cadreVisu, creerRepere, curseur, uneFois, largeurScene, nombre } from "./commun.js";
import { echapper, rendreMaths } from "../maths.js";

const P = "v-transformation";

export const meta = {
  id: "transformation",
  titre: "Transformer une courbe : f(x+2) et f(2x)",
  cas: {
    "translation": { titre: "La courbe de f(x + 2)", notion: "transformations", idee_fausse: "$f(x+2)$ décale la courbe de $f$ de 2 vers la droite" },
    "dilatation": { titre: "La courbe de f(2x)", notion: "transformations", idee_fausse: "$f(2x)$ étire la courbe de $f$ d'un facteur 2" },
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
.${P}-lecture .rouge{color:var(--faux);font-weight:800}
.${P}-fonction{font-size:15px}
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
// Valeur affichée : « = 8 » si exacte au centième, sinon « ≈ 0,33 »
const egal = (v) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? "= " : "≈ ") + nombre(v);
function texteSVG(parent, x, y, s, { taille = 13, couleur = COUL.mute, ancre = "middle", poids = 700 } = {}) {
  const t = svgEl("text", { x, y, "text-anchor": ancre, style: `font-size:${taille}px;fill:${couleur};font-weight:${poids}`, "paint-order": "stroke", stroke: COUL.fond, "stroke-width": 4, "stroke-linejoin": "round" }, parent);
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

const f = (x) => (x - 1) ** 2 - 2;
// « + 2 », « − 1,5 » ou rien (texte simple / KaTeX)
const plus = (a) => (a === 0 ? "" : ` ${a < 0 ? "−" : "+"} ${nombre(Math.abs(a))}`);
const plusK = (a) => (a === 0 ? "" : ` ${a < 0 ? "-" : "+"} ${fk(Math.abs(a))}`);
const POINTS = [{ u: -1, nom: "A" }, { u: 1, nom: "S" }, { u: 3, nom: "B" }]; // f(−1) = 2, f(1) = −2, f(3) = 2

// ------------------------------------------------------------------
// Les deux cas
// ------------------------------------------------------------------
const CAS = {
  translation: {
    // mode erreur : ta courbe rouge est y = f(x − h) (f décalée de h vers la droite), la vraie est y = f(x + 2)
    fen: { xmin: -5, xmax: 7, ymin: -3.5, ymax: 7 },
    vraie: (x) => f(x + 2), image: (u) => ({ x: u - 2, y: f(u) }),
    eleve: (h) => (x) => f(x - h), p0: 2, cible: -2,
    sommet: (h) => 1 + h, depuisSommet: (x) => x - 1, pasClavier: 0.5,
    quantifier(h) { h = Math.round(borne(h, -4, 4) * 10) / 10; return Math.abs(h - Math.round(h)) < 0.15 ? Math.round(h) : h; },
    curseur: { label: "Décalage de ta courbe rouge", min: -4, max: 4, pas: 0.1, format: (h) => (Math.abs(h) < 1e-9 ? "0" : `${nombre(Math.abs(h))} vers la ${h > 0 ? "droite" : "gauche"}`) },
    test: (xs) => ({ calc: `f(${nombre(xs)} + 2) = f(${nombre(xs + 2)}) = ${nombre(f(xs + 2))}`, ok: Math.abs(xs + 1) < 1e-9 }),
    nomVraie: "y = f(x + 2)", texVraie: "$y = f(x+2)$",
    fleche: "2 vers la gauche",
    duelFaux: "$y = f(x+2)$ : il y a « $+2$ », donc la courbe de $f$ se décale de $2$ vers la droite.",
    duelVrai: "En $x = -1$, $f(x+2) = f(1) = -2$ : le minimum de $f$ est atteint en $x = -1$, 2 unités **plus tôt**.",
    consequence: "Avec ta courbe rouge, le minimum de $f(x+2)$ serait en $x = 3$. Or $f(3+2) = f(5) = 14$ : sommet, racines, tout est placé **4 unités trop à droite**. Concrètement, si $f(t)$ est un film, $f(t+2)$ est le même film avec 2 secondes d'avance : chaque scène arrive plus tôt, donc plus à gauche.",
    repare: "Ta courbe recouvre la vraie : elle est décalée de $2$ vers la gauche. Pour retrouver le sommet de $f$, il faut $x + 2 = 1$, donc $x = -1$ : chaque point de $f$ recule de $2$.",
    regle: "La courbe de $y = f(x+a)$ est celle de $f$ décalée de $a$ vers la gauche (si $a > 0$) : $$\\big(u\\,;\\,f(u)\\big) \\longmapsto \\big(u - a\\,;\\,f(u)\\big)$$",
    texteRepare: "Ta courbe, décalée de 2 vers la gauche",
    // mode libre : y = f(x + a) + b
    fenLibre: { xmin: -5, xmax: 7, ymin: -5.5, ymax: 7 },
    params: [{ id: "a", label: "$a$ dans $f(x + a)$", min: -4, max: 4, pas: 0.5, valeur: 2 }, { id: "b", label: "$b$ (ajouté à $f$)", min: -3, max: 3, pas: 0.5, valeur: 0 }],
    titreLibre: "Décaler une courbe : $y = f(x + a) + b$",
    consigneLibre: "Règle $a$ et $b$ dans $y = f(x + a) + b$ et suis les points $A$, $S$, $B$ de $f$ : le $+a$ dans la parenthèse et le $+b$ dehors ne poussent pas dans le même sens.",
    vraieLibre: (p) => (x) => f(x + p.a) + p.b, imageLibre: (p) => (u) => ({ x: u - p.a, y: f(u) + p.b }),
    nomLibre: (p) => `y = f(x${plus(p.a)})${plus(p.b)}`,
    texteLibre(p) {
      const h = p.a === 0 ? "pas de décalage horizontal" : `décalage de $${fk(Math.abs(p.a))}$ vers la **${p.a > 0 ? "gauche" : "droite"}**`;
      const v = p.b === 0 ? "pas de décalage vertical" : `de $${fk(Math.abs(p.b))}$ vers le **${p.b > 0 ? "haut" : "bas"}**`;
      return `$y = f(x${plusK(p.a)})${plusK(p.b)}$ : ${h}, ${v}.\nLa règle : $\\big(u\\,;\\,f(u)\\big) \\longmapsto \\big(u - a\\,;\\,f(u) + b\\big)$. Le $+a$ agit sur $x$ (on arrive plus tôt à la même valeur : vers la gauche), le $+b$ agit sur $y$ (vers le haut).`;
    },
    lectureLibre: (p) => `Le sommet S(1 ; −2) de f devient S'(${nombre(1 - p.a)} ; ${nombre(-2 + p.b)}) : en x = ${nombre(1 - p.a)}, on calcule f(${nombre(1 - p.a)}${plus(p.a)})${plus(p.b)} = f(1)${plus(p.b)} = ${nombre(-2 + p.b)}.`,
  },
  dilatation: {
    // mode erreur : ta courbe rouge est y = f(x / s) (f étirée d'un facteur s), la vraie est y = f(2x)
    fen: { xmin: -3, xmax: 6, ymin: -3.5, ymax: 7 },
    vraie: (x) => f(2 * x), image: (u) => ({ x: u / 2, y: f(u) }),
    eleve: (s) => (x) => f(x / s), p0: 2, cible: 0.5,
    sommet: (s) => s, depuisSommet: (x) => x, pasClavier: 0.25,
    quantifier(s) { s = Math.round(borne(s, 0.25, 3) * 20) / 20; const m = Math.round(s * 2) / 2; return Math.abs(s - m) < 0.08 ? m : s; },
    curseur: { label: "Étirement horizontal de ta courbe rouge", min: 0.25, max: 3, pas: 0.05, format: (s) => `× ${nombre(s)}` },
    test: (xs) => ({ calc: `f(2 × ${nombre(xs)}) = f(${nombre(2 * xs)}) = ${nombre(f(2 * xs))}`, ok: Math.abs(xs - 0.5) < 1e-9 }),
    nomVraie: "y = f(2x)", texVraie: "$y = f(2x)$",
    fleche: "abscisse divisée par 2",
    duelFaux: "$y = f(2x)$ : il y a « $\\times 2$ », donc la courbe de $f$ est étirée, deux fois plus large.",
    duelVrai: "En $x = 0{,}5$, $f(2x) = f(1) = -2$ : le minimum de $f$ est atteint en $x = 0{,}5$, deux fois **plus tôt**.",
    consequence: "Avec ta courbe rouge, le minimum de $f(2x)$ serait en $x = 2$. Or $f(2 \\times 2) = f(4) = 7$ : ton sommet et tes racines sont placés **4 fois trop loin** de l'axe vertical. Concrètement, si $f(t)$ est un film, $f(2t)$ est le film en accéléré : chaque scène arrive deux fois plus tôt.",
    repare: "Ta courbe recouvre la vraie : elle est comprimée vers l'axe vertical, chaque abscisse est divisée par $2$. Pour retrouver le sommet de $f$, il faut $2x = 1$, donc $x = \\frac12$.",
    regle: "Pour $k > 0$, la courbe de $y = f(kx)$ est celle de $f$ dont chaque abscisse est divisée par $k$ (comprimée si $k > 1$) : $$\\big(u\\,;\\,f(u)\\big) \\longmapsto \\left(\\frac{u}{k}\\,;\\,f(u)\\right)$$",
    texteRepare: "Ta courbe, comprimée d'un facteur 2",
    fenLibre: { xmin: -3, xmax: 7, ymin: -3.5, ymax: 7 },
    params: [{ id: "k", label: "$k$ dans $f(kx)$", min: 0.5, max: 3, pas: 0.25, valeur: 2 }],
    titreLibre: "Comprimer ou étirer : $y = f(kx)$",
    consigneLibre: "Règle $k$ dans $y = f(kx)$ et suis les points $A$, $S$, $B$ de $f$ : pour $k > 1$, la courbe se resserre vers l'axe vertical.",
    vraieLibre: (p) => (x) => f(p.k * x), imageLibre: (p) => (u) => ({ x: u / p.k, y: f(u) }),
    nomLibre: (p) => `y = f(${nombre(p.k)}x)`,
    texteLibre(p) {
      const effet = p.k > 1 ? "la courbe se **resserre** vers l'axe vertical" : p.k < 1 ? "la courbe s'**élargit**" : "la courbe ne bouge pas";
      return `$y = f(${fk(p.k)}x)$ : chaque abscisse est divisée par $${fk(p.k)}$, ${effet}.\nLa règle : $\\big(u\\,;\\,f(u)\\big) \\longmapsto \\left(\\frac{u}{k}\\,;\\,f(u)\\right)$. Multiplier $x$ par $k$, c'est aller $k$ fois plus vite le long de $f$.`;
    },
    lectureLibre(p) {
      const xs = 1 / p.k, ex = Math.abs(xs * 100 - Math.round(xs * 100)) < 1e-9;
      return `Le sommet S(1 ; −2) de f devient S'(${ex ? nombre(xs) : `1/${nombre(p.k)} ${egal(xs)}`} ; −2) : en x = 1/${nombre(p.k)}, on calcule f(${nombre(p.k)} × 1/${nombre(p.k)}) = f(1) = −2.`;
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
      : `Ta courbe rouge est ce que tu crois être ${C.nomVraie}. Fais-la glisser (curseur ou sommet rouge) jusqu'à ce qu'elle recouvre exactement la vraie courbe, en violet.`,
  });
  cadre.racine.classList.add(`${P}-racine`);
  const reussir = uneFois(() => { onEtat("réparé"); onReussite(); });
  if (!libre) { const duel = creerDuel(cadre); duel.faux(C.duelFaux); duel.vrai(C.duelVrai); }

  const p = {};
  if (libre) for (const q of C.params) p[q.id] = q.valeur;
  let h = C.p0, fini = false;
  const fen = libre ? C.fenLibre : C.fen;

  // --- scène
  const W = largeurScene(cadre.scene), etroit = W < 560;
  const H = Math.round(W * (etroit ? 0.72 : 0.55));
  const r = creerRepere(cadre.scene, { ...fen, largeur: W, hauteur: H, pasX: 1, pasY: etroit ? 2 : 1 });
  const { svg, X, Y } = r;
  const vraieF = () => (libre ? C.vraieLibre(p) : C.vraie);
  const imageF = () => (libre ? C.imageLibre(p) : C.image);
  svg.setAttribute("aria-label", `Courbe de f, courbe de ${libre ? C.nomLibre(p) : C.nomVraie}${libre ? "" : " et ta courbe rouge"}`);

  r.courbe(f, { couleur: COUL.ink, epaisseur: 2.5 });
  const courbeVraie = r.courbe(vraieF(), { couleur: COUL.p, epaisseur: 3.5 });
  const courbeEleve = libre ? null : r.courbe(C.eleve(h), { couleur: COUL.faux, epaisseur: 3, tirets: "10 6" });
  const gFleches = svgEl("g", {}, r.calques.haut);
  const gTest = svgEl("g", {}, r.calques.courbes);
  const gPoints = svgEl("g", {}, r.calques.haut);

  function fleche(parent, x1, y1, x2, y2, couleur, ep = 2.5) {
    const ax = X(x1), ay = Y(y1), bx = X(x2), by = Y(y2), lg = Math.hypot(bx - ax, by - ay);
    if (lg < 6) return;
    const ux = (bx - ax) / lg, uy = (by - ay) / lg, t = 10, e = 5.5;
    // on part un peu après le point de départ et on s'arrête avant le point d'arrivée
    const sx = ax + ux * 7, sy = ay + uy * 7, fx = bx - ux * 8, fy = by - uy * 8;
    if (lg < 24) return;
    svgEl("line", { x1: sx, y1: sy, x2: fx - ux * t * 0.6, y2: fy - uy * t * 0.6, stroke: couleur, "stroke-width": ep, "stroke-linecap": "round" }, parent);
    svgEl("polygon", { points: `${fx},${fy} ${fx - ux * t - uy * e},${fy - uy * t + ux * e} ${fx - ux * t + uy * e},${fy - uy * t - ux * e}`, fill: couleur }, parent);
  }
  const dedans = (x, y) => x >= fen.xmin && x <= fen.xmax && y >= fen.ymin && y <= fen.ymax;
  function pastille(parent, x, y, couleur, rayon = 5) { if (dedans(x, y)) svgEl("circle", { cx: X(x), cy: Y(y), r: rayon, fill: couleur, stroke: "#fff", "stroke-width": 2 }, parent); }

  // points repères de f et leurs images sur la vraie courbe (flèches violettes)
  function dessinerPoints() {
    gPoints.innerHTML = ""; gFleches.innerHTML = "";
    const montrerImages = libre || fini;
    const img = imageF();
    for (const q of POINTS) {
      const y = f(q.u);
      if (montrerImages) {
        const im = img(q.u);
        if (dedans(im.x, im.y)) fleche(gFleches, q.u, y, im.x, im.y, COUL.p);
        pastille(gPoints, im.x, im.y, COUL.p, 5.5);
        if (dedans(im.x, im.y)) texteSVG(gPoints, X(im.x), Y(im.y) + (q.nom === "S" ? 22 : -11), q.nom + "'", { couleur: COUL.p, poids: 800 });
      }
      if (q.nom === "S" || montrerImages) {
        pastille(gPoints, q.u, y, COUL.ink, 5);
        texteSVG(gPoints, X(q.u), Y(y) + (q.nom === "S" ? 22 : -11), q.nom === "S" && !montrerImages ? "S, sommet de f" : q.nom, { couleur: COUL.ink, poids: 800 });
      }
    }
    if (!libre && !fini) pastille(gPoints, C.image(1).x, -2, COUL.p, 5.5);
  }

  // --- mode erreur : sommet rouge déplaçable, test du sommet sur la vraie courbe
  const lecture = document.createElement("div");
  lecture.className = `${P}-lecture`; lecture.setAttribute("aria-live", "polite");
  cadre.racine.insertBefore(lecture, cadre.legendeEl);
  let poignee = null, cur = null;

  function dessinerTest() {
    gTest.innerHTML = "";
    if (libre || fini) return;
    const xs = C.sommet(h), yv = C.vraie(xs);
    // à l'abscisse de ton sommet, où est la vraie courbe ?
    svgEl("line", { x1: X(xs), x2: X(xs), y1: Y(-2), y2: Y(Math.min(yv, fen.ymax)), stroke: COUL.mute, "stroke-width": 2, "stroke-dasharray": "4 4" }, gTest);
    if (yv <= fen.ymax) svgEl("circle", { cx: X(xs), cy: Y(yv), r: 4.5, fill: COUL.p, stroke: "#fff", "stroke-width": 1.5 }, gTest);
    // flèche rouge : ce que ta lecture fait subir au sommet S
    fleche(gTest, 1, -2, xs, -2, COUL.faux, 2.5);
  }

  function maj(depuisCurseur = false) {
    if (libre) {
      courbeVraie.maj(vraieF());
      dessinerPoints();
      svg.setAttribute("aria-label", `Courbe de f et courbe de ${C.nomLibre(p)}`);
      lecture.textContent = C.lectureLibre(p);
      cadre.message(html(C.texteLibre(p)), "info");
      return;
    }
    courbeEleve.maj(C.eleve(h));
    poignee.maj(C.sommet(h), -2);
    if (!depuisCurseur) cur.fixer(h);
    dessinerTest(); dessinerPoints();
    const xs = C.sommet(h), t = C.test(xs);
    lecture.innerHTML = `Le sommet de <span class="rouge">ta courbe</span> est en <b>x = ${echapper(nombre(xs))}</b>. Sur la vraie courbe ${echapper(C.nomVraie)}, en x = ${echapper(nombre(xs))} : ${echapper(t.calc)}`
      + (t.ok ? `, le minimum de f. <span class="vrai">Ton sommet est au bon endroit.</span>` : `, <span class="faux">pas le minimum −2 de f</span>.`);
    if (Math.abs(h - C.cible) < 1e-9 && !fini) reparer();
  }

  function reparer() {
    fini = true;
    courbeEleve.maj(C.eleve(C.p0)); courbeEleve.setAttribute("opacity", 0.3); courbeEleve.setAttribute("stroke-width", 2.5);
    poignee.style.display = "none";
    cur.input.disabled = true;
    dessinerTest(); dessinerPoints();
    courbeVraie.setAttribute("stroke-width", 4.5);
    cadre.legende([
      { texte: C.texteRepare, type: "juste" },
      { texte: "Courbe de $f$ : $y = (x-1)^2 - 2$", type: "ref" },
      { texte: "Ta lecture de départ (sens faux)", type: "faux" },
    ]);
    cadre.repare(C.repare, C.regle);
    onEtat("superposé");
    reussir();
  }

  if (libre) {
    cadre.legende([{ texte: "Courbe de $f$ : $y = (x-1)^2 - 2$", type: "ref" }, { texte: "Courbe transformée, et où vont $A$, $S$, $B$", type: "juste" }]);
    for (const q of C.params) curseur(cadre.controles, { label: q.label, min: q.min, max: q.max, pas: q.pas, valeur: q.valeur, onInput: (nv) => { p[q.id] = nv; maj(); } });
    maj();
  } else {
    cadre.legende([
      { texte: `Ta courbe : ce que tu crois être ${C.texVraie}`, type: "faux" },
      { texte: `La vraie courbe ${C.texVraie}`, type: "juste" },
      { texte: "Courbe de $f$ : $y = (x-1)^2 - 2$", type: "ref" },
    ]);
    cadre.message(html(C.consequence), "consequence");
    poignee = r.point(C.sommet(h), -2, {
      deplacable: true, couleur: COUL.faux, rayon: 8, label: "Sommet de ta courbe rouge", pasClavier: C.pasClavier,
      contrainte: (x) => ({ x: C.sommet(C.quantifier(C.depuisSommet(x))), y: -2 }),
      onDeplace: (q) => { h = C.quantifier(C.depuisSommet(q.x)); maj(); },
    });
    cur = curseur(cadre.controles, { ...C.curseur, valeur: h, onInput: (nv) => { h = nv; maj(true); } });
    maj();
    onEtat("observation");
  }
  return { detruire() { el.innerHTML = ""; } };
}
