// Visu « aire » : intégrales, primitives et aires.
// primitive-puissance : régler k dans F(x) = k x³ pour que F' se pose sur f (et l'aire devient 8/3).
// signe : choisir le signe de chaque morceau d'aire pour retrouver l'intégrale (aire algébrique).
// bornes : balayer l'aire puis remettre les bornes dans l'ordre F(b) − F(a).
import { COUL, cadreVisu, creerRepere, curseur, bouton, animer, uneFois, largeurScene, nombre, svgEl } from "./commun.js";
import { tex, echapper, rendreMaths } from "../maths.js";

const P = "v-aire-";

const CAS = {
  "primitive-puissance": { titre: "Primitive de x²", notion: "primitives", idee_fausse: "$\\int x^2\\,dx = x^3$" },
  signe: { titre: "L'aire sous l'axe", notion: "integrales", idee_fausse: "$\\int_{-1}^{2}(x^2-1)\\,dx = \\frac{8}{3}$ (aire sous l'axe comptée positive)" },
  bornes: { titre: "Bornes inversées", notion: "integrales", idee_fausse: "$\\int_a^b f(x)\\,dx = F(a) - F(b)$" },
};

export const meta = { id: "aire", titre: "Aires et intégrales", cas: CAS };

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
.${P}formule{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:2px 4px;font-size:18px;padding:8px 12px;border:2px dashed var(--hair);border-radius:12px;background:#fff}
.${P}formule .katex{font-size:1.05em}
.${P}borne{font:800 18px var(--fM);min-width:40px;min-height:40px;border:2px solid var(--faux);color:var(--faux);background:var(--fauxS);border-radius:10px;cursor:pointer;box-shadow:0 2px 0 var(--ink);transition:transform .25s}
.${P}borne.ok{border-color:var(--p);color:var(--p);background:var(--pS)}
.${P}borne:active{transform:translateY(2px);box-shadow:none}
.${P}borne:disabled{cursor:default;box-shadow:none}
.${P}borne.saute{animation:${P}saute .35s ease}
@keyframes ${P}saute{0%{transform:translateY(0)}40%{transform:translateY(-8px)}100%{transform:translateY(0)}}
.${P}res{margin-left:4px;font-weight:700}
.${P}res.faux{color:var(--faux)}.${P}res.juste{color:var(--p)}
.${P}region{cursor:pointer;outline:none}
.${P}region:focus-visible{stroke:var(--sun);stroke-width:4}
@media (prefers-reduced-motion:reduce){.${P}borne{transition:none}.${P}borne.saute{animation:none}}
`;
function injecterStyle() {
  if (document.getElementById(P + "style")) return;
  const s = document.createElement("style");
  s.id = P + "style";
  s.textContent = CSS;
  document.head.appendChild(s);
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const nk = (x, d = 2) => nombre(x, d).replace("−", "-").replace(",", "{,}");
const hauteurPour = (W) => Math.round(W * (W < 520 ? 0.78 : 0.55));
function pasPour(etendue, nb) {
  const brut = etendue / Math.max(2, nb), p = 10 ** Math.floor(Math.log10(brut)), q = brut / p;
  return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 5 ? 5 : 10) * p;
}
function nettoyerGraduations(r) {
  for (const t of r.calques.fond.querySelectorAll("text")) {
    const x = +t.getAttribute("x"), y = +t.getAttribute("y");
    if (x < 16 || x > r.largeur - 16 || y < 12 || y > r.hauteur - 2) t.remove();
  }
}
// Chemin fermé entre la courbe (éventuellement écrêtée) et l'axe des x sur [x1, x2]
function cheminRegion(r, f, x1, x2, clip = (y) => y, n = 160) {
  const lo = Math.min(x1, x2), hi = Math.max(x1, x2);
  let d = `M${r.X(lo).toFixed(1)} ${r.Y(0).toFixed(1)}`;
  for (let i = 0; i <= n; i++) { const x = lo + ((hi - lo) * i) / n; d += `L${r.X(x).toFixed(1)} ${r.Y(clip(f(x))).toFixed(1)}`; }
  return d + `L${r.X(hi).toFixed(1)} ${r.Y(0).toFixed(1)}Z`;
}
function motifHachure(svg) {
  const id = P + "h" + Math.random().toString(36).slice(2, 8);
  const defs = svg.querySelector("defs") || svgEl("defs", {}, svg);
  const pat = svgEl("pattern", { id, patternUnits: "userSpaceOnUse", width: 9, height: 9, patternTransform: "rotate(45)" }, defs);
  svgEl("rect", { width: 9, height: 9, fill: COUL.pS }, pat);
  svgEl("line", { x1: 2, y1: 0, x2: 2, y2: 9, stroke: COUL.p, "stroke-width": 3, opacity: 0.6 }, pat);
  return `url(#${id})`;
}

// ------------------------------------------------------------------
function contexte(el, { mode = "erreur", onReussite = () => {}, onEtat = () => {} }) {
  const cadre = cadreVisu(el, {});
  cadre.messages.classList.add(P + "msgs");
  const ctx = {
    cadre, libre: mode === "libre", arrets: new Set(), repare: false,
    conseq: "", info: "", regleLibre: "",
    reussite: uneFois(() => onReussite?.()), onEtat,
    duel(capFaux, faux, capVrai, vrai) {
      const d = document.createElement("div");
      d.className = P + "duel";
      d.innerHTML = `<div class="${P}carte faux"><span>${capFaux}</span><div>${faux}</div></div><div class="${P}carte vrai"><span>${capVrai}</span><div>${vrai}</div></div>`;
      cadre.racine.insertBefore(d, cadre.scene);
      rendreMaths(d);
      return d.querySelector(".vrai>div");
    },
    lecture() {
      const d = document.createElement("div");
      d.className = P + "lecture";
      cadre.legendeEl.after(d);
      return d;
    },
    scene(fen, label) {
      const W = largeurScene(cadre.scene), H = hauteurPour(W);
      const r = creerRepere(cadre.scene, { ...fen, largeur: W, hauteur: H, pasX: pasPour(fen.xmax - fen.xmin, Math.floor(W / 62)), pasY: pasPour(fen.ymax - fen.ymin, Math.floor(H / 40)) });
      nettoyerGraduations(r);
      r.svg.setAttribute("aria-label", label);
      return r;
    },
    msgs() {
      if (ctx.repare) return;
      let h = "";
      if (ctx.libre) h = ctx.regleLibre ? `<div class="visu-message info">${ctx.regleLibre}</div>` : "";
      else {
        if (ctx.conseq) h += `<div class="visu-message consequence">${ctx.conseq}</div>`;
        if (ctx.info) h += `<div class="visu-message info">${ctx.info}</div>`;
      }
      cadre.messages.innerHTML = h;
      rendreMaths(cadre.messages);
    },
    reparer(texte, regle) {
      if (ctx.repare) return;
      ctx.repare = true;
      cadre.repare(texte, regle);
      ctx.onEtat("réparé");
      ctx.reussite();
    },
  };
  return ctx;
}

// ------------------------------------------------------------------
// primitive-puissance
function monterPrimitive(ctx) {
  const { cadre, libre } = ctx;
  if (libre) return monterPrimitiveLibre(ctx);
  cadre.titre("Ta primitive de $x^2$ et l'aire sous la parabole");
  cadre.consigne("Règle le coefficient $k$ de ta primitive $F(x) = k\\,x^3$ jusqu'à ce que sa dérivée $F'$ (en rouge) se pose sur la courbe de $f$.");
  const carteVrai = ctx.duel("Ta primitive", "$\\int x^2\\,dx = x^3$, donc $\\int_0^2 x^2\\,dx = 2^3 = 8$", "La réalité",
    "La zone violette sous la parabole mesure environ $2{,}67$ : à peine un tiers du rectangle.");

  const r = ctx.scene({ xmin: -0.45, xmax: 2.55, ymin: -0.6, ymax: 4.8 }, "Parabole y = x², aire entre 0 et 2, et rectangle 2 × 4");
  const W = r.largeur;
  const f = (x) => x * x;
  r.aire(f, 0, 2, { couleur: COUL.p, opacite: 0.3 });
  const rect = svgEl("rect", { x: r.X(0), y: r.Y(4), width: r.X(2) - r.X(0), height: r.Y(0) - r.Y(4), fill: COUL.faux, "fill-opacity": 0.05, stroke: COUL.faux, "stroke-width": 2, "stroke-dasharray": "8 6" }, r.calques.aires);
  const tRect = r.texte(0.05, 4, W < 520 ? "ton 8 = ce rectangle 2 × 4" : "ton résultat 8 = l'aire de tout ce rectangle 2 × 4", { couleur: COUL.faux, dy: -8, taille: 13 });
  r.courbe(f, { couleur: COUL.ink, epaisseur: 2.5 });
  r.texte(2.05, 3.1, "f(x) = x²", { taille: 14, gras: true });
  r.texte(1.45, 0.45, "≈ 2,67", { couleur: COUL.p, ancre: "middle", gras: true, taille: 15 });
  let k = 1;
  const gD = r.courbe((x) => 3 * k * x * x, { couleur: COUL.faux, epaisseur: 2.5, tirets: "9 6" });
  const tD = r.texte(0, 0, "", { couleur: COUL.faux, taille: 14, gras: true, ancre: "end", dx: -8 });
  r.point(2, 0, { couleur: COUL.ink, rayon: 3.5 });

  const L = ctx.lecture();
  const coefTex = () => (ctx.repare ? "\\tfrac{1}{3}\\," : Math.abs(k - 1) < 1e-9 ? "" : nk(k) + "\\,");
  function maj() {
    gD.maj((x) => 3 * k * x * x);
    const xe = Math.min(2.3, Math.sqrt(4.3 / (3 * k)));
    const c3 = 3 * k;
    tD.maj(xe, c3 * xe * xe, ctx.repare ? "F′(x) = x²" : `F′(x) = ${Math.abs(c3 - 1) < 1e-9 ? "" : nombre(c3, 2)}x²`);
    const ok = ctx.repare;
    L.innerHTML = `<div class="${ok ? "juste" : "faux"}"><i></i>Ta primitive : ${tex(`F(x) = ${coefTex()}x^3`)}, donc ${tex(`F(2) - F(0) = 8k = ${ok ? "\\tfrac{8}{3}" : nk(8 * k)}`)}</div>
      <div class="juste"><i></i>Aire violette : ${tex("\\approx 2{,}67")}</div>`;
  }
  const cK = curseur(cadre.controles, {
    label: "Coefficient $k$ dans $F(x) = k\\,x^3$", min: 0.1, max: 1.2, pas: 0.01, valeur: 1,
    format: (v) => (ctx.repare ? "1/3" : nombre(v, 2)),
    onInput: (v) => { if (ctx.repare) return; k = v; maj(); },
  });
  cK.input.dataset.role = "curseur-k";
  cK.input.addEventListener("change", verifier);
  cadre.legende([
    { texte: "Courbe de $f(x) = x^2$", type: "ref" },
    { texte: "Dérivée $F'$ de ta primitive", type: "faux" },
    { texte: "Aire sous la courbe entre $0$ et $2$", type: "juste" },
  ]);
  ctx.conseq = "Avec ta primitive, l'aire sous la parabole vaudrait <b>8</b> : celle de tout le rectangle rouge. La zone violette n'en occupe qu'un tiers : ton résultat est <b>3 fois trop grand</b>.";
  ctx.info = "Une primitive $F$ de $f$ doit vérifier $F' = f$. Or la dérivée de ta primitive $x^3$ est $3x^2$ : c'est la courbe rouge. Règle $k$ pour la poser sur la courbe de $f$.";

  function verifier() {
    if (ctx.repare) return;
    const e = 3 * k - 1;
    if (Math.abs(e) <= 0.035) {
      k = 1 / 3;
      gD.setAttribute("stroke", COUL.p);
      gD.removeAttribute("stroke-dasharray");
      tD.setAttribute("style", `fill:${COUL.p}`);
      rect.setAttribute("stroke", COUL.ink); rect.setAttribute("fill-opacity", 0); rect.setAttribute("opacity", 0.5);
      tRect.textContent = W < 520 ? "rectangle 2 × 4 = 8" : "rectangle 2 × 4 = 8 : l'aire violette en est le tiers";
      tRect.setAttribute("style", `fill:${COUL.mute}`);
      cK.input.disabled = true;
      ctx.repare = true; cK.fixer(1 / 3); ctx.repare = false;
      if (carteVrai) { carteVrai.innerHTML = "$\\int_0^2 x^2\\,dx = \\left[\\frac{x^3}{3}\\right]_0^2 = \\frac{8}{3} \\approx 2{,}67$"; rendreMaths(carteVrai); }
      ctx.reparer(
        "La courbe de $F'$ se pose sur celle de $f$ : la dérivée de $\\frac{x^3}{3}$ redonne bien $x^2$. L'aire vaut $\\frac{2^3}{3} = \\frac{8}{3} \\approx 2{,}67$, le tiers du rectangle.",
        "$\\int x^n\\,dx = \\dfrac{x^{n+1}}{n+1} + C$ (pour $n \\neq -1$) : on augmente l'exposant de 1 et on divise par le nouvel exposant. Vérifie toujours en dérivant.",
      );
      maj();
      return;
    }
    ctx.info = e > 0
      ? "La courbe rouge $F'$ est encore au-dessus de $f$ : ta primitive grandit trop vite, $k$ est trop grand."
      : "La courbe rouge $F'$ est maintenant en dessous de $f$ : $k$ est trop petit.";
    ctx.msgs();
  }
  maj();
  ctx.msgs();
}

function monterPrimitiveLibre(ctx) {
  const { cadre } = ctx;
  cadre.titre("Primitive et aire sous la courbe de $x^n$");
  cadre.consigne("Change l'exposant $n$ et la borne $b$ : l'aire violette vaut toujours $F(b) - F(0)$ avec $F(x) = \\frac{x^{n+1}}{n+1}$. C'est la hauteur du segment violet.");
  const r = ctx.scene({ xmin: -0.45, xmax: 2.45, ymin: -0.6, ymax: 4.8 }, "Courbe de x puissance n, aire entre 0 et b, et primitive F");
  let n = 2, b = 1.6;
  const f = (x) => x ** n, F = (x) => x ** (n + 1) / (n + 1);
  const aire = r.aire(f, 0, b, { couleur: COUL.p, opacite: 0.3 });
  const cF = r.courbe(F, { couleur: COUL.p, epaisseur: 2.5, tirets: "8 6" });
  const cf = r.courbe(f, { couleur: COUL.ink, epaisseur: 2.5 });
  const seg = r.segment(b, 0, b, F(b), { couleur: COUL.p, epaisseur: 5 });
  const pt = r.point(b, F(b), { couleur: COUL.p, rayon: 5 });
  const tF = r.texte(b, F(b), "F(b)", { couleur: COUL.p, gras: true, dx: 9, dy: 4 });
  const sup = ["⁰", "¹", "²", "³"];
  const tf = r.texte(0, 0, "", { gras: true, taille: 14, ancre: "end", dx: -8 });
  const L = ctx.lecture();
  function maj() {
    aire.maj(f, 0, b); cF.maj(F); cf.maj(f);
    seg.maj(b, 0, b, F(b)); pt.maj(b, F(b)); tF.maj(b, F(b));
    const xe = Math.min(2.3, 4.4 ** (1 / n));
    tf.maj(xe, f(xe), `y = x${sup[n]}`);
    L.innerHTML = `<div class="juste"><i></i>${tex(`\\int_0^{${nk(b)}} x^{${n}}\\,dx = \\frac{${nk(b)}^{${n + 1}}}{${n + 1}} \\approx ${nk(F(b))}`)}</div>`;
  }
  curseur(cadre.controles, { label: "Exposant $n$", min: 1, max: 3, pas: 1, valeur: n, format: (v) => String(v), onInput: (v) => { n = v; maj(); } });
  curseur(cadre.controles, { label: "Borne $b$", min: 0.2, max: 2.2, pas: 0.01, valeur: b, onInput: (v) => { b = v; maj(); } });
  cadre.legende([{ texte: "Courbe de $f(x) = x^n$", type: "ref" }, { texte: "Primitive $F(x) = \\frac{x^{n+1}}{n+1}$ (tirets)", type: "juste" }]);
  ctx.regleLibre = "Règle : $\\int x^n\\,dx = \\dfrac{x^{n+1}}{n+1} + C$ (pour $n \\neq -1$). On vérifie en dérivant : $\\left(\\dfrac{x^{n+1}}{n+1}\\right)' = x^n$. L'aire de $0$ à $b$ vaut $F(b) - F(0)$.";
  maj();
  ctx.msgs();
}

// ------------------------------------------------------------------
// signe : ∫_{-1}^{2} (x² − 1) dx = 0
const fS = (x) => x * x - 1, FS = (x) => (x * x * x) / 3 - x;

function monterSigne(ctx) {
  const { cadre, libre } = ctx;
  if (libre) return monterSigneLibre(ctx);
  cadre.titre("L'aire sous l'axe compte-t-elle en positif ?");
  cadre.consigne("Clique sur chaque morceau (ou sur ses boutons) pour choisir son signe, jusqu'à retrouver la valeur de l'intégrale.");
  const carteVrai = ctx.duel("Ta réponse", "$\\int_{-1}^{2}(x^2-1)\\,dx = \\frac43 + \\frac43 = \\frac83$", "La réalité",
    "Avec une primitive : $\\left[\\frac{x^3}{3} - x\\right]_{-1}^{2} = \\frac23 - \\frac23 = 0$.");
  const r = ctx.scene({ xmin: -1.75, xmax: 2.55, ymin: -1.55, ymax: 3.4 }, "Courbe de x² − 1 entre −1 et 2, un morceau sous l'axe et un au-dessus");
  const hach = motifHachure(r.svg);
  const morceaux = [
    { de: -1, a: 1, vrai: -1, signe: 1, cx: 0, cy: -0.52, nom: "$[-1\\,;1]$", nomTxt: "sur [−1 ; 1]" },
    { de: 1, a: 2, vrai: 1, signe: 1, cx: 1.72, cy: 0.62, nom: "$[1\\,;2]$", nomTxt: "sur [1 ; 2]" },
  ];
  for (const m of morceaux) {
    m.path = svgEl("path", { d: cheminRegion(r, fS, m.de, m.a), class: P + "region", tabindex: 0, role: "button", "aria-label": `Changer le signe du morceau ${m.nomTxt}`, "data-role": `morceau-${m.de}` }, r.calques.aires);
    m.path.addEventListener("click", () => basculer(m));
    m.path.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); basculer(m); } });
  }
  r.courbe(fS, { couleur: COUL.ink, epaisseur: 2.5 });
  r.texte(2.08, 2.2, "y = x² − 1", { gras: true, taille: 14, ancre: "end", dx: -12 });
  for (const m of morceaux) m.badge = r.texte(m.cx, m.cy, "", { ancre: "middle", gras: true, taille: 17, dy: 6 });
  for (const m of morceaux) {
    m.btn = bouton(cadre.controles, "", () => basculer(m));
    m.btn.dataset.role = `bouton-${m.de}`;
  }
  const L = ctx.lecture();
  cadre.legende([{ texte: "Courbe de $f(x) = x^2 - 1$", type: "ref" }, { texte: "Morceau compté avec un signe faux", type: "faux" }, { texte: "Morceau compté avec le bon signe (rayé : négatif)", type: "juste" }]);
  ctx.conseq = "Si $f$ était la vitesse d'un ascenseur (en m/s), ton calcul le ferait <b>monter de 2,67 m</b>. En réalité il descend de 1,33 m puis remonte de 1,33 m : <b>il revient à son point de départ</b>.";
  ctx.info = "Une intégrale additionne des « hauteur × largeur ». Sous l'axe, la hauteur $f(x)$ est négative : quel signe doit avoir ce morceau ?";

  function basculer(m) {
    if (ctx.repare) return;
    m.signe = -m.signe;
    maj();
    const [m0, m1] = morceaux;
    if (m0.signe === -1 && m1.signe === 1) {
      if (carteVrai) { carteVrai.innerHTML = "$\\int_{-1}^{2}(x^2-1)\\,dx = -\\frac43 + \\frac43 = 0$"; rendreMaths(carteVrai); }
      for (const mm of morceaux) mm.btn.disabled = true;
      ctx.reparer(
        "Le morceau sous l'axe compte négativement : $-\\frac43 + \\frac43 = 0$. L'intégrale mesure une aire algébrique. Si on te demande l'aire du domaine, c'est $\\frac43 + \\frac43 = \\frac83$, c'est-à-dire $\\int_{-1}^{2}|x^2-1|\\,dx$.",
        "$\\int_a^b f(x)\\,dx = (\\text{aire au-dessus de l'axe}) - (\\text{aire au-dessous})$",
      );
      return;
    }
    if (m1.signe === -1) ctx.info = "Le morceau sur $[1\\,;2]$ est au-dessus de l'axe ($f(x) > 0$) : il compte positivement.";
    else ctx.info = "Une intégrale additionne des « hauteur × largeur ». Sous l'axe, la hauteur $f(x)$ est négative : quel signe doit avoir ce morceau ?";
    ctx.msgs();
  }
  function maj() {
    for (const m of morceaux) {
      const juste = m.signe === m.vrai;
      const p = m.path;
      if (!juste) { p.setAttribute("fill", COUL.faux); p.setAttribute("fill-opacity", 0.18); p.setAttribute("stroke", COUL.faux); p.setAttribute("stroke-width", 2); p.setAttribute("stroke-dasharray", "6 4"); }
      else if (m.signe < 0) { p.setAttribute("fill", hach); p.setAttribute("fill-opacity", 1); p.setAttribute("stroke", COUL.p); p.setAttribute("stroke-width", 1.5); p.removeAttribute("stroke-dasharray"); }
      else { p.setAttribute("fill", COUL.p); p.setAttribute("fill-opacity", 0.3); p.setAttribute("stroke", "none"); p.removeAttribute("stroke-dasharray"); }
      m.badge.textContent = (m.signe > 0 ? "+" : "−") + "4/3";
      m.badge.setAttribute("style", `fill:${juste ? COUL.p : COUL.faux};paint-order:stroke;stroke:#fff;stroke-width:4px`);
      m.btn.innerHTML = echapper(`Morceau ${m.nom} : compté ${m.signe > 0 ? "$+$" : "$-$"}`);
      rendreMaths(m.btn);
      m.btn.classList.toggle("on", juste && ctx.repare);
    }
    const [s0, s1] = morceaux.map((m) => m.signe);
    const somme = s0 + s1;
    const t = (s) => (s > 0 ? "+\\tfrac43" : "-\\tfrac43");
    const res = somme === 0 ? "0" : somme > 0 ? "\\tfrac83" : "-\\tfrac83";
    L.innerHTML = `<div class="${somme === 0 && s0 === -1 ? "juste" : "faux"}"><i></i>Ta somme : ${tex(`(${t(s0)}) + (${t(s1)}) = ${res}`)}</div>
      <div class="juste"><i></i>L'intégrale : ${tex("\\int_{-1}^{2}(x^2-1)\\,dx = 0")}</div>`;
  }
  maj();
  ctx.msgs();
}

function monterSigneLibre(ctx) {
  const { cadre } = ctx;
  cadre.titre("Intégrale et aire algébrique");
  cadre.consigne("Déplace les bornes : les morceaux au-dessus de l'axe comptent en plus, ceux au-dessous (rayés) comptent en moins.");
  const r = ctx.scene({ xmin: -1.75, xmax: 2.55, ymin: -1.55, ymax: 3.4 }, "Courbe de x² − 1, aire algébrique entre deux bornes");
  const hach = motifHachure(r.svg);
  let a = -1, b = 2;
  const pPos = svgEl("path", { fill: COUL.p, "fill-opacity": 0.3 }, r.calques.aires);
  const pNeg = svgEl("path", { fill: hach, stroke: COUL.p, "stroke-width": 1.2 }, r.calques.aires);
  r.courbe(fS, { couleur: COUL.ink, epaisseur: 2.5 });
  r.texte(2.08, 2.2, "y = x² − 1", { gras: true, taille: 14, ancre: "end", dx: -12 });
  const L = ctx.lecture();
  // Intégrale exacte découpée aux racines ±1
  function morceaux() {
    const pts = [a, ...[-1, 1].filter((x) => x > a && x < b), b];
    let dessus = 0, dessous = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const v = FS(pts[i + 1]) - FS(pts[i]);
      if (fS((pts[i] + pts[i + 1]) / 2) >= 0) dessus += v; else dessous -= v;
    }
    return { dessus, dessous };
  }
  function maj() {
    pPos.setAttribute("d", cheminRegion(r, fS, a, b, (y) => Math.max(y, 0)));
    pNeg.setAttribute("d", cheminRegion(r, fS, a, b, (y) => Math.min(y, 0)));
    const { dessus, dessous } = morceaux();
    L.innerHTML = `<div class="juste"><i></i>Au-dessus : ${tex(nk(dessus))}</div><div class="juste"><i></i>Au-dessous : ${tex(nk(dessous))}</div>
      <div class="juste"><i></i>${tex(`\\int_{${nk(a)}}^{${nk(b)}} (x^2-1)\\,dx = ${nk(dessus)} - ${nk(dessous)} = ${nk(dessus - dessous)}`)}</div>
      <div><i></i>Aire géométrique : ${tex(`${nk(dessus)} + ${nk(dessous)} = ${nk(dessus + dessous)}`)}</div>`;
  }
  const cA = curseur(cadre.controles, { label: "Borne $a$", min: -1.7, max: 2.4, pas: 0.01, valeur: a, onInput: (v) => { a = Math.min(v, b - 0.05); if (a !== v) cA.fixer(a); maj(); } });
  const cB = curseur(cadre.controles, { label: "Borne $b$", min: -1.6, max: 2.5, pas: 0.01, valeur: b, onInput: (v) => { b = Math.max(v, a + 0.05); if (b !== v) cB.fixer(b); maj(); } });
  cadre.legende([{ texte: "Courbe de $f(x) = x^2 - 1$", type: "ref" }, { texte: "Aire comptée en plus (pleine) ou en moins (rayée)", type: "juste" }]);
  ctx.regleLibre = "Règle : $\\int_a^b f(x)\\,dx = (\\text{aire au-dessus}) - (\\text{aire au-dessous})$. L'aire géométrique, elle, vaut $\\int_a^b |f(x)|\\,dx$.";
  maj();
  ctx.msgs();
}

// ------------------------------------------------------------------
// bornes : ∫_1^3 2x dx = F(3) − F(1) = 8
const fB = (x) => 2 * x, FB = (x) => x * x;

function monterBornes(ctx) {
  const { cadre, libre } = ctx;
  if (libre) return monterBornesLibre(ctx);
  cadre.titre("Dans quel ordre soustraire $F(3)$ et $F(1)$ ?");
  cadre.consigne("Balaye l'aire avec le point $t$, puis remets les bornes dans le bon ordre dans ton calcul : clique sur une borne pour les échanger.");
  const carteVrai = ctx.duel("Ton calcul", "$\\int_1^3 2x\\,dx = F(1) - F(3) = 1 - 9 = -8$", "La réalité",
    "L'aire violette (un rectangle de $4$ et un triangle de $4$) vaut $8$ : elle est positive.");
  const r = ctx.scene({ xmin: -0.45, xmax: 3.9, ymin: -0.9, ymax: 7.6 }, "Droite y = 2x et aire entre 1 et 3");
  let t = 3, ordre = [1, 3];
  const fantome = svgEl("path", { fill: COUL.p, "fill-opacity": 0.06, stroke: COUL.p, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, r.calques.aires);
  const aire = r.aire(fB, 1, t, { couleur: COUL.p, opacite: 0.3 });
  const sep = r.segment(1, 2, 3, 2, { couleur: COUL.p, epaisseur: 1.5, tirets: "4 5" });
  const t4a = r.texte(2, 1, "4", { couleur: COUL.p, ancre: "middle", gras: true, taille: 16, dy: 6 });
  const t4b = r.texte(2.45, 3.05, "4", { couleur: COUL.p, ancre: "middle", gras: true, taille: 16, dy: 6 });
  r.courbe(fB, { couleur: COUL.ink, epaisseur: 2.5 });
  r.texte(3.55, 7.1, "y = 2x", { gras: true, taille: 14, ancre: "end", dx: -10 });
  const vert = r.segment(t, 0, t, fB(t), { couleur: COUL.p, epaisseur: 3 });
  const pT = r.point(t, 0, {
    couleur: COUL.p, deplacable: true, label: "Point t qui balaye l'aire (flèches gauche et droite)", pasClavier: 0.05,
    contrainte: (x) => ({ x: clamp(x, 1, 3), y: 0 }),
    onDeplace: (q) => { t = q.x; maj(); },
  });
  pT.dataset.role = "poignee-t";
  const tT = r.texte(t, 0, "t", { couleur: COUL.p, gras: true, taille: 15, ancre: "middle", dy: 34 });
  const L = ctx.lecture();

  // Formule à réparer
  const fo = document.createElement("div");
  fo.className = P + "formule";
  fo.innerHTML = `${tex("\\displaystyle\\int_1^3 2x\\,dx = F(")}<button type="button" class="${P}borne" data-role="borne-0"></button>${tex(")\\; - \\;F(")}<button type="button" class="${P}borne" data-role="borne-1"></button>${tex(")")}<span class="${P}res"></span>`;
  cadre.controles.appendChild(fo);
  const btns = [...fo.querySelectorAll("button")], res = fo.querySelector("." + P + "res");
  btns.forEach((b) => b.addEventListener("click", echanger));

  cadre.legende([{ texte: "Courbe de $f(x) = 2x$, avec $F(x) = x^2$", type: "ref" }, { texte: "Aire entre $1$ et $t$", type: "juste" }]);
  ctx.conseq = "Si $2x$ est le débit d'un robinet (en litres par minute), ton calcul dit que la cuve a <b>perdu 8 L</b> entre la minute 1 et la minute 3… alors que le robinet n'a fait que couler : elle a <b>gagné 8 L</b>.";
  ctx.info = "Fais glisser $t$ de $1$ vers $3$ : l'aire grandit, mais regarde ce que fait ton calcul.";

  function echanger() {
    if (ctx.repare) return;
    ordre = [ordre[1], ordre[0]];
    for (const b of btns) { b.classList.remove("saute"); void b.offsetWidth; b.classList.add("saute"); }
    maj();
    if (ordre[0] === 3) {
      btns.forEach((b) => { b.disabled = true; });
      if (carteVrai) { carteVrai.innerHTML = "$\\int_1^3 2x\\,dx = F(3) - F(1) = 9 - 1 = 8$, l'aire du trapèze."; rendreMaths(carteVrai); }
      ctx.reparer(
        "On part de la borne du bas et on arrive à celle du haut : $\\int_1^3 2x\\,dx = F(3) - F(1) = 9 - 1 = 8$. Balaye à nouveau : ton calcul suit maintenant l'aire.",
        "$\\int_a^b f(x)\\,dx = F(b) - F(a)$ : « borne du haut moins borne du bas ». Et $\\int_b^a f(x)\\,dx = -\\int_a^b f(x)\\,dx$.",
      );
    }
  }
  function maj() {
    aire.maj(null, 1, t);
    fantome.setAttribute("d", cheminRegion(r, fB, t, 3));
    vert.maj(t, 0, t, fB(t));
    tT.maj(t, 0);
    const plein = t > 2.999;
    for (const e of [sep, t4a, t4b]) e.style.display = plein ? "" : "none";
    const bon = ordre[0] === 3;
    btns[0].textContent = ordre[0]; btns[1].textContent = ordre[1];
    btns.forEach((b) => b.classList.toggle("ok", bon));
    res.className = `${P}res ${bon ? "juste" : "faux"}`;
    res.innerHTML = tex(bon ? "= 9 - 1 = 8" : "= 1 - 9 = -8");
    const calc = bon ? `F(t) - F(1) = t^2 - 1 = ${nk(t * t - 1)}` : `F(1) - F(t) = 1 - t^2 = ${nk(1 - t * t)}`;
    L.innerHTML = `<div class="juste"><i></i>Aire balayée de $1$ à $t$ : ${tex(`t^2 - 1 = ${nk(t * t - 1)}`)}</div><div class="${bon ? "juste" : "faux"}"><i></i>Ton calcul jusqu'à $t$ : ${tex(calc)}</div>`;
    rendreMaths(L);
  }
  maj();
  ctx.msgs();
}

function monterBornesLibre(ctx) {
  const { cadre } = ctx;
  cadre.titre("Intégrale et sens de parcours");
  cadre.consigne("Déplace les bornes $a$ et $b$. L'intégrale vaut toujours $F(b) - F(a)$ : positive si tu vas de gauche à droite, négative si tu parcours l'intervalle à l'envers (aire rayée).");
  const r = ctx.scene({ xmin: -0.45, xmax: 3.9, ymin: -0.9, ymax: 7.6 }, "Droite y = 2x et aire entre deux bornes déplaçables");
  const hach = motifHachure(r.svg);
  let a = 1, b = 3;
  const reg = svgEl("path", {}, r.calques.aires);
  r.courbe(fB, { couleur: COUL.ink, epaisseur: 2.5 });
  r.texte(3.55, 7.1, "y = 2x", { gras: true, taille: 14, ancre: "end", dx: -10 });
  const L = ctx.lecture();
  const lab = {};
  const borne = (nom, x0) => {
    const p = r.point(x0, 0, {
      couleur: COUL.p, deplacable: true, label: `Borne ${nom} (flèches gauche et droite)`, pasClavier: 0.05,
      contrainte: (x) => ({ x: clamp(x, 0, 3.6), y: 0 }),
      onDeplace: (q) => { if (nom === "a") a = q.x; else b = q.x; maj(); },
    });
    lab[nom] = r.texte(x0, 0, nom, { couleur: COUL.p, gras: true, taille: 15, ancre: "middle", dy: 34 });
    return p;
  };
  borne("a", a); borne("b", b);
  function maj() {
    reg.setAttribute("d", cheminRegion(r, fB, a, b));
    if (a <= b) { reg.setAttribute("fill", COUL.p); reg.setAttribute("fill-opacity", 0.3); reg.setAttribute("stroke", "none"); }
    else { reg.setAttribute("fill", hach); reg.setAttribute("fill-opacity", 1); reg.setAttribute("stroke", COUL.p); }
    lab.a.maj(a, 0); lab.b.maj(b, 0);
    L.innerHTML = `<div class="juste"><i></i>${tex(`\\int_{${nk(a)}}^{${nk(b)}} 2x\\,dx = F(b) - F(a) = ${nk(b)}^2 - ${nk(a)}^2 = ${nk(FB(b) - FB(a))}`)}</div>`;
  }
  cadre.legende([{ texte: "Courbe de $f(x) = 2x$, avec $F(x) = x^2$", type: "ref" }, { texte: "Aire entre les bornes (rayée si $a > b$)", type: "juste" }]);
  ctx.regleLibre = "Règle : $\\int_a^b f(x)\\,dx = F(b) - F(a)$, et $\\int_b^a f(x)\\,dx = -\\int_a^b f(x)\\,dx$.";
  maj();
  ctx.msgs();
}

const MONTEURS = { "primitive-puissance": monterPrimitive, signe: monterSigne, bornes: monterBornes };

export function monter(el, options = {}) {
  injecterStyle();
  const cas = MONTEURS[options.cas] ? options.cas : "primitive-puissance";
  const ctx = contexte(el, options);
  MONTEURS[cas](ctx);
  ctx.onEtat(ctx.libre ? "exploration" : "erreur montrée");
  return {
    detruire() {
      ctx.arrets.forEach((f) => f());
      ctx.arrets.clear();
      ctx.cadre.racine.remove();
    },
  };
}
