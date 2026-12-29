// Vérifie le contenu : identifiants, liens entre notions/idées fausses/visus, graphe sans cycle, et chaque formule KaTeX.
// Usage : node outils/verifier-donnees.mjs   (KaTeX : node_modules local ou /tmp/kxn)
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";
const ici = path.dirname(new URL(import.meta.url).pathname);
const pub = path.join(ici, "..", "public", "js");
const imp = (f) => import(pathToFileURL(path.join(pub, f)).href);
let katex = null;
try { katex = createRequire(import.meta.url)("/tmp/kxn/node_modules/katex"); } catch { console.warn("KaTeX introuvable : formules non vérifiées"); }

const { NOTIONS, NIVEAUX } = await imp("donnees/notions.js");
const { ERREURS } = await imp("donnees/erreurs.js");
const { TEST_EXPRESS } = await imp("donnees/diagnostic.js");
const { EXERCICES } = await imp("donnees/exercices.js");
const { VISUS } = await imp("visu/index.js").catch(() => ({ VISUS: null }));
const pb = []; const P = (m) => pb.push(m);

const ATTENDUES = ["fractions","puissances","racines","developpement","equations","inequations","fonctions","valeur-absolue","raisonnement-base","second-degre","transformations","derivee","derivees-regles","suites","exponentielle","trigo","composition","derivee-composee","logarithme","limites","croissances-comparees","suites-limites","primitives","integrales","quantificateurs","raisonnement","sommes","inegalites-reels","limites-formelles","continuite","dl","ipp","equa-diff","complexes","systemes","bornes","partie-entiere","racines-n","suites-theoremes","suites-recurrentes","domaine-parite","limites-fonctions","bijection","derivabilite","convexite","fonctions-arc","binome","ensembles","applications","cardinaux","complexes-expo","complexes-equations","polynomes","division-poly","racines-poly","vecteurs-espace","plans-droites"];
const CAS = { tangente:["chaine-sinus","chaine-puissance","produit","quotient"], aire:["primitive-puissance","signe","bornes"], limite:["fi-quotient","fi-produit","fi-difference"], suite:["geo-arith","raison","somme-geo"], "exp-log":["ln-somme","exp-somme","ln-puissance"], "cercle-trigo":["sin-cos","signe","radians"], identites:["carre-somme","difference"], fractions:["somme","simplification"], inequation:["negatif","carre","inverse"], equation:["produit-non-nul","diviser-par-x","racine"], transformation:["translation","dilatation"], "racine-carree":["somme","carre"], logique:["reciproque","negation"], l1:["sup","escalier","adjacentes","asymptote","bijection","arc","racines"], l1b:["secante","applications","produit","multiplicite","partie-entiere","convexite"] };

const N = new Map(NOTIONS.map((n) => [n.id, n]));
for (const id of ATTENDUES) if (!N.has(id)) P(`notion manquante : ${id}`);
for (const n of NOTIONS) {
  if (!ATTENDUES.includes(n.id)) P(`notion inattendue : ${n.id}`);
  if (!NIVEAUX.includes(n.niveau)) P(`${n.id} : niveau inconnu ${n.niveau}`);
  for (const p of n.prerequis || []) if (!N.has(p)) P(`${n.id} : prérequis inconnu ${p}`);
  for (const k of ["titre","resume","regle","explication"]) if (!n[k]) P(`${n.id} : champ vide ${k}`);
  if (n.visu && !(CAS[n.visu.id] || []).includes(n.visu.cas)) P(`${n.id} : visu inconnue ${n.visu.id}/${n.visu.cas}`);
}
// cycles
const etat = new Map();
const dfs = (id, pile) => { if (etat.get(id) === 1) { P("cycle : " + [...pile, id].join(" > ")); return; } if (etat.get(id) === 2) return; etat.set(id, 1); for (const p of N.get(id)?.prerequis || []) dfs(p, [...pile, id]); etat.set(id, 2); };
NOTIONS.forEach((n) => dfs(n.id, []));
const ancetres = (id, vu = new Set()) => { for (const p of N.get(id)?.prerequis || []) if (!vu.has(p)) { vu.add(p); ancetres(p, vu); } return vu; };

const E = new Map(ERREURS.map((e) => [e.id, e]));
if (ERREURS.length < 40) P(`seulement ${ERREURS.length} idées fausses (40 attendues)`);
if (E.size !== ERREURS.length) P("ids d'idées fausses en double");
for (const e of ERREURS) {
  if (!N.has(e.notion)) P(`${e.id} : notion inconnue ${e.notion}`);
  if (!N.has(e.racine)) P(`${e.id} : racine inconnue ${e.racine}`);
  else if (e.racine !== e.notion && !ancetres(e.notion).has(e.racine)) P(`${e.id} : la racine ${e.racine} n'est pas un ancêtre de ${e.notion}`);
  for (const k of ["titre","faux","juste","pourquoi","pourquoi_racine","consequence"]) if (!e[k]) P(`${e.id} : champ vide ${k}`);
  if (!Array.isArray(e.indices) || e.indices.length !== 3) P(`${e.id} : il faut 3 indices`);
  if (!(e.frequence >= 0 && e.frequence <= 1)) P(`${e.id} : frequence hors [0,1]`);
  if (e.visu && !(CAS[e.visu.id] || []).includes(e.visu.cas)) P(`${e.id} : visu inconnue ${e.visu.id}/${e.visu.cas}`);
  if (!EXERCICES.some((x) => x.piege && x.cible === e.id)) P(`${e.id} : aucun exercice piège`);
}
const verifChoix = (q, ou) => {
  if (!q.choix?.length) { P(`${ou} : pas de choix`); return; }
  if (q.choix.filter((c) => c.juste).length !== 1) P(`${ou} : il faut exactement 1 bonne réponse`);
  for (const c of q.choix) if (c.erreur && !E.has(c.erreur)) P(`${ou} : idée fausse inconnue ${c.erreur}`);
};
if (TEST_EXPRESS.length < 12 || TEST_EXPRESS.length > 16) P(`test express : ${TEST_EXPRESS.length} questions (12 à 16)`);
for (const q of TEST_EXPRESS) { if (!N.has(q.notion)) P(`${q.id} : notion inconnue`); verifChoix(q, q.id); if (!q.choix.some((c) => c.erreur)) P(`${q.id} : aucun distracteur diagnostique`); }
const ids = new Set();
for (const x of EXERCICES) {
  if (ids.has(x.id)) P(`exercice en double ${x.id}`); ids.add(x.id);
  if (!N.has(x.notion)) P(`${x.id} : notion inconnue ${x.notion}`);
  if (x.type === "qcm") verifChoix(x, x.id);
  else if (x.type === "valeur") { if (typeof x.reponse !== "number") P(`${x.id} : reponse non numérique`); for (const p of x.pieges || []) if (!E.has(p.erreur)) P(`${x.id} : piège inconnu ${p.erreur}`); }
  else P(`${x.id} : type inconnu ${x.type}`);
  if (x.piege && !E.has(x.cible)) P(`${x.id} : cible inconnue ${x.cible}`);
  if (!x.explication) P(`${x.id} : pas d'explication`);
}
for (const n of NOTIONS) { const k = EXERCICES.filter((x) => x.notion === n.id).length; const min = n.niveau === "L1" ? 2 : 3; if (k < min) P(`${n.id} : ${k} exercices (${min} min)`); }

// Programme et examens blancs
const { PROGRAMME } = await imp("donnees/programme.js");
const { EPREUVES, BLOCS, PARTIELS = [] } = await imp("donnees/examens.js");
const chap = new Set();
for (const m of PROGRAMME) for (const c of m.chapitres) { chap.add(c.id); for (const id of c.notions) if (!N.has(id)) P(`programme ${c.id} : notion inconnue ${id}`); }
for (const n of NOTIONS) if (n.niveau === "L1" && !PROGRAMME.some((m) => m.chapitres.some((c) => c.notions.includes(n.id))) && !["dl","ipp","equa-diff","systemes"].includes(n.id)) P(`${n.id} : notion de L1 absente du programme`);
const idsBlocs = new Set();
for (const e of EPREUVES) for (const c of e.chapitres) { if (!chap.has(c)) P(`épreuve ${e.id} : chapitre inconnu ${c}`); for (const niv of [1, 2, 3]) if (!BLOCS.some((b) => b.chapitre === c && b.niveau === niv)) P(`examens : pas d'exercice ${c} niveau ${niv}`); }
for (const b of BLOCS) {
  if (idsBlocs.has(b.id)) P(`bloc en double ${b.id}`); idsBlocs.add(b.id);
  if (!chap.has(b.chapitre)) P(`${b.id} : chapitre inconnu`);
  const tot = b.questions.reduce((s, q) => s + q.points, 0);
  if (Math.abs(tot - 5) > 1e-9) P(`${b.id} : ${tot} points au lieu de 5`);
  for (const q of b.questions) {
    const ou = `${b.id}/${q.id}`;
    if (!N.has(q.notion)) P(`${ou} : notion inconnue ${q.notion}`);
    if (!q.enonce || !q.corrige) P(`${ou} : énoncé ou corrigé manquant`);
    if (q.type === "valeur") { if (typeof q.reponse !== "number" || !q.verif) P(`${ou} : réponse ou verif manquante`); for (const p of q.pieges || []) if (!E.has(p.erreur)) P(`${ou} : piège inconnu ${p.erreur}`); }
    else if (q.type === "qcm") verifChoix(q, ou);
    else if (q.type === "redaction") { const t = (q.criteres || []).reduce((s, c) => s + c.points, 0); if (Math.abs(t - q.points) > 1e-9) P(`${ou} : barème ${t} au lieu de ${q.points}`); }
    else P(`${ou} : type inconnu ${q.type}`);
  }
}
// Partiels blancs complets : 20 points, un exercice par chapitre de l'épreuve, un coup de pouce par question
for (const p of PARTIELS) {
  const ep = EPREUVES.find((e) => e.id === p.epreuve);
  if (!ep) P(`${p.id} : épreuve inconnue`);
  const tot = p.exercices.reduce((s, e) => s + e.questions.reduce((t, q) => t + q.points, 0), 0);
  if (Math.abs(tot - 20) > 1e-9) P(`${p.id} : ${tot} points au lieu de 20`);
  for (const e of p.exercices) {
    if (idsBlocs.has(e.id)) P(`exercice en double ${e.id}`); idsBlocs.add(e.id);
    if (!chap.has(e.chapitre)) P(`${e.id} : chapitre inconnu`);
    for (const q of e.questions) {
      const ou = `${e.id}/${q.id}`;
      if (!N.has(q.notion)) P(`${ou} : notion inconnue ${q.notion}`);
      if (!q.enonce || !q.corrige || !q.pouce) P(`${ou} : énoncé, corrigé ou coup de pouce manquant`);
      if (q.type === "valeur") { if (typeof q.reponse !== "number" || !q.verif) P(`${ou} : réponse ou verif manquante`); for (const x of q.pieges || []) if (!E.has(x.erreur)) P(`${ou} : piège inconnu ${x.erreur}`); }
      else if (q.type === "qcm") verifChoix(q, ou);
      else if (q.type === "redaction") { const t = (q.criteres || []).reduce((s, c) => s + c.points, 0); if (Math.abs(t - q.points) > 1e-9) P(`${ou} : barème ${t} au lieu de ${q.points}`); }
      else P(`${ou} : type inconnu ${q.type}`);
    }
  }
}

// Ateliers de rédaction, exemples pas à pas, démonstrations
const { ATELIERS } = await imp("donnees/ateliers.js");
const { EXEMPLES_L1 } = await imp("donnees/exemples-l1.js");
const { DEMONSTRATIONS } = await imp("donnees/demonstrations.js");
const idsChap = new Set(PROGRAMME.flatMap((m) => m.chapitres.map((c) => c.id)));
for (const a of ATELIERS) {
  if (!idsChap.has(a.chapitre)) P(`atelier ${a.id} : chapitre inconnu`);
  if (a.demo && !DEMONSTRATIONS.some((d) => d.id === a.demo)) P(`atelier ${a.id} : démonstration ${a.demo} inconnue`);
  for (const n of a.notions) if (!N.has(n)) P(`atelier ${a.id} : notion ${n} inconnue`);
  a.etapes.forEach((e, k) => {
    if (e.choix.filter((c) => c.juste).length !== 1) P(`atelier ${a.id} ligne ${k + 1} : il faut exactement une bonne rédaction`);
    for (const c of e.choix) if (!c.juste && !c.pourquoi) P(`atelier ${a.id} ligne ${k + 1} : mauvais choix sans explication`);
    for (const c of e.choix) if (c.racine && !N.has(c.racine)) P(`atelier ${a.id} : racine ${c.racine} inconnue`);
    if (!e.note) P(`atelier ${a.id} ligne ${k + 1} : remarque du correcteur manquante`);
  });
}
for (const id of Object.keys(EXEMPLES_L1)) if (!N.has(id)) P(`exemple pour une notion inconnue : ${id}`);
const auProgramme = new Set(PROGRAMME.flatMap((m) => m.chapitres.flatMap((c) => c.notions)));
for (const n of NOTIONS.filter((x) => x.niveau === "L1" && auProgramme.has(x.id))) if (!EXEMPLES_L1[n.id]) P(`notion L1 sans exemple pas à pas : ${n.id}`);

// KaTeX
let nf = 0;
const formules = (s) => { const out = []; const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g; let m; while ((m = re.exec(s))) out.push([m[1] ?? m[2], !!m[1]]); return out; };
const parcourir = (o, ou) => { if (typeof o === "string") { if ((o.match(/\$/g) || []).length % 2) P(`${ou} : nombre impair de $`); if (katex) for (const [f, bloc] of formules(o)) { nf++; try { katex.renderToString(f, { displayMode: bloc, throwOnError: true, strict: "ignore" }); } catch (e) { P(`${ou} : KaTeX « ${f} » : ${e.message.split("\n")[0]}`); } } } else if (Array.isArray(o)) o.forEach((v, i) => parcourir(v, `${ou}[${i}]`)); else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) parcourir(v, `${ou}.${k}`); };
parcourir(BLOCS, "EXAMENS"); parcourir(ATELIERS, "ATELIERS"); parcourir(EXEMPLES_L1, "EXEMPLES"); parcourir(DEMONSTRATIONS, "DEMONSTRATIONS"); parcourir(PARTIELS, "PARTIELS"); parcourir(PROGRAMME, "PROGRAMME"); parcourir(NOTIONS, "NOTIONS"); parcourir(ERREURS, "ERREURS"); parcourir(TEST_EXPRESS, "TEST"); parcourir(EXERCICES, "EXERCICES");

console.log(`${ATELIERS.length} ateliers de rédaction, ${Object.keys(EXEMPLES_L1).length} exemples pas à pas, ${PARTIELS.length} partiels blancs complets, ${BLOCS.length} exercices d'entraînement, ${NOTIONS.length} notions, ${ERREURS.length} idées fausses, ${TEST_EXPRESS.length} questions de test, ${EXERCICES.length} exercices, ${nf} formules vérifiées`);
if (pb.length) { console.log(`\n${pb.length} problème(s) :`); pb.forEach((m) => console.log(" - " + m)); process.exit(1); } else console.log("Tout est cohérent.");
