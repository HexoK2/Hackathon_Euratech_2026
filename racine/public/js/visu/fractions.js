// Visu « fractions » : additionner des fractions, simplifier une fraction.
// somme : 1/a + 1/b = 1/(a+b) ; simplification : (a+b)/a = b.
import { COUL, svgEl, cadreVisu, curseur, uneFois, largeurScene, nombre } from "./commun.js";
import { echapper, rendreMaths } from "../maths.js";

const P = "v-fractions";

export const meta = {
  id: "fractions",
  titre: "Fractions : voir les longueurs",
  cas: {
    "somme": { titre: "Additionner deux fractions", notion: "fractions", idee_fausse: "$\\frac1a + \\frac1b = \\frac1{a+b}$" },
    "simplification": { titre: "Simplifier une fraction", notion: "fractions", idee_fausse: "$\\frac{a+b}{a} = b$" },
  },
};

// ------------------------------------------------------------------
// Outils locaux
// ------------------------------------------------------------------
const CSS = `
.${P}-duel{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}
.${P}-carte{border:2px solid;border-radius:12px;padding:8px 12px 10px;display:grid;gap:4px;align-content:start}
.${P}-carte>span{font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
.${P}-carte>div{font-size:15px;line-height:1.7}.${P}-carte .katex{font-size:1.12em}
.${P}-faux{border-color:var(--faux);background:var(--fauxS)}.${P}-faux>span,.${P}-faux .katex{color:var(--faux)}
.${P}-vrai{border-color:var(--p);background:var(--pS)}.${P}-vrai>span,.${P}-vrai .katex{color:var(--p)}
.${P}-lecture{font-size:14px;line-height:1.5;color:var(--ink);min-height:1.5em}
.${P}-lecture b{color:var(--p)}
.${P}-poignee{cursor:ew-resize;outline:none}
.${P}-poignee:focus-visible circle:last-child{stroke:var(--sun);stroke-width:5}
`;
function injecterStyle() {
  if (document.getElementById(`${P}-style`)) return;
  const s = document.createElement("style");
  s.id = `${P}-style`; s.textContent = CSS;
  document.head.appendChild(s);
}
const fk = (x, d = 2) => nombre(x, d).replace("−", "-").replace(",", "{,}");
const html = (t) => echapper(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
const FM = "KaTeX_Math,'Times New Roman',serif", FN = "KaTeX_Main,'Times New Roman',serif";
function formuleSVG(parent, x, y, src, { taille = 16, couleur = COUL.ink, ancre = "middle", gras = false } = {}) {
  const t = svgEl("text", { x, y, "text-anchor": ancre, style: `font-size:${taille}px;fill:${couleur};font-family:${FN};font-weight:${gras ? 700 : 400}` }, parent);
  const morceaux = [];
  for (let i = 0; i < src.length; i++) {
    let ch = src[i];
    if (ch === "^") {
      i++;
      if (src[i] === "{") { const k = src.indexOf("}", i); ch = src.slice(i + 1, k); i = k; } else ch = src[i];
      morceaux.push({ txt: ch, sup: true, it: /^[a-z]+$/i.test(ch) });
      continue;
    }
    const it = /[a-zA-Z]/.test(ch), der = morceaux[morceaux.length - 1];
    if (der && !der.sup && der.it === it) der.txt += ch; else morceaux.push({ txt: ch, it, sup: false });
  }
  let cur = 0;
  for (const m of morceaux) {
    const st = [];
    if (m.it) st.push(`font-family:${FM}`, "font-style:italic");
    if (m.sup) st.push(`font-size:${(taille * 0.7).toFixed(1)}px`);
    const cible = m.sup ? -0.42 * taille : 0;
    const ts = svgEl("tspan", { style: st.join(";") || null, dy: cible !== cur ? (cible - cur).toFixed(1) : null }, t);
    ts.textContent = m.txt; cur = cible;
  }
  return t;
}
function texteSVG(parent, x, y, s, { taille = 13, couleur = COUL.mute, ancre = "middle", poids = 700 } = {}) {
  const t = svgEl("text", { x, y, "text-anchor": ancre, style: `font-size:${taille}px;fill:${couleur};font-weight:${poids}` }, parent);
  t.textContent = s; return t;
}
// Fraction empilée dans le SVG ; (x, y) = milieu de la barre de fraction. Retourne sa largeur.
function fracSVG(parent, x, y, num, den, { taille = 17, couleur = COUL.ink, ancre = "middle" } = {}) {
  const w = Math.max(String(num).length, String(den).length) * 0.56 * taille + 6;
  const cx = ancre === "start" ? x + w / 2 : ancre === "end" ? x - w / 2 : x;
  formuleSVG(parent, cx, y - 0.28 * taille, String(num), { taille, couleur });
  svgEl("line", { x1: cx - w / 2, x2: cx + w / 2, y1: y, y2: y, stroke: couleur, "stroke-width": 1.4 }, parent);
  formuleSVG(parent, cx, y + 0.92 * taille, String(den), { taille, couleur });
  return w;
}
let nMotif = 0;
function motifHachures(defs, couleur, opacite = 0.5) {
  const id = `${P}-h${++nMotif}`;
  const pat = svgEl("pattern", { id, width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
  svgEl("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: couleur, "stroke-width": 2.2, opacity: opacite }, pat);
  return `url(#${id})`;
}
function pointSVG(svg, ev) {
  const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
function glissable(g, svg, { debut, bouge, fin }) {
  let actif = false, id = null, dernier = null;
  g.addEventListener("pointerdown", (ev) => {
    if (ev.button > 0) return;
    actif = true; id = ev.pointerId; g.setPointerCapture(id); ev.preventDefault();
    dernier = pointSVG(svg, ev); debut?.(dernier);
  });
  g.addEventListener("pointermove", (ev) => { if (!actif || ev.pointerId !== id) return; dernier = pointSVG(svg, ev); bouge?.(dernier); });
  const stop = () => { if (!actif) return; actif = false; fin?.(dernier); };
  g.addEventListener("pointerup", stop); g.addEventListener("pointercancel", stop);
}
function creerDuel(cadre) {
  const d = document.createElement("div");
  d.className = `${P}-duel`;
  d.innerHTML = `<div class="${P}-carte ${P}-faux"><span>Ta règle</span><div></div></div><div class="${P}-carte ${P}-vrai"><span>La réalité</span><div></div></div>`;
  const [cf, cv] = d.querySelectorAll(`.${P}-carte>div`);
  cadre.racine.insertBefore(d, cadre.scene);
  const poser = (e, t) => { e.innerHTML = html(t); rendreMaths(e); };
  return { faux: (t) => poser(cf, t), vrai: (t) => poser(cv, t) };
}
function creerLecture(cadre) {
  const d = document.createElement("div");
  d.className = `${P}-lecture`; d.setAttribute("aria-live", "polite");
  cadre.racine.insertBefore(d, cadre.legendeEl);
  return (t) => { d.innerHTML = html(t); rendreMaths(d); };
}
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
const ppcm = (a, b) => (a * b) / pgcd(a, b);
// « = 0,5 » si la valeur décimale est exacte (3 décimales au plus), sinon « ≈ 0,83 »
const valeur = (v) => (Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-7 ? "= " + nombre(v, 3) : "≈ " + nombre(v, 2));

const F_P = "#ddd5ff", F_P2 = "#c4b8fb", F_J = "#ffe39b";

// ------------------------------------------------------------------
// Montage
// ------------------------------------------------------------------
export function monter(el, { cas, mode = "erreur", onReussite = () => {}, onEtat = () => {} } = {}) {
  if (!meta.cas[cas]) cas = Object.keys(meta.cas)[0];
  injecterStyle();
  const libre = mode === "libre";
  const cadre = cadreVisu(el, { titre: meta.cas[cas].titre });
  const arrets = new Set();
  const ctx = { cadre, libre, arrets, onEtat, reussir: uneFois(() => { onEtat("réparé"); onReussite(); }) };
  (cas === "simplification" ? scenarioSimplification : scenarioSomme)(ctx);
  return { detruire() { arrets.forEach((f) => f()); arrets.clear(); el.innerHTML = ""; } };
}

// ------------------------------------------------------------------
// 1/a + 1/b : des barres de longueur 1
// ------------------------------------------------------------------
function scenarioSomme({ cadre, libre, reussir, onEtat }) {
  const st = { a: 2, b: 3, n: 5, k: 1, fini: false };
  cadre.consigne(libre
    ? "Change $a$ et $b$ : la somme $\\frac1a + \\frac1b$ se lit en découpant l'unité en parts égales qui tombent pile sur les deux morceaux."
    : "Construis toi-même la somme : choisis en combien de parts égales découper l'unité ($n$), puis combien en colorier ($k$), jusqu'à couvrir exactement $\\frac12 + \\frac13$.");
  const duel = libre ? null : creerDuel(cadre);
  const W = largeurScene(cadre.scene), H = Math.round(W * (W < 560 ? 0.98 : 0.56));
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Barres de longueur 1 découpées en parts égales" }, cadre.scene);
  const g = svgEl("g", {}, svg);
  const lecture = creerLecture(cadre);

  function dessiner() {
    g.innerHTML = "";
    const { a, b, n, k } = st, somme = 1 / a + 1 / b, ok = !libre && k * a * b === n * (a + b);
    const etroit = W < 560;
    const labW = etroit ? 66 : 100, x0 = labW + 10, x1 = W - (etroit ? 58 : 80), U = x1 - x0, X = (v) => x0 + v * U;
    const lignes = libre ? 4 : 5, top = 8, bas = 26, rh = (H - top - bas) / lignes, bh = Math.min(30, rh * 0.38);
    const yc = (i) => top + rh * i + rh * 0.62;
    const tf = etroit ? 15 : 18;

    // une barre « unité » avec ses morceaux
    const barre = (i, { grille = 0, morceaux = [], legende = "", couleurLeg = COUL.mute, contour = COUL.ink, tiret = null }) => {
      const y = yc(i) - bh / 2;
      svgEl("rect", { x: X(0), y, width: U, height: bh, fill: "#fff", stroke: contour, "stroke-width": 1.5, "stroke-dasharray": tiret, rx: 3 }, g);
      for (const m of morceaux) svgEl("rect", { x: X(m.de), y, width: Math.max(0, (m.a - m.de) * U), height: bh, fill: m.fond, stroke: m.trait, "stroke-width": 2, rx: 2 }, g);
      if (grille > 1 && U / grille >= 3) for (let j = 1; j < grille; j++) svgEl("line", { x1: X(j / grille), x2: X(j / grille), y1: y + 2, y2: y + bh - 2, stroke: COUL.ink, "stroke-width": 1, opacity: 0.45 }, g);
      if (legende) texteSVG(g, X(0), y - 6, legende, { taille: etroit ? 13 : 12, couleur: couleurLeg, ancre: "start" });
    };
    const annote = (i, v, couleur = COUL.mute) => formuleSVG(g, X(1) + 6, yc(i) + 5, valeur(v), { taille: etroit ? 14 : 15, couleur, ancre: "start" });

    // lignes guides : la fin de la somme (cible) traverse les lignes du bas
    const yHaut = yc(2) - bh / 2 - 4, yBas = yc(lignes - 1) + bh / 2 + 4;
    // 0 : 1/a ; 1 : 1/b
    barre(0, { grille: a, morceaux: [{ de: 0, a: 1 / a, fond: F_P, trait: COUL.p }], legende: "un morceau" });
    fracSVG(g, labW / 2, yc(0) - 4, 1, a, { taille: tf });
    annote(0, 1 / a);
    barre(1, { grille: b, morceaux: [{ de: 0, a: 1 / b, fond: F_P2, trait: COUL.p }], legende: "un autre morceau" });
    fracSVG(g, labW / 2, yc(1) - 4, 1, b, { taille: tf });
    annote(1, 1 / b);
    // 2 : la somme (les deux morceaux bout à bout)
    barre(2, { morceaux: [{ de: 0, a: 1 / a, fond: F_P, trait: COUL.p }, { de: 1 / a, a: somme, fond: F_P2, trait: COUL.p }], legende: "les deux morceaux mis bout à bout", couleurLeg: COUL.p });
    const wf = fracSVG(g, 6, yc(2) - 4, 1, a, { taille: tf, ancre: "start" });
    formuleSVG(g, 6 + wf + tf * 0.45, yc(2) + tf * 0.3, "+", { taille: tf });
    fracSVG(g, 6 + wf + tf * 0.9, yc(2) - 4, 1, b, { taille: tf, ancre: "start" });
    annote(2, somme, COUL.p);
    if (libre) {
      // 3 : même découpage pour tout le monde (dénominateur commun)
      const m = ppcm(a, b), num = m / a + m / b;
      barre(3, { grille: m, morceaux: [{ de: 0, a: num / m, fond: F_P2, trait: COUL.p }], legende: `découpage commun en ${m} parts égales`, couleurLeg: COUL.p });
      fracSVG(g, labW / 2, yc(3) - 4, num, m, { taille: tf, couleur: COUL.p });
      annote(3, num / m, COUL.p);
      for (let j = 1; j < m; j++) if (U / m >= 3) svgEl("line", { x1: X(j / m), x2: X(j / m), y1: yHaut, y2: yBas, stroke: COUL.grille, "stroke-width": 1 }, g).parentNode.insertBefore(g.lastChild, g.firstChild);
    } else {
      // 3 : ta réponse 1/(a+b) ; 4 : ta construction k/n
      barre(3, { grille: a + b, morceaux: [{ de: 0, a: 1 / (a + b), fond: COUL.fauxS, trait: COUL.faux }], legende: "ta réponse", couleurLeg: COUL.faux, contour: COUL.faux });
      fracSVG(g, labW / 2, yc(3) - 4, 1, a + b, { taille: tf, couleur: COUL.faux });
      annote(3, 1 / (a + b), COUL.faux);
      barre(4, { grille: n, morceaux: k > 0 ? [{ de: 0, a: k / n, fond: ok ? F_P2 : F_J, trait: ok ? COUL.p : COUL.ink }] : [], legende: ok ? "la somme, reconstruite" : "à toi : k parts sur n", couleurLeg: ok ? COUL.p : COUL.ink });
      fracSVG(g, labW / 2, yc(4) - 4, k, n, { taille: tf, couleur: ok ? COUL.p : COUL.ink });
      annote(4, k / n, ok ? COUL.p : COUL.ink);
      // traits du découpage en n, prolongés vers la somme pour voir s'ils tombent pile
      for (let j = 1; j < n; j++) {
        const l = svgEl("line", { x1: X(j / n), x2: X(j / n), y1: yHaut, y2: yBas, stroke: COUL.grille, "stroke-width": 1.2 }, g);
        g.insertBefore(l, g.firstChild);
      }
    }
    // la cible : fin de la somme
    svgEl("line", { x1: X(somme), x2: X(somme), y1: yHaut - 6, y2: yBas + 2, stroke: COUL.p, "stroke-width": 2, "stroke-dasharray": "3 4" }, g);
    // règle 0 — 1
    const yR = H - 10;
    svgEl("line", { x1: X(0), x2: X(1), y1: yR - 12, y2: yR - 12, stroke: COUL.mute, "stroke-width": 1.2 }, g);
    for (const v of [0, 1]) { svgEl("line", { x1: X(v), x2: X(v), y1: yR - 16, y2: yR - 8, stroke: COUL.mute, "stroke-width": 1.2 }, g); }
    texteSVG(g, X(0), yR + 2, "0", { taille: 12 }); texteSVG(g, X(1), yR + 2, "1", { taille: 12 });
    texteSVG(g, X(0.5), yR - 16, "l'unité", { taille: 11 });
    return ok;
  }

  function maj(depuisCurseur = false) {
    const ok = dessiner();
    const { a, b, n, k } = st;
    if (libre) {
      const m = ppcm(a, b);
      lecture(`Avec ${m} parts égales : $\\frac1{${a}} = \\frac{${m / a}}{${m}}$ et $\\frac1{${b}} = \\frac{${m / b}}{${m}}$, donc $\\frac1{${a}} + \\frac1{${b}} = \\frac{${m / a + m / b}}{${m}}$.`);
      cadre.message(html(`La règle : $\\frac1a + \\frac1b = \\frac{b}{ab} + \\frac{a}{ab} = \\frac{a+b}{ab}$. Ici $\\frac{${a + b}}{${a * b}}$${pgcd(a + b, a * b) > 1 ? `, qui se simplifie en $\\frac{${(a + b) / pgcd(a + b, a * b)}}{${(a * b) / pgcd(a + b, a * b)}}$` : ""}.`), "info");
      return;
    }
    duel.faux(`$\\frac1a + \\frac1b = \\frac1{a+b}$, donc $\\frac12 + \\frac13 = \\frac15 = 0{,}2$`);
    duel.vrai(`$\\frac12 + \\frac13 \\approx 0{,}83$ : plus que $\\frac12$ tout seul, normal quand on ajoute un morceau.`);
    const commun = n % a === 0 && n % b === 0;
    if (ok) {
      lecture(`$\\frac{${k}}{${n}}$ couvre exactement les deux morceaux.`);
      if (!st.fini) {
        st.fini = true;
        cadre.repare(`Avec ${n} parts égales (un multiple de 2 et de 3), $\\frac12 = \\frac{${n / 2}}{${n}}$ et $\\frac13 = \\frac{${n / 3}}{${n}}$ : la somme fait $\\frac{${n / 2} + ${n / 3}}{${n}} = \\frac{${k}}{${n}}$${n !== 6 ? ", c'est-à-dire $\\frac56$" : ""}. On additionne des parts de même taille, jamais les dénominateurs.`,
          "$$\\frac1a + \\frac1b = \\frac{b}{ab} + \\frac{a}{ab} = \\frac{a+b}{ab}$$");
        reussir();
      }
      return;
    }
    if (st.fini) { st.fini = false; }
    if (commun) lecture(`Avec $n = ${n}$, les traits tombent pile sur les deux morceaux : $\\frac12 = \\frac{${n / 2}}{${n}}$ et $\\frac13 = \\frac{${n / 3}}{${n}}$. Combien de parts faut-il colorier ?`);
    else if (depuisCurseur) lecture(`Avec $n = ${n}$, les parts ne tombent pas pile sur ${n % a !== 0 && n % b !== 0 ? "les deux morceaux" : n % a !== 0 ? "le morceau $\\frac12$" : "le morceau $\\frac13$"} : impossible de les compter en parts entières.`);
    else lecture("");
    if (!depuisCurseur) cadre.message(html(`Avec ta règle, ajouter $\\frac13$ à $\\frac12$ donnerait $\\frac15$ : un total **plus petit** que $\\frac12$ tout seul ! Ta barre rouge est même plus courte que chacun des deux morceaux.`), "consequence");
  }

  if (libre) {
    cadre.legende([{ texte: "Les morceaux et leur somme", type: "juste" }]);
    curseur(cadre.controles, { label: "$a$", min: 2, max: 10, pas: 1, valeur: st.a, format: (v) => String(v), onInput: (v) => { st.a = v; maj(); } });
    curseur(cadre.controles, { label: "$b$", min: 2, max: 10, pas: 1, valeur: st.b, format: (v) => String(v), onInput: (v) => { st.b = v; maj(); } });
  } else {
    cadre.legende([{ texte: "Ta réponse $\\frac1{a+b}$", type: "faux" }, { texte: "La vraie somme", type: "juste" }, { texte: "Ta construction", type: "ref" }]);
    let ck = null;
    curseur(cadre.controles, { label: "Nombre de parts égales $n$", min: 1, max: 24, pas: 1, valeur: st.n, format: (v) => String(v), onInput: (v) => {
      st.n = v; ck.input.max = v; if (st.k > v) { st.k = v; ck.fixer(v); } maj(true);
    } });
    ck = curseur(cadre.controles, { label: "Parts coloriées $k$", min: 0, max: st.n, pas: 1, valeur: st.k, format: (v) => String(v), onInput: (v) => { st.k = v; maj(true); } });
    onEtat("observation");
  }
  maj();
}

// ------------------------------------------------------------------
// (a+b)/a : combien de fois a tient dans a + b ?
// ------------------------------------------------------------------
function scenarioSimplification({ cadre, libre, reussir, onEtat }) {
  const st = { a: 2, b: 6, t: 1, fini: false };
  cadre.consigne(libre
    ? "Diviser $a + b$ par $a$, c'est compter combien de fois $a$ tient dans $a + b$. Change $a$ et $b$ et observe les tuiles."
    : "Diviser par $a$, c'est compter combien de fois $a$ tient dans $a + b$. Tire la poignée pour aligner des tuiles de longueur $a$ jusqu'à couvrir exactement $a + b$.");
  const duel = libre ? null : creerDuel(cadre);
  const W = largeurScene(cadre.scene), H = Math.round(W * (W < 560 ? 0.95 : 0.52));
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Tuiles de longueur a alignées sur une barre de longueur a plus b" }, cadre.scene);
  const defs = svgEl("defs", {}, svg);
  const hach = motifHachures(defs, COUL.faux, 0.6);
  const g = svgEl("g", {}, svg);
  const lecture = creerLecture(cadre);
  let poignee = null, geo = null, ct = null;
  if (!libre) {
    // poignée persistante (hors du calque redessiné, pour garder la capture du pointeur)
    poignee = svgEl("g", { class: `${P}-poignee`, tabindex: 0, role: "slider", "aria-label": "Nombre de tuiles de longueur a", "aria-valuemin": 0, "aria-valuemax": 6.5 }, svg);
    svgEl("circle", { r: 22, fill: "transparent" }, poignee);
    svgEl("rect", { class: "tige", x: -3, y: -18, width: 6, height: 36, rx: 3, fill: COUL.ink }, poignee);
    svgEl("circle", { r: 9, fill: "#fff", stroke: COUL.ink, "stroke-width": 4 }, poignee);
  }

  const cible = () => (st.a + st.b) / st.a;
  function geometrie() {
    const etroit = W < 560, labW = etroit ? 62 : 92, x0 = labW + 8, x1 = W - 16;
    const maxL = libre ? Math.max(st.a + st.b, st.a) + st.a * 0.6 : 13.2;
    const u = (x1 - x0) / maxL;
    const lignes = libre ? 2 : 3, top = 8, bas = 30, rh = (H - top - bas) / lignes, bh = Math.min(34, rh * 0.3);
    return { etroit, labW, x0, u, X: (v) => x0 + v * u, yc: (i) => top + rh * i + rh * 0.42, bh, maxL, lignes, bas };
  }

  // Une rangée de tuiles de longueur a (count peut être fractionnaire)
  function tuiles(i, count, { fond, trait, etiq = true, couleur = COUL.ink }) {
    const { X, yc, bh, u } = geo, a = st.a, y = yc(i) - bh / 2;
    const entier = Math.floor(count + 1e-9);
    for (let j = 0; j < Math.ceil(count - 1e-9); j++) {
      const long = j < entier ? a : (count - entier) * a;
      svgEl("rect", { x: X(j * a), y, width: long * u, height: bh, fill: fond, stroke: trait, "stroke-width": 2, rx: 3 }, g);
      if (etiq && long * u >= 22 && j < entier) formuleSVG(g, X(j * a + a / 2), y + bh / 2 + 6, "a", { taille: Math.min(18, bh * 0.6), couleur });
    }
  }

  function dessiner() {
    g.innerHTML = "";
    geo = geometrie();
    const { X, yc, bh, labW, u, etroit, maxL, lignes } = geo, { a, b } = st, ab = a + b;
    const tf = etroit ? 14 : 17;
    // 0 : la barre a + b
    const y0 = yc(0) - bh / 2;
    svgEl("rect", { x: X(0), y: y0, width: a * u, height: bh, fill: F_P2, stroke: COUL.p, "stroke-width": 2, rx: 3 }, g);
    svgEl("rect", { x: X(a), y: y0, width: b * u, height: bh, fill: F_P, stroke: COUL.p, "stroke-width": 2, rx: 3 }, g);
    if (a * u > 34) formuleSVG(g, X(a / 2), y0 + bh / 2 + 6, `a = ${nombre(a)}`, { taille: Math.min(16, a * u / 4), couleur: COUL.ink });
    if (b * u > 40) formuleSVG(g, X(a + b / 2), y0 + bh / 2 + 6, `b = ${nombre(b)}`, { taille: 16, couleur: COUL.ink });
    formuleSVG(g, labW / 2 + 2, yc(0) + 6, "a + b", { taille: tf, couleur: COUL.p });
    // fin de a + b : trait cible
    const yB = yc(lignes - 1) + bh / 2 + 6;
    svgEl("line", { x1: X(ab), x2: X(ab), y1: y0 - 8, y2: yB, stroke: COUL.p, "stroke-width": 2, "stroke-dasharray": "3 4" }, g);

    if (!libre) {
      // 1 : ta réponse, b tuiles de longueur a
      const y1 = yc(1) - bh / 2;
      tuiles(1, b, { fond: COUL.fauxS, trait: COUL.faux, couleur: COUL.faux });
      svgEl("rect", { x: X(ab), y: y1, width: (a * b - ab) * u, height: bh, fill: hach, stroke: "none" }, g);
      texteSVG(g, X((ab + a * b) / 2), y1 - 6, `dépasse de ${nombre(a * b - ab)}`, { taille: 12, couleur: COUL.faux });
      texteSVG(g, X(0), y1 - 6, `ta réponse : ${nombre(b)} fois a`, { taille: 12, couleur: COUL.faux, ancre: "start" });
      formuleSVG(g, labW / 2 + 2, yc(1) + 6, `${nombre(b)} × a`, { taille: tf, couleur: COUL.faux });
      // 2 : ta construction
      const ok = st.fini, y2 = yc(2) - bh / 2;
      tuiles(2, st.t, { fond: ok ? F_P2 : F_J, trait: ok ? COUL.p : COUL.ink });
      texteSVG(g, X(0), y2 - 9, ok ? "a tient exactement 4 fois dans a + b" : "à toi : des tuiles de longueur a", { taille: 12, couleur: ok ? COUL.p : COUL.ink, ancre: "start" });
      formuleSVG(g, labW / 2 + 2, yc(2) + 6, "t × a", { taille: tf, couleur: ok ? COUL.p : COUL.ink });
      if (ok) {
        // accolades : 1 tuile pour a, b/a tuiles pour b
        accolade(X(0), X(a), y2 + bh + 6, "a/a = 1");
        accolade(X(a), X(ab), y2 + bh + 6, `b/a = ${nombre(b / a)}`);
      }
      // poignée
      poignee.setAttribute("transform", `translate(${X(st.t * a)},${yc(2)})`);
      poignee.setAttribute("aria-valuenow", String(Math.round(st.t * 10) / 10));
      const tige = poignee.querySelector(".tige"); tige.setAttribute("y", -bh / 2 - 3); tige.setAttribute("height", bh + 6);
      poignee.lastChild.setAttribute("stroke", ok ? COUL.p : COUL.ink);
      if (ok) { poignee.removeAttribute("tabindex"); poignee.style.pointerEvents = "none"; }
    } else {
      // 1 : autant de tuiles que (a + b)/a
      tuiles(1, cible(), { fond: F_P2, trait: COUL.p });
      const y1 = yc(1) - bh / 2;
      texteSVG(g, X(0), y1 - 6, `a tient ${nombre(cible())} fois dans a + b`, { taille: 12, couleur: COUL.p, ancre: "start" });
      formuleSVG(g, labW / 2 + 2, yc(1) + 6, "÷ a", { taille: tf, couleur: COUL.p });
      accolade(X(0), X(a), y1 + bh + 6, "a/a = 1");
      if (b * u > 30) accolade(X(a), X(ab), y1 + bh + 6, `b/a = ${nombre(b / a)}`);
    }
    // règle graduée
    const yR = H - 14, pas = maxL > 16 ? 2 : 1;
    svgEl("line", { x1: X(0), x2: X(maxL), y1: yR - 12, y2: yR - 12, stroke: COUL.mute, "stroke-width": 1.2 }, g);
    for (let v = 0; v <= maxL + 1e-9; v += pas) {
      svgEl("line", { x1: X(v), x2: X(v), y1: yR - 16, y2: yR - 8, stroke: COUL.mute, "stroke-width": 1.2 }, g);
      if (u * pas >= 18 || v % 2 === 0) texteSVG(g, X(v), yR + 3, String(v), { taille: 11 });
    }
  }
  function accolade(xa, xb, y, src) {
    if (xb - xa < 14) return;
    svgEl("path", { d: `M${xa + 2} ${y} q0 6 6 6 H${(xa + xb) / 2 - 6} q6 0 6 6 q0 -6 6 -6 H${xb - 8} q6 0 6 -6`, fill: "none", stroke: COUL.p, "stroke-width": 1.6 }, g);
    formuleSVG(g, (xa + xb) / 2, y + 26, src, { taille: 14, couleur: COUL.p });
  }

  function fixerT(t, lache = false) {
    if (st.fini) return;
    const c = cible();
    st.t = borne(t, 0, 6.5);
    if (lache && Math.abs(st.t - c) * st.a < Math.max(0.3, st.a * 0.12)) st.t = c;
    if (Math.abs(st.t - c) < 1e-9) { st.fini = true; if (ct) ct.input.disabled = true; }
    ct?.fixer(Math.round(st.t * 10) / 10);
    maj();
  }
  function brancherPoignee() {
    glissable(poignee, svg, {
      bouge: (q) => fixerT((q.x - geo.x0) / geo.u / st.a),
      fin: () => fixerT(st.t, true),
    });
    poignee.addEventListener("keydown", (ev) => {
      const d = { ArrowLeft: -0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowUp: 0.1 }[ev.key];
      if (!d) return; ev.preventDefault(); fixerT(Math.round((st.t + d) * 10) / 10, true);
    });
  }

  function maj() {
    const { a, b, t } = st, ab = a + b;
    dessiner();
    if (libre) {
      lecture(`$\\frac{a+b}{a} = \\frac{${fk(ab)}}{${fk(a)}} = ${fk(cible())}$, et c'est bien $1 + \\frac{b}{a} = 1 + ${fk(b / a)}$.`);
      cadre.message(html(`La règle : $\\frac{a+b}{a} = \\frac{a}{a} + \\frac{b}{a} = 1 + \\frac{b}{a}$. On ne simplifie que des facteurs : $\\frac{a \\times b}{a} = b$, mais jamais un terme d'une somme.`), "info");
      return;
    }
    duel.faux(`$\\frac{a+b}{a} = b$, donc $\\frac{2+6}{2} = 6$`);
    duel.vrai(`$\\frac{2+6}{2} = \\frac{8}{2}$, et $6 \\times 2 = 12$ : beaucoup plus que $8$.`);
    if (st.fini) {
      lecture(`$4$ tuiles de longueur $a = 2$ couvrent exactement $a + b = 8$.`);
      cadre.repare("Il faut exactement $4$ fois $a$ pour couvrir $a + b$ : une fois pour $a$ (c'est $\\frac{a}{a} = 1$) et $3$ fois pour $b$ (c'est $\\frac{b}{a} = 3$). Barrer les $a$ revient à oublier le $+$ : on ne simplifie que des facteurs, comme dans $\\frac{a \\times b}{a} = b$.",
        "$$\\frac{a+b}{a} = \\frac{a}{a} + \\frac{b}{a} = 1 + \\frac{b}{a}$$");
      reussir();
      return;
    }
    const couvert = t * a, reste = ab - couvert;
    lecture(`$t = ${fk(t)}$ : les tuiles couvrent $${fk(t)} \\times ${fk(a)} = ${fk(couvert)}$. ${Math.abs(reste) < 1e-9 ? "" : reste > 0 ? `Il manque encore $${fk(reste)}$ pour arriver au bout de $a + b$.` : `Tu dépasses $a + b$ de $${fk(-reste)}$.`}`);
  }

  if (libre) {
    cadre.legende([{ texte: "La barre $a + b$", type: "juste" }, { texte: "Tuiles de longueur $a$", type: "juste" }]);
    curseur(cadre.controles, { label: "$a$", min: 1, max: 6, pas: 0.5, valeur: st.a, onInput: (v) => { st.a = v; maj(); } });
    curseur(cadre.controles, { label: "$b$", min: 0, max: 12, pas: 0.5, valeur: st.b, onInput: (v) => { st.b = v; maj(); } });
  } else {
    cadre.legende([{ texte: "Ta réponse : $6$ fois $a$", type: "faux" }, { texte: "La barre $a + b$", type: "juste" }, { texte: "Tes tuiles", type: "ref" }]);
    ct = curseur(cadre.controles, { label: "Nombre de tuiles $t$", min: 0, max: 6.5, pas: 0.1, valeur: st.t, onInput: (v) => fixerT(v, true) });
    cadre.message(html(`Avec ta simplification, $\\frac{2+6}{2}$ vaudrait $6$. Mais $6$ fois $a = 2$, ça fait **12** : on dépasse $a + b = 8$ de **4**. Ta réponse ne mesure pas la bonne chose.`), "consequence");
    onEtat("observation");
  }
  if (!libre) brancherPoignee();
  maj();
}
