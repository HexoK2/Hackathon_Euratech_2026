// Visualisations des notions de L1 (mode exploration) : borne supérieure et ε, suites récurrentes en escalier,
// suites adjacentes, asymptotes, théorème de la bijection et dichotomie, arcsin(sin θ), racines n-ièmes.
import { COUL, cadreVisu, creerRepere, curseur, bouton, largeurScene, nombre, svgEl } from "./commun.js";

const CAS = {
  sup: { titre: "Borne supérieure : le jeu du ε", notion: "bornes" },
  escalier: { titre: "Suite récurrente en escalier", notion: "suites-recurrentes" },
  adjacentes: { titre: "Deux suites qui se resserrent", notion: "suites-theoremes" },
  asymptote: { titre: "Asymptote oblique et verticale", notion: "limites-fonctions" },
  bijection: { titre: "Une seule solution, trouvée par dichotomie", notion: "bijection" },
  arc: { titre: "Pourquoi arcsin(sin θ) n'est pas toujours θ", notion: "fonctions-arc" },
  racines: { titre: "Les racines n-ièmes sur un cercle", notion: "complexes-equations" },
};
export const meta = { id: "l1", titre: "Notions de L1", cas: CAS };

const AMBRE = "#d39b00";
const n2 = (x, d = 3) => nombre(x, d);
const hauteurPour = (W) => Math.round(W * (W < 520 ? 0.85 : 0.56));

export function monter(el, { cas = "sup" } = {}) {
  const f = { sup, escalier, adjacentes, asymptote, bijection, arc, racines }[cas] || sup;
  const cadre = cadreVisu(el, { titre: CAS[cas]?.titre || "" });
  const W = largeurScene(el), H = hauteurPour(W);
  const arret = f(cadre, W, H) || (() => {});
  return { detruire() { arret(); el.innerHTML = ""; } };
}

function rect(rep, x1, x2, y1, y2, couleur, opacite = 0.18) {
  const r = svgEl("rect", { fill: couleur, opacity: opacite }, rep.calques.aires);
  const maj = (a, b, c, d) => { r.setAttribute("x", rep.X(Math.min(a, b))); r.setAttribute("width", Math.abs(rep.X(b) - rep.X(a))); r.setAttribute("y", rep.Y(Math.max(c, d))); r.setAttribute("height", Math.abs(rep.Y(d) - rep.Y(c))); };
  maj(x1, x2, y1, y2); r.maj = maj; return r;
}

// ------------------------------------------------------------------ borne supérieure
function sup(cadre, W, H) {
  cadre.consigne(String.raw`$A=\left\{2-\frac{1}{n+1},\ n\in\mathbb{N}\right\}$. Choisis $\varepsilon$ : il y a toujours un élément de $A$ au-dessus de $2-\varepsilon$.`);
  const rep = creerRepere(cadre.scene, { xmin: 0.9, xmax: 2.1, ymin: -1, ymax: 1, largeur: W, hauteur: Math.round(H * 0.5), grille: false, pasX: 0.1, pasY: 5 });
  const bande = rect(rep, 1.8, 2, -0.6, 0.6, COUL.p, 0.15);
  rep.segment(2, -0.8, 2, 0.8, { couleur: COUL.ink, epaisseur: 2, tirets: "6 5" });
  rep.texte(2, 0.85, "2 = sup A", { ancre: "middle", gras: true, dy: -4 });
  const pts = [];
  for (let n = 0; n <= 80; n++) pts.push(rep.point(2 - 1 / (n + 1), 0, { couleur: "#b9b4d6", rayon: n < 10 ? 5 : 3 }));
  const lib = rep.texte(1.8, -0.75, "", { ancre: "middle", couleur: COUL.p, gras: true });
  const maj = (eps) => {
    const n = Math.floor(1 / eps); // premier n avec 1/(n+1) < ε
    bande.maj(2 - eps, 2, -0.6, 0.6);
    lib.maj(Math.max(0.95, 2 - eps), -0.75, "2 − ε");
    pts.forEach((p, k) => p.couleur(k === n ? COUL.p : k > n ? "#8c84c9" : "#b9b4d6"));
    const a = 2 - 1 / (n + 1);
    cadre.message(String.raw`Pour $\varepsilon=${n2(eps, 3).replace(",", "{,}")}$ : dès $n=${n}$, l'élément $2-\frac{1}{${n + 1}}\approx${n2(a, 4).replace(",", "{,}")}$ dépasse $2-\varepsilon$. Donc $2-\varepsilon$ n'est pas un majorant, quel que soit $\varepsilon>0$ : 2 est le plus petit majorant. Mais aucun point n'est sur 2 : la borne n'est pas atteinte, pas de maximum.`);
  };
  curseur(cadre.controles, { label: String.raw`$\varepsilon$`, min: 0.012, max: 0.5, pas: 0.002, valeur: 0.1, format: (v) => nombre(v, 3), onInput: maj });
  maj(0.1);
}

// ------------------------------------------------------------------ suite récurrente en escalier
function escalier(cadre, W, H) {
  const FS = {
    racine: { lib: String.raw`$f(x)=\sqrt{x+6}$`, f: (x) => Math.sqrt(x + 6), b: [-0.5, 8.5, -0.5, 6], u0: 1, umax: 8, msg: (u) => String.raw`Les marches convergent vers le point fixe $\ell=3$ (solution de $\ell=\sqrt{\ell+6}$), que $u_0$ soit au-dessus ou en dessous.` },
    homographique: { lib: String.raw`$f(x)=\frac{x+1}{x+2}$`, f: (x) => (x + 1) / (x + 2), b: [-0.1, 1.6, -0.1, 1.1], u0: 0, umax: 1.5, msg: () => String.raw`Convergence très rapide vers $\ell=\frac{\sqrt5-1}{2}\approx0{,}618$ : $|f'|\leq\frac14$ près de $\ell$, l'écart est divisé par 4 au moins à chaque étape.` },
    carre: { lib: String.raw`$f(x)=x^2$`, f: (x) => x * x, b: [-0.2, 2.2, -0.2, 3.2], u0: 0.9, umax: 1.4, msg: (u) => u < 1 ? String.raw`Avec $u_0<1$, la suite tend vers 0. Le point fixe $1$ n'attire pas : il faut prouver la convergence avant de résoudre $\ell=f(\ell)$.` : u === 1 ? "La suite est constante, égale à 1." : String.raw`Avec $u_0>1$, la suite part vers $+\infty$ alors que $f$ a deux points fixes (0 et 1) : un point fixe ne garantit rien.` },
  };
  let cle = "racine", u0 = FS[cle].u0, nb = 8;
  const zone = document.createElement("div"); cadre.scene.appendChild(zone);
  let rep, courbe, chemin, pts = [];
  const boutons = document.createElement("div"); boutons.className = "visu-choix"; cadre.controles.appendChild(boutons);
  const cU = curseur(cadre.controles, { label: "$u_0$", min: 0, max: 8, pas: 0.05, valeur: u0, onInput: (v) => { u0 = v; dessiner(); } });
  curseur(cadre.controles, { label: "nombre de termes", min: 1, max: 15, pas: 1, valeur: nb, format: (v) => String(v), onInput: (v) => { nb = v; dessiner(); } });
  for (const [k, F] of Object.entries(FS)) bouton(boutons, F.lib, () => { cle = k; u0 = F.u0; cU.input.max = F.umax; cU.fixer(u0); construire(); dessiner(); });
  function construire() {
    zone.innerHTML = "";
    const [a, b, c, d] = FS[cle].b;
    rep = creerRepere(zone, { xmin: a, xmax: b, ymin: c, ymax: d, largeur: W, hauteur: H });
    rep.courbe((x) => x, { couleur: COUL.ink, epaisseur: 1.5, tirets: "5 5" });
    courbe = rep.courbe(FS[cle].f, { couleur: COUL.p, epaisseur: 3 });
    chemin = svgEl("path", { fill: "none", stroke: COUL.sun, "stroke-width": 2.5 }, rep.calques.haut);
    chemin.style.stroke = "#d39b00";
  }
  function dessiner() {
    const F = FS[cle];
    let u = u0, d = `M${rep.X(u)} ${rep.Y(0)}`; const vals = [u];
    for (let i = 0; i < nb; i++) {
      const v = F.f(u); if (!Number.isFinite(v) || Math.abs(v) > 1e6) break;
      d += `L${rep.X(u)} ${rep.Y(Math.min(v, rep.bornes.ymax * 3))}L${rep.X(Math.min(v, rep.bornes.xmax * 3))} ${rep.Y(Math.min(v, rep.bornes.ymax * 3))}`;
      u = v; vals.push(u);
    }
    chemin.setAttribute("d", d);
    pts.forEach((p) => p.retirer()); pts = vals.slice(0, 6).map((v) => rep.point(v, 0, { couleur: COUL.p, rayon: 4 }));
    cadre.message(`${F.msg(u0)}<br><span class="petit">${vals.slice(0, 7).map((v, i) => `$u_{${i}}\\approx${n2(v, 3).replace(",", "{,}")}$`).join(" · ")}</span>`);
  }
  cU.input.max = FS[cle].umax;
  construire(); dessiner();
}

// ------------------------------------------------------------------ suites adjacentes
function adjacentes(cadre, W, H) {
  cadre.consigne(String.raw`$u_n=\sum_{k=1}^n\frac1{k^2}$ croît, $v_n=u_n+\frac1n$ décroît, et $v_n-u_n=\frac1n\to0$.`);
  const L = Math.PI ** 2 / 6;
  const rep = creerRepere(cadre.scene, { xmin: 0, xmax: 31, ymin: 0.9, ymax: 2.1, largeur: W, hauteur: H, pasY: 0.1 });
  rep.segment(0, L, 31, L, { couleur: COUL.ink, epaisseur: 1.5, tirets: "6 5" });
  rep.texte(30.5, L, "ℓ = π²/6", { ancre: "end", dy: -8, gras: true });
  const U = [], V = [];
  let s = 0;
  for (let n = 1; n <= 30; n++) { s += 1 / (n * n); U.push(rep.point(n, s, { couleur: COUL.p, rayon: 4 })); V.push(rep.point(n, s + 1 / n, { couleur: COUL.ink, rayon: 4 })); }
  const barre = rep.segment(1, 1, 1, 2, { couleur: AMBRE, epaisseur: 3 });
  cadre.legende([{ texte: "$u_n$ (croissante)", type: "juste" }, { texte: "$v_n$ (décroissante)", type: "ref" }]);
  const maj = (n) => {
    let u = 0; for (let k = 1; k <= n; k++) u += 1 / (k * k);
    U.forEach((p, i) => p.style.opacity = i < n ? 1 : 0.15); V.forEach((p, i) => p.style.opacity = i < n ? 1 : 0.15);
    barre.maj(n, u, n, u + 1 / n);
    cadre.message(String.raw`$n=${n}$ : $${n2(u, 4).replace(",", "{,}")}\leq\ell\leq${n2(u + 1 / n, 4).replace(",", "{,}")}$. L'écart (en orange) vaut $\frac1{${n}}$ : les deux suites enferment $\ell$ dans un intervalle qui rétrécit. C'est exactement ce que garantit le théorème des suites adjacentes.`);
  };
  curseur(cadre.controles, { label: "$n$", min: 1, max: 30, pas: 1, valeur: 4, format: (v) => String(v), onInput: maj });
  maj(4);
}

// ------------------------------------------------------------------ asymptotes
function asymptote(cadre, W, H) {
  cadre.consigne(String.raw`$f(x)=\frac{x^2-3x+3}{x-2}=x-1+\frac1{x-2}$. Déplace le point sur la courbe.`);
  const f = (x) => (x * x - 3 * x + 3) / (x - 2);
  const rep = creerRepere(cadre.scene, { xmin: -6, xmax: 10, ymin: -9, ymax: 11, largeur: W, hauteur: H });
  rep.courbe((x) => x - 1, { couleur: COUL.ink, epaisseur: 1.5, tirets: "6 5" });
  rep.segment(2, -9, 2, 11, { couleur: COUL.ink, epaisseur: 1.5, tirets: "6 5" });
  rep.texte(9.5, 8.5, "y = x − 1", { ancre: "end", dy: -10 });
  rep.texte(2, 10.3, "x = 2", { dx: 6 });
  rep.courbe(f, { de: -6, a: 1.995, couleur: COUL.p }); rep.courbe(f, { de: 2.005, a: 10, couleur: COUL.p });
  const ecart = rep.segment(0, 0, 0, 0, { couleur: AMBRE, epaisseur: 3 });
  const proj = (x) => { if (Math.abs(x - 2) < 0.08) x = x < 2 ? 1.92 : 2.08; return { x, y: f(x) }; };
  const maj = ({ x, y }) => {
    ecart.maj(x, x - 1, x, y);
    const g = 1 / (x - 2);
    cadre.message(String.raw`En $x=${n2(x, 2).replace(",", "{,}")}$ : écart entre la courbe et la droite $=\frac{1}{x-2}\approx${n2(g, 3).replace(",", "{,}")}$. ${Math.abs(x - 2) < 0.6 ? String.raw`Près de 2, l'écart explose : limite $${x < 2 ? "-\\infty" : "+\\infty"}$ ${x < 2 ? "à gauche" : "à droite"}, asymptote verticale $x=2$.` : String.raw`Plus $|x|$ est grand, plus l'écart tend vers 0 : la droite $y=x-1$ est asymptote oblique. Courbe ${x > 2 ? "au-dessus" : "en dessous"} de la droite car $\frac1{x-2}${x > 2 ? ">" : "<"}0$.`}`);
  };
  const p = rep.point(6, f(6), { deplacable: true, contrainte: (x) => proj(Math.max(-5.9, Math.min(9.9, x))), onDeplace: maj, label: "Point sur la courbe" });
  maj(p.pos());
}

// ------------------------------------------------------------------ bijection et dichotomie
function bijection(cadre, W, H) {
  cadre.consigne(String.raw`$f(x)=\frac{e^x-1}{x}$ est continue et strictement croissante sur $]0\,;+\infty[$, de limite 1 en $0^+$. Choisis $k>1$ : l'équation $f(x)=k$ a une seule solution.`);
  const f = (x) => (Math.exp(x) - 1) / x;
  const rep = creerRepere(cadre.scene, { xmin: -0.2, xmax: 3.2, ymin: 0, ymax: 7, largeur: W, hauteur: H });
  rep.courbe(f, { de: 0.001, a: 3.2, couleur: COUL.p });
  rep.point(0, 1, { couleur: "#fff", rayon: 4 });
  const hk = rep.segment(0, 2, 3.2, 2, { couleur: COUL.ink, epaisseur: 1.5, tirets: "6 5" });
  const zoneAB = rect(rep, 0, 3, 0, 7, COUL.sun, 0.25);
  const pa = rep.point(1, 2, { couleur: AMBRE, rayon: 5 });
  let k = 2, etapes = 0;
  const resoudre = (k) => { let a = 1e-6, b = 3.2; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) < k) a = m; else b = m; } return (a + b) / 2; };
  const maj = () => {
    hk.maj(0, k, 3.2, k);
    const al = resoudre(k);
    let a = 0, b = 3;
    const lignes = [];
    for (let i = 0; i < etapes; i++) { const m = (a + b) / 2; const fm = f(m); lignes.push(`$f(${n2(m, 4).replace(",", "{,}")})\\approx${n2(fm, 3).replace(",", "{,}")}$ ${fm < k ? "&lt;" : "&gt;"} $k$ : on garde $[${n2(fm < k ? m : a, 4).replace(",", "{,}")}\\,;${n2(fm < k ? b : m, 4).replace(",", "{,}")}]$`); if (fm < k) a = m; else b = m; }
    if (etapes) zoneAB.maj(a, b, 0, 7); else zoneAB.maj(0, 0, 0, 0);
    pa.maj(al, k);
    cadre.message(`Solution unique $\\alpha\\approx${n2(al, 4).replace(",", "{,}")}$. ${etapes ? `Dichotomie, ${etapes} étape${etapes > 1 ? "s" : ""} (largeur ${n2(b - a, 4)}) :<br>${lignes.slice(-4).join("<br>")}` : "Clique sur « une étape de dichotomie » pour l'encadrer comme à la main."}`);
  };
  curseur(cadre.controles, { label: "$k$", min: 1.1, max: 6.3, pas: 0.05, valeur: 2, onInput: (v) => { k = v; etapes = 0; maj(); } });
  bouton(cadre.controles, "Une étape de dichotomie", () => { etapes = Math.min(etapes + 1, 14); maj(); });
  bouton(cadre.controles, "Recommencer", () => { etapes = 0; maj(); });
  maj();
}

// ------------------------------------------------------------------ arcsin(sin θ)
function arc(cadre, W, H) {
  let fn = "sin";
  const P = Math.PI;
  const zone = document.createElement("div"); cadre.scene.appendChild(zone);
  const rep = creerRepere(zone, { xmin: -2 * P - 0.3, xmax: 2 * P + 0.3, ymin: -P / 2 - 0.6, ymax: P + 0.6, largeur: W, hauteur: H, pasX: P / 2, pasY: P / 2 });
  rep.courbe((x) => x, { couleur: COUL.ink, epaisseur: 1.5, tirets: "6 5" });
  const c = rep.courbe((x) => Math.asin(Math.sin(x)), { couleur: COUL.p, n: 800 });
  const bande = rect(rep, -P / 2, P / 2, -P / 2 - 0.6, P + 0.6, COUL.p, 0.08);
  const pt = rep.point(0, 0, { couleur: AMBRE, rayon: 6 });
  const piste = rep.segment(0, 0, 0, 0, { couleur: AMBRE, epaisseur: 2, tirets: "3 4" });
  let th = 7 * P / 6;
  const fmt = (x) => { const q = Math.round((x / P) * 12); const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)); const d = g(q, 12) || 1; const num = q / d, den = 12 / d; return q === 0 ? "0" : `${num === 1 ? "" : num === -1 ? "-" : num}\\pi${den === 1 ? "" : "/" + den}`; };
  const maj = () => {
    const F = fn === "sin" ? (x) => Math.asin(Math.sin(x)) : (x) => Math.acos(Math.cos(x));
    c.maj(F);
    if (fn === "sin") bande.maj(-P / 2, P / 2, -P / 2 - 0.6, P + 0.6); else bande.maj(0, P, -P / 2 - 0.6, P + 0.6);
    const y = F(th);
    pt.maj(th, y); piste.maj(th, th, th, y);
    const dans = Math.abs(y - th) < 1e-9;
    const nom = fn === "sin" ? "\\arcsin(\\sin\\theta)" : "\\arccos(\\cos\\theta)";
    const inter = fn === "sin" ? "\\left[-\\frac\\pi2\\,;\\frac\\pi2\\right]" : "[0\\,;\\pi]";
    cadre.message(`$\\theta=${fmt(th)}$ : $${nom}=${fmt(y)}$. ${dans ? `Ici $\\theta$ est dans $${inter}$, donc on retrouve $\\theta$.` : `$\\theta$ n'est pas dans $${inter}$ (la bande colorée) : la courbe « replie » $\\theta$ dans cet intervalle. Écrire $${nom}=\\theta$ serait faux.`}`);
  };
  curseur(cadre.controles, { label: "$\\theta$ (en multiples de $\\pi/12$)", min: -24, max: 24, pas: 1, valeur: 14, format: (v) => `${v}π/12`, onInput: (v) => { th = (v * P) / 12; maj(); } });
  bouton(cadre.controles, "$\\arcsin(\\sin\\theta)$", () => { fn = "sin"; maj(); });
  bouton(cadre.controles, "$\\arccos(\\cos\\theta)$", () => { fn = "cos"; maj(); });
  maj();
}

// ------------------------------------------------------------------ racines n-ièmes
function racines(cadre, W, H) {
  cadre.consigne(String.raw`Les solutions de $z^n=a$ sont sur le cercle de rayon $|a|^{1/n}$, régulièrement espacées de $\frac{2\pi}{n}$.`);
  const Hc = Math.min(H, W) ;
  const rep = creerRepere(cadre.scene, { xmin: -2.6 * (W / Hc), xmax: 2.6 * (W / Hc), ymin: -2.6, ymax: 2.6, largeur: W, hauteur: Hc, pasX: 1, pasY: 1 });
  const cercle = svgEl("circle", { fill: "none", stroke: COUL.p, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, rep.calques.fond);
  const poly = svgEl("polygon", { fill: COUL.pS, stroke: COUL.p, "stroke-width": 2, opacity: 0.8 }, rep.calques.aires);
  const pa = rep.point(0, 0, { couleur: COUL.ink, rayon: 6 });
  const la = rep.texte(0, 0, "a", { gras: true, dx: 8, dy: -8 });
  let pts = [];
  let n = 3, mod = 8, argq = 6; // a = mod · e^{i argq·π/12}
  const maj = () => {
    const ar = (argq * Math.PI) / 12, r = Math.pow(mod, 1 / n);
    const echelle = Math.max(1, mod / 2.4);
    pa.maj((mod / echelle) * Math.cos(ar), (mod / echelle) * Math.sin(ar)); la.maj((mod / echelle) * Math.cos(ar), (mod / echelle) * Math.sin(ar), echelle > 1 ? "a (réduit)" : "a");
    cercle.setAttribute("cx", rep.X(0)); cercle.setAttribute("cy", rep.Y(0)); cercle.setAttribute("r", Math.abs(rep.X(r) - rep.X(0)));
    pts.forEach((p) => p.retirer());
    const z = [];
    for (let k = 0; k < n; k++) { const t = ar / n + (2 * k * Math.PI) / n; z.push([r * Math.cos(t), r * Math.sin(t)]); }
    pts = z.map(([x, y], k) => rep.point(x, y, { couleur: k === 0 ? AMBRE : COUL.p, rayon: 6 }));
    poly.setAttribute("points", z.map(([x, y]) => `${rep.X(x)},${rep.Y(y)}`).join(" "));
    const fr = (q, d) => { const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)); const m = g(q, d) || 1; return q === 0 ? "0" : `\\frac{${q / m === 1 ? "" : q / m === -1 ? "-" : q / m}\\pi}{${d / m}}`.replace("\\frac{\\pi}{1}", "\\pi"); };
    cadre.message(String.raw`$a=${mod}e^{i${fr(argq, 12)}}$, $n=${n}$ : $r=${mod}^{1/${n}}\approx${n2(r, 3).replace(",", "{,}")}$ et $\theta_k=\frac{${fr(argq, 12)}}{${n}}+\frac{2k\pi}{${n}}$, $k=0,\dots,${n - 1}$. La racine en orange est $k=0$ ; les autres s'obtiennent en tournant de $\frac{2\pi}{${n}}$. Oublier le $2k\pi$, c'est ne garder que le point orange.`);
  };
  curseur(cadre.controles, { label: "$n$", min: 2, max: 8, pas: 1, valeur: n, format: (v) => String(v), onInput: (v) => { n = v; maj(); } });
  curseur(cadre.controles, { label: "$|a|$", min: 1, max: 16, pas: 1, valeur: mod, format: (v) => String(v), onInput: (v) => { mod = v; maj(); } });
  curseur(cadre.controles, { label: "argument de $a$ (en $\\pi/12$)", min: -12, max: 12, pas: 1, valeur: argq, format: (v) => `${v}π/12`, onInput: (v) => { argq = v; maj(); } });
  maj();
}
