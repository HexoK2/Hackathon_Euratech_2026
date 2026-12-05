// Banc de test du scan : chaque copie est scannée RUNS fois (sans cache), on compare les résultats.
// Usage : GEMINI_API_KEY=... node tools/eval-scan.mjs eval/images
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import sharp from "sharp";
import { scanImage, signature } from "../lib/scan-core.mjs";

const require = createRequire(import.meta.url);
const DIR = process.argv[2] || "eval/images";
const RUNS = +(process.env.RUNS || 3);
const key = process.env.GEMINI_API_KEY;
if (!key) { console.error("GEMINI_API_KEY manquante"); process.exit(1); }

// Charge la fiabilisation du navigateur (visu.js + maths de app.js) pour mesurer le résultat final affiché.
const ctx = { console }; ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(require.resolve("mathjs/lib/browser/math.js"), "utf8"), ctx);
const app = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
vm.runInContext("const fr=(n)=>String(n);const esc=(t)=>String(t);" + app.slice(app.indexOf("function normalize"), app.indexOf("function passesPoints")) +
  fs.readFileSync(new URL("../public/visu.js", import.meta.url), "utf8").replace(/if \(typeof module[^\n]*/, "") + ";this.fiabilise=fiabilise;this.compile=compile;", ctx);

// Deux expressions mathématiquement égales (« 1-(x^2)/2 » et « 1-x^2/2 ») ont la même empreinte numérique.
const canon = (line) => line.split(" | ").map((part) => {
  const f = ctx.compile && /x/.test(part) && !/[=<>]/.test(part) ? ctx.compile(part) : null;
  if (!f) return part;
  const v = [0.37, 1.3, -0.8].map((x) => f(x)).map((y) => (Number.isFinite(y) ? y.toPrecision(8) : "∅"));
  return v.includes("∅") ? part : "≡[" + v.join(",") + "]";
}).join(" | ");
// Même préparation que le navigateur : 1280 px max, JPEG qualité 80.
const prep = async (file) => (await sharp(file).rotate().resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 80 }).toBuffer()).toString("base64");

const files = fs.readdirSync(DIR).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort();
const report = [`# Banc de test du scan aXio`, ``, `${files.length} copies, ${RUNS} scans chacune, modèle ${process.env.GEMINI_MODEL || "par défaut"}.`, ``];
let stable = 0, total = 0;
const all = {};
for (const f of files) {
  const image = await prep(path.join(DIR, f));
  const runs = [];
  for (let k = 0; k < RUNS; k++) {
    const t0 = Date.now();
    const r = await scanImage({ key, image, mime: "image/jpeg", model: process.env.GEMINI_MODEL, thinking: process.env.GEMINI_THINKING === "off" ? null : process.env.GEMINI_THINKING || "low" });
    const ms = Date.now() - t0;
    if (r.error) { runs.push({ error: r.error + " " + (r.detail || ""), ms }); continue; }
    const shown = ctx.fiabilise(JSON.parse(JSON.stringify(r.data.erreurs)));
    runs.push({ ms, data: r.data, sig: signature({ erreurs: shown }).map(canon), raw: r.data.erreurs.length, shown: shown.length, modele: r.data.modele });
  }
  const sigs = runs.map((r) => JSON.stringify(r.sig || r.error));
  const same = sigs.every((s) => s === sigs[0]) && !runs.some((r) => r.error);
  total++; if (same) stable++;
  all[f] = runs;
  report.push(`## ${f} : ${same ? "✅ identique sur les " + RUNS + " scans" : "⚠️ différent entre les scans"}`);
  report.push(`Modèle : ${[...new Set(runs.map((r) => r.modele).filter(Boolean))].join(", ") || "?"} · Temps : ${runs.map((r) => (r.ms / 1000).toFixed(1) + " s").join(", ")} · erreurs lues : ${runs.map((r) => r.error ? "échec" : r.raw + " → " + r.shown + " affichées").join(", ")}`);
  const first = runs.find((r) => r.data);
  if (first) for (const e of ctx.fiabilise(JSON.parse(JSON.stringify(first.data.erreurs)))) {
    report.push(`- **${e.exercice}** [${e.type}, visu ${e.visu}, cours ${e.cours}] élève : \`${e.reponse_eleve}\``);
    report.push(`  - énoncé : ${e.enonce}`);
    report.push(`  - ${e.visu === "signe" ? "expression : " + e.expr_signe + " · signes élève " + (e.signes_eleve || []).join(" ") : e.visu === "inequation" ? `${e.gauche} ${e.relation} ${e.droite} · élève ${e.intervalle_eleve}` : e.visu === "equation" ? `${e.gauche} = ${e.droite} · élève ${(e.solutions_eleve || []).join(" ; ")} · solutions calculées ${(e.solutions || []).map((v) => +v.toFixed(4)).join(" ; ")}` : e.visu === "valeur" ? `élève ${e.valeur_eleve} · correct ${e.valeur_correcte}` : `élève ${e.expr_eleve} · correct ${e.expr_correcte}`}`);
    report.push(`  - pourquoi faux : ${e.pourquoi_faux}`);
    if ((e.etapes_eleve || []).length > 1) report.push(`  - étapes : ${e.etapes_eleve.map((l, i) => (i === e.etape_fausse ? "**❌ " + l + "**" : l)).join(" → ")}`);
  }
  if (!same) runs.forEach((r, k) => report.push(`  - scan ${k + 1} : ${r.error || r.sig.join(" ‖ ")}`));
  report.push("");
}
report.splice(3, 0, `**Résultat : ${stable}/${total} copies donnent exactement les mêmes erreurs sur les ${RUNS} scans.**`, "");
const md = report.join("\n");
fs.mkdirSync("eval/out", { recursive: true });
fs.writeFileSync("eval/out/rapport.md", md);
fs.writeFileSync("eval/out/resultats.json", JSON.stringify(all, null, 1));
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
console.log(md);
