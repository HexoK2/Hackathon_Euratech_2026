// Visualisations de L1, deuxième série : dérivée comme limite des sécantes, injective/surjective sur un diagramme
// à flèches, produit de complexes (modules et arguments), multiplicité d'une racine, partie entière, convexité.
import { COUL, cadreVisu, creerRepere, curseur, bouton, largeurScene, nombre, svgEl } from "./commun.js";

const CAS = {
  secante: { titre: "La dérivée, limite des sécantes", notion: "derivabilite" },
  applications: { titre: "Injective, surjective : regarde les flèches", notion: "applications" },
  produit: { titre: "Multiplier deux complexes : tourner et étirer", notion: "complexes-expo" },
  multiplicite: { titre: "Ce que la multiplicité fait à la courbe", notion: "racines-poly" },
  "partie-entiere": { titre: "La partie entière, un escalier", notion: "partie-entiere" },
  convexite: { titre: "Convexe : la corde passe au-dessus", notion: "convexite" },
};
export const meta = { id: "l1b", titre: "Notions de L1 (suite)", cas: CAS };

const AMBRE = "#d39b00";
const v = (x, d = 3) => nombre(x, d).replace(",", "{,}");
const hauteurPour = (W) => Math.round(W * (W < 520 ? 0.85 : 0.56));

export function monter(el, { cas = "secante" } = {}) {
  const f = { secante, applications, produit, multiplicite, "partie-entiere": partieEntiere, convexite }[cas] || secante;
  const cadre = cadreVisu(el, { titre: CAS[cas]?.titre || "" });
  const W = largeurScene(el), H = hauteurPour(W);
  const arret = f(cadre, W, H) || (() => {});
  return { detruire() { arret(); el.innerHTML = ""; } };
}

// ------------------------------------------------------------------ sécantes -> tangente
function secante(cadre, W, H) {
  const FS = {
    carre: { lib: "$x^2$ en 1", f: (x) => x * x, a: 1, b: [-1.2, 3.2, -1, 6], hmin: -1.5, msg: (h, t) => String.raw`Le taux $\frac{f(1+h)-f(1)}{h}=2+h$ vaut $${v(t)}$. Quand $h\to0$, des deux côtés, il tend vers $2$ : $f$ est dérivable en 1 et $f'(1)=2$. La sécante devient la tangente.` },
    abs: { lib: "$|x|$ en 0", f: (x) => Math.abs(x), a: 0, b: [-2.2, 2.2, -0.8, 2.4], hmin: -1.5, msg: (h, t) => String.raw`Le taux $\frac{|h|}{h}$ vaut $${h > 0 ? 1 : -1}$ : ${h > 0 ? "$1$ pour tout $h>0$" : "$-1$ pour tout $h\lt 0$"}. Les limites à droite ($1$) et à gauche ($-1$) sont différentes : $|x|$ n'est PAS dérivable en 0, la courbe a un point anguleux. Déplace $h$ de l'autre côté de 0.` },
    racine: { lib: "$\\sqrt{x}$ en 0", f: (x) => Math.sqrt(Math.max(0, x)), a: 0, b: [-0.3, 2.2, -0.3, 1.6], hmin: 0.005, msg: (h, t) => String.raw`Le taux $\frac{\sqrt h}{h}=\frac1{\sqrt h}$ vaut $${v(t, 1)}$ et tend vers $+\infty$ quand $h\to0^+$ : $\sqrt{\ }$ n'est pas dérivable en 0. La sécante se redresse jusqu'à la verticale : tangente verticale.` },
  };
  let cle = "carre", h = 1;
  const zone = document.createElement("div"); cadre.scene.appendChild(zone);
  const choix = document.createElement("div"); choix.className = "visu-choix"; cadre.controles.appendChild(choix);
  const cH = curseur(cadre.controles, { label: "$h$", min: -1.5, max: 1.5, pas: 0.005, valeur: h, onInput: (x) => { h = x; dessiner(); } });
  let rep, sec, M, A, ligne;
  function construire() {
    zone.innerHTML = "";
    const F = FS[cle], [x1, x2, y1, y2] = F.b;
    rep = creerRepere(zone, { xmin: x1, xmax: x2, ymin: y1, ymax: y2, largeur: W, hauteur: H });
    rep.courbe(F.f, { de: cle === "racine" ? 0 : null, couleur: COUL.p });
    sec = rep.droite(0, 0, 0, { couleur: AMBRE, epaisseur: 2.5 });
    ligne = rep.segment(0, 0, 0, 0, { couleur: COUL.mute, epaisseur: 1.5, tirets: "4 4" });
    A = rep.point(F.a, F.f(F.a), { couleur: COUL.ink, rayon: 6 });
    M = rep.point(0, 0, { couleur: AMBRE, rayon: 6 });
    cH.input.min = F.hmin;
  }
  function dessiner() {
    const F = FS[cle];
    if (Math.abs(h) < 0.005) h = h < 0 && F.hmin < 0 ? -0.005 : 0.005;
    if (h < F.hmin) h = F.hmin;
    const xa = F.a, ya = F.f(xa), xm = xa + h, ym = F.f(xm), t = (ym - ya) / h;
    sec.majDroite(Math.max(-60, Math.min(60, t)), xa, ya);
    M.maj(xm, ym); ligne.maj(xm, ya, xm, ym);
    cadre.message(String.raw`$h=${v(h)}$. ${F.msg(h, t)}`);
  }
  for (const [k, F] of Object.entries(FS)) bouton(choix, F.lib, () => { cle = k; h = k === "racine" ? 1 : 1; cH.fixer(h); construire(); dessiner(); });
  construire(); dessiner();
}

// ------------------------------------------------------------------ injective / surjective
function applications(cadre, W, H) {
  cadre.consigne("Clique sur un élément de gauche pour changer son image. Essaie de rendre f injective, puis surjective.");
  const CONFIGS = { "3→4": [3, 4], "4→4": [4, 4], "4→3": [4, 3] };
  let [nE, nF] = CONFIGS["4→4"];
  let img = [0, 1, 1, 3];
  const choix = document.createElement("div"); choix.className = "visu-choix"; cadre.controles.appendChild(choix);
  const hh = Math.max(300, Math.round(H * 0.8));
  const svg = svgEl("svg", { viewBox: `0 0 640 ${hh}`, class: "visu-svg", role: "img", "aria-label": "Diagramme à flèches de f" }, cadre.scene);
  const NOMS_F = ["a", "b", "c", "d"];
  function dessiner() {
    svg.innerHTML = "";
    const defs = svgEl("defs", {}, svg);
    const m = svgEl("marker", { id: "fl-app", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, orient: "auto-start-reverse" }, defs);
    svgEl("path", { d: "M0 0L10 5L0 10z", fill: COUL.ink }, m);
    const yE = (i) => 50 + (i + 0.5) * (hh - 80) / nE, yF = (j) => 50 + (j + 0.5) * (hh - 80) / nF;
    for (const [x, n, lib] of [[170, nE, "E"], [470, nF, "F"]]) {
      svgEl("ellipse", { cx: x, cy: hh / 2 + 10, rx: 70, ry: (hh - 70) / 2, fill: COUL.fond, stroke: COUL.ink, "stroke-width": 2 }, svg);
      const t = svgEl("text", { x, y: 30, "text-anchor": "middle", "font-size": 18, "font-weight": 800, fill: COUL.ink }, svg); t.textContent = lib;
    }
    const compte = Array(nF).fill(0); img.slice(0, nE).forEach((j) => compte[j]++);
    for (let i = 0; i < nE; i++) {
      const j = img[i], col = compte[j] > 1 ? AMBRE : COUL.p;
      svgEl("path", { d: `M${190} ${yE(i)} C ${320} ${yE(i)}, ${320} ${yF(j)}, ${448} ${yF(j)}`, fill: "none", stroke: col, "stroke-width": 3, "marker-end": "url(#fl-app)" }, svg);
    }
    for (let i = 0; i < nE; i++) {
      const g = svgEl("g", { class: "visu-poignee", tabindex: 0, role: "button", "aria-label": `Changer l'image de ${i + 1}` }, svg);
      svgEl("circle", { cx: 170, cy: yE(i), r: 18, fill: "#fff", stroke: COUL.p, "stroke-width": 3 }, g);
      const t = svgEl("text", { x: 170, y: yE(i) + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: COUL.ink }, g); t.textContent = String(i + 1);
      const changer = () => { img[i] = (img[i] + 1) % nF; dessiner(); };
      g.addEventListener("click", changer);
      g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); changer(); } });
    }
    for (let j = 0; j < nF; j++) {
      svgEl("circle", { cx: 470, cy: yF(j), r: 18, fill: compte[j] ? COUL.pS : "#fff", stroke: compte[j] ? COUL.ink : AMBRE, "stroke-width": compte[j] ? 2 : 3, "stroke-dasharray": compte[j] ? null : "5 4" }, svg);
      const t = svgEl("text", { x: 470, y: yF(j) + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: COUL.ink }, svg); t.textContent = NOMS_F[j];
    }
    const doublon = compte.findIndex((c) => c > 1);
    const oublie = compte.findIndex((c) => c === 0);
    const inj = doublon < 0, surj = oublie < 0;
    const ant = doublon >= 0 ? img.slice(0, nE).map((j, i) => j === doublon ? i + 1 : null).filter(Boolean) : [];
    cadre.message([
      inj ? "<b>Injective</b> : deux éléments différents ont toujours des images différentes." : `<b>Pas injective</b> : $f(${ant[0]})=f(${ant[1]})=${NOMS_F[doublon]}$ avec $${ant[0]}\\neq${ant[1]}$ (flèches orange).`,
      surj ? "<b>Surjective</b> : chaque élément de F est atteint au moins une fois." : `<b>Pas surjective</b> : $${NOMS_F[oublie]}$ n'a aucun antécédent (cercle en pointillés).`,
      inj && surj ? "Donc <b>bijective</b> : chaque élément de F a exactement un antécédent." : "",
      nE > nF ? "Ici $|E|>|F|$ : impossible d'être injective, il y a forcément deux flèches vers le même élément (principe des tiroirs)." : nE < nF ? "Ici $|E|<|F|$ : impossible d'être surjective, il n'y a pas assez de flèches." : "",
    ].filter(Boolean).join("<br>"));
  }
  for (const [k, [a, b]] of Object.entries(CONFIGS)) bouton(choix, `$|E|=${a}$, $|F|=${b}$`, () => { nE = a; nF = b; img = Array.from({ length: a }, (_, i) => Math.min(i, b - 1)); dessiner(); });
  dessiner();
}

// ------------------------------------------------------------------ produit de complexes
function produit(cadre, W, H) {
  cadre.consigne(String.raw`Déplace $z$ et $w$. Le produit $zw$ a pour module $|z|\,|w|$ et pour argument $\arg z+\arg w$.`);
  const rep = creerRepere(cadre.scene, { xmin: -4.5, xmax: 4.5, ymin: -3.2, ymax: 3.2, largeur: W, hauteur: H, pasX: 1, pasY: 1 });
  svgEl("circle", { cx: rep.X(0), cy: rep.Y(0), r: Math.abs(rep.X(1) - rep.X(0)), fill: "none", stroke: COUL.grille, "stroke-width": 2 }, rep.calques.aires);
  const vz = rep.segment(0, 0, 0, 0, { couleur: COUL.p, epaisseur: 3 });
  const vw = rep.segment(0, 0, 0, 0, { couleur: COUL.ink, epaisseur: 3 });
  const vp = rep.segment(0, 0, 0, 0, { couleur: AMBRE, epaisseur: 4 });
  const P = rep.point(0, 0, { couleur: AMBRE, rayon: 7 });
  const tz = rep.texte(0, 0, "z", { gras: true, couleur: COUL.p, dx: 10, dy: -10 });
  const tw = rep.texte(0, 0, "w", { gras: true, dx: 10, dy: -10 });
  const tp = rep.texte(0, 0, "zw", { gras: true, couleur: AMBRE, dx: 10, dy: -10 });
  let z = { x: 1.6, y: 0.8 }, w = { x: 0.9, y: 0.9 };
  const borne = (p) => ({ x: Math.max(-4.3, Math.min(4.3, p.x)), y: Math.max(-3, Math.min(3, p.y)) });
  const deg = (a) => Math.round((a * 180) / Math.PI);
  const maj = () => {
    const px = z.x * w.x - z.y * w.y, py = z.x * w.y + z.y * w.x;
    vz.maj(0, 0, z.x, z.y); vw.maj(0, 0, w.x, w.y); vp.maj(0, 0, px, py); P.maj(px, py);
    tz.maj(z.x, z.y); tw.maj(w.x, w.y); tp.maj(px, py);
    const rz = Math.hypot(z.x, z.y), rw = Math.hypot(w.x, w.y), az = Math.atan2(z.y, z.x), aw = Math.atan2(w.y, w.x), ap = Math.atan2(py, px);
    const hors = Math.abs(px) > 4.5 || Math.abs(py) > 3.2;
    cadre.message(String.raw`$|z|\approx${v(rz, 2)}$, $\arg z\approx${deg(az)}°$ ; $|w|\approx${v(rw, 2)}$, $\arg w\approx${deg(aw)}°$.<br>$|zw|\approx${v(rz * rw, 2)}=|z|\times|w|$ et $\arg(zw)\approx${deg(ap)}°$, soit $${deg(az)}°+${deg(aw)}°$ ${Math.abs(deg(az) + deg(aw) - deg(ap)) > 1 ? "à $360°$ près" : ""}. Multiplier par $w$, c'est tourner de $\arg w$ et étirer de $|w|$.${rw > 0.97 && rw < 1.03 ? " Ici $|w|\\approx1$ : une rotation pure." : ""}${hors ? " (Le produit sort du cadre : rapproche $z$ ou $w$ de l'origine.)" : ""}`);
  };
  rep.point(z.x, z.y, { deplacable: true, couleur: COUL.p, contrainte: (x, y) => borne({ x, y }), onDeplace: (p) => { z = p; maj(); }, label: "Point z" });
  rep.point(w.x, w.y, { deplacable: true, couleur: COUL.ink, contrainte: (x, y) => borne({ x, y }), onDeplace: (p) => { w = p; maj(); }, label: "Point w" });
  maj();
}

// ------------------------------------------------------------------ multiplicité
function multiplicite(cadre, W, H) {
  cadre.consigne(String.raw`$P(x)=(x-1)^m(x+2)$. Change la multiplicité $m$ de la racine 1 et regarde la courbe près de $x=1$.`);
  const rep = creerRepere(cadre.scene, { xmin: -2.6, xmax: 2.4, ymin: -3, ymax: 3, largeur: W, hauteur: H, pasX: 1, pasY: 1 });
  const k = 0.5;
  const c = rep.courbe((x) => k * (x - 1) * (x + 2), { couleur: COUL.p });
  rep.point(1, 0, { couleur: AMBRE, rayon: 7 }); rep.point(-2, 0, { couleur: COUL.ink, rayon: 5 });
  rep.texte(1, 0, "1", { gras: true, dy: 22, ancre: "middle" });
  const maj = (m) => {
    c.maj((x) => k * (x - 1) ** m * (x + 2));
    const derivees = m === 1 ? "$P(1)=0$ mais $P'(1)\\neq0$" : m === 2 ? "$P(1)=P'(1)=0$ et $P''(1)\\neq0$" : m === 3 ? "$P(1)=P'(1)=P''(1)=0$ et $P'''(1)\\neq0$" : "$P$ et ses trois premières dérivées s'annulent en 1, pas $P^{(4)}$";
    cadre.message(String.raw`$m=${m}$ : ${derivees}. ${m % 2 ? `$(x-1)^{${m}}$ change de signe en 1 : la courbe TRAVERSE l'axe${m > 1 ? ", mais à plat (tangente horizontale), comme $x^3$" : ""}.` : `$(x-1)^{${m}}\\geq0$ ne change pas de signe : la courbe TOUCHE l'axe et repart du même côté, comme $x^2$.`} Plus $m$ est grand, plus la courbe est plate près de 1.`);
  };
  curseur(cadre.controles, { label: "multiplicité $m$", min: 1, max: 4, pas: 1, valeur: 1, format: (x) => String(x), onInput: maj });
  maj(1);
}

// ------------------------------------------------------------------ partie entière
function partieEntiere(cadre, W, H) {
  cadre.consigne(String.raw`Déplace $x$ sur l'axe. $E(x)$ est le plus grand entier $\leq x$, et toujours $x-1<E(x)\leq x$.`);
  const rep = creerRepere(cadre.scene, { xmin: -3.6, xmax: 3.6, ymin: -4.2, ymax: 3.6, largeur: W, hauteur: H, pasX: 1, pasY: 1 });
  rep.courbe((x) => x, { couleur: COUL.mute, epaisseur: 1.5, tirets: "6 5" });
  rep.courbe((x) => x - 1, { couleur: COUL.mute, epaisseur: 1.5, tirets: "2 5" });
  rep.texte(3.4, 3.4, "y = x", { ancre: "end", couleur: COUL.mute, dy: 14 });
  rep.texte(3.4, 2.4, "y = x − 1", { ancre: "end", couleur: COUL.mute, dy: 18 });
  for (let n = -4; n <= 3; n++) {
    rep.segment(n, n, n + 1, n, { couleur: COUL.p, epaisseur: 3.5 });
    rep.point(n, n, { couleur: COUL.p, rayon: 5 });
    const o = rep.point(n + 1, n, { couleur: "#fff", rayon: 5 });
    o.querySelector("circle").setAttribute("stroke", COUL.p);
  }
  const vert = rep.segment(0, 0, 0, 0, { couleur: AMBRE, epaisseur: 2.5, tirets: "4 4" });
  const P = rep.point(0, 0, { couleur: AMBRE, rayon: 7 });
  const maj = ({ x }) => {
    const n = Math.floor(x + 1e-9);
    vert.maj(x, 0, x, n); P.maj(x, n);
    cadre.message(String.raw`$x=${v(x, 2)}$ : $${n}\leq x\lt ${n + 1}$, donc $E(x)=${n}$.${x < 0 && Math.abs(x - n) > 0.01 ? String.raw` Attention, pour un négatif on ne « coupe pas la virgule » : $E(${v(x, 2)})=${n}$, pas $${n + 1}$.` : ""}${Math.abs(x - n) < 0.01 ? " $x$ est un entier : $E(x)=x$, le point plein appartient à la marche." : ""} Le point orange est toujours entre les deux droites pointillées : $x-1\lt E(x)\leq x$.`);
  };
  rep.point(-1.4, 0, { deplacable: true, couleur: AMBRE, contrainte: (x) => { const xx = Math.max(-3.5, Math.min(3.5, x)); return { x: Math.abs(xx - Math.round(xx)) < 0.04 ? Math.round(xx) : xx, y: 0 }; }, onDeplace: maj, label: "Valeur de x", pasClavier: 0.1 });
  maj({ x: -1.4 });
}

// ------------------------------------------------------------------ convexité
function convexite(cadre, W, H) {
  cadre.consigne(String.raw`$f(x)=\frac{x^3}{3}-x$, $f''(x)=2x$. Déplace $A$ et $B$ sur la courbe : la corde $[AB]$ est-elle au-dessus ?`);
  const f = (x) => x ** 3 / 3 - x;
  const rep = creerRepere(cadre.scene, { xmin: -3, xmax: 3, ymin: -3, ymax: 3, largeur: W, hauteur: H, pasX: 1, pasY: 1 });
  const zc = svgEl("rect", { x: rep.X(0), y: rep.Y(3), width: rep.X(3) - rep.X(0), height: rep.Y(-3) - rep.Y(3), fill: COUL.p, opacity: 0.07 }, rep.calques.aires);
  rep.texte(1.5, -2.7, "f'' > 0 : convexe", { ancre: "middle", couleur: COUL.p, gras: true });
  rep.texte(-1.5, 2.6, "f'' < 0 : concave", { ancre: "middle", couleur: COUL.mute, gras: true });
  rep.courbe(f, { couleur: COUL.p });
  rep.point(0, 0, { couleur: COUL.ink, rayon: 5 }); rep.texte(0, 0, "inflexion", { dx: 10, dy: 30 });
  const corde = rep.segment(0, 0, 0, 0, { couleur: AMBRE, epaisseur: 3 });
  let a = 0.4, b = 2.2;
  const surCourbe = (x) => { const xx = Math.max(-2.4, Math.min(2.4, x)); return { x: xx, y: f(xx) }; };
  const maj = () => {
    corde.maj(a, f(a), b, f(b));
    const lo = Math.min(a, b), hi = Math.max(a, b);
    let dessus = true, dessous = true;
    for (let i = 1; i < 50; i++) { const t = lo + (hi - lo) * i / 50; const yc = f(lo) + (f(hi) - f(lo)) * (t - lo) / (hi - lo); if (yc < f(t) - 1e-9) dessus = false; if (yc > f(t) + 1e-9) dessous = false; }
    cadre.message(hi - lo < 0.05 ? "Écarte les deux points." : dessus ? String.raw`Sur $[${v(lo, 2)}\,;${v(hi, 2)}]$, la corde est AU-DESSUS de la courbe : $f$ y est convexe ($f''\geq0$ sur cet intervalle). C'est la définition : $f(ta+(1-t)b)\leq tf(a)+(1-t)f(b)$.` : dessous ? String.raw`Sur $[${v(lo, 2)}\,;${v(hi, 2)}]$, la corde est EN DESSOUS : $f$ y est concave ($f''\leq0$).` : String.raw`La corde croise la courbe : $[${v(lo, 2)}\,;${v(hi, 2)}]$ contient le point d'inflexion 0, où $f''$ change de signe. $f$ n'est ni convexe ni concave sur cet intervalle.`);
  };
  rep.point(a, f(a), { deplacable: true, couleur: AMBRE, contrainte: (x) => surCourbe(x), onDeplace: (p) => { a = p.x; maj(); }, label: "Point A" });
  rep.point(b, f(b), { deplacable: true, couleur: AMBRE, contrainte: (x) => surCourbe(x), onDeplace: (p) => { b = p.x; maj(); }, label: "Point B" });
  maj();
  return () => zc.remove();
}
