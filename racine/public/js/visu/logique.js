// Visu « logique » : implication, réciproque, négation, sur des entiers qu'on peut toucher.
// reciproque : grille 1..24 (plein = multiple de 4, contour = pair) ; tu cliques un contre-exemple de la réciproque.
// negation : trois ensembles d'entiers ; tu construis la négation de « tous pairs » (∀/∃, P/¬P) qui contredit A partout.
import { COUL, cadreVisu, bouton, uneFois, largeurScene, svgEl } from "./commun.js";
import { tex, rendreMaths } from "../maths.js";

const P = "v-logique-";

const CAS = {
  reciproque: { titre: "Implication et réciproque", notion: "raisonnement-base", idee_fausse: "« si $P$ alors $Q$ » donc « si $Q$ alors $P$ »" },
  negation: { titre: "Nier « pour tout »", notion: "quantificateurs", idee_fausse: "$\\neg(\\forall x,\\ P(x)) = \\forall x,\\ \\neg P(x)$" },
};

export const meta = { id: "logique", titre: "Logique : réciproque et négation", cas: CAS };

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
.${P}case{cursor:pointer;outline:none}
.${P}case:focus-visible rect{stroke:var(--sun);stroke-width:5}
.${P}case.fini{cursor:default}
.${P}choix{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.${P}choix>b{font-size:14px;font-weight:700;min-width:90px}
.${P}choix select{font:700 14px var(--fB);border:2px solid var(--ink);border-radius:10px;padding:6px 8px;background:#fff;color:var(--ink);max-width:100%}
.${P}bloc{display:grid;gap:8px;flex:1 1 100%}
.${P}table{border-collapse:separate;border-spacing:0;width:100%;font-size:14px;border:2px solid var(--ink);border-radius:12px;overflow:hidden;background:#fff}
.${P}table th,.${P}table td{padding:6px 8px;text-align:center;border-bottom:1px solid var(--hair)}
.${P}table tr:last-child td{border-bottom:none}
.${P}table th{font-size:13px;background:var(--soft,#e2ede4)}
.${P}table th.faux{color:var(--faux)}.${P}table th.juste{color:var(--p)}
.${P}table td.ko{background:var(--fauxS);color:var(--faux);font-weight:800}
.${P}table td.ok{background:var(--pS);color:var(--p);font-weight:800}
.${P}formule{font-size:17px;padding:6px 12px;border:2px dashed var(--hair);border-radius:12px;background:#fff;overflow-x:auto}
`;
function injecterStyle() {
  if (document.getElementById(P + "style")) return;
  const s = document.createElement("style");
  s.id = P + "style";
  s.textContent = CSS;
  document.head.appendChild(s);
}

const hauteurPour = (W) => Math.round(W * (W < 520 ? 0.78 : 0.55));

function contexte(el, { cas, mode = "erreur", onReussite = () => {}, onEtat = () => {} }) {
  const libre = mode === "libre";
  const cadre = cadreVisu(el, {});
  cadre.messages.classList.add(P + "msgs");
  const ctx = {
    cadre, libre, cas, onEtat, repare: false, info: "", conseq: "", regleLibre: "",
    reussite: uneFois(() => onReussite?.()),
    duel(faux, vrai) {
      if (libre) return null;
      const d = document.createElement("div");
      d.className = P + "duel";
      d.innerHTML = `<div class="${P}carte faux"><span>Ton raisonnement</span><div></div></div><div class="${P}carte vrai"><span>La réalité</span><div></div></div>`;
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

// Une case-entier cliquable (souris, doigt, clavier)
function caseEntier(parent, { x, y, t, n, onClic }) {
  const g = svgEl("g", { class: P + "case", tabindex: 0, role: "button", "aria-label": `Entier ${n}`, "data-n": n }, parent);
  const rect = svgEl("rect", { x: x - t / 2, y: y - t / 2, width: t, height: t, rx: Math.round(t * 0.22) }, g);
  const fs = Math.max(12, Math.round(t * 0.36));
  const txt = svgEl("text", { x, y: y + Math.round(fs * 0.36), "text-anchor": "middle", "font-weight": 800 }, g);
  txt.textContent = n;
  if (onClic) {
    g.addEventListener("click", () => onClic(n));
    g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onClic(n); } });
  }
  return { g, rect, txt, n, fs };
}
// Style d'une case : plein (fond violet), contour (anneau violet), marque (anneau rouge, jaune…)
function styler(c, { plein, contour, marque = null, tirets = false }) {
  c.rect.setAttribute("fill", plein ? COUL.p : "#fff");
  c.rect.setAttribute("stroke", marque || (contour ? COUL.p : "#c4c9d4"));
  c.rect.setAttribute("stroke-width", marque ? 5 : contour ? 4 : 2);
  c.rect.setAttribute("stroke-dasharray", tirets ? "5 4" : "");
  c.txt.setAttribute("style", `fill:${plein ? "#fff" : COUL.ink};font-size:${c.fs}px`);
}

// ------------------------------------------------------------------
// reciproque
// ------------------------------------------------------------------
const PROPRIETES = {
  m4: { nom: "$n$ est multiple de 4", f: (n) => n % 4 === 0 },
  pair: { nom: "$n$ est pair", f: (n) => n % 2 === 0 },
  m3: { nom: "$n$ est multiple de 3", f: (n) => n % 3 === 0 },
  m6: { nom: "$n$ est multiple de 6", f: (n) => n % 6 === 0 },
  impair: { nom: "$n$ est impair", f: (n) => n % 2 === 1 },
  premier: { nom: "$n$ est premier", f: (n) => n > 1 && [...Array(n).keys()].slice(2).every((d) => n % d) },
  carre: { nom: "$n$ est un carré parfait", f: (n) => Number.isInteger(Math.sqrt(n)) },
};

function grille(ctx) {
  const { cadre } = ctx;
  const W = largeurScene(cadre.scene), H = hauteurPour(W);
  const cols = W < 520 ? 6 : 8, lignes = 24 / cols;
  const marge = 14, t0 = Math.min((W - 2 * marge) / cols, (H - 2 * marge) / lignes);
  const t = Math.round(t0 * 0.8);
  const ox = (W - cols * t0) / 2 + t0 / 2, oy = (H - lignes * t0) / 2 + t0 / 2;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": "Grille des entiers de 1 à 24" });
  cadre.scene.appendChild(svg);
  return { svg, pos: (i) => ({ x: ox + (i % cols) * t0, y: oy + Math.floor(i / cols) * t0 }), t };
}

function monterReciproque(ctx) {
  const { cadre, libre } = ctx;
  cadre.titre(libre ? "Une implication et sa réciproque" : "« Si $n$ est pair, alors $n$ est multiple de 4 » ?");
  cadre.consigne(libre
    ? "Choisis deux propriétés $P$ et $Q$. Les cases pleines vérifient $P$, les cases à contour vérifient $Q$. Les cases cerclées de rouge contredisent « $P \\Rightarrow Q$ »."
    : "Cases pleines : $n$ multiple de 4. Cases à contour : $n$ pair. Clique sur un entier qui contredit la réciproque « si $n$ est pair, alors $n$ est multiple de 4 ».");
  const carteVrai = ctx.duel(
    "« Si $n$ est multiple de 4, alors $n$ est pair » est vraie. Donc « si $n$ est pair, alors $n$ est multiple de 4 » aussi.",
    "La première phrase est vraie : chaque case pleine a un contour. Et la réciproque ? Un seul entier qui la contredit suffit à la réfuter.",
  );
  let pK = "m4", qK = "pair";
  const G = grille(ctx);
  const cases = [];
  const marques = new Map(); // n -> "exemple" | "hors" | "contre"
  for (let i = 0; i < 24; i++) {
    const { x, y } = G.pos(i);
    cases.push(caseEntier(G.svg, { x, y, t: G.t, n: i + 1, onClic: libre ? null : cliquer }));
  }
  if (libre) cases.forEach((c) => { c.g.removeAttribute("tabindex"); c.g.removeAttribute("role"); c.g.classList.add("fini"); });
  const L = ctx.lecture();

  if (libre) {
    const bloc = document.createElement("div");
    bloc.className = P + "bloc";
    const options = Object.entries(PROPRIETES).map(([k, p]) => `<option value="${k}">${p.nom.replace(/\$/g, "")}</option>`).join("");
    bloc.innerHTML = `<label class="${P}choix"><b>Propriété P</b><select data-role="choix-p">${options}</select></label><label class="${P}choix"><b>Propriété Q</b><select data-role="choix-q">${options}</select></label>`;
    cadre.controles.appendChild(bloc);
    const [sP, sQ] = bloc.querySelectorAll("select");
    sP.value = pK; sQ.value = qK;
    sP.addEventListener("change", () => { pK = sP.value; maj(); });
    sQ.addEventListener("change", () => { qK = sQ.value; maj(); });
  }

  cadre.legende(libre
    ? [{ texte: "Case pleine : $P(n)$ vraie", type: "juste" }, { texte: "Contour : $Q(n)$ vraie", type: "juste" }, { texte: "Contre-exemple de $P \\Rightarrow Q$", type: "faux" }]
    : [{ texte: "Case pleine : $n$ multiple de 4", type: "juste" }, { texte: "Contour : $n$ pair", type: "juste" }, { texte: "Contre-exemple", type: "faux" }]);
  ctx.conseq = "Avec ce raisonnement, tu utilises un théorème <b>dans le mauvais sens</b> et tu conclus des choses fausses. C'est la même faute que « $f'(a) = 0$, donc $f$ a un extremum en $a$ » : <b>faux pour $x^3$ en $0$</b>, alors que « extremum en $a$ (intérieur) $\\Rightarrow f'(a) = 0$ » est vrai.";
  ctx.info = "Clique sur un entier qui contredit la réciproque : il doit vérifier l'hypothèse ($n$ pair) sans vérifier la conclusion ($n$ multiple de 4).";
  ctx.regleLibre = "Règle : « $P \\Rightarrow Q$ » est vraie quand aucun $n$ ne vérifie $P$ sans vérifier $Q$ : toutes les cases pleines ont un contour. Sa réciproque « $Q \\Rightarrow P$ » est une autre affirmation : un seul contre-exemple suffit à la réfuter. Ici on ne regarde que $1$ à $24$ : l'absence de contre-exemple n'y est pas une preuve pour tous les entiers.";

  function maj() {
    const fP = PROPRIETES[pK].f, fQ = PROPRIETES[qK].f;
    for (const c of cases) {
      const m = marques.get(c.n);
      const contre = libre ? fP(c.n) && !fQ(c.n) : (ctx.repare && c.n % 2 === 0 && c.n % 4 !== 0) || m === "contre";
      styler(c, { plein: fP(c.n), contour: fQ(c.n), marque: contre ? COUL.faux : null, tirets: m === "hors" });
      c.g.classList.toggle("fini", libre || ctx.repare);
    }
    if (libre) {
      const ce = (a, b) => cases.filter((c) => a(c.n) && !b(c.n)).map((c) => c.n);
      const c1 = ce(fP, fQ), c2 = ce(fQ, fP);
      const ligne = (nom, liste) => liste.length
        ? `<div class="faux"><i></i>${nom} : fausse, contre-exemples ${liste.slice(0, 6).join(", ")}${liste.length > 6 ? "…" : ""}</div>`
        : `<div class="juste"><i></i>${nom} : aucun contre-exemple de 1 à 24</div>`;
      L.innerHTML = ligne(tex("P \\Rightarrow Q"), c1) + ligne(`Réciproque ${tex("Q \\Rightarrow P")}`, c2);
    } else {
      const teste = [...marques.keys()];
      L.innerHTML = `<div class="juste"><i></i>${tex("P \\Rightarrow Q")} : chaque case pleine a un contour</div>`
        + (teste.length ? `<div><i></i>Entiers testés : ${teste.join(", ")}</div>` : "");
    }
  }

  function cliquer(n) {
    if (ctx.repare) return;
    if (n % 2 === 1) {
      marques.set(n, "hors");
      ctx.info = `$${n}$ n'est pas pair : l'hypothèse de la réciproque est fausse pour lui, donc il ne la contredit pas. Un contre-exemple doit vérifier l'hypothèse ($n$ pair) sans vérifier la conclusion.`;
    } else if (n % 4 === 0) {
      marques.set(n, "exemple");
      ctx.info = `$${n}$ est pair <b>et</b> multiple de 4 : il va dans le sens de la réciproque, mais un exemple ne prouve rien. Cherche un pair qui n'est pas multiple de 4.`;
    } else {
      marques.set(n, "contre");
      maj();
      const tous = cases.filter((c) => c.n % 2 === 0 && c.n % 4 !== 0).map((c) => c.n);
      if (carteVrai) { carteVrai.innerHTML = `La réciproque est fausse : $${n}$ est pair mais n'est pas multiple de 4.`; rendreMaths(carteVrai); }
      ctx.reparer(
        `$${n}$ est pair mais n'est pas multiple de 4 : il réfute la réciproque à lui seul. Dans la grille, il y en a ${tous.length} (${tous.join(", ")}), cerclés de rouge. L'implication de départ reste vraie : chaque case pleine a un contour. Une implication vraie peut avoir une réciproque fausse.`,
        "$P \\Rightarrow Q$ et sa réciproque $Q \\Rightarrow P$ sont deux affirmations différentes. Pour réfuter « pour tout $n$, $Q(n) \\Rightarrow P(n)$ », il suffit d'un $n$ qui vérifie $Q$ sans vérifier $P$ : un contre-exemple.",
      );
      maj();
      return;
    }
    maj();
    ctx.msgs();
  }

  maj();
  ctx.msgs();
}

// ------------------------------------------------------------------
// negation
// ------------------------------------------------------------------
const ENSEMBLES = [
  { nom: "E₁", tex: "E_1", desc: "un seul impair", el: [2, 4, 6, 7, 8, 10, 12, 14] },
  { nom: "E₂", tex: "E_2", desc: "que des pairs", el: [2, 4, 6, 8, 10, 12, 14, 16] },
  { nom: "E₃", tex: "E_3", desc: "que des impairs", el: [1, 3, 5, 7, 9, 11, 13, 15] },
];
const pair = (n) => n % 2 === 0;
// Formule : { q: "∀" | "∃", pos: true (P(n) : n pair) | false (¬P(n) : n impair) }
const evaluer = (f, E) => { const pr = (n) => (f.pos ? pair(n) : !pair(n)); return f.q === "∀" ? E.every(pr) : E.some(pr); };
const fTex = (f) => `${f.q === "∀" ? "\\forall" : "\\exists"} n \\in E,\\ ${f.pos ? "" : "\\neg "}P(n)`;
const nier = (f) => ({ q: f.q === "∀" ? "∃" : "∀", pos: !f.pos });

function monterNegation(ctx) {
  const { cadre, libre } = ctx;
  cadre.titre(libre ? "Nier une phrase avec un quantificateur" : "La négation de « tous les éléments de $E$ sont pairs »");
  cadre.consigne(libre
    ? "Construis une affirmation avec les boutons : sa négation est calculée, et le tableau montre qu'elles ne sont jamais vraies (ni fausses) en même temps. Les cases cerclées sont les contre-exemples (pour $\\forall$) ou les témoins (pour $\\exists$)."
    : "$P(n)$ : « $n$ est pair ». Construis avec les boutons la vraie négation de $A$ : « $\\forall n \\in E,\\ P(n)$ ». Elle doit dire le contraire de $A$ sur chacun des trois ensembles.");
  const carteVrai = ctx.duel(
    "La négation de $A$ : « $\\forall n \\in E,\\ P(n)$ » (tous pairs) serait « $\\forall n \\in E,\\ \\neg P(n)$ » (tous impairs).",
    "Une affirmation et sa négation ne sont jamais vraies ensemble, ni fausses ensemble. Vérifie sur les trois ensembles.",
  );
  const A = { q: "∀", pos: true }, FAUX = { q: "∀", pos: false };
  let f = libre ? { q: "∀", pos: true } : { q: "∀", pos: false };

  // Scène : trois rangées d'entiers
  const W = largeurScene(cadre.scene), H = Math.round(W * 0.55);
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Trois ensembles d'entiers E1, E2, E3" });
  cadre.scene.appendChild(svg);
  const gauche = W < 520 ? 42 : 130, marge = 12;
  const t0 = Math.min((W - gauche - marge) / 8, (H - 2 * marge) / 3.5), t = Math.round(t0 * 0.8);
  const haut = (H - t0 * 3.3) / 2;
  const rangees = ENSEMBLES.map((E, i) => {
    const y = haut + t0 * (0.5 + i * 1.15);
    const lab = svgEl("text", { x: 12, y: y + (W < 520 ? 6 : -2), "font-weight": 800, style: `fill:${COUL.ink};font-size:18px` }, svg);
    lab.textContent = E.nom;
    if (W >= 520) {
      const d = svgEl("text", { x: 12, y: y + 16, "font-weight": 600 }, svg);
      d.textContent = E.desc;
    }
    const cs = E.el.map((n, j) => caseEntier(svg, { x: gauche + t0 * (j + 0.5), y, t, n }));
    cs.forEach((c) => { c.g.removeAttribute("tabindex"); c.g.removeAttribute("role"); c.g.classList.add("fini"); });
    return { E, cs };
  });

  // Constructeur
  const bloc = document.createElement("div");
  bloc.className = P + "bloc";
  const formule = document.createElement("div");
  formule.className = P + "formule";
  const ligneQ = document.createElement("div"), ligneP = document.createElement("div");
  ligneQ.className = ligneP.className = P + "choix";
  ligneQ.innerHTML = "<b>Quantificateur</b>"; ligneP.innerHTML = "<b>Propriété</b>";
  bloc.append(formule, ligneQ, ligneP);
  cadre.controles.appendChild(bloc);
  const bT = bouton(ligneQ, "$\\forall$ pour tout", () => choisir({ q: "∀" }));
  const bE = bouton(ligneQ, "$\\exists$ il existe", () => choisir({ q: "∃" }));
  const bP = bouton(ligneP, "$P(n)$ : $n$ pair", () => choisir({ pos: true }));
  const bN = bouton(ligneP, "$\\neg P(n)$ : $n$ impair", () => choisir({ pos: false }));
  bT.dataset.role = "q-pourtout"; bE.dataset.role = "q-existe"; bP.dataset.role = "p-pos"; bN.dataset.role = "p-neg";

  // Tableau de vérité
  const table = document.createElement("table");
  table.className = P + "table";
  cadre.legendeEl.after(table);

  cadre.legende(libre
    ? [{ texte: "Case pleine : $n$ pair", type: "juste" }, { texte: "Cerclé de rouge : contre-exemple d'un « pour tout »", type: "faux" }, { texte: "Cerclé de jaune : témoin d'un « il existe »", type: "ref" }]
    : [{ texte: "Case pleine : $n$ pair", type: "juste" }, { texte: "Cerclé de rouge : contre-exemple de ta phrase « pour tout »", type: "faux" }, { texte: "Cerclé de jaune : témoin de ta phrase « il existe »", type: "ref" }]);
  ctx.conseq = "Sur $E_1$, $A$ et ta « négation » sont <b>fausses en même temps</b> : il y a un impair, mais pas que des impairs. Or une phrase et sa négation ne peuvent pas être fausses ensemble. Pour réfuter « tous pairs », tu te lancerais dans la preuve de « tous impairs » : <b>bien plus fort que nécessaire, et faux</b>.";
  ctx.info = "Construis la vraie négation de $A$ : la colonne violette doit dire le contraire de $A$ sur chaque ligne.";
  ctx.regleLibre = "Règle : $\\neg(\\forall x,\\ P(x)) \\iff \\exists x,\\ \\neg P(x)$ et $\\neg(\\exists x,\\ P(x)) \\iff \\forall x,\\ \\neg P(x)$ : on échange $\\forall$ et $\\exists$, et on nie la propriété. Un « pour tout » tombe avec un seul contre-exemple ; un « il existe » se prouve avec un seul témoin.";

  function choisir(ch) {
    if (ctx.repare) return;
    f = { ...f, ...ch };
    maj();
    verifier();
  }
  const VF = (b) => (b ? "Vrai" : "Faux");
  function maj() {
    formule.innerHTML = libre
      ? `Ta phrase : ${tex(fTex(f))}<br>Sa négation : ${tex(fTex(nier(f)))}`
      : `Ta négation de ${tex("A")} : ${tex(fTex(f))}`;
    bT.classList.toggle("on", f.q === "∀"); bE.classList.toggle("on", f.q === "∃");
    bP.classList.toggle("on", f.pos); bN.classList.toggle("on", !f.pos);
    for (const b of [bT, bE, bP, bN]) b.disabled = ctx.repare;
    // cases : pleines si pair ; anneau selon la phrase construite (contre-exemples ou témoins)
    const pr = (n) => (f.pos ? pair(n) : !pair(n));
    for (const { cs } of rangees) for (const c of cs) {
      const marque = f.q === "∀" ? (!pr(c.n) ? COUL.faux : null) : (pr(c.n) ? COUL.sun : null);
      styler(c, { plein: pair(c.n), contour: false, marque });
    }
    // tableau
    const col2 = libre ? nier(f) : FAUX, col3 = libre ? null : f;
    const tete = libre
      ? `<tr><th>Ensemble</th><th class="juste">${tex(fTex(f))}</th><th class="juste">${tex(fTex(nier(f)))}</th></tr>`
      : `<tr><th>Ensemble</th><th>${tex("A")}</th><th class="faux">Ta négation</th><th class="juste">${ctx.repare ? "La vraie négation" : "Ta construction"}</th></tr>`;
    const lignes = ENSEMBLES.map((E) => {
      const a = evaluer(libre ? f : A, E.el), b = evaluer(col2, E.el);
      let h = `<tr><td><b>${E.nom}</b> <small>(${E.desc})</small></td><td>${VF(a)}</td><td class="${libre ? "" : b === a ? "ko" : ""}">${VF(b)}</td>`;
      if (col3) { const c = evaluer(col3, E.el); h += `<td class="${c === a ? "ko" : "ok"}">${VF(c)}</td>`; }
      return h + "</tr>";
    }).join("");
    table.innerHTML = tete + lignes;
  }

  function verifier() {
    if (libre || ctx.repare) return;
    const ok = ENSEMBLES.every((E) => evaluer(f, E.el) !== evaluer(A, E.el));
    if (ok) {
      if (carteVrai) { carteVrai.innerHTML = "$\\neg(\\forall n \\in E,\\ P(n)) \\iff \\exists n \\in E,\\ \\neg P(n)$ : « au moins un élément est impair »."; rendreMaths(carteVrai); }
      ctx.reparer(
        "« Il existe un $n$ de $E$ impair » dit toujours le contraire de $A$. Sur $E_1$, le témoin $7$, cerclé de jaune, suffit à faire tomber « tous pairs ». Nier un « pour tout » ne demande pas que tous les éléments échouent : un seul contre-exemple suffit.",
        "$\\neg(\\forall x,\\ P(x)) \\iff \\exists x,\\ \\neg P(x)$ et $\\neg(\\exists x,\\ P(x)) \\iff \\forall x,\\ \\neg P(x)$ : on échange $\\forall$ et $\\exists$, et on nie la propriété.",
      );
      maj();
      return;
    }
    if (f.q === "∀" && f.pos) ctx.info = "Ça, c'est $A$ elle-même : la colonne violette est identique à celle de $A$.";
    else if (f.q === "∀") ctx.info = "C'est ta négation de départ : sur $E_1$, elle est fausse comme $A$. Ce n'est donc pas la négation de $A$.";
    else if (f.pos) ctx.info = "« Il existe un pair » : regarde $E_2$, elle y est vraie… comme $A$. Ce n'est pas la négation. Que faut-il trouver pour que « tous pairs » soit faux ?";
    ctx.msgs();
  }

  maj();
  ctx.msgs();
}

const MONTEURS = { reciproque: monterReciproque, negation: monterNegation };

export function monter(el, options = {}) {
  injecterStyle();
  const cas = MONTEURS[options.cas] ? options.cas : "reciproque";
  const ctx = contexte(el, { ...options, cas });
  MONTEURS[cas](ctx);
  ctx.onEtat(ctx.libre ? "exploration" : "erreur montrée");
  return {
    detruire() { ctx.cadre.racine.remove(); },
  };
}
