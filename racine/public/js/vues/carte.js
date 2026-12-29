// Carte vivante : graphe SVG des notions en colonnes par niveau, arêtes des prérequis,
// nœuds colorés par état, ancêtres surlignés au survol, panneau de détail.
import { NOTIONS, NIVEAUX, N, notion, erreur, prerequis, ancetres, rangNiveau } from "../moteur/racine.js";
import { etat, maitrise, compterEtats, erreursVues, vueCombien, ETATS } from "../moteur/profil.js";
import { matiereDe } from "../donnees/programme.js";
import { esc, titrer, remplir, rendreMaths, badgeEtat, barreMaitrise, pluriel } from "./ui.js";

const NS = "http://www.w3.org/2000/svg";
const G = { W: 168, H: 54, GX: 62, GY: 12, PAD: 26, TETE: 44, POLICE: 14 };

function svg(tag, attrs = {}, parent = null) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}

// ------------------------------------------------------------------ disposition (barycentre)
let cache = null;

// Colonnes : les trois années de lycée, puis la L1 coupée en Analyse et Algèbre (comme tes deux cours du S1)
const COLONNES = ["Seconde", "Première", "Terminale", "L1 · Analyse", "L1 · Algèbre"];
function colonneDe(n) {
  const r = rangNiveau(n.niveau);
  if (r < 3) return r;
  const m = matiereDe(n.id) || (n.id === "systemes" ? "algebre" : "analyse");
  return m === "algebre" ? 4 : 3;
}

function colonnes() {
  const cols = COLONNES.map(() => []);
  for (const n of NOTIONS) cols[colonneDe(n)].push(n.id);
  return cols;
}

function croisements(cols) {
  const pos = new Map();
  cols.forEach((c, i) => c.forEach((id, k) => pos.set(id, { col: i, y: (k + 0.5) / c.length })));
  const aretes = [];
  for (const n of NOTIONS) for (const p of prerequis(n.id)) {
    const a = pos.get(p), b = pos.get(n.id);
    if (a && b && a.col !== b.col) aretes.push([a, b]);
  }
  let x = 0, longueur = 0;
  for (let i = 0; i < aretes.length; i++) {
    longueur += Math.abs(aretes[i][0].y - aretes[i][1].y);
    for (let j = i + 1; j < aretes.length; j++) {
      const [a1, b1] = aretes[i], [a2, b2] = aretes[j];
      if (a1.col === a2.col && b1.col === b2.col && (a1.y - a2.y) * (b1.y - b2.y) < 0) x++;
    }
  }
  return x + longueur * 0.5;
}

function ordonner() {
  let cols = colonnes();
  const pos = () => {
    const m = new Map();
    cols.forEach((c) => c.forEach((id, k) => m.set(id, (k + 0.5) / c.length)));
    return m;
  };
  const col = new Map();
  cols.forEach((c, i) => c.forEach((id) => col.set(id, i)));
  const suiv = new Map(NOTIONS.map((n) => [n.id, []]));
  for (const n of NOTIONS) for (const p of prerequis(n.id)) suiv.get(p)?.push(n.id);

  let meilleur = cols.map((c) => [...c]), score = croisements(cols);
  for (let it = 0; it < 12; it++) {
    const versDroite = it % 2 === 0;
    const ordre = versDroite ? cols.map((_, i) => i) : cols.map((_, i) => cols.length - 1 - i);
    for (const i of ordre) {
      const p = pos();
      const bary = (id) => {
        const voisins = versDroite ? prerequis(id) : suiv.get(id) || [];
        const ys = voisins.filter((v) => col.get(v) !== i).map((v) => p.get(v));
        const autres = (versDroite ? suiv.get(id) || [] : prerequis(id)).filter((v) => col.get(v) !== i).map((v) => p.get(v));
        const tous = ys.length ? ys : autres;
        return tous.length ? tous.reduce((s, y) => s + y, 0) / tous.length : p.get(id);
      };
      const b = new Map(cols[i].map((id) => [id, bary(id)]));
      cols[i] = [...cols[i]].sort((x, y) => b.get(x) - b.get(y));
    }
    const s = croisements(cols);
    if (s < score) { score = s; meilleur = cols.map((c) => [...c]); }
  }
  return meilleur;
}

function disposition() {
  if (cache) return cache;
  const cols = ordonner();
  const maxN = Math.max(1, ...cols.map((c) => c.length));
  const hauteurUtile = maxN * (G.H + G.GY) - G.GY;
  const largeur = G.PAD * 2 + COLONNES.length * G.W + (COLONNES.length - 1) * G.GX;
  const hauteur = G.TETE + hauteurUtile + G.PAD * 2;
  const noeuds = new Map();
  cols.forEach((c, i) => {
    const x = G.PAD + i * (G.W + G.GX);
    const pas = hauteurUtile / Math.max(1, c.length);
    c.forEach((id, k) => {
      const y = G.TETE + G.PAD + pas * (k + 0.5) - G.H / 2;
      noeuds.set(id, { id, x, y, col: i });
    });
  });
  cache = { cols, noeuds, largeur, hauteur };
  return cache;
}

// ------------------------------------------------------------------ texte sur plusieurs lignes
let ctxMesure = null;
function couper(texte, largeurMax, taille) {
  ctxMesure ||= document.createElement("canvas").getContext("2d");
  ctxMesure.font = `700 ${taille}px Figtree, system-ui, sans-serif`;
  const mots = texte.split(/\s+/);
  const lignes = [];
  let cur = "";
  for (const m of mots) {
    const essai = cur ? cur + " " + m : m;
    if (ctxMesure.measureText(essai).width <= largeurMax || !cur) cur = essai;
    else { lignes.push(cur); cur = m; }
  }
  if (cur) lignes.push(cur);
  return lignes;
}

function lignesTitre(titre) {
  const max = G.W - 22;
  for (const t of [G.POLICE, 12.5, 11.5]) {
    const l = couper(titre, max, t);
    if (l.length <= 2) return { lignes: l, taille: t };
  }
  const l = couper(titre, max, 11.5);
  return { lignes: [l[0], l.slice(1).join(" ")], taille: 11.5 };
}

// ------------------------------------------------------------------ dessin du graphe
// options : { mini, onSurvol(id|null), onChoix(id), selection }
export function dessinerGraphe(conteneur, { mini = false, onChoix = null, etiquette = "Carte des notions" } = {}) {
  const d = disposition();
  const racine = svg("svg", { viewBox: `0 0 ${d.largeur} ${d.hauteur}`, class: "graphe" + (mini ? " graphe-mini" : ""), role: mini ? "img" : "group", "aria-label": etiquette });
  if (!mini) {
    COLONNES.forEach((niv, i) => {
      const x = G.PAD + i * (G.W + G.GX);
      const t = svg("text", { x: x + 2, y: 22, class: "graphe-niveau" }, racine);
      t.textContent = niv;
      const nb = d.cols[i].length;
      const s = svg("text", { x: x + G.W - 2, y: 22, class: "graphe-niveau-nb", "text-anchor": "end" }, racine);
      s.textContent = pluriel(nb, "notion", "notions");
    });
  }
  const gAretes = svg("g", { class: "aretes" }, racine);
  const gNoeuds = svg("g", { class: "noeuds" }, racine);
  const aretes = [];
  for (const n of NOTIONS) {
    const b = d.noeuds.get(n.id);
    for (const p of prerequis(n.id)) {
      const a = d.noeuds.get(p);
      if (!a || !b) continue;
      let chemin;
      if (a.col === b.col) {
        const x = a.x, y1 = a.y + G.H / 2, y2 = b.y + G.H / 2, bombe = Math.min(G.GX * 0.45, 18 + Math.abs(y2 - y1) * 0.12);
        chemin = `M${x} ${y1} C${x - bombe} ${y1} ${x - bombe} ${y2} ${x} ${y2}`;
      } else {
        const x1 = a.x + G.W, y1 = a.y + G.H / 2, x2 = b.x, y2 = b.y + G.H / 2, dx = (x2 - x1) * 0.5;
        chemin = `M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`;
      }
      const el = svg("path", { d: chemin, class: "arete" }, gAretes);
      aretes.push({ de: p, vers: n.id, el });
    }
  }
  const elNoeuds = new Map();
  for (const [id, pos] of d.noeuds) {
    const no = notion(id);
    const et = etat(id);
    const g = svg("g", { class: `noeud etat-${et}`, transform: `translate(${pos.x},${pos.y})`, "data-id": id }, gNoeuds);
    if (!mini) {
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", `${no.titre}, ${no.niveau}, état ${ETATS[et].nom.toLowerCase()}`);
    }
    svg("rect", { class: "noeud-ombre", x: 0, y: 3, width: G.W, height: G.H, rx: 12 }, g);
    svg("rect", { class: "noeud-fond", x: 0, y: 0, width: G.W, height: G.H, rx: 12 }, g);
    if (!mini) {
      const { lignes, taille } = lignesTitre(no.titre);
      const hl = taille * 1.18;
      const y0 = G.H / 2 - ((lignes.length - 1) * hl) / 2 + taille * 0.36;
      const t = svg("text", { class: "noeud-texte", x: 12, y: y0, "font-size": taille }, g);
      lignes.forEach((l, k) => { const ts = svg("tspan", { x: 12, dy: k ? hl : 0 }, t); ts.textContent = l; });
      if (erreursVues().some((e) => erreur(e)?.racine === id)) {
        svg("circle", { class: "noeud-marque", cx: G.W - 2, cy: 2, r: 7 }, g);
      }
    }
    elNoeuds.set(id, g);
  }

  let selection = null;
  function surligner(id) {
    const anc = id ? ancetres(id) : new Set();
    // Une notion de base (sans prérequis) n'éteint pas toute la carte
    racine.classList.toggle("focus", !!id && anc.size > 0);
    for (const [nid, g] of elNoeuds) {
      g.classList.toggle("anc", anc.has(nid));
      g.classList.toggle("sel", nid === id);
    }
    for (const a of aretes) a.el.classList.toggle("on", !!id && (a.vers === id || anc.has(a.vers)) && (anc.has(a.de)));
  }
  if (!mini) {
    for (const [id, g] of elNoeuds) {
      g.addEventListener("pointerenter", () => surligner(id));
      g.addEventListener("pointerleave", () => surligner(selection));
      g.addEventListener("focus", () => surligner(id));
      g.addEventListener("blur", () => surligner(selection));
      g.addEventListener("click", () => { selection = id; surligner(id); onChoix?.(id); });
      g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); selection = id; surligner(id); onChoix?.(id); } });
    }
  }
  conteneur.appendChild(racine);
  return {
    svg: racine,
    choisir(id) { selection = id; surligner(id); },
    noeud: (id) => elNoeuds.get(id),
  };
}

// ------------------------------------------------------------------ la vue
export async function vue(el, { requete }) {
  titrer("Ma carte");
  if (document.fonts?.ready) await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
  const c = compterEtats();
  const total = NOTIONS.length;
  remplir(el, `
    <header class="entete entete-carte">
      <div>
        <span class="etiquette">Carte vivante · ${total} notions</span>
        <h1 class="titre">Ma carte</h1>
        <p class="chapo">De la Seconde à la L1, chaque notion repose sur d'autres. Survole une notion pour voir tout ce dont elle dépend.</p>
      </div>
    </header>
    <ul class="legende-etats" aria-label="Légende et compteurs">
      ${["solide", "fragile", "trou", "inconnue"].map((e) => `<li class="legende-${e}"><i aria-hidden="true"></i><b>${c[e]}</b> ${esc(ETATS[e].nom.toLowerCase())}${c[e] > 1 ? "s" : ""}</li>`).join("")}
    </ul>
    <div class="carte-mise">
      <div class="carte-cadre" tabindex="-1">
        <p class="carte-astuce masque-bureau">Fais glisser la carte sur le côté pour voir toute la L1.</p>
        <div class="carte-defile" data-graphe></div>
      </div>
      <aside class="carte-panneau" data-panneau aria-live="polite"></aside>
    </div>`);

  const panneau = el.querySelector("[data-panneau]");
  const graphe = dessinerGraphe(el.querySelector("[data-graphe]"), { onChoix: (id) => ouvrir(id, true) });

  function vide() {
    const vues = erreursVues();
    panneau.classList.remove("ouvert");
    remplir(panneau, `
      <div class="panneau-vide">
        <p class="panneau-sur">Comment lire ta carte</p>
        <p>Chaque case est une notion. Les traits relient une notion à celles dont elle a besoin, à sa gauche.</p>
        <p>${c.trou ? `Tu as <b>${pluriel(c.trou, "trou", "trous")}</b> : commence par eux, ils font tomber tout ce qui est à leur droite.` : c.inconnue === total ? "Ta carte est encore blanche : fais le diagnostic express pour l'allumer." : "Pas de trou détecté pour l'instant. Consolide les notions fragiles."}</p>
        ${vues.length ? `<p class="petit">Un point d'encre marque une racine d'erreur que tu as faite.</p>` : ""}
        ${c.inconnue === total ? `<a class="btn btn-primaire" href="#/diagnostic">Faire le diagnostic</a>` : ""}
      </div>`);
  }

  function ouvrir(id, depuisClic = false) {
    const no = notion(id);
    const et = etat(id);
    const m = maitrise(id);
    const vues = erreursVues().filter((e) => erreur(e) && (erreur(e).notion === id || erreur(e).racine === id));
    const pre = prerequis(id);
    panneau.classList.add("ouvert");
    remplir(panneau, `
      <button type="button" class="icone-btn panneau-fermer" aria-label="Fermer le détail" data-fermer>
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
      <p class="panneau-sur">${esc(no.niveau)}${no.domaine ? ` · ${esc(no.domaine)}` : ""}</p>
      <h2 class="panneau-titre">${esc(no.titre)}</h2>
      <div class="panneau-etat">${badgeEtat(et)}${barreMaitrise(m)}</div>
      ${no.resume ? `<p class="panneau-resume">${esc(no.resume)}</p>` : ""}
      ${vues.length ? `<div class="panneau-bloc"><p class="panneau-sous">Idées fausses rencontrées</p><ul class="liste-if">${vues.map((v) => `<li><a href="#/labo/${esc(v)}">${esc(erreur(v).titre)}</a><span>${vueCombien(v) > 1 ? `vue ${vueCombien(v)} fois` : "vue 1 fois"}${erreur(v).racine === id && erreur(v).notion !== id ? " · racine" : ""}</span></li>`).join("")}</ul></div>` : `<p class="panneau-sous-vide">Aucune idée fausse rencontrée ici.</p>`}
      ${pre.length ? `<div class="panneau-bloc"><p class="panneau-sous">Repose sur</p><div class="puces">${pre.map((p) => `<button type="button" class="puce-notion etat-bord-${etat(p)}" data-aller="${esc(p)}">${esc(notion(p).titre)}</button>`).join("")}</div></div>` : `<p class="panneau-sous-vide">Notion de base : rien en dessous.</p>`}
      <a class="btn btn-primaire btn-large" href="#/notion/${esc(id)}">Travailler cette notion</a>`);
    panneau.querySelector("[data-fermer]").addEventListener("click", () => { graphe.choisir(null); vide(); graphe.noeud(id)?.focus(); });
    panneau.querySelectorAll("[data-aller]").forEach((b) => b.addEventListener("click", () => { graphe.choisir(b.dataset.aller); ouvrir(b.dataset.aller, true); }));
    if (depuisClic && window.matchMedia("(max-width: 1199px)").matches) panneau.querySelector(".btn")?.scrollIntoView({ block: "nearest" });
  }

  vide();
  const choix = requete.get("n");
  if (choix && N.has(choix)) { graphe.choisir(choix); ouvrir(choix); }
  // Sur mobile, on démarre la carte sur la colonne de la notion choisie
  return () => {};
}
