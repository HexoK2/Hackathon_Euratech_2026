// Visu « racine-carree » : ce que la racine carrée fait (et ne fait pas).
// somme : √(a+b) = √a + √b, réfuté par le triangle rectangle de côtés √a et √b (hypoténuse √(a+b), Pythagore) ;
// carre : √(x²) = x, alors que √(x²) = |x| (le V de la valeur absolue).
import { COUL, svgEl, cadreVisu, creerRepere, curseur, uneFois, largeurScene, nombre } from "./commun.js";
import { echapper, rendreMaths } from "../maths.js";

const P = "v-racine-carree";

export const meta = {
  id: "racine-carree",
  titre: "La racine carrée : ce qu'elle fait vraiment",
  cas: {
    "somme": { titre: "La racine d'une somme", notion: "racines", idee_fausse: "$\\sqrt{a+b}=\\sqrt a+\\sqrt b$" },
    "carre": { titre: "La racine d'un carré", notion: "valeur-absolue", idee_fausse: "$\\sqrt{x^2}=x$" },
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
.${P}-poignee{cursor:grab;outline:none}.${P}-poignee:active{cursor:grabbing}
.${P}-poignee:focus-visible circle.vis{stroke:var(--sun);stroke-width:5}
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
const exact = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
// « √25 = 5 » si carré parfait, sinon « √20 ≈ 4,47 »
const racTxt = (n) => `√${nombre(n)} ${exact(Math.sqrt(n)) ? "=" : "≈"} ${nombre(Math.sqrt(n))}`;
const racTex = (n) => `\\sqrt{${fk(n)}} ${exact(Math.sqrt(n)) ? "=" : "\\approx"} ${fk(Math.sqrt(n))}`;
function texteSVG(parent, x, y, s, { taille = 13, couleur = COUL.mute, ancre = "middle", poids = 700, halo = true } = {}) {
  const t = svgEl("text", { x, y, "text-anchor": ancre, style: `font-size:${taille}px;fill:${couleur};font-weight:${poids}` }, parent);
  if (halo) { t.setAttribute("paint-order", "stroke"); t.setAttribute("stroke", "#fff"); t.setAttribute("stroke-width", 4); t.setAttribute("stroke-linejoin", "round"); }
  t.textContent = s; return t;
}
function creerDuel(cadre) {
  const d = document.createElement("div");
  d.className = `${P}-duel`;
  d.innerHTML = `<div class="${P}-carte ${P}-faux"><span>Ta formule</span><div></div></div><div class="${P}-carte ${P}-vrai"><span>La réalité</span><div></div></div>`;
  const [cf, cv] = d.querySelectorAll(`.${P}-carte>div`);
  cadre.racine.insertBefore(d, cadre.scene);
  const poser = (e, t) => { e.innerHTML = html(t); rendreMaths(e); };
  return { faux: (t) => poser(cf, t), vrai: (t) => poser(cv, t) };
}
function creerLecture(cadre) {
  const l = document.createElement("div");
  l.className = `${P}-lecture`; l.setAttribute("aria-live", "polite");
  cadre.racine.insertBefore(l, cadre.legendeEl);
  return l;
}

// ------------------------------------------------------------------
// Montage
// ------------------------------------------------------------------
export function monter(el, { cas, mode = "erreur", onReussite = () => {}, onEtat = () => {} } = {}) {
  if (!meta.cas[cas]) cas = Object.keys(meta.cas)[0];
  injecterStyle();
  const libre = mode === "libre";
  const cadre = cadreVisu(el, { titre: meta.cas[cas].titre });
  cadre.racine.classList.add(`${P}-racine`);
  const ctx = { cadre, libre, onEtat, reussir: uneFois(() => { onEtat("réparé"); onReussite(); }) };
  const arret = cas === "somme" ? scenarioSomme(ctx) : scenarioCarre(ctx);
  return { detruire() { arret?.(); el.innerHTML = ""; } };
}

// ------------------------------------------------------------------
// somme : √(a+b) contre √a + √b, par le triangle rectangle
// ------------------------------------------------------------------
function scenarioSomme({ cadre, libre, reussir, onEtat }) {
  const st = { a: 9, b: 16, L: 7, fini: false };
  cadre.consigne(libre
    ? "Règle $a$ et $b$ : le triangle rectangle de côtés $\\sqrt a$ et $\\sqrt b$ a pour hypoténuse $\\sqrt{a+b}$ (Pythagore). Compare le chemin direct au détour."
    : "D'après ta formule, l'hypoténuse mesurerait $\\sqrt9 + \\sqrt{16} = 7$ : c'est ton segment rouge, parti de $B$ vers $A$. Raccourcis-le (curseur ou poignée rouge) jusqu'à fermer exactement le triangle.");
  if (!libre) {
    const duel = creerDuel(cadre);
    duel.faux("$\\sqrt{a+b} = \\sqrt a + \\sqrt b$, donc\n$\\sqrt{9+16} = \\sqrt9 + \\sqrt{16} = 3 + 4 = 7$.");
    duel.vrai("$\\sqrt{9+16} = \\sqrt{25} = 5$.\nVérifie : $5^2 = 25$, alors que $7^2 = 49$.");
  }

  // --- géométrie de la scène
  const W = largeurScene(cadre.scene), etroit = W < 560;
  const fen = libre ? { xmin: -4.4, xmax: 8.4, ymin: -4.4, ymax: 8.4 } : { xmin: -4.4, xmax: 8.9, ymin: -3.4, ymax: 10.1 };
  const sx = fen.xmax - fen.xmin, sy = fen.ymax - fen.ymin;
  let H, u, ox, oy, bx, by, bl;
  if (etroit) {
    u = (W - 16) / sx; ox = 8; oy = 8;
    const hf = sy * u + 16;
    bx = 16; by = hf + 18; bl = W - 32; H = Math.round(hf + 118);
  } else {
    H = Math.round(W * 0.55);
    u = Math.min((W * 0.58) / sx, (H - 16) / sy); ox = 16; oy = (H - sy * u) / 2;
    bx = ox + sx * u + 34; bl = W - bx - 18; by = H / 2 - 56;
  }
  const X = (x) => ox + (x - fen.xmin) * u, Y = (y) => oy + (fen.ymax - y) * u;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Triangle rectangle de côtés racine de a et racine de b, carrés construits sur ses côtés" }, cadre.scene);
  const g = svgEl("g", {}, svg), gBarres = svgEl("g", {}, svg), gPoignee = svgEl("g", {}, svg); // la poignée n'est jamais retirée du DOM (capture du pointeur)
  const lecture = creerLecture(cadre);

  const pts = (L) => L.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ");
  const poly = (L, attrs) => svgEl("polygon", { points: pts(L), ...attrs }, g);
  const F_CARRE = "#e6eee8";

  // --- poignée de l'extrémité du segment rouge (mode erreur)
  let poignee = null, cur = null;
  const geo = () => {
    const ra = Math.sqrt(st.a), rb = Math.sqrt(st.b), c = Math.sqrt(st.a + st.b);
    return { ra, rb, c, d: c ? [-ra / c, rb / c] : [0, 0], n: c ? [rb / c, ra / c] : [0, 0] };
  };
  function fixerL(L, aimant = false) {
    L = Math.round(borne(L, 2, 7) * 10) / 10;
    if (aimant && Math.abs(L - 5) < 0.15) L = 5;
    st.L = L; cur?.fixer(L); dessiner();
  }

  function dessiner() {
    g.innerHTML = "";
    const { ra, rb, c, d, n } = geo(), { a, b, L } = st;
    const B = [ra, 0], A = [0, rb];
    const plus = (P0, v, k) => [P0[0] + v[0] * k, P0[1] + v[1] * k];
    // carrés des côtés de l'angle droit
    poly([[0, 0], [ra, 0], [ra, -ra], [0, -ra]], { fill: F_CARRE, stroke: COUL.ink, "stroke-width": 1.5 });
    poly([[0, 0], [0, rb], [-rb, rb], [-rb, 0]], { fill: F_CARRE, stroke: COUL.ink, "stroke-width": 1.5 });
    // carré de l'hypoténuse : aire a + b (Pythagore)
    const plein = libre || st.fini;
    if (c > 0) poly([B, A, plus(A, n, c), plus(B, n, c)], { fill: COUL.pS, "fill-opacity": plein ? 1 : 0.7, stroke: COUL.p, "stroke-width": plein ? 2.5 : 2, "stroke-dasharray": plein ? null : "6 5" });
    // ton segment rouge et le carré construit dessus (mode erreur)
    if (!libre && !st.fini) {
      const T = plus(B, d, L);
      poly([B, T, plus(T, n, L), plus(B, n, L)], { fill: COUL.fauxS, "fill-opacity": 0.45, stroke: COUL.faux, "stroke-width": 2, "stroke-dasharray": "7 5" });
    }
    // triangle et angle droit
    poly([[0, 0], B, A], { fill: "#fff", stroke: COUL.ink, "stroke-width": 2, "stroke-linejoin": "round" });
    const q = Math.min(0.4, ra / 3, rb / 3);
    if (q > 0.05) poly([[0, 0], [q, 0], [q, q], [0, q]], { fill: "none", stroke: COUL.ink, "stroke-width": 1.2 });
    if (c > 0) svgEl("line", { x1: X(B[0]), y1: Y(0), x2: X(0), y2: Y(rb), stroke: plein ? COUL.p : COUL.ink, "stroke-width": plein ? 4 : 2, "stroke-linecap": "round" }, g);

    // étiquettes des carrés et des côtés
    const t13 = (x, y, s, o = {}) => texteSVG(g, x, y, s, { taille: 13, ...o });
    if (ra * u >= 36) {
      t13(X(ra / 2), Y(-ra / 2) + 5, `a = ${nombre(a)}`, { couleur: COUL.ink, halo: false });
      t13(X(ra / 2), Y(0) + 17, `√a = ${nombre(ra)}`, { couleur: COUL.ink, halo: false, poids: 800 });
    }
    if (rb * u >= 36) {
      t13(X(-rb / 2), Y(rb / 2) + 5, `b = ${nombre(b)}`, { couleur: COUL.ink, halo: false });
      t13(X(0) - 6, Y(rb) + 17, `√b = ${nombre(rb)}`, { couleur: COUL.ink, halo: false, poids: 800, ancre: "end" });
    }
    if (c > 0 && c * u >= 60) {
      const ctr = plus([(ra) / 2, rb / 2], n, c / 2);
      t13(X(ctr[0]), Y(ctr[1]) + 5, `a + b = ${nombre(a + b)}`, { couleur: COUL.p, halo: false, poids: 800 });
      if (plein) {
        const m = plus([ra / 2, rb / 2], n, 1.15);
        t13(X(m[0]), Y(m[1]) + 5, `√${nombre(a + b)} ${exact(c) ? "=" : "≈"} ${nombre(c)}`, { couleur: COUL.p, poids: 800, halo: false });
      }
    }
    if (!libre && !st.fini) {
      const coin = plus(B, [d[0] + n[0], d[1] + n[1]], L - 0.75);
      t13(X(coin[0]), Y(coin[1]) + 5, `L² = ${nombre(L * L)}`, { couleur: COUL.faux, poids: 800 });
    }
    // sommets
    t13(X(0) - 6, Y(0) + 15, "C", { couleur: COUL.ink, ancre: "end", poids: 800, halo: false });
    if (ra > 0) t13(X(ra) + 7, Y(0) + 15, "B", { couleur: COUL.ink, ancre: "start", poids: 800 });
    if (rb > 0) t13(X(0) + 8, Y(rb) + 5, "A", { couleur: COUL.ink, ancre: "start", poids: 800, halo: false });

    // segment rouge et sa poignée (au-dessus de tout)
    if (!libre && !st.fini) {
      const T = plus(B, d, L);
      svgEl("line", { x1: X(B[0]), y1: Y(B[1]), x2: X(T[0]), y2: Y(T[1]), stroke: COUL.faux, "stroke-width": 4, "stroke-linecap": "round" }, g);
      poignee.setAttribute("transform", `translate(${X(T[0]).toFixed(1)},${Y(T[1]).toFixed(1)})`);
      poignee.setAttribute("aria-valuenow", L);
      poignee.setAttribute("aria-valuetext", `L = ${nombre(L)}`);
    }
    dessinerBarres();
    textes();
  }

  // --- barres : √a + √b (le détour) contre √(a+b) (le chemin direct), à la même échelle que la figure
  function dessinerBarres() {
    gBarres.innerHTML = "";
    const { ra, rb, c } = geo(), k = Math.min(u, bl / 8.2);
    const ligne = (y, titre, couleurT) => texteSVG(gBarres, bx, y, titre, { taille: 13, couleur: couleurT, ancre: "start", poids: 800, halo: false });
    const barre = (y, x0, lg, couleur) => { if (lg > 0.5) svgEl("rect", { x: x0, y, width: lg, height: 12, rx: 3, fill: couleur }, gBarres); };
    const coulDetour = libre ? COUL.ink : COUL.faux;
    // 1 : le détour √a + √b
    ligne(by, libre ? `√a + √b = ${nombre(ra)} + ${nombre(rb)} = ${nombre(ra + rb)}` : `Ta formule : √9 + √16 = 3 + 4 = 7`, coulDetour);
    barre(by + 10, bx, ra * k, coulDetour);
    barre(by + 10, bx + ra * k + 2, rb * k, coulDetour);
    if (ra > 0 && rb > 0) svgEl("line", { x1: bx + ra * k + 1, x2: bx + ra * k + 1, y1: by + 6, y2: by + 26, stroke: COUL.ink, "stroke-width": 1.5 }, gBarres);
    // 2 : ton segment L, puis l'hypoténuse √(a+b)
    const y2 = by + 54;
    if (!libre && !st.fini) {
      ligne(y2, `Ton segment : L = ${nombre(st.L)}`, COUL.faux);
      barre(y2 + 10, bx, st.L * k, COUL.faux);
      svgEl("line", { x1: bx + 5 * k, x2: bx + 5 * k, y1: y2 + 4, y2: y2 + 28, stroke: COUL.p, "stroke-width": 2, "stroke-dasharray": "3 3" }, gBarres);
    } else {
      ligne(y2, `√(a + b) = ${libre ? racTxt(st.a + st.b) : "√25 = 5"}`, COUL.p);
      barre(y2 + 10, bx, c * k, COUL.p);
    }
  }

  function textes() {
    const { ra, rb, c } = geo(), { a, b, L } = st;
    if (libre) {
      lecture.innerHTML = echapper(`Côtés de l'angle droit : √${nombre(a)} ${exact(ra) ? "=" : "≈"} ${nombre(ra)} et √${nombre(b)} ${exact(rb) ? "=" : "≈"} ${nombre(rb)}. Hypoténuse (Pythagore) : √(${nombre(a)} + ${nombre(b)}) = ${racTxt(a + b)}.`)
        + (a > 0 && b > 0 ? ` <span class="vrai">Le chemin direct est plus court que le détour.</span>` : ` <span class="vrai">Le triangle est aplati : ici seulement, les deux longueurs sont égales.</span>`);
      cadre.message(html(`$\\sqrt{${fk(a)} + ${fk(b)}} = ${racTex(a + b)}$, alors que $\\sqrt{${fk(a)}} + \\sqrt{${fk(b)}} ${exact(ra + rb) ? "=" : "\\approx"} ${fk(ra + rb)}$.\nLa règle : $\\sqrt{a+b} \\le \\sqrt a + \\sqrt b$, avec égalité seulement si $a = 0$ ou $b = 0$. La racine ne passe que sur les produits : $\\sqrt{ab} = \\sqrt a \\times \\sqrt b$.`), "info");
      return;
    }
    if (st.fini) {
      lecture.innerHTML = `L = 5 : L² = 25 = 9 + 16. <span class="vrai">Le triangle se ferme : l'hypoténuse mesure √25 = 5, et non 3 + 4 = 7.</span>`;
      return;
    }
    const pos = L > c ? `<span class="rouge">Ton segment dépasse le sommet A</span> : il est trop long.` : `<span class="rouge">Ton segment n'atteint pas le sommet A</span> : il est trop court.`;
    lecture.innerHTML = `Ton segment mesure <b>L = ${echapper(nombre(L))}</b> : le carré construit dessus a une aire L² = ${echapper(nombre(L * L))}. Or, d'après Pythagore, le carré de l'hypoténuse a pour aire a + b = 9 + 16 = 25. ${pos}`;
  }

  function verifier() {
    if (libre || st.fini || st.L !== 5) return;
    st.fini = true;
    if (cur) cur.input.disabled = true;
    poignee.remove();
    dessiner();
    cadre.legende([
      { texte: "Ta formule : $\\sqrt9 + \\sqrt{16} = 7$, le détour par $C$", type: "faux" },
      { texte: "L'hypoténuse $\\sqrt{9+16} = 5$, le chemin direct", type: "juste" },
      { texte: "Carrés d'aires $a$ et $b$", type: "ref" },
    ]);
    cadre.repare("L'hypoténuse mesure $\\sqrt{9+16} = \\sqrt{25} = 5$ : c'est le côté du carré d'aire $a + b$. Le chemin direct de $B$ à $A$ est plus court que le détour par $C$ ($3 + 4 = 7$) : la racine d'une somme n'est pas la somme des racines.",
      "Pour $a > 0$ et $b > 0$ : $$\\sqrt{a+b} < \\sqrt a + \\sqrt b$$ La racine ne passe que sur les produits : $\\sqrt{ab} = \\sqrt a \\times \\sqrt b$.");
    reussir();
  }

  if (libre) {
    cadre.legende([{ texte: "Hypoténuse $\\sqrt{a+b}$ et carré d'aire $a + b$", type: "juste" }, { texte: "Côtés $\\sqrt a$, $\\sqrt b$ et leurs carrés", type: "ref" }]);
    curseur(cadre.controles, { label: "$a$", min: 0, max: 16, pas: 1, valeur: st.a, format: (v) => String(v), onInput: (v) => { st.a = v; dessiner(); } });
    curseur(cadre.controles, { label: "$b$", min: 0, max: 16, pas: 1, valeur: st.b, format: (v) => String(v), onInput: (v) => { st.b = v; dessiner(); } });
    dessiner();
    return null;
  }

  // poignée : glisser (souris, doigt) le long de la droite (BA), ou flèches du clavier
  poignee = svgEl("g", { class: `${P}-poignee`, tabindex: 0, role: "slider", "aria-label": "Longueur L de ton segment rouge", "aria-valuemin": 2, "aria-valuemax": 7 });
  svgEl("circle", { r: 22, fill: "transparent" }, poignee);
  svgEl("circle", { class: "vis", r: 9, fill: "#fff", stroke: COUL.faux, "stroke-width": 4 }, poignee);
  let actif = false;
  const versMath = (ev) => {
    const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return [fen.xmin + (q.x - ox) / u, fen.ymax - (q.y - oy) / u];
  };
  poignee.addEventListener("pointerdown", (ev) => { actif = true; try { poignee.setPointerCapture(ev.pointerId); } catch (e) { /* synthétique */ } ev.preventDefault(); });
  poignee.addEventListener("pointermove", (ev) => {
    if (!actif) return;
    const [x, y] = versMath(ev), { ra, d } = geo();
    fixerL((x - ra) * d[0] + y * d[1], true);
  });
  const fin = () => { if (actif) { actif = false; verifier(); } };
  poignee.addEventListener("pointerup", fin); poignee.addEventListener("pointercancel", fin);
  poignee.addEventListener("keydown", (ev) => {
    const dl = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1, PageUp: 1, PageDown: -1 }[ev.key];
    if (!dl) return;
    ev.preventDefault(); fixerL(st.L + dl); verifier();
  });
  gPoignee.appendChild(poignee);

  cadre.legende([
    { texte: "Ton segment rouge (au départ $\\sqrt9 + \\sqrt{16} = 7$)", type: "faux" },
    { texte: "Carré d'aire $a + b = 25$ (Pythagore)", type: "juste" },
    { texte: "Carrés d'aires $a = 9$ et $b = 16$", type: "ref" },
  ]);
  cur = curseur(cadre.controles, { label: "Longueur de ton segment $L$", min: 2, max: 7, pas: 0.1, valeur: st.L, onInput: (v) => { fixerL(v); verifier(); } });
  cadre.message(html("Avec ta formule, l'hypoténuse d'un triangle de côtés $3$ et $4$ mesurerait $\\sqrt9 + \\sqrt{16} = 7$ au lieu de $5$ : **ton segment rouge dépasse le sommet $A$**, le triangle ne se ferme pas. Toutes les longueurs calculées ainsi sont trop grandes."), "consequence");
  dessiner();
  onEtat("observation");
  return null;
}

// ------------------------------------------------------------------
// carre : √(x²) = |x|, pas x
// ------------------------------------------------------------------
function scenarioCarre({ cadre, libre, reussir, onEtat }) {
  cadre.consigne(libre
    ? "Déplace le point $x$ : on élève au carré, puis on prend la racine. Le résultat n'est jamais négatif."
    : "Déplace le point $x$ vers les nombres négatifs et compare ta formule (en rouge) à la vraie valeur de $\\sqrt{x^2}$ (en violet). Puis répare la partie gauche de ta courbe.");
  if (!libre) {
    const duel = creerDuel(cadre);
    duel.faux("$\\sqrt{x^2} = x$ : la racine « annule » le carré.\nDonc $\\sqrt{(-3)^2} = -3$.");
    duel.vrai("$\\sqrt{(-3)^2} = \\sqrt{9} = 3$.\nUne racine carrée n'est jamais négative.");
  }
  const fen = { xmin: -6, xmax: 6, ymin: -3, ymax: 5 };
  const W = largeurScene(cadre.scene), etroit = W < 560;
  const H = Math.round(W * (etroit ? 0.72 : 0.55));
  const r = creerRepere(cadre.scene, { ...fen, largeur: W, hauteur: H, pasX: 1, pasY: 1 });
  const { svg, X, Y } = r;
  svg.setAttribute("aria-label", libre ? "Courbe de y = racine de x carré, en V, et droite y = x" : "Courbe de y = racine de x carré, en V, et ta droite rouge y = x");
  const lecture = creerLecture(cadre);
  const vraie = (x) => Math.sqrt(x * x);
  let m = 1, fini = false, vuNegatif = false; // ta formule : y = x pour x ≥ 0, y = m·x pour x < 0

  if (libre) r.courbe((x) => x, { couleur: COUL.mute, epaisseur: 2, tirets: "7 6" });
  r.courbe(vraie, { couleur: COUL.p, epaisseur: 4 });
  const rougeD = libre ? null : r.courbe((x) => x, { couleur: COUL.faux, epaisseur: 3, tirets: "9 7", de: 0 });
  const rougeG = libre ? null : r.courbe((x) => m * x, { couleur: COUL.faux, epaisseur: 3, de: fen.xmin, a: 0 });
  const etiq = (x, y, s, couleur, ancre = "start") => {
    const t = svgEl("text", { x: X(x), y: Y(y), "text-anchor": ancre, style: `font-size:13px;fill:${couleur};font-weight:800`, "paint-order": "stroke", stroke: COUL.fond, "stroke-width": 4, "stroke-linejoin": "round" }, r.calques.haut);
    t.textContent = s; return t;
  };
  etiq(4.1, 4.1 + 0.5, "y = √(x²)", COUL.p, "end");
  if (libre) etiq(4.6, 3.6, "y = x", COUL.mute, "start");

  // point test
  const vSonde = svgEl("line", { y1: 0, y2: H, stroke: COUL.ink, "stroke-width": 1.2, "stroke-dasharray": "3 4", opacity: 0.55 }, r.calques.fond);
  const ptRouge = libre ? null : r.point(0, 0, { couleur: COUL.faux, rayon: 6 });
  const ptVrai = r.point(0, 0, { couleur: COUL.p, rayon: 7 });
  const sonde = r.point(2, 0, {
    deplacable: true, couleur: COUL.ink, rayon: 8, label: "Nombre x à tester", pasClavier: 0.5,
    contrainte: (x) => ({ x: Math.round(borne(x, fen.xmin + 0.2, fen.xmax - 0.2) * 10) / 10, y: 0 }),
    onDeplace: (q) => majSonde(q.x),
  });
  svg.addEventListener("pointerdown", (ev) => {
    if (ev.target.closest(".visu-poignee")) return;
    const x = Math.round(borne(r.pointeur(ev).x, fen.xmin + 0.2, fen.xmax - 0.2) * 10) / 10;
    sonde.maj(x, 0); majSonde(x);
  });

  // poignée de réparation : relève la partie gauche de ta droite (apparaît après un passage en x négatif)
  const XP = -1.5; // abscisse de la poignée de réparation (cible : y = 1,5, soit y = −x)
  const reparation = libre ? null : r.point(XP, XP, {
    deplacable: true, couleur: COUL.faux, rayon: 8, label: "Partie gauche de ta courbe rouge : monter ou descendre", pasClavier: 0.5,
    contrainte: (x, y) => { let yy = Math.round(borne(y, fen.ymin + 0.1, fen.ymax - 0.1) * 10) / 10; if (Math.abs(yy + XP) < 0.15) yy = -XP; return { x: XP, y: yy }; },
    onDeplace: (q) => { m = q.y / XP; majRouge(); majSonde(sonde.pos().x); },
  });
  if (reparation) reparation.style.display = "none";

  function majRouge() {
    rougeG.maj((x) => m * x);
    if (!fini && m === -1) reparer();
  }

  function majSonde(x) {
    const yv = vraie(x), yr = x >= 0 ? x : m * x;
    vSonde.setAttribute("x1", X(x)); vSonde.setAttribute("x2", X(x));
    ptVrai.maj(x, yv); ptVrai.style.display = yv <= fen.ymax ? "" : "none";
    if (ptRouge) { ptRouge.maj(x, yr); ptRouge.style.display = !fini && yr >= fen.ymin && yr <= fen.ymax && Math.abs(yr - yv) > 1e-9 ? "" : "none"; }
    const base = `<b>x = ${echapper(nombre(x))}</b> : x² = ${echapper(par(x))}² = ${echapper(nombre(x * x))}, puis √${echapper(nombre(x * x))} = ${echapper(nombre(yv))}.`;
    let t;
    if (libre) t = `${base} <span class="vrai">√(x²) = ${x < 0 ? `−x = |x|` : "x = |x|"}.</span>`;
    else if (fini) t = `${base} <span class="vrai">${x < 0 ? `C'est −x = −${echapper(par(x))} = ${echapper(nombre(-x))}` : "C'est x"} : √(x²) = |x|.</span>`;
    else if (x >= 0) t = `${base} Ici √(x²) = x : ta formule marche… pour les nombres positifs. <span class="faux">Va voir à gauche de 0.</span>`;
    else {
      const mTxt = m === 1 ? "" : m === -1 ? "−" : nombre(m);
      t = `${base} <span class="rouge">Ta formule${m === 1 ? "" : ` (à gauche : y = ${echapper(mTxt)}x)`} donne ${echapper(nombre(yr))}</span>${m === 1 ? " : un résultat négatif pour une racine carrée, c'est impossible." : Math.abs(yr - yv) < 1e-9 ? "." : `, pas ${echapper(nombre(yv))}.`}`;
      if (!vuNegatif) { vuNegatif = true; reparation.style.display = ""; onEtat("x négatif"); }
      t += " <b>Répare : fais monter la poignée rouge de gauche jusqu'à ce que ta courbe colle au V violet.</b>";
    }
    lecture.innerHTML = t;
  }

  function reparer() {
    fini = true;
    reparation.style.display = "none";
    rougeG.style.display = "none"; rougeD.style.display = "none";
    majSonde(sonde.pos().x);
    cadre.legende([
      { texte: "Ta formule de départ : $y = x$", type: "faux" },
      { texte: "$y = \\sqrt{x^2} = |x|$ : le V", type: "juste" },
    ]);
    cadre.repare("Pour $x < 0$, $\\sqrt{x^2} = -x$, qui est positif : $\\sqrt{(-3)^2} = 3 = -(-3)$. Pour $x \\ge 0$, $\\sqrt{x^2} = x$. Les deux morceaux forment le V de la valeur absolue.",
      "$$\\sqrt{x^2} = |x| = \\begin{cases} x & \\text{si } x \\ge 0 \\\\ -x & \\text{si } x < 0 \\end{cases}$$");
    reussir();
  }

  if (libre) {
    cadre.legende([{ texte: "$y = \\sqrt{x^2} = |x|$", type: "juste" }, { texte: "$y = x$, pour comparer", type: "ref" }]);
    cadre.message(html("La règle : $\\sqrt{x^2} = |x|$, car une racine carrée est toujours positive ou nulle. À l'inverse, $(\\sqrt x)^2 = x$, mais seulement pour $x \\ge 0$."), "info");
  } else {
    cadre.legende([{ texte: "Ta formule : $y = x$", type: "faux" }, { texte: "La vraie courbe $y = \\sqrt{x^2}$", type: "juste" }]);
    cadre.message(html("Avec ta formule, $\\sqrt{(-3)^2}$ vaudrait $-3$ : une racine carrée **négative**, c'est impossible. Concrètement, la distance entre les abscisses $0$ et $-3$, $\\sqrt{(-3-0)^2}$, vaudrait $-3$ : **une distance négative**."), "consequence");
    majRouge();
    onEtat("observation");
  }
  majSonde(2);
  return null;
}
