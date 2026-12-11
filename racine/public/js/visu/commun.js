// Petit kit de tracé SVG commun à toutes les visualisations.
// Repère mathématique dans un viewBox fixe (largeur 640) : l'image s'adapte à la largeur du conteneur.
import { rendreMaths, echapper } from "../maths.js";

export const COUL = {
  ink: "#1c1934", mute: "#55526a", p: "#6a50f0", pS: "#efebff", faux: "#e0453a", fauxS: "#fde8e6",
  sun: "#ffd25a", grille: "#dbe5dd", axe: "#1c1934", fond: "#f7faf7",
};

const NS = "http://www.w3.org/2000/svg";
export function svgEl(tag, attrs = {}, parent = null) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}

export const mouvementReduit = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Arrondi lisible (virgule française)
export function nombre(x, dec = 2) {
  if (!Number.isFinite(x)) return x > 0 ? "+∞" : x < 0 ? "−∞" : "—";
  const r = Math.round(x * 10 ** dec) / 10 ** dec;
  return String(r).replace("-", "−").replace(".", ",");
}

// ------------------------------------------------------------------
// Cadre standard d'une visu : titre, consigne, scène, contrôles, messages
// ------------------------------------------------------------------
export function cadreVisu(el, { titre = "", consigne = "" } = {}) {
  el.innerHTML = "";
  const racine = document.createElement("div");
  racine.className = "visu";
  racine.innerHTML = `<div class="visu-tete"><b></b><small></small></div><div class="visu-scene"></div><div class="visu-legende"></div><div class="visu-controles"></div><div class="visu-messages"></div>`;
  el.appendChild(racine);
  const tete = racine.querySelector(".visu-tete");
  const api = {
    racine,
    scene: racine.querySelector(".visu-scene"),
    controles: racine.querySelector(".visu-controles"),
    messages: racine.querySelector(".visu-messages"),
    legendeEl: racine.querySelector(".visu-legende"),
    titre(t) { tete.querySelector("b").innerHTML = echapper(t); rendreMaths(tete); },
    consigne(t) { tete.querySelector("small").innerHTML = echapper(t); rendreMaths(tete); },
    // [{ texte, type: "faux"|"juste"|"ref" }]
    legende(items) {
      api.legendeEl.innerHTML = items.map((i) => `<span class="${i.type}"><i></i>${echapper(i.texte)}</span>`).join("");
      rendreMaths(api.legendeEl);
    },
    // type : "consequence" (rouge), "info" (violet pâle), "repare" (succès + règle)
    message(html, type = "info") {
      api.messages.innerHTML = `<div class="visu-message ${type}">${html}</div>`;
      rendreMaths(api.messages);
    },
    // Affiche la réussite et la bonne règle (texte avec $...$)
    repare(texte, regle = "") {
      api.messages.innerHTML = `<div class="visu-message repare"><span class="visu-tampon">Réparé</span>${echapper(texte)}${regle ? `<div class="visu-regle">${echapper(regle)}</div>` : ""}</div>`;
      rendreMaths(api.messages);
    },
  };
  api.titre(titre); api.consigne(consigne);
  return api;
}

// Curseur accessible. Retourne { input, valeur(), fixer(v) }
export function curseur(parent, { label, min, max, pas = 0.01, valeur, format = (v) => nombre(v), onInput }) {
  const w = document.createElement("div");
  w.className = "visu-curseur";
  const id = "c" + Math.random().toString(36).slice(2, 8);
  w.innerHTML = `<label for="${id}"><span></span><output></output></label><input id="${id}" type="range" min="${min}" max="${max}" step="${pas}" value="${valeur}">`;
  w.querySelector("span").innerHTML = echapper(label);
  rendreMaths(w.querySelector("span"));
  parent.appendChild(w);
  const input = w.querySelector("input"), out = w.querySelector("output");
  const maj = () => { out.textContent = format(+input.value); };
  input.addEventListener("input", () => { maj(); onInput?.(+input.value); });
  maj();
  return { el: w, input, valeur: () => +input.value, fixer(v) { input.value = v; maj(); } };
}

export function bouton(parent, texte, onClick, classe = "") {
  const b = document.createElement("button");
  b.type = "button"; b.className = "visu-btn " + classe; b.innerHTML = echapper(texte);
  rendreMaths(b);
  b.addEventListener("click", onClick);
  parent.appendChild(b);
  return b;
}

// ------------------------------------------------------------------
// Repère cartésien
// ------------------------------------------------------------------
export function creerRepere(parent, { xmin = -5, xmax = 5, ymin = -5, ymax = 5, largeur = 640, hauteur = 360, grille = true, axes = true, graduations = true, pasX = null, pasY = null, marge = 8 } = {}) {
  const svg = svgEl("svg", { viewBox: `0 0 ${largeur} ${hauteur}`, role: "img" });
  parent.appendChild(svg);
  const fond = svgEl("g", {}, svg), calques = { fond, aires: svgEl("g", {}, svg), courbes: svgEl("g", {}, svg), haut: svgEl("g", {}, svg) };
  let b = { xmin, xmax, ymin, ymax };
  const X = (x) => marge + ((x - b.xmin) / (b.xmax - b.xmin)) * (largeur - 2 * marge);
  const Y = (y) => hauteur - marge - ((y - b.ymin) / (b.ymax - b.ymin)) * (hauteur - 2 * marge);
  const invX = (px) => b.xmin + ((px - marge) / (largeur - 2 * marge)) * (b.xmax - b.xmin);
  const invY = (py) => b.ymin + ((hauteur - marge - py) / (hauteur - 2 * marge)) * (b.ymax - b.ymin);

  function pasAuto(etendue) {
    const brut = etendue / 10, p = 10 ** Math.floor(Math.log10(brut)), m = brut / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }
  function dessinerFond() {
    fond.innerHTML = "";
    const px = pasX || pasAuto(b.xmax - b.xmin), py = pasY || pasAuto(b.ymax - b.ymin);
    if (grille) {
      for (let x = Math.ceil(b.xmin / px) * px; x <= b.xmax + 1e-9; x += px) svgEl("line", { x1: X(x), x2: X(x), y1: Y(b.ymin), y2: Y(b.ymax), stroke: COUL.grille, "stroke-width": 1 }, fond);
      for (let y = Math.ceil(b.ymin / py) * py; y <= b.ymax + 1e-9; y += py) svgEl("line", { x1: X(b.xmin), x2: X(b.xmax), y1: Y(y), y2: Y(y), stroke: COUL.grille, "stroke-width": 1 }, fond);
    }
    if (axes) {
      if (b.ymin <= 0 && b.ymax >= 0) svgEl("line", { x1: X(b.xmin), x2: X(b.xmax), y1: Y(0), y2: Y(0), stroke: COUL.axe, "stroke-width": 1.5 }, fond);
      if (b.xmin <= 0 && b.xmax >= 0) svgEl("line", { x1: X(0), x2: X(0), y1: Y(b.ymin), y2: Y(b.ymax), stroke: COUL.axe, "stroke-width": 1.5 }, fond);
    }
    if (graduations && axes) {
      const y0 = b.ymin <= 0 && b.ymax >= 0 ? Y(0) : Y(b.ymin);
      const x0 = b.xmin <= 0 && b.xmax >= 0 ? X(0) : X(b.xmin);
      for (let x = Math.ceil(b.xmin / px) * px; x <= b.xmax + 1e-9; x += px) {
        if (Math.abs(x) < 1e-9) continue;
        const t = svgEl("text", { x: X(x), y: Math.min(y0 + 16, hauteur - 4), "text-anchor": "middle" }, fond); t.textContent = nombre(x, 2);
      }
      for (let y = Math.ceil(b.ymin / py) * py; y <= b.ymax + 1e-9; y += py) {
        if (Math.abs(y) < 1e-9) continue;
        const t = svgEl("text", { x: Math.max(x0 - 6, 22), y: Y(y) + 4, "text-anchor": "end" }, fond); t.textContent = nombre(y, 2);
      }
    }
  }
  dessinerFond();

  const majeurs = new Set(); // éléments à redessiner quand les bornes changent

  function cheminFonction(f, n = 400, x1 = b.xmin, x2 = b.xmax) {
    let d = "", leve = true;
    const lim = (b.ymax - b.ymin) * 4;
    for (let i = 0; i <= n; i++) {
      const x = x1 + ((x2 - x1) * i) / n, y = f(x);
      if (!Number.isFinite(y) || y > b.ymax + lim || y < b.ymin - lim) { leve = true; continue; }
      d += (leve ? "M" : "L") + X(x).toFixed(2) + " " + Y(y).toFixed(2);
      leve = false;
    }
    return d;
  }

  const r = {
    svg, calques, largeur, hauteur, X, Y,
    get bornes() { return { ...b }; },
    inv(px, py) { return { x: invX(px), y: invY(py) }; },
    // Coordonnées SVG d'un événement pointeur
    pointeur(ev) {
      const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      const q = pt.matrixTransform(svg.getScreenCTM().inverse());
      return { px: q.x, py: q.y, x: invX(q.x), y: invY(q.y) };
    },
    // Change la fenêtre (zoom) et redessine tout ce qui a été créé via le repère
    fixerBornes(nb) { b = { ...b, ...nb }; dessinerFond(); majeurs.forEach((m) => m()); },

    // Courbe y = f(x). opts : couleur, epaisseur, tirets, de, a (intervalle)
    courbe(f, { couleur = COUL.p, epaisseur = 3, tirets = null, de = null, a = null, n = 400, calque = "courbes", opacite = 1 } = {}) {
      const path = svgEl("path", { fill: "none", stroke: couleur, "stroke-width": epaisseur, "stroke-dasharray": tirets, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: opacite }, calques[calque]);
      let fn = f;
      const dessiner = () => path.setAttribute("d", cheminFonction(fn, n, de ?? b.xmin, a ?? b.xmax));
      dessiner(); majeurs.add(dessiner);
      path.maj = (g, o = {}) => { if (g) fn = g; if ("de" in o) de = o.de; if ("a" in o) a = o.a; dessiner(); };
      path.retirer = () => { majeurs.delete(dessiner); path.remove(); };
      return path;
    },
    // Aire entre la courbe et l'axe des x sur [de, a]. Partie positive et négative colorées séparément si signe=true
    aire(f, de, a, { couleur = COUL.p, couleurNeg = null, opacite = 0.22, n = 200 } = {}) {
      const g = svgEl("g", {}, calques.aires);
      let fn = f, x1 = de, x2 = a;
      const dessiner = () => {
        g.innerHTML = "";
        const lo = Math.min(x1, x2), hi = Math.max(x1, x2);
        const parts = couleurNeg ? [[(y) => Math.max(y, 0), couleur], [(y) => Math.min(y, 0), couleurNeg]] : [[(y) => y, couleur]];
        for (const [clip, c] of parts) {
          let d = `M${X(lo)} ${Y(0)}`;
          for (let i = 0; i <= n; i++) { const x = lo + ((hi - lo) * i) / n; let y = clip(fn(x)); if (!Number.isFinite(y)) y = 0; y = Math.max(Math.min(y, b.ymax * 3), b.ymin * 3); d += `L${X(x).toFixed(2)} ${Y(y).toFixed(2)}`; }
          d += `L${X(hi)} ${Y(0)}Z`;
          svgEl("path", { d, fill: c, opacity: opacite, stroke: "none" }, g);
        }
      };
      dessiner(); majeurs.add(dessiner);
      g.maj = (h, nde, na) => { if (h) fn = h; if (nde !== undefined) x1 = nde; if (na !== undefined) x2 = na; dessiner(); };
      g.retirer = () => { majeurs.delete(dessiner); g.remove(); };
      return g;
    },
    // Segment en coordonnées math
    segment(x1, y1, x2, y2, { couleur = COUL.ink, epaisseur = 2, tirets = null, calque = "courbes" } = {}) {
      const l = svgEl("line", { stroke: couleur, "stroke-width": epaisseur, "stroke-dasharray": tirets, "stroke-linecap": "round" }, calques[calque]);
      let c = [x1, y1, x2, y2];
      const dessiner = () => { l.setAttribute("x1", X(c[0])); l.setAttribute("y1", Y(c[1])); l.setAttribute("x2", X(c[2])); l.setAttribute("y2", Y(c[3])); };
      dessiner(); majeurs.add(dessiner);
      l.maj = (...n) => { c = n; dessiner(); };
      l.retirer = () => { majeurs.delete(dessiner); l.remove(); };
      return l;
    },
    // Droite y = m(x - x0) + y0 sur toute la fenêtre
    droite(m, x0, y0, opts = {}) {
      const s = r.segment(0, 0, 0, 0, opts);
      let p = [m, x0, y0];
      const calc = () => { const bb = b; s.maj(bb.xmin, p[0] * (bb.xmin - p[1]) + p[2], bb.xmax, p[0] * (bb.xmax - p[1]) + p[2]); };
      calc(); majeurs.add(calc);
      s.majDroite = (nm, nx0, ny0) => { p = [nm, nx0, ny0]; calc(); };
      return s;
    },
    // Texte en coordonnées math (texte simple, pas de KaTeX dans le SVG)
    texte(x, y, contenu, { couleur = COUL.ink, taille = 14, ancre = "start", gras = false, dx = 0, dy = 0, calque = "haut" } = {}) {
      const t = svgEl("text", { "text-anchor": ancre, fill: couleur, "font-size": taille, "font-weight": gras ? 800 : 600, style: `fill:${couleur}` }, calques[calque]);
      let c = [x, y];
      const dessiner = () => { t.setAttribute("x", X(c[0]) + dx); t.setAttribute("y", Y(c[1]) + dy); };
      t.textContent = contenu; dessiner(); majeurs.add(dessiner);
      t.maj = (nx, ny, nc) => { c = [nx, ny]; if (nc !== undefined) t.textContent = nc; dessiner(); };
      t.retirer = () => { majeurs.delete(dessiner); t.remove(); };
      return t;
    },
    // Point. deplacable : true => poignée glissable (souris, doigt, flèches du clavier)
    // contrainte(x, y) -> {x, y} pour projeter (ex. sur une courbe) ; onDeplace({x,y}) appelé à chaque mouvement ; onLache({x,y})
    point(x, y, { couleur = COUL.p, rayon = 6, deplacable = false, contrainte = null, onDeplace = null, onLache = null, label = "Point déplaçable", pasClavier = null } = {}) {
      const g = svgEl("g", { class: deplacable ? "visu-poignee" : "" }, calques.haut);
      if (deplacable) svgEl("circle", { r: 22, fill: "transparent" }, g); // grande zone tactile
      const c = svgEl("circle", { r: rayon + (deplacable ? 3 : 0), fill: deplacable ? "#fff" : couleur, stroke: deplacable ? couleur : "#fff", "stroke-width": deplacable ? 4 : 2 }, g);
      let pos = { x, y };
      const dessiner = () => g.setAttribute("transform", `translate(${X(pos.x)},${Y(pos.y)})`);
      dessiner(); majeurs.add(dessiner);
      const placer = (p) => { pos = contrainte ? contrainte(p.x, p.y) : p; dessiner(); onDeplace?.(pos); };
      if (deplacable) {
        g.setAttribute("tabindex", "0"); g.setAttribute("role", "slider"); g.setAttribute("aria-label", label);
        let actif = false;
        g.addEventListener("pointerdown", (ev) => { actif = true; g.setPointerCapture(ev.pointerId); ev.preventDefault(); });
        g.addEventListener("pointermove", (ev) => { if (!actif) return; const q = r.pointeur(ev); placer({ x: q.x, y: q.y }); });
        const fin = () => { if (actif) { actif = false; onLache?.(pos); } };
        g.addEventListener("pointerup", fin); g.addEventListener("pointercancel", fin);
        g.addEventListener("keydown", (ev) => {
          const sx = pasClavier || (b.xmax - b.xmin) / 100, sy = pasClavier || (b.ymax - b.ymin) / 100;
          const d = { ArrowLeft: [-sx, 0], ArrowRight: [sx, 0], ArrowUp: [0, sy], ArrowDown: [0, -sy] }[ev.key];
          if (!d) return; ev.preventDefault(); placer({ x: pos.x + d[0], y: pos.y + d[1] }); onLache?.(pos);
        });
      }
      g.pos = () => ({ ...pos });
      g.maj = (nx, ny) => { pos = { x: nx, y: ny }; dessiner(); };
      g.couleur = (col) => { if (deplacable) c.setAttribute("stroke", col); else c.setAttribute("fill", col); };
      g.retirer = () => { majeurs.delete(dessiner); g.remove(); };
      return g;
    },
  };
  return r;
}

// Animation simple (requestAnimationFrame), immédiate si mouvement réduit. Retourne une fonction d'arrêt.
export function animer(duree, surImage, fin) {
  if (mouvementReduit()) { surImage(1); fin?.(); return () => {}; }
  let arret = false; const t0 = performance.now();
  const pas = (t) => { if (arret) return; const k = Math.min(1, (t - t0) / duree); surImage(k); if (k < 1) requestAnimationFrame(pas); else fin?.(); };
  requestAnimationFrame(pas);
  return () => { arret = true; };
}

// Garantit qu'un callback n'est appelé qu'une fois (pour onReussite)
export function uneFois(fn) { let fait = false; return (...a) => { if (!fait) { fait = true; fn?.(...a); } }; }

// Largeur de viewBox adaptée au conteneur : le texte du SVG garde une taille lisible sur mobile.
export function largeurScene(el) { return Math.round(Math.min(900, Math.max(340, el?.clientWidth || 640))); }
