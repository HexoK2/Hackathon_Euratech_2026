// Visu « cercle-trigo » : le cercle unité, ses ombres cos (horizontale) et sin (verticale).
// sin-cos : ton point (sin θ ; cos θ) tourne à l'envers ; tu amènes ton point violet au bout de l'angle θ.
// signe : cos(2π/3) = 1/2 ? Tu fais glisser ta verticale jusqu'à ce qu'elle passe par M : l'ombre tombe à gauche.
// radians : sin(30) avec 30 radians, c'est presque 5 tours ; tu fais tourner M jusqu'à tes 30° pour trouver π/6.
import { COUL, cadreVisu, creerRepere, curseur, animer, uneFois, largeurScene, nombre, svgEl } from "./commun.js";
import { tex, rendreMaths } from "../maths.js";

const P = "v-cercle-trigo-";
const DEG = Math.PI / 180, TOUR = 2 * Math.PI, PAS_SPIRALE = 0.1; // écart entre deux tours de la spirale

const CAS = {
  "sin-cos": { titre: "Qui est cos, qui est sin ?", notion: "trigo", idee_fausse: "$M(\\theta) = (\\sin\\theta\\,;\\cos\\theta)$ : cos et sin inversés" },
  signe: { titre: "Le signe selon le quadrant", notion: "trigo", idee_fausse: "$\\cos\\frac{2\\pi}{3} = \\frac12$" },
  radians: { titre: "Degrés ou radians ?", notion: "trigo", idee_fausse: "$\\sin(30) = \\frac12$ (30 lu en degrés)" },
};

export const meta = { id: "cercle-trigo", titre: "Le cercle trigonométrique", cas: CAS };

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
const hauteurPour = (W) => Math.round(W * (W < 520 ? 0.78 : 0.55));
const nk = (x, d = 2) => nombre(x, d).replace("−", "-").replace(",", "{,}");
const mod = (x, m) => ((x % m) + m) % m;
const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));

// Valeurs exactes aux angles remarquables (multiples de 30° et de 45°)
const COS_EXACT = { 0: "1", 30: "\\frac{\\sqrt3}{2}", 45: "\\frac{\\sqrt2}{2}", 60: "\\frac12", 90: "0", 120: "-\\frac12", 135: "-\\frac{\\sqrt2}{2}", 150: "-\\frac{\\sqrt3}{2}", 180: "-1", 210: "-\\frac{\\sqrt3}{2}", 225: "-\\frac{\\sqrt2}{2}", 240: "-\\frac12", 270: "0", 300: "\\frac12", 315: "\\frac{\\sqrt2}{2}", 330: "\\frac{\\sqrt3}{2}" };
function exact(deg, fn) {
  const d = Math.round(deg);
  if (Math.abs(deg - d) > 1e-6) return null;
  const k = mod(fn === "cos" ? d : 90 - d, 360);
  return COS_EXACT[k] ?? null;
}
// Valeur en TeX : exacte si possible, sinon approchée
function valeurTex(deg, fn) {
  const e = exact(deg, fn), v = fn === "cos" ? Math.cos(deg * DEG) : Math.sin(deg * DEG);
  if (e === null) return `\\approx ${nk(v, 3)}`;
  return /frac/.test(e) ? `= ${e} \\approx ${nk(v, 3)}` : `= ${e}`;
}
// Fraction de π pour un angle en degrés multiple de 15
function radTex(deg) {
  const d = Math.round(deg);
  if (Math.abs(deg - d) > 1e-6 || d % 15) return null;
  if (d === 0) return "0";
  const g = pgcd(d, 180), num = d / g, den = 180 / g;
  const n = num === 1 ? "\\pi" : `${num}\\pi`;
  return den === 1 ? n : `\\frac{${n}}{${den}}`;
}
const degTxt = (deg) => nombre(deg, 2).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");

export function monter(el, { cas, mode = "erreur", onReussite = () => {}, onEtat = () => {} } = {}) {
  injecterStyle();
  const k = CAS[cas] ? cas : "sin-cos";
  const libre = mode === "libre";
  const arrets = new Set();
  const reussite = uneFois(() => onReussite?.());
  const enRad = k === "radians";

  const titres = {
    "sin-cos": ["Ton point $(\\sin\\theta\\,;\\cos\\theta)$ face au cercle", "Fais tourner l'angle $\\theta$ avec le curseur et regarde ton point rouge. Puis amène ton point violet (poignée) au bout de l'angle $\\theta$ violet."],
    signe: ["Ton $\\cos\\frac{2\\pi}{3}$ face au cercle", "L'abscisse de M est l'ombre de M sur l'axe horizontal. Fais glisser ta verticale violette (poignée ou curseur) jusqu'à ce qu'elle passe par M."],
    radians: ["Ton $\\sin(30)$ face au cercle", "Sans le symbole °, 30 veut dire 30 radians. Fais tourner M (poignée ou curseur) jusqu'à ce qu'il tombe sur ton point rouge, à 30° : combien de radians faut-il ?"],
  };
  const cadre = cadreVisu(el, {
    titre: libre ? "Le cercle trigonométrique" : titres[k][0],
    consigne: libre
      ? "Déplace M sur le cercle (poignée ou curseur). Son ombre horizontale est $\\cos\\theta$, son ombre verticale est $\\sin\\theta$."
      : titres[k][1],
  });
  cadre.messages.classList.add(P + "msgs");

  let carteVrai = null;
  if (!libre) {
    const faux = {
      "sin-cos": "$M(\\theta) = (\\sin\\theta\\,;\\cos\\theta)$, donc $\\cos\\frac{\\pi}{6} = \\frac12$",
      signe: "$\\cos\\frac{2\\pi}{3} = \\frac12$, comme $\\cos\\frac{\\pi}{3}$",
      radians: "$\\sin(30) = \\frac12$",
    }[k];
    const vrai = {
      "sin-cos": "Le point au bout de l'angle $\\theta$ : lequel de ses deux nombres est $\\cos\\theta$ ?",
      signe: "Le point M d'angle $\\frac{2\\pi}{3}$ : où tombe son ombre sur l'axe horizontal ?",
      radians: "Le point M d'angle $30$ radians, mesuré sur le cercle.",
    }[k];
    const duel = document.createElement("div");
    duel.className = P + "duel";
    duel.innerHTML = `<div class="${P}carte faux"><span>Ta réponse</span><div>${faux}</div></div><div class="${P}carte vrai"><span>La réalité</span><div>${vrai}</div></div>`;
    cadre.racine.insertBefore(duel, cadre.scene);
    rendreMaths(duel);
    carteVrai = duel.querySelector(".vrai>div");
  }

  // --- Scène : repère orthonormé centré
  const W = largeurScene(cadre.scene), H = hauteurPour(W);
  const ym = 1.3, xm = (ym * (W - 16)) / (H - 16);
  const r = creerRepere(cadre.scene, { xmin: -xm, xmax: xm, ymin: -ym, ymax: ym, largeur: W, hauteur: H, graduations: false, pasX: 0.5, pasY: 0.5 });
  r.svg.setAttribute("aria-label", "Cercle trigonométrique avec le point M, son angle et ses projections sur les axes");
  const R = r.X(1) - r.X(0), cx = r.X(0), cy = r.Y(0);
  const gFond = svgEl("g", {}, r.calques.aires), gTr = svgEl("g", {}, r.calques.courbes), gTxt = svgEl("g", {}, r.calques.haut);
  svgEl("circle", { cx, cy, r: R, fill: "none", stroke: COUL.ink, "stroke-width": 2.5 }, gFond);
  const texte = (contenu, attrs = {}) => {
    const t = svgEl("text", { "font-size": 13, "font-weight": 700, ...attrs }, gTxt);
    t.classList.add(P + "halo"); t.textContent = contenu; return t;
  };
  texte("1", { x: r.X(1) + 5, y: cy + 16, style: `fill:${COUL.mute}` });
  texte("−1", { x: r.X(-1) - 5, y: cy + 16, "text-anchor": "end", style: `fill:${COUL.mute}` });
  texte("1", { x: cx - 7, y: r.Y(1) - 6, "text-anchor": "end", style: `fill:${COUL.mute}` });
  texte("−1", { x: cx - 7, y: r.Y(-1) + 16, "text-anchor": "end", style: `fill:${COUL.mute}` });
  // Signes par quadrant : (signe de cos ; signe de sin)
  const gQuad = svgEl("g", {}, gTxt);
  const q = 1.06 / Math.SQRT2 + 0.2;
  for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    const t = svgEl("text", { x: r.X(sx * q), y: r.Y(sy * q) + 5, "text-anchor": "middle", "font-size": 14, "font-weight": 800, style: `fill:${COUL.p}` }, gQuad);
    t.classList.add(P + "halo");
    t.textContent = `(${sx > 0 ? "+" : "−"} ; ${sy > 0 ? "+" : "−"})`;
  }
  gQuad.style.display = "none";

  const ligne = (attrs, parent = gTr) => svgEl("line", { "stroke-linecap": "round", ...attrs }, parent);
  const pose = (l, x1, y1, x2, y2) => { l.setAttribute("x1", r.X(x1)); l.setAttribute("y1", r.Y(y1)); l.setAttribute("x2", r.X(x2)); l.setAttribute("y2", r.Y(y2)); };
  const arc = svgEl("path", { fill: "none", stroke: COUL.p, "stroke-width": 3, "stroke-linecap": "round" }, gTr);
  const tTheta = texte("θ", { "font-size": 15, "font-weight": 800, style: `fill:${COUL.p}` });
  const rayon = ligne({ stroke: COUL.ink, "stroke-width": 2 });
  const rayonGuide = ligne({ stroke: COUL.p, "stroke-width": 1.5, "stroke-dasharray": "5 5" });
  // ombres (projections) violettes
  const guideX = ligne({ stroke: COUL.mute, "stroke-width": 1.5, "stroke-dasharray": "4 4" });
  const guideY = ligne({ stroke: COUL.mute, "stroke-width": 1.5, "stroke-dasharray": "4 4" });
  const ombreCos = ligne({ stroke: COUL.p, "stroke-width": 6 });
  const ombreSin = ligne({ stroke: COUL.p, "stroke-width": 6 });
  const tCos = texte("cos θ", { "text-anchor": "middle", style: `fill:${COUL.p}` });
  const tSin = texte("sin θ", { style: `fill:${COUL.p}` });
  // version fausse (rouge)
  const fGuideX = ligne({ stroke: COUL.faux, "stroke-width": 2, "stroke-dasharray": "5 5" });
  const fGuideY = ligne({ stroke: COUL.faux, "stroke-width": 2, "stroke-dasharray": "5 5" });
  const fRayon = ligne({ stroke: COUL.faux, "stroke-width": 2, "stroke-dasharray": "2 5" });
  const fPoint = svgEl("circle", { r: 7, fill: COUL.faux, stroke: "#fff", "stroke-width": 2 }, gTxt);
  const tF = texte("", { style: `fill:${COUL.faux}` });
  for (const e of [fGuideX, fGuideY, fRayon, fPoint, tF]) e.style.display = "none";
  // ta verticale (cas signe)
  const guideV = ligne({ stroke: COUL.p, "stroke-width": 2.5, "stroke-dasharray": "8 6" });
  guideV.style.display = "none";
  const tM = texte("M", { "font-size": 15, "font-weight": 800, style: `fill:${COUL.ink}` });

  // --- État
  let theta = { "sin-cos": 30 * DEG, signe: 120 * DEG, radians: 30 }[k]; // radians
  if (libre) theta = enRad ? 30 : 30 * DEG;
  let repare = libre;
  let phi = 60 * DEG;            // sin-cos : angle du point violet (part de la position rouge)
  let xV = 0.9;                  // signe : abscisse de ta verticale

  // Point M (fixe ou déplaçable)
  const surCercle = (x, y) => { const a = Math.atan2(y, x); return { x: Math.cos(a), y: Math.sin(a) }; };
  const mDeplacable = libre || k === "radians";
  const pM = r.point(Math.cos(theta), Math.sin(theta), {
    couleur: mDeplacable ? COUL.p : COUL.ink, rayon: mDeplacable ? 7 : 6, deplacable: mDeplacable, label: "Point M sur le cercle (flèches)",
    contrainte: surCercle,
    onDeplace: (q) => { if (!mDeplacable || (!libre && repare)) return; theta = deroule(theta, Math.atan2(q.y, q.x)); maj(); },
    onLache: () => { if (cT) cT.fixer(enRad ? arrondi(theta, 2) : Math.round(theta / DEG)); verifier(); },
  });
  pM.dataset.role = "poignee-m";
  // nouvel angle continu (suit les tours) à partir de l'angle géométrique a
  function deroule(t, a) {
    let d = mod(a - t, TOUR); if (d > Math.PI) d -= TOUR;
    const max = enRad ? (libre ? 4 * Math.PI : 31) : TOUR;
    let n = t + d;
    if (!enRad) n = mod(n, TOUR);
    return clamp(n, 0, max);
  }
  const arrondi = (x, d) => Math.round(x * 10 ** d) / 10 ** d;

  // Point violet (cas sin-cos)
  const pV = !libre && k === "sin-cos" ? r.point(Math.cos(phi), Math.sin(phi), {
    couleur: COUL.p, rayon: 7, deplacable: true, label: "Ton point violet sur le cercle (flèches)",
    contrainte: surCercle,
    onDeplace: (q) => { if (repare) return; phi = mod(Math.atan2(q.y, q.x), TOUR); maj(); },
    onLache: () => verifier(),
  }) : null;
  if (pV) pV.dataset.role = "poignee-v";
  // Poignée de ta verticale (cas signe)
  const pX = !libre && k === "signe" ? r.point(xV, 0, {
    couleur: COUL.p, rayon: 7, deplacable: true, label: "Ta verticale (flèches gauche et droite)", pasClavier: 0.01,
    contrainte: (x) => ({ x: clamp(x, -1.2, 1.2), y: 0 }),
    onDeplace: (q) => { if (repare) return; xV = q.x; maj(); },
    onLache: () => verifier(),
  }) : null;
  if (pX) pX.dataset.role = "poignee-x";

  // --- Lecture
  const lecture = document.createElement("div");
  lecture.className = P + "lecture";
  cadre.legendeEl.after(lecture);

  // --- Contrôles
  let cT = null, cX = null;
  if (libre || k !== "signe") {
    cT = enRad
      ? curseur(cadre.controles, { label: "Angle $\\theta$ en radians", min: 0, max: libre ? 12.57 : 31, pas: 0.01, valeur: theta, format: (v) => "θ = " + nombre(v, 2) + " rad", onInput: (v) => { if (!libre && repare) return; theta = v; maj(false); } })
      : curseur(cadre.controles, { label: "Angle $\\theta$ en degrés", min: 0, max: 360, pas: libre ? 1 : 5, valeur: Math.round(theta / DEG), format: (v) => "θ = " + v + "°", onInput: (v) => { theta = v * DEG; maj(false); if (!libre && !repare) verifier(true); } });
    cT.input.dataset.role = "curseur-theta";
    cT.input.addEventListener("change", () => verifier());
  }
  if (!libre && k === "signe") {
    cX = curseur(cadre.controles, { label: "Position de ta verticale", min: -1.2, max: 1.2, pas: 0.01, valeur: xV, format: (v) => "x = " + nombre(v, 2), onInput: (v) => { if (repare) return; xV = v; maj(false); } });
    cX.input.dataset.role = "curseur-x";
    cX.input.addEventListener("change", () => verifier());
  }

  // --- Légende
  function legende() {
    if (libre) return cadre.legende([{ texte: "Cercle de rayon $1$", type: "ref" }, { texte: "Angle $\\theta$, ombres $\\cos\\theta$ et $\\sin\\theta$", type: "juste" }]);
    const L = {
      "sin-cos": [{ texte: "Cercle de rayon $1$", type: "ref" }, { texte: "Ton point $(\\sin\\theta\\,;\\cos\\theta)$", type: "faux" }, { texte: repare ? "$M(\\theta) = (\\cos\\theta\\,;\\sin\\theta)$" : "Angle $\\theta$ et ton point violet", type: "juste" }],
      signe: [{ texte: "Point M d'angle $\\frac{2\\pi}{3}$", type: "ref" }, { texte: "Ton $\\cos = \\frac12$", type: "faux" }, { texte: repare ? "Ombres de M : $\\cos$ et $\\sin$" : "Ta verticale : fais-la passer par M", type: "juste" }],
      radians: [{ texte: "Cercle de rayon $1$", type: "ref" }, { texte: "Tes $30^\\circ$", type: "faux" }, { texte: "M, à l'angle $\\theta$ en radians (la spirale compte les tours)", type: "juste" }],
    }[k];
    cadre.legende(L);
  }

  // --- Dessin
  function cheminArc(t, spirale) {
    const n = Math.max(16, Math.ceil(Math.abs(t) * 24)), r0 = spirale ? 0.14 : 0.2;
    let d = "";
    for (let i = 0; i <= n; i++) {
      const a = (t * i) / n, rr = r0 + (spirale ? PAS_SPIRALE * a / TOUR : 0);
      d += (i ? "L" : "M") + r.X(rr * Math.cos(a)).toFixed(1) + " " + r.Y(rr * Math.sin(a)).toFixed(1);
    }
    return d;
  }
  function maj(syncCurseur = true) {
    const c = Math.cos(theta), s = Math.sin(theta);
    const montrerOmbres = libre || repare || k === "radians";
    // arc de l'angle
    arc.setAttribute("d", cheminArc(theta, enRad));
    const am = enRad ? mod(theta, TOUR) : theta / 2, ra = (enRad ? 0.14 + PAS_SPIRALE * theta / TOUR + 0.1 : 0.33);
    arc.setAttribute("stroke-width", enRad ? 2.2 : 3);
    tTheta.setAttribute("x", r.X(ra * Math.cos(am)) - 4); tTheta.setAttribute("y", r.Y(ra * Math.sin(am)) + 5);
    // rayon et M
    pose(rayon, 0, 0, c, s);
    rayon.style.display = k === "sin-cos" && !libre && !repare ? "none" : "";
    pose(rayonGuide, 0, 0, 1.12 * c, 1.12 * s);
    rayonGuide.style.display = k === "sin-cos" && !libre && !repare ? "" : "none";
    pM.maj(c, s);
    pM.style.display = k === "sin-cos" && !libre && !repare ? "none" : "";
    tM.textContent = k === "sin-cos" && !libre && !repare ? "" : "M";
    tM.setAttribute("x", r.X(1.14 * c) - 5); tM.setAttribute("y", r.Y(1.14 * s) + 5);
    // ombres
    for (const e of [ombreCos, ombreSin, tCos, tSin, guideX, guideY]) e.style.display = montrerOmbres ? "" : "none";
    if (!libre && enRad) for (const e of [ombreCos, tCos, guideX]) e.style.display = "none";
    pose(ombreCos, 0, 0, c, 0); pose(ombreSin, 0, 0, 0, s);
    pose(guideX, c, s, c, 0); pose(guideY, c, s, 0, s);
    tCos.setAttribute("x", r.X(c / 2)); tCos.setAttribute("y", cy + (s >= 0 ? 19 : -9));
    tSin.setAttribute("text-anchor", c >= 0 ? "end" : "start");
    tSin.setAttribute("x", cx + (c >= 0 ? -9 : 9)); tSin.setAttribute("y", r.Y(s / 2) + 5);
    gQuad.style.display = libre || (repare && k === "signe") ? "" : "none";

    // cas particuliers
    if (!libre && k === "sin-cos") {
      // ton point (sin θ ; cos θ), en rouge
      for (const e of [fGuideX, fGuideY, fRayon, fPoint, tF]) e.style.display = "";
      pose(fGuideX, s, c, s, 0); pose(fGuideY, s, c, 0, c); pose(fRayon, 0, 0, s, c);
      fPoint.setAttribute("cx", r.X(s)); fPoint.setAttribute("cy", r.Y(c));
      tF.textContent = "ton point";
      tF.setAttribute("text-anchor", s >= 0 ? "start" : "end");
      tF.setAttribute("x", r.X(s) + (s >= 0 ? 12 : -12)); tF.setAttribute("y", r.Y(c) + (c >= 0 ? -10 : 20));
      if (repare) phi = theta;
      if (pV) { pV.maj(Math.cos(phi), Math.sin(phi)); }
    }
    if (!libre && k === "signe") {
      const cf = 0.5, sf = Math.sqrt(3) / 2;
      for (const e of [fGuideX, fPoint, tF]) e.style.display = "";
      pose(fGuideX, cf, sf, cf, 0);
      fPoint.setAttribute("cx", r.X(cf)); fPoint.setAttribute("cy", r.Y(0));
      tF.textContent = "ton cos = 1/2"; tF.setAttribute("text-anchor", "start");
      tF.setAttribute("x", r.X(cf) + 10); tF.setAttribute("y", cy + 20);
      guideV.style.display = repare ? "none" : "";
      pose(guideV, xV, -1.25, xV, 1.25);
      if (pX) pX.maj(xV, 0);
    }
    if (!libre && k === "radians") {
      const a = 30 * DEG;
      for (const e of [fGuideY, fPoint, tF, fRayon]) e.style.display = "";
      pose(fRayon, 0, 0, Math.cos(a), Math.sin(a)); pose(fGuideY, Math.cos(a), Math.sin(a), 0, Math.sin(a));
      fPoint.setAttribute("cx", r.X(Math.cos(a))); fPoint.setAttribute("cy", r.Y(Math.sin(a)));
      tF.textContent = repare ? "" : "tes 30°"; tF.setAttribute("text-anchor", "start");
      tF.setAttribute("x", r.X(Math.cos(a)) + 12); tF.setAttribute("y", r.Y(Math.sin(a)) - 8);
    }
    if (cT && syncCurseur) cT.fixer(enRad ? arrondi(theta, 2) : Math.round(theta / DEG));
    if (cX && syncCurseur) cX.fixer(arrondi(xV, 2));
    majLecture();
  }

  function compteur() {
    if (enRad) {
      const deg = theta / DEG, tours = Math.floor(theta / TOUR + 1e-9), reste = mod(deg, 360);
      return `${tex(`\\theta = ${nk(theta)}\\text{ rad} \\approx ${nk(deg).replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1\\,")}^\\circ`)}${tours ? ` = ${tours} tour${tours > 1 ? "s" : ""} + ${degTxt(reste)}°` : ""}`;
    }
    const deg = Math.round(theta / DEG), fr = radTex(deg);
    if (fr === "0") return tex("\\theta = 0^\\circ = 0\\text{ rad}");
    return tex(`\\theta = ${deg}^\\circ ${fr ? `= ${fr}\\text{ rad} \\approx` : "\\approx"} ${nk(theta)}\\text{ rad}`);
  }
  function majLecture() {
    const deg = theta / DEG;
    let h = `<div><i></i>${compteur()}</div>`;
    if (!libre && k === "sin-cos") {
      h += `<div class="faux"><i></i>Ton point : ${tex(`(\\sin\\theta\\,;\\cos\\theta) \\approx (${nk(Math.sin(theta))}\\,;${nk(Math.cos(theta))})`)}</div>`;
      h += repare
        ? `<div class="juste"><i></i>${tex(`\\cos\\theta ${valeurTex(deg, "cos")}`)}, ${tex(`\\sin\\theta ${valeurTex(deg, "sin")}`)}</div>`
        : `<div class="juste"><i></i>Ton point violet : ${tex(`(${nk(Math.cos(phi))}\\,;${nk(Math.sin(phi))})`)}, angle ${Math.round(mod(phi / DEG, 360))}°</div>`;
    } else if (!libre && k === "signe") {
      h += `<div class="faux"><i></i>Ton cos : ${tex("\\frac12")}</div>`;
      h += repare
        ? `<div class="juste"><i></i>${tex(`\\cos\\frac{2\\pi}{3} = -\\frac12`)}, ${tex(`\\sin\\frac{2\\pi}{3} = \\frac{\\sqrt3}{2} \\approx 0{,}866`)}</div>`
        : `<div class="juste"><i></i>Ta verticale : ${tex(`x = ${nk(xV)}`)}</div>`;
    } else if (!libre && k === "radians") {
      h += `<div class="faux"><i></i>Ta valeur : ${tex("\\sin 30^\\circ = \\frac12")}</div>`;
      h += `<div class="juste"><i></i>${tex(`\\sin(${nk(theta)}) \\approx ${nk(Math.sin(theta), 3)}`)}</div>`;
    } else {
      const dd = enRad ? deg : Math.round(deg);
      h += `<div class="juste"><i></i>${tex(`\\cos\\theta ${enRad ? "\\approx " + nk(Math.cos(theta), 3) : valeurTex(dd, "cos")}`)}</div>`;
      h += `<div class="juste"><i></i>${tex(`\\sin\\theta ${enRad ? "\\approx " + nk(Math.sin(theta), 3) : valeurTex(dd, "sin")}`)}</div>`;
    }
    lecture.innerHTML = h;
  }

  // --- Messages
  let info = "";
  const conseq = {
    "sin-cos": "Avec ta formule, l'angle $0$ pointe vers le haut et, quand $\\theta$ augmente, ton point rouge tourne <b>dans le mauvais sens</b>. Pour $\\theta = \\frac{\\pi}{6}$, tu obtiens $\\cos\\frac{\\pi}{6} = \\frac12$ au lieu de $\\frac{\\sqrt3}{2}$ : en physique, tu échanges <b>la composante horizontale et la composante verticale</b> d'une force.",
    signe: "Avec ton signe, $\\frac12$ est l'abscisse du point d'angle $\\frac{\\pi}{3}$, le symétrique de M. Si $\\frac{2\\pi}{3}$ est la direction d'une force, tu la fais <b>pousser vers la droite alors qu'elle tire vers la gauche</b>.",
    radians: "Ta calculatrice en radians lit $\\sin(30)$ comme le sinus de <b>30 radians, presque 5 tours</b> de cercle : elle affiche environ $-0{,}988$, pas $\\frac12$. Un angle de tir ou une phase calculés ainsi partent <b>dans la mauvaise direction</b>.",
  }[k];
  const regles = {
    "sin-cos": "$M(\\theta) = (\\cos\\theta\\,;\\sin\\theta)$ : on part de $(1\\,;0)$ et on tourne de $\\theta$ dans le sens direct. Cosinus en abscisse (ombre horizontale), sinus en ordonnée (ombre verticale), et $\\cos^2\\theta + \\sin^2\\theta = 1$.",
    signe: "Le signe se lit sur le cercle : $\\cos\\theta > 0$ à droite de l'axe vertical, $\\sin\\theta > 0$ au-dessus de l'axe horizontal. Et $\\cos(\\pi - x) = -\\cos x$, $\\sin(\\pi - x) = \\sin x$.",
    radians: "$180^\\circ = \\pi$ rad, donc $\\theta_{\\text{rad}} = \\theta_{\\text{deg}} \\times \\frac{\\pi}{180}$ et $30^\\circ = \\frac{\\pi}{6}$. Sans le symbole °, un angle est en radians : $\\sin\\frac{\\pi}{6} = \\sin 30^\\circ = \\frac12$, mais $\\sin 30 \\approx -0{,}988$.",
  };
  function majMessages() {
    if (repare && !libre) return;
    if (libre) {
      const regle = enRad ? regles.radians : `${regles["sin-cos"]} ${regles.signe}`;
      cadre.messages.innerHTML = `<div class="visu-message info">Règle : ${regle}</div>`;
    } else {
      cadre.messages.innerHTML = `<div class="visu-message consequence">${conseq}</div>` + (info ? `<div class="visu-message info">${info}</div>` : "");
    }
    rendreMaths(cadre.messages);
  }

  function verifier(silencieux = false) {
    if (repare || libre) return;
    if (k === "sin-cos") {
      const deg = Math.round(theta / DEG), ecart = Math.abs(mod(phi - theta + Math.PI, TOUR) - Math.PI) / DEG;
      const special = [45, 225].some((a) => Math.abs(deg - a) < 8);
      if (ecart <= 4) {
        if (special) { info = "À $45^\\circ$ et à $225^\\circ$, $\\cos\\theta = \\sin\\theta$ : ton erreur ne se voit pas. Choisis un autre angle $\\theta$, puis replace ton point."; majMessages(); return; }
        return reparer();
      }
      if (!silencieux) info = "Ton point violet doit être au bout de l'angle $\\theta$ violet (sur la ligne pointillée). Fais-le glisser le long du cercle.";
    } else if (k === "signe") {
      const e = xV - Math.cos(theta);
      if (Math.abs(e) <= 0.03) return reparer();
      if (!silencieux) info = xV > 0
        ? "Ta verticale ne passe pas par M : M est à <b>gauche</b> de l'axe vertical. Où tombe son ombre ?"
        : Math.abs(e) <= 0.15 ? "Presque : ajuste ta verticale pour qu'elle passe exactement par M." : "Fais glisser ta verticale jusqu'à ce qu'elle passe exactement par M.";
    } else {
      const d = mod(theta, TOUR);
      if (Math.abs(d - Math.PI / 6) <= 0.035) return reparer();
      if (!silencieux) info = "Fais tourner M jusqu'à ce qu'il tombe sur ton point rouge (à $30^\\circ$). Regarde la spirale : combien de tours pour $30$ radians ?";
    }
    majMessages();
  }

  function reparer() {
    repare = true;
    for (const e of [pV, pX]) if (e) e.style.display = "none";
    if (cT) cT.input.disabled = k !== "sin-cos";
    if (cX) cX.input.disabled = true;
    if (k === "radians") { pM.style.pointerEvents = "none"; pM.removeAttribute("tabindex"); }
    let texte = "";
    const regle = regles[k];
    if (k === "sin-cos") {
      const deg = Math.round(theta / DEG);
      texte = `Ton point est au bout de l'angle $\\theta = ${deg}^\\circ$ : on part de $(1\\,;0)$ et on tourne de $\\theta$. Son abscisse, l'ombre horizontale, est $\\cos\\theta ${valeurTex(deg, "cos")}$ ; son ordonnée, l'ombre verticale, est $\\sin\\theta ${valeurTex(deg, "sin")}$. Change $\\theta$ : M suit l'angle.`;
      if (carteVrai) { carteVrai.innerHTML = "$M(\\theta) = (\\cos\\theta\\,;\\sin\\theta)$, donc $\\cos\\frac{\\pi}{6} = \\frac{\\sqrt3}{2}$ et $\\sin\\frac{\\pi}{6} = \\frac12$"; rendreMaths(carteVrai); }
    } else if (k === "signe") {
      const x0 = xV;
      const stop = animer(300, (t) => { xV = x0 + (-0.5 - x0) * t; maj(); }, () => { xV = -0.5; maj(); });
      arrets.add(stop);
      texte = "Ta verticale passe par M : son ombre tombe en $x = -\\frac12$. M est dans le quart de cercle en haut à gauche : abscisse négative, ordonnée positive. Donc $\\cos\\frac{2\\pi}{3} = -\\frac12$ et $\\sin\\frac{2\\pi}{3} = \\frac{\\sqrt3}{2}$. Les signes $(\\cos\\,;\\sin)$ de chaque quart de cercle sont maintenant affichés.";
      if (carteVrai) { carteVrai.innerHTML = "$\\cos\\frac{2\\pi}{3} = -\\frac12$ : M est à gauche de l'axe vertical"; rendreMaths(carteVrai); }
    } else {
      const tours = Math.round((theta - Math.PI / 6) / TOUR);
      theta = Math.PI / 6 + tours * TOUR;
      texte = `M tombe sur ton point pour $\\theta \\approx ${nk(theta)}$ rad${tours ? ` $= \\frac{\\pi}{6} + ${tours} \\times 2\\pi$` : ""} : tes $30^\\circ$ valent $\\frac{\\pi}{6} \\approx 0{,}52$ rad. Un tour complet mesure $2\\pi \\approx 6{,}28$ rad, donc $30$ rad font presque 5 tours et $\\sin(30) \\approx -0{,}988$.`;
      if (carteVrai) { carteVrai.innerHTML = "$\\sin 30^\\circ = \\sin\\frac{\\pi}{6} = \\frac12$, mais $\\sin(30) \\approx -0{,}988$ ($30$ radians)"; rendreMaths(carteVrai); }
    }
    maj();
    legende();
    cadre.repare(texte, regle);
    onEtat("réparé");
    reussite();
  }

  legende();
  maj();
  if (!libre) info = {
    "sin-cos": "Amène ton point violet (poignée) au bout de l'angle $\\theta$ violet.",
    signe: "Fais glisser ta verticale violette (poignée ou curseur) jusqu'à ce qu'elle passe par M.",
    radians: "Fais tourner M (poignée ou curseur) jusqu'à ce qu'il tombe sur ton point rouge.",
  }[k];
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
