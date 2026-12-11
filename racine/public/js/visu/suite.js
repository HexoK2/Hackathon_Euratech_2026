// Visu « suite » : un placement en euros, année par année.
// geo-arith : ton modèle ajoute au lieu de multiplier ; tu choisis l'opération et sa valeur jusqu'à suivre les barres de la banque.
// raison : décalage d'indice ; tu règles l'exposant de ton modèle (n + d) jusqu'à retrouver 1 000 € le jour du dépôt.
// somme-geo : il manque le dernier terme ; tu règles l'exposant de la formule jusqu'au sommet de la pile des versements.
import { COUL, cadreVisu, creerRepere, curseur, bouton, uneFois, largeurScene, nombre, svgEl } from "./commun.js";
import { tex, rendreMaths } from "../maths.js";

const P = "v-suite-";
const U0 = 1000, Q = 1.05, N = 20, NSOMME = 7;

const CAS = {
  "geo-arith": { titre: "Placement à 5 % par an", notion: "suites", idee_fausse: "Placement à 5 % : $u_n = u_0 + 1{,}05\\,n$" },
  raison: { titre: "Le décalage d'indice", notion: "suites", idee_fausse: "$u_n = u_0\\,q^{n+1}$" },
  "somme-geo": { titre: "Somme des termes d'une suite géométrique", notion: "sommes", idee_fausse: "$\\sum_{k=0}^{n} q^k = \\frac{1-q^{n}}{1-q}$" },
};

export const meta = { id: "suite", titre: "Suites et placements", cas: CAS };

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
.${P}lecture i.barre{border-radius:2px;background:#c9c6d6}
.${P}lecture .faux{color:var(--faux)}.${P}lecture .faux i{background:var(--faux)}
.${P}lecture .juste i{background:var(--p)}
.${P}msgs{display:grid;gap:8px}
.${P}choix{display:flex;flex-wrap:wrap;align-items:center;gap:8px;flex:1 1 100%}
.${P}choix>b{font-size:14px;font-weight:700}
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
function pasPour(etendue, nb) {
  const brut = etendue / Math.max(2, nb), p = 10 ** Math.floor(Math.log10(brut)), q = brut / p;
  return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 5 ? 5 : 10) * p;
}
const milliers = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
// Montant en euros, virgule française et espaces fines : « 2 653,30 € »
function eur(x, dec = 2) {
  const [e, d] = Math.abs(x).toFixed(dec).split(".");
  return (x < 0 ? "−" : "") + milliers(e) + (d ? "," + d : "") + " €";
}
const BARRE = "#c9c6d6", BARRE_ON = "#a7a2bf";

// ------------------------------------------------------------------
// Contexte commun : cadre, duel, lecture, messages
// ------------------------------------------------------------------
function contexte(el, { cas, mode = "erreur", onReussite = () => {}, onEtat = () => {} }) {
  const libre = mode === "libre";
  const cadre = cadreVisu(el, {});
  cadre.messages.classList.add(P + "msgs");
  const ctx = {
    cadre, libre, cas, onEtat, repare: false, info: "", conseq: "", regleLibre: "",
    reussite: uneFois(() => onReussite?.()),
    duel(tFaux, faux, tVrai, vrai) {
      if (libre) return null;
      const d = document.createElement("div");
      d.className = P + "duel";
      d.innerHTML = `<div class="${P}carte faux"><span>${tFaux}</span><div></div></div><div class="${P}carte vrai"><span>${tVrai}</span><div></div></div>`;
      d.querySelector(".faux>div").innerHTML = faux;
      d.querySelector(".vrai>div").innerHTML = vrai;
      cadre.racine.insertBefore(d, cadre.scene);
      rendreMaths(d);
      return d.querySelector(".vrai>div");
    },
    lecture() {
      const l = document.createElement("div");
      l.className = P + "lecture";
      cadre.legendeEl.after(l);
      return l;
    },
    msgs() {
      if (ctx.repare) return;
      if (libre) cadre.messages.innerHTML = `<div class="visu-message info">${ctx.regleLibre}</div>`;
      else cadre.messages.innerHTML = `<div class="visu-message consequence">${ctx.conseq}</div>` + (ctx.info ? `<div class="visu-message info">${ctx.info}</div>` : "");
      rendreMaths(cadre.messages);
    },
    reparer(texte, regle) {
      if (ctx.repare) return;
      ctx.repare = true;
      cadre.repare(texte, regle);
      onEtat("réparé");
      ctx.reussite();
    },
  };
  return ctx;
}

// Diagramme en barres : emplacements 0..nb-1, axe des montants à gauche
function diagramme(ctx, { nb, ymax, titreY, titreX, etiquetteX }) {
  const { cadre } = ctx;
  const W = largeurScene(cadre.scene), H = hauteurPour(W);
  const gauche = W < 520 ? 46 : 58, droite = 12, bas = 34, haut = 26;
  const ux = (W - gauche - droite) / nb;
  const xmin = -0.5 - (gauche - 8) / ux, xmax = nb - 0.5 + (droite - 8) / ux;
  const bornesY = (ym) => { const uy = (H - bas - haut) / ym; return { ymin: -(bas - 8) / uy, ymax: ym + (haut - 8) / uy }; };
  const r = creerRepere(cadre.scene, { xmin, xmax, ...bornesY(ymax), largeur: W, hauteur: H, grille: false, axes: false, graduations: false });
  const gAxes = svgEl("g", {}, r.calques.aires);
  const gBarres = svgEl("g", {}, r.calques.aires);
  const D = { r, W, H, ux, ymax, gBarres, largeurBarre: Math.min(ux * 0.66, 46) };
  D.echelle = (ym) => {
    D.ymax = ym;
    r.fixerBornes(bornesY(ym));
    gAxes.innerHTML = "";
    const pas = pasPour(ym, H < 300 ? 4 : 5);
    for (let y = 0; y <= ym + 1e-9; y += pas) {
      svgEl("line", { x1: r.X(xmin), x2: r.X(xmax), y1: r.Y(y), y2: r.Y(y), stroke: y === 0 ? COUL.axe : COUL.grille, "stroke-width": y === 0 ? 1.5 : 1 }, gAxes);
      const t = svgEl("text", { x: gauche - 8, y: r.Y(y) + 4, "text-anchor": "end" }, gAxes);
      t.textContent = milliers(String(Math.round(y * 100) / 100).replace(".", ","));
    }
    const tY = svgEl("text", { x: gauche - 8, y: 15, "text-anchor": "end", "font-weight": 700 }, gAxes);
    tY.textContent = titreY;
    for (let i = 0; i < nb; i++) {
      const e = etiquetteX(i);
      if (!e) continue;
      const t = svgEl("text", { x: r.X(i), y: r.Y(0) + 18, "text-anchor": "middle" }, gAxes);
      t.textContent = e;
    }
    if (titreX) {
      const t = svgEl("text", { x: W - droite, y: H - 4, "text-anchor": "end", "font-weight": 700 }, gAxes);
      t.textContent = titreX;
    }
  };
  D.barre = (attrs = {}) => svgEl("rect", { rx: 2, ...attrs }, gBarres);
  D.poserBarre = (rect, i, de, a, larg = D.largeurBarre) => {
    const y1 = r.Y(Math.max(de, a)), y0 = r.Y(Math.min(de, a));
    rect.setAttribute("x", r.X(i) - larg / 2); rect.setAttribute("width", larg);
    rect.setAttribute("y", y1); rect.setAttribute("height", Math.max(0, y0 - y1));
  };
  D.echelle(ymax);
  return D;
}

// Série de points reliés (modèle ou formule)
function serie(D, couleur, { plein = true, rayon = 4.5, tirets = null } = {}) {
  const g = svgEl("g", {}, D.r.calques.courbes);
  const ligne = svgEl("polyline", { fill: "none", stroke: couleur, "stroke-width": 2.5, "stroke-dasharray": tirets, "stroke-linejoin": "round", "stroke-linecap": "round" }, g);
  const pts = [];
  return {
    g,
    maj(valeurs) {
      const r = D.r;
      ligne.setAttribute("points", valeurs.map((v, i) => `${r.X(i).toFixed(1)},${r.Y(clamp(v, -D.ymax, D.ymax * 3)).toFixed(1)}`).join(" "));
      valeurs.forEach((v, i) => {
        if (!pts[i]) pts[i] = svgEl("circle", { r: rayon, fill: plein ? couleur : "none", stroke: plein ? "#fff" : couleur, "stroke-width": plein ? 1.5 : 2.5 }, g);
        pts[i].setAttribute("cx", r.X(i)); pts[i].setAttribute("cy", r.Y(clamp(v, -D.ymax, D.ymax * 3)));
      });
    },
    couleur(col) { ligne.setAttribute("stroke", col); pts.forEach((p) => p.setAttribute(plein ? "fill" : "stroke", col)); },
  };
}

// ------------------------------------------------------------------
// geo-arith et raison : le placement de 1 000 € à 5 %
// ------------------------------------------------------------------
function monterPlacement(ctx) {
  const { cadre, cas } = ctx;
  const geo = cas === "geo-arith";
  cadre.titre(geo ? "Ton placement à 5 % face au relevé de la banque" : "Ta formule face au relevé de la banque");
  cadre.consigne(geo
    ? "Tu places $1\\,000$ € à $5\\,\\%$ par an. Choisis ce que fait ton modèle chaque année, puis règle sa valeur jusqu'à ce que ses points violets se posent sur les barres de la banque."
    : "Tu places $1\\,000$ € à $5\\,\\%$ par an. Règle l'exposant de ton modèle jusqu'à ce que ses points violets se posent sur les barres de la banque.");
  const carteVrai = geo
    ? ctx.duel("Ta formule", "$u_n = 1000 + 1{,}05\\,n$, donc $u_{20} = 1000 + 1{,}05 \\times 20 = 1\\,021$ €", "La réalité", "Le relevé de la banque (barres grises) : $2\\,653{,}30$ € au bout de 20 ans.")
    : ctx.duel("Ta formule", "$u_n = 1000 \\times 1{,}05^{\\,n+1}$, donc $u_{20} \\approx 2\\,785{,}96$ €", "La réalité", "Le relevé de la banque (barres grises) : $1\\,000$ € le jour du dépôt, $2\\,653{,}30$ € au bout de 20 ans.");

  const reel = (n) => U0 * Q ** n;
  const faux = geo ? (n) => U0 + 1.05 * n : (n) => U0 * Q ** (n + 1);
  const D = diagramme(ctx, { nb: N + 1, ymax: 3000, titreY: "euros", titreX: "années", etiquetteX: (i) => (i % 5 === 0 ? String(i) : "") });
  D.r.svg.setAttribute("aria-label", "Diagramme en barres du capital année par année, avec ta formule en rouge et ton modèle en violet");
  const barres = Array.from({ length: N + 1 }, () => D.barre({ fill: BARRE }));
  const sFaux = serie(D, COUL.faux, { rayon: 5 });
  const sMod = serie(D, COUL.p, { plein: false, rayon: D.W < 520 ? 4.5 : 7, tirets: "6 5" });

  let annee = N, modeMul = false, v = 1.05, d = 1;
  const modele = (n) => (geo ? (modeMul ? U0 * v ** n : U0 + v * n) : U0 * Q ** (n + d));
  const modeleTex = () => {
    if (!geo) return `u_n = 1000 \\times 1{,}05^{\\,${d === 0 ? "n" : d > 0 ? "n+" + d : "n-" + -d}}`;
    return modeMul ? `u_n = 1000 \\times ${nk(v, 3)}^{\\,n}` : `u_n = 1000 + ${nk(v)}\\,n`;
  };

  const L = ctx.lecture();
  // Contrôles
  const cN = curseur(cadre.controles, { label: "Année $n$ lue", min: 0, max: N, pas: 1, valeur: annee, format: (x) => "n = " + x, onInput: (x) => { annee = x; maj(); } });
  cN.input.dataset.role = "curseur-annee";
  let cV = null, bAdd = null, bMul = null, cD = null;
  if (geo) {
    const choix = document.createElement("div");
    choix.className = P + "choix";
    choix.innerHTML = "<b>Chaque année, ton modèle :</b>";
    cadre.controles.appendChild(choix);
    bAdd = bouton(choix, "ajoute un montant", () => changerMode(false));
    bMul = bouton(choix, "multiplie par un coefficient", () => changerMode(true));
    bAdd.dataset.role = "mode-add"; bMul.dataset.role = "mode-mul";
    cV = curseur(cadre.controles, {
      label: "Montant ajouté chaque année", min: 0, max: 100, pas: 0.05, valeur: v,
      format: (x) => (modeMul ? "× " + nombre(x, 3) : "+ " + eur(x)),
      onInput: (x) => { if (ctx.repare) return; v = x; maj(); },
    });
    cV.input.dataset.role = "curseur-valeur";
    cV.input.addEventListener("change", verifier);
  } else {
    cD = curseur(cadre.controles, {
      label: "Exposant de ton modèle", min: -2, max: 2, pas: 1, valeur: d,
      format: (x) => (x === 0 ? "n" : x > 0 ? "n + " + x : "n − " + -x),
      onInput: (x) => { if (ctx.repare) return; d = x; maj(); verifier(); },
    });
    cD.input.dataset.role = "curseur-d";
  }

  function changerMode(mul) {
    if (ctx.repare || mul === modeMul) return;
    modeMul = mul;
    const span = cV.el.querySelector("label span");
    if (mul) { cV.input.min = 1; cV.input.max = 1.1; cV.input.step = 0.005; v = 1; span.textContent = "Coefficient multiplicateur"; }
    else { cV.input.min = 0; cV.input.max = 100; cV.input.step = 0.05; v = 1.05; span.textContent = "Montant ajouté chaque année"; }
    cV.fixer(v);
    maj(); verifier();
  }

  cadre.legende([
    { texte: "Relevé de la banque (barres)", type: "ref" },
    { texte: geo ? "Ta formule $u_0 + 1{,}05\\,n$" : "Ta formule $u_0\\,q^{n+1}$", type: "faux" },
    { texte: "Ton modèle : règle-le", type: "juste" },
  ]);
  ctx.conseq = geo
    ? "Avec ta formule, tes $1\\,000$ € ne gagnent que $1{,}05$ € par an : <b>1 021 € au bout de 20 ans</b>. La banque, elle, t'en versera <b>2 653,30 €</b>. Tu sous-estimes ton capital de plus de $1\\,600$ €, et tu pourrais renoncer à un bon placement."
    : "Ta formule donne $u_0 = 1000 \\times 1{,}05^1 = 1\\,050$ € : <b>le jour même du dépôt</b>, tu aurais déjà touché des intérêts. Tous tes montants ont un an d'avance : au bout de 20 ans tu annonces <b>2 785,96 €</b>, soit $132{,}66$ € qui n'existent pas.";
  ctx.info = geo
    ? "Choisis ce que fait ton modèle chaque année, puis règle la valeur jusqu'à ce que les points violets se posent sur le haut des barres."
    : "Règle l'exposant de ton modèle. Astuce : place la lecture sur l'année $n = 0$, le jour du dépôt.";

  function maj() {
    const vals = (f) => Array.from({ length: N + 1 }, (_, n) => f(n));
    barres.forEach((b, n) => { D.poserBarre(b, n, 0, reel(n)); b.setAttribute("fill", n === annee ? BARRE_ON : BARRE); });
    sFaux.maj(vals(faux));
    sMod.maj(vals(modele));
    if (bAdd) { bAdd.classList.toggle("on", !modeMul); bMul.classList.toggle("on", modeMul); }
    L.innerHTML = `<div><i class="barre"></i>Banque, année ${annee} : <b>${eur(reel(annee))}</b></div>
      <div class="faux"><i></i>Ta formule : ${eur(faux(annee))}</div>
      <div class="juste"><i></i>Ton modèle ${tex(modeleTex())} : ${eur(modele(annee))}</div>`;
  }

  function verifier() {
    if (ctx.repare) return;
    if (geo) {
      if (modeMul && Math.abs(v - Q) < 0.0026) return reussi();
      if (!modeMul && Math.abs(v - 50) <= 0.5) ctx.info = "Bien vu pour la première année : $5\\,\\%$ de $1\\,000$ €, c'est $50$ €. Mais regarde l'année $20$ : ton modèle donne $2\\,000$ € et la banque $2\\,653{,}30$ €. Les intérêts de chaque année se calculent sur le capital <b>déjà grossi</b>.";
      else if (!modeMul) ctx.info = "Ajouter le même montant chaque année aligne tes points sur une droite. Les barres de la banque, elles, s'incurvent : chaque année, elles grandissent un peu plus que l'année d'avant.";
      else if (v < Q) ctx.info = "Multiplier, c'est la bonne idée : tes points s'incurvent comme les barres. Mais ils restent en dessous : augmente le coefficient.";
      else ctx.info = "Multiplier, c'est la bonne idée, mais ton capital grimpe trop vite : diminue le coefficient.";
    } else {
      if (d === 0) return reussi();
      const u0 = U0 * Q ** d;
      ctx.info = d > 0
        ? `Avec cet exposant, le jour du dépôt ($n = 0$) ton modèle annonce déjà ${eur(u0).replace(" €", "")} € au lieu de $1\\,000$ € : tes montants ont ${d} an${d > 1 ? "s" : ""} d'avance.`
        : `Avec cet exposant, le jour du dépôt ($n = 0$) ton modèle annonce ${eur(u0).replace(" €", "")} € au lieu de $1\\,000$ € : tes montants ont ${-d} an${d < -1 ? "s" : ""} de retard.`;
    }
    ctx.msgs();
  }

  function reussi() {
    if (geo) { v = Q; cV.fixer(Q); cV.input.disabled = true; bAdd.disabled = true; bMul.disabled = true; }
    else cD.input.disabled = true;
    sMod.couleur(COUL.p);
    maj();
    if (carteVrai) {
      carteVrai.innerHTML = "$u_n = 1000 \\times 1{,}05^{\\,n}$, donc $u_{20} = 1000 \\times 1{,}05^{20} \\approx 2\\,653{,}30$ €";
      rendreMaths(carteVrai);
    }
    cadre.legende([{ texte: "Relevé de la banque (barres)", type: "ref" }, { texte: geo ? "Ta formule $u_0 + 1{,}05\\,n$" : "Ta formule $u_0\\,q^{n+1}$", type: "faux" }, { texte: "Ton modèle : $u_n = 1000 \\times 1{,}05^n$", type: "juste" }]);
    if (geo) {
      ctx.reparer(
        "Ton modèle se pose sur chaque barre : chaque année, le capital est multiplié par $1{,}05$, car il gagne $5\\,\\%$ de lui-même, pas $5\\,\\%$ des $1\\,000$ € de départ. Au bout de 20 ans : $1000 \\times 1{,}05^{20} \\approx 2\\,653{,}30$ €.",
        "Augmenter de $t\\,\\%$, c'est multiplier par $1 + \\frac{t}{100}$ : $u_{n+1} = 1{,}05\\,u_n$, donc $u_n = u_0 \\times 1{,}05^n$ (suite géométrique de raison $1{,}05$). Ajouter une quantité fixe $r$ donne une suite arithmétique : $u_n = u_0 + nr$.",
      );
    } else {
      ctx.reparer(
        "Ton modèle se pose sur chaque barre : avec l'exposant $n$, on retrouve $u_0 = 1000 \\times 1{,}05^0 = 1\\,000$ € le jour du dépôt. L'exposant compte les années écoulées : après $n$ ans, on a multiplié $n$ fois par $1{,}05$.",
        "$u_n = u_0 \\times q^{\\,n}$ : vérifie toujours avec $n = 0$, tu dois retrouver $u_0$. Si la suite commence à $u_1$, alors $u_n = u_1 \\times q^{\\,n-1}$.",
      );
    }
  }

  maj();
  ctx.msgs();
}

// Mode libre du placement : intérêts composés (barres) et intérêts simples (points)
function monterPlacementLibre(ctx) {
  const { cadre, cas } = ctx;
  cadre.titre("Intérêts composés : une suite géométrique");
  cadre.consigne("Change le taux et lis le capital année par année. Les barres multiplient (suite géométrique) ; les points ajoutent chaque année le gain de la première année (suite arithmétique).");
  let t = 5, annee = N;
  const D = diagramme(ctx, { nb: N + 1, ymax: 3000, titreY: "euros", titreX: "années", etiquetteX: (i) => (i % 5 === 0 ? String(i) : "") });
  D.r.svg.setAttribute("aria-label", "Diagramme en barres d'un placement à intérêts composés, comparé aux intérêts simples");
  const barres = Array.from({ length: N + 1 }, () => D.barre({ fill: COUL.p, opacity: 0.35 }));
  const sArith = serie(D, COUL.ink, { plein: false, rayon: 3.5, tirets: "5 5" });
  const L = ctx.lecture();
  const geo = (n) => U0 * (1 + t / 100) ** n, arith = (n) => U0 + (U0 * t / 100) * n;
  curseur(cadre.controles, { label: "Taux annuel", min: 1, max: 10, pas: 0.5, valeur: t, format: (x) => nombre(x, 1) + " %", onInput: (x) => { t = x; maj(); } });
  curseur(cadre.controles, { label: "Année $n$ lue", min: 0, max: N, pas: 1, valeur: annee, format: (x) => "n = " + x, onInput: (x) => { annee = x; maj(); } });
  cadre.legende([{ texte: "Intérêts composés : $u_n = u_0\\,q^n$", type: "juste" }, { texte: "Intérêts simples : $u_0 + n \\times$ (gain de l'an 1)", type: "ref" }]);
  ctx.regleLibre = cas === "raison"
    ? "Règle : $u_n = u_0 \\times q^{\\,n}$, l'exposant est le nombre d'années écoulées. Vérifie avec $n = 0$ : $u_0 \\times q^0 = u_0$. Si la suite commence à $u_1$, alors $u_n = u_1 \\times q^{\\,n-1}$."
    : "Règle : augmenter de $t\\,\\%$, c'est multiplier par $q = 1 + \\frac{t}{100}$, donc $u_n = u_0 \\times q^{\\,n}$ (suite géométrique). Ajouter chaque année le même montant $r$ donne $u_n = u_0 + nr$ (suite arithmétique).";
  function maj() {
    const ym = Math.max(3000, Math.ceil(geo(N) / 1000) * 1000);
    if (ym !== D.ymax) D.echelle(ym);
    const q = 1 + t / 100;
    barres.forEach((b, n) => { D.poserBarre(b, n, 0, geo(n)); b.setAttribute("opacity", n === annee ? 0.75 : 0.35); });
    sArith.maj(Array.from({ length: N + 1 }, (_, n) => arith(n)));
    L.innerHTML = `<div class="juste"><i></i>${tex(`u_{${annee}} = 1000 \\times ${nk(q, 3)}^{${annee}}`)} : <b>${eur(geo(annee))}</b></div>
      <div><i></i>Intérêts simples : ${eur(arith(annee))}</div>`;
  }
  maj();
  ctx.msgs();
}

// ------------------------------------------------------------------
// somme-geo : 1 + 2 + 4 + … + 2^n
// ------------------------------------------------------------------
function monterSomme(ctx) {
  const { cadre, libre } = ctx;
  cadre.titre(libre ? "Somme des termes d'une suite géométrique" : "Ta formule de somme face à la pile des versements");
  cadre.consigne(libre
    ? "Change $q$ et $n$ : la pile des termes $1 + q + \\dots + q^n$ arrive toujours à la hauteur donnée par la formule."
    : "Le jour $0$, tu mets $1$ € de côté, puis chaque jour le double de la veille. Règle l'exposant de ta formule jusqu'à ce que la ligne violette atteigne le sommet de la pile.");
  const carteVrai = ctx.duel("Ta formule", "$\\sum_{k=0}^{n} 2^k = \\frac{1-2^{n}}{1-2}$, donc pour $n = 5$ : $\\frac{1-2^5}{1-2} = 31$ €", "La réalité",
    "La pile des versements $1 + 2 + 4 + 8 + 16 + 32$ : compte-la.");
  let n = 5, q = 2, d = 0;
  const S = (q, m) => (Math.abs(q - 1) < 1e-9 ? m : (1 - q ** m) / (1 - q)); // somme de m termes
  const ymaxPour = () => S(q, n + 1) * 1.12;
  const COL = NSOMME + 2; // colonne de la pile
  const etroit = largeurScene(cadre.scene) < 520;
  const D = diagramme(ctx, { nb: COL + 2, ymax: ymaxPour(), titreY: libre ? "" : "euros", titreX: "", etiquetteX: (i) => (i < NSOMME ? (etroit ? String(i) : `k = ${i}`) : i === COL ? "total" : "") });
  D.r.svg.setAttribute("aria-label", "Diagramme des versements jour par jour, et pile de leur total comparée à la formule");
  const termes = Array.from({ length: NSOMME }, () => D.barre({}));
  const pile = Array.from({ length: NSOMME }, () => D.barre({ stroke: "#fff", "stroke-width": 1.5 }));
  const etiq = Array.from({ length: NSOMME }, () => svgEl("text", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, style: `fill:${COUL.ink}` }, D.r.calques.haut));
  const etiqPile = Array.from({ length: NSOMME }, () => svgEl("text", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, style: `fill:${COUL.ink}` }, D.r.calques.haut));
  const largPile = Math.min(D.ux * 1.7, 90);
  const x1 = D.r.X(-0.45), x2 = D.r.X(COL) + largPile / 2 + 4;
  const ligneF = libre ? null : svgEl("line", { stroke: COUL.faux, "stroke-width": 3, "stroke-dasharray": "10 7", "stroke-linecap": "round" }, D.r.calques.courbes);
  const tF = libre ? null : svgEl("text", { "text-anchor": "start", "font-size": 13, "font-weight": 800, style: `fill:${COUL.faux}`, class: P + "halo" }, D.r.calques.haut);
  const ligneM = svgEl("line", { stroke: COUL.p, "stroke-width": 4, "stroke-linecap": "round" }, D.r.calques.haut);
  const tM = svgEl("text", { "text-anchor": "end", "font-size": 13, "font-weight": 800, style: `fill:${COUL.p}`, class: P + "halo" }, D.r.calques.haut);
  const L = ctx.lecture();

  const cN = curseur(cadre.controles, { label: "Dernier jour $n$", min: 1, max: NSOMME - 1, pas: 1, valeur: n, format: (x) => "n = " + x, onInput: (x) => { n = x; maj(); if (!libre) verifier(true); } });
  cN.input.dataset.role = "curseur-n";
  let cD = null;
  if (libre) {
    curseur(cadre.controles, { label: "Raison $q$", min: 0.5, max: 3, pas: 0.25, valeur: q, format: (x) => "q = " + nombre(x, 2), onInput: (x) => { q = x; maj(); } });
  } else {
    cD = curseur(cadre.controles, {
      label: "Exposant de ta formule $\\frac{1-2^{\\,?}}{1-2}$", min: -1, max: 2, pas: 1, valeur: d,
      format: (x) => (x === 0 ? "n" : x > 0 ? "n + " + x : "n − " + -x),
      onInput: (x) => { if (ctx.repare) return; d = x; maj(); verifier(); },
    });
    cD.input.dataset.role = "curseur-d";
  }
  cadre.legende(libre
    ? [{ texte: "Termes $q^k$ et leur pile", type: "ref" }, { texte: "Formule $\\frac{1-q^{n+1}}{1-q}$", type: "juste" }]
    : [{ texte: "Versements $2^k$ et leur pile", type: "ref" }, { texte: "Ta formule $\\frac{1-2^{n}}{1-2}$", type: "faux" }, { texte: "Ta formule réglable", type: "juste" }]);
  ctx.regleLibre = "Règle : pour $q \\neq 1$, $\\sum_{k=0}^{n} q^k = 1 + q + \\dots + q^n = \\frac{1-q^{n+1}}{1-q}$. De $k = 0$ à $k = n$, il y a $n + 1$ termes : l'exposant est le nombre de termes. Pour $q = 1$, la somme vaut $n + 1$.";

  function conseq() {
    const vrai = S(2, n + 1), faux = S(2, n), dernier = 2 ** n;
    return `Ta formule donne $\\frac{1-2^{${n}}}{1-2} = ${faux}$ € : elle <b>oublie le dernier versement, ${dernier} €</b>. Avec $q = 2$, ce dernier versement pèse plus que tous les autres réunis : ton total est <b>moins de la moitié</b> du vrai ($${vrai}$ €).`;
  }

  function maj() {
    const ym = ymaxPour();
    if (Math.abs(ym - D.ymax) > 1e-9) D.echelle(ym);
    const r = D.r;
    let cumul = 0;
    for (let k = 0; k < NSOMME; k++) {
      const vis = k <= n, val = q ** k, teinte = k % 2 ? 0.28 : 0.55;
      termes[k].style.display = pile[k].style.display = etiq[k].style.display = etiqPile[k].style.display = vis ? "" : "none";
      if (!vis) continue;
      D.poserBarre(termes[k], k, 0, val);
      termes[k].setAttribute("fill", COUL.p); termes[k].setAttribute("opacity", teinte);
      D.poserBarre(pile[k], COL, cumul, cumul + val, largPile);
      pile[k].setAttribute("fill", COUL.p); pile[k].setAttribute("fill-opacity", teinte);
      const txt = nombre(val, 2);
      etiq[k].textContent = txt; etiq[k].setAttribute("x", r.X(k)); etiq[k].setAttribute("y", r.Y(val) - 5);
      const hSeg = r.Y(cumul) - r.Y(cumul + val);
      etiqPile[k].textContent = txt; etiqPile[k].setAttribute("x", r.X(COL)); etiqPile[k].setAttribute("y", r.Y(cumul + val / 2) + 4);
      etiqPile[k].style.display = hSeg >= 15 ? "" : "none";
      cumul += val;
    }
    const m = libre ? n + 1 : n + d;
    const vM = S(q, m), yM = r.Y(Math.min(vM, D.ymax * 1.05));
    ligneM.setAttribute("x1", r.X(COL) - largPile / 2 - 6); ligneM.setAttribute("x2", r.X(COL) + largPile / 2 + 6);
    ligneM.setAttribute("y1", yM); ligneM.setAttribute("y2", yM);
    tM.setAttribute("x", r.X(COL) - largPile / 2 - 10); tM.setAttribute("y", Math.max(16, yM + 4));
    tM.textContent = (libre ? "formule : " : "") + nombre(vM, 2) + (vM > D.ymax * 1.05 ? " (hors cadre)" : "");
    if (ligneF) {
      const yF = r.Y(S(2, n));
      ligneF.setAttribute("x1", x1); ligneF.setAttribute("x2", x2); ligneF.setAttribute("y1", yF); ligneF.setAttribute("y2", yF);
      tF.setAttribute("x", x1 + 2); tF.setAttribute("y", yF - 7);
      tF.textContent = `ta formule : ${S(2, n)}`;
    }
    const exact = Number.isInteger(q);
    const somme = Array.from({ length: n + 1 }, (_, k) => nk(q ** k)).join(" + ") + (exact ? " =" : " \\approx");
    const expo = libre ? "n+1" : d === 0 ? "n" : d > 0 ? `n+${d}` : `n-${-d}`;
    L.innerHTML = `<div><i class="barre"></i>${n + 1} termes, de ${tex("k = 0")} à ${tex(`k = ${n}`)} : ${tex(`${somme} ${nk(S(q, n + 1))}`)}</div>`
      + (libre ? "" : `<div class="faux"><i></i>Ta formule : ${tex(`\\frac{1-2^{${n}}}{1-2} = ${S(2, n)}`)}</div>`)
      + `<div class="juste"><i></i>${libre ? "Formule" : "Réglage"} : ${tex(`\\frac{1-${nk(q)}^{${expo}}}{1-${nk(q)}} = \\frac{1-${nk(q)}^{${m}}}{1-${nk(q)}} ${exact ? "=" : "\\approx"} ${nk(vM)}`)}</div>`;
    if (Math.abs(q - 1) < 1e-9) L.lastElementChild.innerHTML = `<i></i>Pour ${tex("q = 1")}, la somme vaut ${tex(`n + 1 = ${n + 1}`)}`;
  }

  function verifier(silencieux = false) {
    if (ctx.repare || libre) return;
    ctx.conseq = conseq();
    if (d === 1) {
      cD.input.disabled = true;
      ligneM.setAttribute("stroke-width", 5);
      if (carteVrai) { carteVrai.innerHTML = "$\\sum_{k=0}^{n} 2^k = \\frac{1-2^{n+1}}{1-2}$, donc pour $n = 5$ : $\\frac{1-2^6}{1-2} = 63$ €"; rendreMaths(carteVrai); }
      cadre.legende([{ texte: "Versements $2^k$ et leur pile", type: "ref" }, { texte: "Ta formule $\\frac{1-2^{n}}{1-2}$", type: "faux" }, { texte: "Bonne formule $\\frac{1-2^{n+1}}{1-2}$", type: "juste" }]);
      ctx.reparer(
        `La ligne violette atteint le sommet de la pile : $\\frac{1-2^{${n + 1}}}{1-2} = ${S(2, n + 1)}$. De $k = 0$ à $k = n$, il y a $n + 1$ versements, d'où l'exposant $n + 1$. Avec $2^n$, tu t'arrêtais juste avant le dernier. Change $n$ : ça marche à chaque fois.`,
        "$\\sum_{k=0}^{n} q^k = 1 + q + \\dots + q^n = \\dfrac{1-q^{n+1}}{1-q}$ pour $q \\neq 1$ : l'exposant est le nombre de termes. Vérifie sur un petit cas : $n = 1$ donne $1 + q$.",
      );
      return;
    }
    if (!silencieux) {
      ctx.info = d === 0
        ? "Ta ligne s'arrête sous le dernier bloc de la pile. Combien de termes y a-t-il de $k = 0$ à $k = n$ ?"
        : d > 1 ? "Trop haut : ta formule compte des versements qui n'ont pas encore eu lieu."
        : "Encore plus bas : il manque maintenant les deux derniers versements.";
    }
    ctx.msgs();
  }

  maj();
  if (!libre) { ctx.conseq = conseq(); ctx.info = "Règle l'exposant de ta formule : la ligne violette doit atteindre le sommet de la pile."; }
  ctx.msgs();
}

const MONTEURS = { "geo-arith": monterPlacement, raison: monterPlacement, "somme-geo": monterSomme };

export function monter(el, options = {}) {
  injecterStyle();
  const cas = MONTEURS[options.cas] ? options.cas : "geo-arith";
  const ctx = contexte(el, { ...options, cas });
  if (ctx.libre && cas !== "somme-geo") monterPlacementLibre(ctx);
  else MONTEURS[cas](ctx);
  ctx.onEtat(ctx.libre ? "exploration" : "erreur montrée");
  return {
    detruire() { ctx.cadre.racine.remove(); },
  };
}
