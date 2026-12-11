// Visu « identites » : les identités remarquables prouvées par les aires.
// carre-somme : (a+b)² = a² + b² oublie les deux rectangles ab ; difference : (a−b)² = a² − b² garde deux bandes en trop.
import { COUL, svgEl, cadreVisu, curseur, bouton, animer, uneFois, largeurScene, nombre } from "./commun.js";
import { echapper, rendreMaths } from "../maths.js";

const P = "v-identites";

export const meta = {
  id: "identites",
  titre: "Identités remarquables : la preuve par les aires",
  cas: {
    "carre-somme": { titre: "Le carré d'une somme", notion: "developpement", idee_fausse: "$(a+b)^2 = a^2 + b^2$" },
    "difference": { titre: "Le carré d'une différence", notion: "developpement", idee_fausse: "$(a-b)^2 = a^2 - b^2$" },
  },
};

// ------------------------------------------------------------------
// Outils locaux
// ------------------------------------------------------------------
const CSS = `
.${P}-duel{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}
.${P}-carte{border:2px solid;border-radius:12px;padding:8px 12px 10px;display:grid;gap:4px;align-content:start}
.${P}-carte>span{font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
.${P}-carte>div{font-size:15px;line-height:1.55}
.${P}-faux{border-color:var(--faux);background:var(--fauxS)}.${P}-faux>span,.${P}-faux .katex{color:var(--faux)}
.${P}-vrai{border-color:var(--p);background:var(--pS)}.${P}-vrai>span,.${P}-vrai .katex{color:var(--p)}
.${P}-piece{cursor:grab;outline:none}.${P}-piece.tenu{cursor:grabbing}
.${P}-piece:focus-visible>rect:first-child{stroke:var(--sun);stroke-width:5}
.${P}-piece.tenu>rect:first-child{filter:drop-shadow(0 4px 0 rgba(28,25,52,.35))}
`;
function injecterStyle() {
  if (document.getElementById(`${P}-style`)) return;
  const s = document.createElement("style");
  s.id = `${P}-style`; s.textContent = CSS;
  document.head.appendChild(s);
}

// Nombre pour KaTeX : virgule protégée, signe moins ASCII
const fk = (x, d = 2) => nombre(x, d).replace("−", "-").replace(",", "{,}");
// Texte sûr avec $maths$, **gras** et retours à la ligne
const html = (t) => echapper(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");

const FM = "KaTeX_Math,'Times New Roman',serif", FN = "KaTeX_Main,'Times New Roman',serif";
// Petite formule dans le SVG : lettres en italique mathématique, ^2 ou ^{..} en exposant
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
let nMotif = 0;
function motifHachures(defs, couleur, opacite = 0.5) {
  const id = `${P}-h${++nMotif}`;
  const pat = svgEl("pattern", { id, width: 9, height: 9, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
  svgEl("line", { x1: 0, y1: 0, x2: 0, y2: 9, stroke: couleur, "stroke-width": 2.4, opacity: opacite }, pat);
  return `url(#${id})`;
}
function pointSVG(svg, ev) {
  const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
// Glisser un groupe SVG (souris, doigt, stylet)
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
  d.innerHTML = `<div class="${P}-carte ${P}-faux"><span>Ta formule</span><div></div></div><div class="${P}-carte ${P}-vrai"><span>La réalité</span><div></div></div>`;
  const [cf, cv] = d.querySelectorAll(`.${P}-carte>div`);
  cadre.racine.insertBefore(d, cadre.scene);
  const poser = (e, t) => { e.innerHTML = html(t); rendreMaths(e); };
  return { faux: (t) => poser(cf, t), vrai: (t) => poser(cv, t) };
}
const borne = (v, a, b) => Math.max(a, Math.min(b, v));

// Couleurs des morceaux
const F_A = "#ddd5ff", F_B = "#efebff", F_AB = "#ffe39b", F_VIDE = "#ffffff";

// Cote (trait de mesure) horizontal ou vertical avec son étiquette
function cote(parent, x1, y1, x2, y2, src, taille = 17) {
  const vert = Math.abs(x1 - x2) < 0.5;
  if ((vert ? Math.abs(y2 - y1) : Math.abs(x2 - x1)) < 6) return;
  svgEl("line", { x1, y1, x2, y2, stroke: COUL.mute, "stroke-width": 1.4 }, parent);
  for (const [x, y] of [[x1, y1], [x2, y2]]) svgEl("line", vert ? { x1: x - 4, y1: y, x2: x + 4, y2: y } : { x1: x, y1: y - 4, x2: x, y2: y + 4 }, parent).setAttribute("stroke", COUL.mute);
  if (vert) formuleSVG(parent, x1 - 7, (y1 + y2) / 2 + taille * 0.35, src, { taille, ancre: "end" });
  else formuleSVG(parent, (x1 + x2) / 2, y1 - 6, src, { taille });
}
// Étiquette centrée dans un rectangle : formule + valeur si la place le permet
function etiquette(parent, cx, cy, w, h, src, val, { couleur = COUL.ink, sous = null } = {}) {
  const m = Math.min(w, h);
  if (m < 20 || w < 26) return;
  // taille qui tient dans la largeur (environ 0,5 em par caractère)
  const t = Math.min(Math.max(12, Math.min(24, m * 0.3)), (w - 8) / (0.5 * src.length));
  if (t < 10) return;
  const deux = (val !== undefined || sous) && m >= 50 && w >= 58;
  const trois = deux && val !== undefined && sous && m >= 84;
  const y0 = cy + (trois ? -t * 0.45 : deux ? -3 : t * 0.35);
  formuleSVG(parent, cx, y0, src, { taille: t, couleur });
  if (deux && val !== undefined) formuleSVG(parent, cx, y0 + t * 0.98, "= " + nombre(val), { taille: Math.max(11, t * 0.7), couleur });
  if ((deux && val === undefined && sous) || trois) texteSVG(parent, cx, y0 + t * (trois ? 1.9 : 0.95), sous, { taille: Math.max(11, t * 0.55), couleur });
}
function region(parent, x, y, w, h, { fond, trait = COUL.ink, tirets = null, src, val, couleur, sous }) {
  const gr = svgEl("g", {}, parent);
  svgEl("rect", { x, y, width: Math.max(0, w), height: Math.max(0, h), fill: fond, stroke: trait, "stroke-width": 2, "stroke-dasharray": tirets }, gr);
  if (src) etiquette(gr, x + w / 2, y + h / 2, w, h, src, val, { couleur, sous });
  return gr;
}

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
  (cas === "difference" ? scenarioDifference : scenarioSomme)(ctx);
  return {
    detruire() { arrets.forEach((f) => f()); arrets.clear(); el.innerHTML = ""; },
  };
}

// Anime un groupe d'une position à une autre (translate)
function deplacer(arrets, g, de, vers, fin) {
  let stop = null;
  stop = animer(240, (k) => {
    const e = 1 - (1 - k) ** 3;
    g.setAttribute("transform", `translate(${de.x + (vers.x - de.x) * e},${de.y + (vers.y - de.y) * e})`);
  }, () => { if (stop) arrets.delete(stop); fin?.(); });
  arrets.add(stop);
}

// Préparation commune : scène SVG
function scene(cadre) {
  const W = largeurScene(cadre.scene), H = Math.round(W * (W < 560 ? 0.68 : 0.56));
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" }, cadre.scene);
  const defs = svgEl("defs", {}, svg);
  const g = svgEl("g", {}, svg);
  return { W, H, svg, defs, g };
}

// ------------------------------------------------------------------
// (a + b)² : les deux rectangles ab oubliés
// ------------------------------------------------------------------
function scenarioSomme({ cadre, libre, arrets, onEtat, reussir }) {
  const st = { a: 3, b: 2, places: { haut: false, bas: false }, utilisees: { p1: false, p2: false }, ecart: 0 };
  cadre.consigne(libre
    ? "Fais varier $a$ et $b$, puis écarte les morceaux : le carré de côté $a+b$ contient toujours $a^2$, $b^2$ et deux rectangles $ab$."
    : "Ta formule ne garde que les deux carrés. Fais glisser les deux rectangles jaunes dans les trous du carré (au clavier : Tab puis Entrée).");
  const duel = libre ? null : creerDuel(cadre);
  const { W, H, svg, defs, g } = scene(cadre);
  svg.setAttribute("aria-label", "Carré de côté a plus b découpé en a carré, b carré et deux rectangles a fois b");
  const hach = motifHachures(defs, COUL.faux);
  // p1 : rectangle b × a (va en haut à droite) ; p2 : rectangle a × b (va en bas à gauche)
  const PIECES = [{ id: "p1", w: () => st.b, h: () => st.a }, { id: "p2", w: () => st.a, h: () => st.b }];

  function geo() {
    const { a, b } = st, n = a + b, m = Math.max(a, b);
    const mL = 34, mT = 30, mR = 10, mB = 12, gap = 40, gT = 14;
    const LW = W - mL - mR, LH = H - mT - mB;
    let s, ox, oy, bac = null;
    if (libre) {
      s = Math.min(LW - 40, LH - 34) / n;
      ox = mL + (LW - n * s) / 2; oy = mT + (LH - n * s) / 2;
    } else {
      const sR = Math.min((LW - gap) / (n + m), (LH - gT) / n);
      const sB = Math.min((LW - gT) / n, (LH - gap) / (n + m));
      const droite = sR >= sB; s = droite ? sR : sB;
      const TW = droite ? (n + m) * s + gap : n * s + gT, TH = droite ? n * s + gT : (n + m) * s + gap;
      ox = mL + (LW - TW) / 2; oy = mT + (LH - TH) / 2;
      if (droite) { const x = ox + n * s + gap; bac = { p1: { x, y: oy }, p2: { x, y: oy + a * s + gT }, zone: { x: x - 8, y: oy - 8, w: m * s + 16, h: n * s + gT + 16 } }; }
      else { const y = oy + n * s + gap; bac = { p1: { x: ox, y }, p2: { x: ox + b * s + gT, y }, zone: { x: ox - 8, y: y - 8, w: n * s + gT + 16, h: m * s + 16 } }; }
    }
    const slots = {
      haut: { x: ox + a * s, y: oy, w: b * s, h: a * s },
      bas: { x: ox, y: oy + a * s, w: a * s, h: b * s },
    };
    return { s, ox, oy, bac, slots };
  }

  function trou(sl) {
    svgEl("rect", { x: sl.x, y: sl.y, width: sl.w, height: sl.h, fill: COUL.fauxS }, g);
    svgEl("rect", { x: sl.x, y: sl.y, width: sl.w, height: sl.h, fill: hach }, g);
    svgEl("rect", { x: sl.x + 1, y: sl.y + 1, width: sl.w - 2, height: sl.h - 2, fill: "none", stroke: COUL.faux, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
    const m = Math.min(sl.w, sl.h);
    if (m >= 34 && sl.w >= 56) {
      const t = Math.max(12, Math.min(20, m * 0.26));
      svgEl("rect", { x: sl.x + sl.w / 2 - Math.min(sl.w - 8, 74) / 2, y: sl.y + sl.h / 2 - t * 1.25, width: Math.min(sl.w - 8, 74), height: t * 2.4, rx: 7, fill: "#fff", opacity: 0.92 }, g);
      formuleSVG(g, sl.x + sl.w / 2, sl.y + sl.h / 2 - t * 0.1, "ab = " + nombre(st.a * st.b), { taille: t, couleur: COUL.faux });
      texteSVG(g, sl.x + sl.w / 2, sl.y + sl.h / 2 + t * 0.95, "oublié", { taille: Math.max(11, t * 0.62), couleur: COUL.faux });
    }
  }

  function creerPiece(p, L) {
    const pos = L.bac[p.id], w = p.w() * L.s, h = p.h() * L.s;
    const gp = svgEl("g", { class: `${P}-piece`, tabindex: 0, role: "button", transform: `translate(${pos.x},${pos.y})`,
      "aria-label": `Rectangle ab de ${nombre(p.w())} sur ${nombre(p.h())} : appuie sur Entrée pour le placer dans le carré` }, g);
    svgEl("rect", { width: w, height: h, fill: F_AB, stroke: COUL.ink, "stroke-width": 2 }, gp);
    etiquette(gp, w / 2, h / 2, w, h, "ab", st.a * st.b);
    let cur = { ...pos }, off = null;
    const libres = () => Object.entries(L.slots).filter(([k, sl]) => !st.places[k] && Math.abs(sl.w - w) < 0.5 && Math.abs(sl.h - h) < 0.5);
    const placer = (k) => {
      const sl = L.slots[k];
      gp.style.pointerEvents = "none";
      deplacer(arrets, gp, cur, sl, () => { st.places[k] = true; st.utilisees[p.id] = true; onEtat("rectangle placé"); maj(); });
    };
    glissable(gp, svg, {
      debut(q) { off = { x: q.x - cur.x, y: q.y - cur.y }; g.appendChild(gp); gp.classList.add("tenu"); },
      bouge(q) { cur = { x: borne(q.x - off.x, 0, W - w), y: borne(q.y - off.y, 0, H - h) }; gp.setAttribute("transform", `translate(${cur.x},${cur.y})`); },
      fin() {
        gp.classList.remove("tenu");
        const cx = cur.x + w / 2, cy = cur.y + h / 2, tol = Math.max(14, Math.min(w, h) * 0.3);
        const ok = libres().find(([, sl]) => cx > sl.x - tol && cx < sl.x + sl.w + tol && cy > sl.y - tol && cy < sl.y + sl.h + tol);
        if (ok) placer(ok[0]); else deplacer(arrets, gp, cur, pos, () => { cur = { ...pos }; });
      },
    });
    gp.addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault();
      const ok = libres()[0]; if (ok) placer(ok[0]);
    });
  }

  function dessiner() {
    g.innerHTML = "";
    const L = geo(), { s, ox, oy } = L, { a, b } = st, n = a + b, e = st.ecart;
    cote(g, ox - e, oy - 14 - e, ox + a * s - e, oy - 14 - e, "a"); cote(g, ox + a * s + e, oy - 14 - e, ox + n * s + e, oy - 14 - e, "b");
    cote(g, ox - 14 - e, oy - e, ox - 14 - e, oy + a * s - e, "a"); cote(g, ox - 14 - e, oy + a * s + e, ox - 14 - e, oy + n * s + e, "b");
    region(g, ox - e, oy - e, a * s, a * s, { fond: F_A, src: "a^2", val: a * a });
    region(g, ox + a * s + e, oy + a * s + e, b * s, b * s, { fond: F_B, src: "b^2", val: b * b });
    if (libre) {
      region(g, ox + a * s + e, oy - e, b * s, a * s, { fond: F_AB, src: "ab", val: a * b });
      region(g, ox - e, oy + a * s + e, a * s, b * s, { fond: F_AB, src: "ab", val: a * b });
    } else {
      for (const [k, sl] of Object.entries(L.slots)) {
        if (st.places[k]) region(g, sl.x, sl.y, sl.w, sl.h, { fond: F_AB, src: "ab", val: a * b });
        else trou(sl);
      }
    }
    svgEl("rect", { x: ox, y: oy, width: n * s, height: n * s, fill: "none", stroke: COUL.p, "stroke-width": 4, opacity: Math.max(0, 1 - e / 12) }, g);
    if (!libre) {
      const restantes = PIECES.filter((p) => !st.utilisees[p.id]);
      if (restantes.length) {
        const z = L.bac.zone;
        svgEl("rect", { x: z.x, y: z.y, width: z.w, height: z.h, rx: 10, fill: "none", stroke: COUL.mute, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
        texteSVG(g, z.x + z.w / 2, z.y - 6, "À placer", { taille: 12 });
        for (const p of restantes) creerPiece(p, L);
      }
    }
  }

  function textes() {
    const { a, b } = st, n = a + b, A = a * a, B = b * b, AB = a * b, N = n * n;
    const nb = Object.values(st.places).filter(Boolean).length;
    if (duel) {
      duel.faux(`$(a+b)^2 = a^2 + b^2$\nAvec $a = ${fk(a)}$ et $b = ${fk(b)}$ : $a^2 + b^2 = ${fk(A)} + ${fk(B)} = ${fk(A + B)}$`);
      duel.vrai(`Le carré de côté $a + b = ${fk(n)}$ a pour aire $${"{" + fk(n) + "}"}^2 = ${fk(N)}$`);
    }
    if (libre) {
      cadre.message(html(`La règle : $(a+b)^2 = a^2 + 2ab + b^2$.\nIci : $${fk(N)} = ${fk(A)} + 2 \\times ${fk(AB)} + ${fk(B)}$.`), "info");
    } else if (nb === 2) {
      cadre.repare(`Les quatre morceaux remplissent le carré : $a^2 + ab + ab + b^2 = ${fk(A)} + ${fk(AB)} + ${fk(AB)} + ${fk(B)} = ${fk(N)}$. Les deux rectangles $ab$ donnent le terme $2ab$.`,
        "$$(a+b)^2 = a^2 + 2ab + b^2$$");
      reussir();
    } else if (nb === 1) {
      cadre.message(html(`Encore un rectangle : il manque toujours $ab = ${fk(AB)}$ pour remplir le carré.`), "info");
    } else {
      cadre.message(html(`Avec ta formule, le carré de côté $a+b$ perd ses deux rectangles $ab$ : il manque **${nombre(2 * AB)}** unités d'aire sur ${nombre(N)}, soit **${Math.round((100 * 2 * AB) / N)}\u00a0%** du carré.`), "consequence");
    }
  }
  function maj() { dessiner(); textes(); }

  cadre.legende(libre
    ? [{ texte: "Carré de côté $a+b$", type: "juste" }, { texte: "Rectangles $ab$", type: "ref" }]
    : [{ texte: "Ce que ta formule oublie", type: "faux" }, { texte: "Le vrai carré de côté $a+b$", type: "juste" }, { texte: "Rectangles $ab$ à placer", type: "ref" }]);
  curseur(cadre.controles, { label: "$a$", min: 1, max: 5, pas: 0.5, valeur: st.a, onInput: (v) => { st.a = v; maj(); } });
  curseur(cadre.controles, { label: "$b$", min: 1, max: 5, pas: 0.5, valeur: st.b, onInput: (v) => { st.b = v; maj(); } });
  if (libre) boutonEcart(cadre, st, arrets, dessiner);
  maj();
}

function boutonEcart(cadre, st, arrets, dessiner) {
  let ouvert = false, stop = null;
  const b = bouton(cadre.controles, "Écarter les morceaux", () => {
    ouvert = !ouvert; b.textContent = ouvert ? "Rassembler les morceaux" : "Écarter les morceaux";
    b.classList.toggle("on", ouvert);
    const de = st.ecart, vers = ouvert ? 14 : 0;
    if (stop) { stop(); arrets.delete(stop); }
    stop = animer(320, (k) => { st.ecart = de + (vers - de) * (1 - (1 - k) ** 3); dessiner(); });
    arrets.add(stop);
  });
}

// ------------------------------------------------------------------
// (a − b)² : les deux bandes en trop
// ------------------------------------------------------------------
function scenarioDifference({ cadre, libre, arrets, onEtat, reussir }) {
  const st = { a: 5, b: 2, retires: { r1: false, r2: false }, ecart: 0 };
  cadre.consigne(libre
    ? "Fais varier $a$ et $b$ (avec $a > b$) : le carré de côté $a$ se découpe en $(a-b)^2$, deux bandes $(a-b)b$ et le coin $b^2$."
    : "Ta formule enlève seulement le coin $b^2$. Sors du carré les deux bandes rouges en trop, pour ne garder que le carré violet (au clavier : Tab puis Entrée).");
  const duel = libre ? null : creerDuel(cadre);
  const { W, H, svg, defs, g } = scene(cadre);
  svg.setAttribute("aria-label", "Carré de côté a découpé en un carré de côté a moins b, deux bandes et un coin b carré");
  const hachCoin = motifHachures(defs, COUL.mute, 0.45);
  // r1 : bande droite b × (a−b) ; r2 : bande du bas (a−b) × b
  const PIECES = [{ id: "r1", w: () => st.b, h: () => st.a - st.b }, { id: "r2", w: () => st.a - st.b, h: () => st.b }];

  function geo() {
    const { a, b } = st, c = a - b, m = Math.max(b, c);
    const mL = 34, mT = 30, mR = 10, mB = 12, gap = 40, gT = 14;
    const LW = W - mL - mR, LH = H - mT - mB;
    let s, ox, oy, bac = null;
    if (libre) {
      s = Math.min(LW - 40, LH - 34) / a;
      ox = mL + (LW - a * s) / 2; oy = mT + (LH - a * s) / 2;
    } else {
      const sR = Math.min((LW - gap) / (a + m), (LH - gT) / a);
      const sB = Math.min((LW - gT) / a, (LH - gap) / (a + m));
      const droite = sR >= sB; s = droite ? sR : sB;
      const TW = droite ? (a + m) * s + gap : a * s + gT, TH = droite ? a * s + gT : (a + m) * s + gap;
      ox = mL + (LW - TW) / 2; oy = mT + (LH - TH) / 2;
      if (droite) { const x = ox + a * s + gap; bac = { r1: { x, y: oy }, r2: { x, y: oy + c * s + gT }, zone: { x: x - 8, y: oy - 8, w: m * s + 16, h: a * s + gT + 16 } }; }
      else { const y = oy + a * s + gap; bac = { r1: { x: ox, y }, r2: { x: ox + b * s + gT, y }, zone: { x: ox - 8, y: y - 8, w: a * s + gT + 16, h: m * s + 16 } }; }
    }
    const place = { r1: { x: ox + c * s, y: oy }, r2: { x: ox, y: oy + c * s } };
    return { s, ox, oy, c, bac, place };
  }

  function creerPiece(p, L) {
    const pos = L.place[p.id], w = p.w() * L.s, h = p.h() * L.s;
    const gp = svgEl("g", { class: `${P}-piece`, tabindex: 0, role: "button", transform: `translate(${pos.x},${pos.y})`,
      "aria-label": `Bande en trop de ${nombre(p.w())} sur ${nombre(p.h())} : appuie sur Entrée pour la sortir du carré` }, g);
    svgEl("rect", { width: w, height: h, fill: COUL.fauxS, stroke: COUL.faux, "stroke-width": 2.5 }, gp);
    etiquette(gp, w / 2, h / 2, w, h, "(a − b)b", (st.a - st.b) * st.b, { couleur: COUL.faux, sous: "en trop" });
    let cur = { ...pos }, off = null;
    const sortir = () => {
      gp.style.pointerEvents = "none";
      deplacer(arrets, gp, cur, L.bac[p.id], () => { st.retires[p.id] = true; onEtat("bande retirée"); maj(); });
    };
    glissable(gp, svg, {
      debut(q) { off = { x: q.x - cur.x, y: q.y - cur.y }; g.appendChild(gp); gp.classList.add("tenu"); },
      bouge(q) { cur = { x: borne(q.x - off.x, 0, W - w), y: borne(q.y - off.y, 0, H - h) }; gp.setAttribute("transform", `translate(${cur.x},${cur.y})`); },
      fin() {
        gp.classList.remove("tenu");
        const cx = cur.x + w / 2, cy = cur.y + h / 2, cote = st.a * L.s;
        const dedans = cx > L.ox && cx < L.ox + cote && cy > L.oy && cy < L.oy + cote;
        if (!dedans) sortir(); else deplacer(arrets, gp, cur, pos, () => { cur = { ...pos }; });
      },
    });
    gp.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); sortir(); } });
  }

  function dessiner() {
    g.innerHTML = "";
    const L = geo(), { s, ox, oy, c } = L, { a, b } = st, e = st.ecart;
    cote(g, ox - e, oy - 14 - e, ox + c * s - e, oy - 14 - e, "a − b"); cote(g, ox + c * s + e, oy - 14 - e, ox + a * s + e, oy - 14 - e, "b");
    cote(g, ox - 14 - e, oy - e, ox - 14 - e, oy + a * s + e, "a");
    // carré (a − b)²
    region(g, ox - e, oy - e, c * s, c * s, { fond: F_A, src: "(a − b)^2", val: c * c });
    if (libre) {
      region(g, ox + c * s + e, oy - e, b * s, c * s, { fond: F_AB, src: "(a − b)b", val: c * b });
      region(g, ox - e, oy + c * s + e, c * s, b * s, { fond: F_AB, src: "(a − b)b", val: c * b });
      region(g, ox + c * s + e, oy + c * s + e, b * s, b * s, { fond: F_B, src: "b^2", val: b * b });
    } else {
      // coin b² déjà retiré par ta formule
      svgEl("rect", { x: ox + c * s, y: oy + c * s, width: b * s, height: b * s, fill: "#fff" }, g);
      svgEl("rect", { x: ox + c * s, y: oy + c * s, width: b * s, height: b * s, fill: hachCoin, stroke: COUL.mute, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      if (b * s >= 40) {
        const t = Math.max(12, Math.min(18, b * s * 0.24));
        svgEl("rect", { x: ox + c * s + b * s / 2 - 30, y: oy + c * s + b * s / 2 - t * 1.2, width: 60, height: t * 2.3, rx: 7, fill: "#fff", opacity: 0.92 }, g);
        formuleSVG(g, ox + c * s + b * s / 2, oy + c * s + b * s / 2, "b^2", { taille: t, couleur: COUL.mute });
        texteSVG(g, ox + c * s + b * s / 2, oy + c * s + b * s / 2 + t * 0.9, "retiré", { taille: Math.max(11, t * 0.62) });
      }
      // emplacements des bandes déjà sorties
      for (const p of PIECES) if (st.retires[p.id]) {
        const pl = L.place[p.id];
        svgEl("rect", { x: pl.x, y: pl.y, width: p.w() * s, height: p.h() * s, fill: F_VIDE, stroke: COUL.mute, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      }
    }
    svgEl("rect", { x: ox, y: oy, width: a * s, height: a * s, fill: "none", stroke: COUL.ink, "stroke-width": 2, opacity: Math.max(0, 1 - e / 12) }, g);
    svgEl("rect", { x: ox - e, y: oy - e, width: c * s, height: c * s, fill: "none", stroke: COUL.p, "stroke-width": 4 }, g);
    if (!libre) {
      const z = L.bac.zone;
      svgEl("rect", { x: z.x, y: z.y, width: z.w, height: z.h, rx: 10, fill: "none", stroke: COUL.mute, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      texteSVG(g, z.x + z.w / 2, z.y - 6, "Retiré du carré", { taille: 12 });
      for (const p of PIECES) {
        if (st.retires[p.id]) {
          const q = L.bac[p.id], w = p.w() * s, h = p.h() * s;
          region(g, q.x, q.y, w, h, { fond: "#f4f2f8", trait: COUL.mute, src: "(a − b)b", val: c * b, couleur: COUL.mute });
        } else creerPiece(p, L);
      }
    }
  }

  function textes() {
    const { a, b } = st, c = a - b, A = a * a, B = b * b, AB = a * b, C = c * c;
    const nb = Object.values(st.retires).filter(Boolean).length;
    if (duel) {
      duel.faux(`$(a-b)^2 = a^2 - b^2$\nAvec $a = ${fk(a)}$ et $b = ${fk(b)}$ : $a^2 - b^2 = ${fk(A)} - ${fk(B)} = ${fk(A - B)}$`);
      duel.vrai(`Le carré de côté $a - b = ${fk(c)}$ a pour aire $${"{" + fk(c) + "}"}^2 = ${fk(C)}$`);
    }
    if (libre) {
      cadre.message(html(`$a^2 = (a-b)^2 + 2(a-b)b + b^2$ et $(a-b)b = ab - b^2$, donc la règle : $(a-b)^2 = a^2 - 2ab + b^2$.\nIci : $${fk(C)} = ${fk(A)} - ${fk(2 * AB)} + ${fk(B)}$.`), "info");
    } else if (nb === 2) {
      cadre.repare(`Il ne reste que le carré violet. Tu as retiré le coin $b^2$ et deux bandes $(a-b)b = ab - b^2$ : en tout $b^2 + 2(ab - b^2) = 2ab - b^2$. Il reste donc $a^2 - 2ab + b^2 = ${fk(A)} - ${fk(2 * AB)} + ${fk(B)} = ${fk(C)}$.`,
        "$$(a-b)^2 = a^2 - 2ab + b^2$$");
      reussir();
    } else if (nb === 1) {
      cadre.message(html(`Plus qu'une bande rouge : elle compte encore $(a-b)b = ${fk(c * b)}$ en trop.`), "info");
    } else {
      cadre.message(html(`Avec ta formule, tu gardes **${nombre(A - B)}** au lieu de **${nombre(C)}** : les deux bandes rouges (${nombre(c)} × ${nombre(b)} chacune) sont comptées en trop, soit ${nombre(2 * c * b)} d'aire en plus.`), "consequence");
    }
  }
  function maj() { dessiner(); textes(); }

  cadre.legende(libre
    ? [{ texte: "Carré de côté $a-b$", type: "juste" }, { texte: "Carré de côté $a$", type: "ref" }]
    : [{ texte: "Ce que ta formule garde en trop", type: "faux" }, { texte: "Le vrai carré de côté $a-b$", type: "juste" }, { texte: "Carré de départ, côté $a$", type: "ref" }]);
  let cb = null;
  const ca = curseur(cadre.controles, { label: "$a$", min: 2, max: 6, pas: 0.5, valeur: st.a, onInput: (v) => { st.a = v; if (st.b > v - 0.5) { st.b = v - 0.5; cb.fixer(st.b); } maj(); } });
  cb = curseur(cadre.controles, { label: "$b$ (plus petit que $a$)", min: 0.5, max: 4, pas: 0.5, valeur: st.b, onInput: (v) => { st.b = v; if (v > st.a - 0.5) { st.a = v + 0.5; ca.fixer(st.a); } maj(); } });
  if (libre) boutonEcart(cadre, st, arrets, dessiner);
  maj();
}
