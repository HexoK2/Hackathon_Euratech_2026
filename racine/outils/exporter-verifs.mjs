// Exporte en JSON tout ce que outils/verifier-maths.py doit recalculer (exercices et examens blancs).
import { pathToFileURL } from "node:url";
import path from "node:path";
const pub = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "public", "js");
const imp = (f) => import(pathToFileURL(path.join(pub, f)).href);
const { EXERCICES } = await imp("donnees/exercices.js");
const ex = await imp("donnees/examens.js").catch(() => ({ EPREUVES: [] }));
const items = [];
for (const x of EXERCICES) items.push({ id: x.id, type: x.type, reponse: x.reponse, tolerance: x.tolerance, verif: x.verif, pieges: (x.pieges || []).map((p) => p.valeur) });
for (const b of ex.BLOCS || []) for (const q of b.questions) items.push({ id: `${b.id}/${q.id}`, type: q.type, reponse: q.reponse, tolerance: q.tolerance, verif: q.verif, pieges: (q.pieges || []).map((p) => p.valeur), examen: true });
for (const p of ex.PARTIELS || []) for (const e of p.exercices) for (const q of e.questions) items.push({ id: `${e.id}/${q.id}`, type: q.type, reponse: q.reponse, tolerance: q.tolerance, verif: q.verif, pieges: (q.pieges || []).map((p) => p.valeur), examen: true });
process.stdout.write(JSON.stringify(items));
