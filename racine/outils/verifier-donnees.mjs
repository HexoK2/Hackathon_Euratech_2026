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

const ATTENDUES = ["fractions","puissances","racines","developpement","equations","inequations","fonctions","valeur-absolue","raisonnement-base","second-degre","transformations","derivee","derivees-regles","suites","exponentielle","trigo","composition","derivee-composee","logarithme","limites","croissances-comparees","suites-limites","primitives","integrales","quantificateurs","raisonnement","sommes","inegalites-reels","limites-formelles","continuite","dl","ipp","equa-diff","complexes","systemes"];
const CAS = { tangente:["chaine-sinus","chaine-puissance","produit","quotient"], aire:["primitive-puissance","signe","bornes"], limite:["fi-quotient","fi-produit","fi-difference"], suite:["geo-arith","raison","somme-geo"], "exp-log":["ln-somme","exp-somme","ln-puissance"], "cercle-trigo":["sin-cos","signe","radians"], identites:["carre-somme","difference"], fractions:["somme","simplification"], inequation:["negatif","carre","inverse"], equation:["produit-non-nul","diviser-par-x","racine"], transformation:["translation","dilatation"], "racine-carree":["somme","carre"], logique:["reciproque","negation"] };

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

// KaTeX
let nf = 0;
const formules = (s) => { const out = []; const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g; let m; while ((m = re.exec(s))) out.push([m[1] ?? m[2], !!m[1]]); return out; };
const parcourir = (o, ou) => { if (typeof o === "string") { if ((o.match(/\$/g) || []).length % 2) P(`${ou} : nombre impair de $`); if (katex) for (const [f, bloc] of formules(o)) { nf++; try { katex.renderToString(f, { displayMode: bloc, throwOnError: true, strict: "ignore" }); } catch (e) { P(`${ou} : KaTeX « ${f} » : ${e.message.split("\n")[0]}`); } } } else if (Array.isArray(o)) o.forEach((v, i) => parcourir(v, `${ou}[${i}]`)); else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) parcourir(v, `${ou}.${k}`); };
parcourir(NOTIONS, "NOTIONS"); parcourir(ERREURS, "ERREURS"); parcourir(TEST_EXPRESS, "TEST"); parcourir(EXERCICES, "EXERCICES");

console.log(`${NOTIONS.length} notions, ${ERREURS.length} idées fausses, ${TEST_EXPRESS.length} questions de test, ${EXERCICES.length} exercices, ${nf} formules vérifiées`);
if (pb.length) { console.log(`\n${pb.length} problème(s) :`); pb.forEach((m) => console.log(" - " + m)); process.exit(1); } else console.log("Tout est cohérent.");
