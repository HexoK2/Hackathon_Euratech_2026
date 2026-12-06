// Banc de test du scan en deux étapes (transcription puis analyse) : mesure les temps et la reproductibilité.
// Usage : GEMINI_API_KEY=... node tools/eval-2etapes.mjs eval/copies
// Variables : RUNS (3), LIRE_MODELES ("gemini-3.5-flash-lite"), LIRE_THINKING (minimal),
//             ANALYSE_MODELE (gemini-3.6-flash), ANALYSE_THINKING (low)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import sharp from "sharp";
import { lireImage, analyserTexte, signature } from "../lib/scan-core.mjs";

// Même filtre que le navigateur (visu.js) : on compte les erreurs réellement affichées.
const require = createRequire(import.meta.url);
const ctx = { console }; ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(require.resolve("mathjs/lib/browser/math.js"), "utf8"), ctx);
const appjs = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
vm.runInContext("const fr=(n)=>String(n);const esc=(t)=>String(t);" + appjs.slice(appjs.indexOf("function normalize"), appjs.indexOf("function passesPoints")) +
  fs.readFileSync(new URL("../public/visu.js", import.meta.url), "utf8").replace(/if \(typeof module[^\n]*/, "") + ";this.fiabilise=fiabilise;", ctx);
const affiche = (d) => ctx.fiabilise(JSON.parse(JSON.stringify(d.erreurs)));
const DIR = process.argv[2] || "eval/copies";
const RUNS = +(process.env.RUNS || 3);
const key = process.env.GEMINI_API_KEY;
if (!key) { console.error("GEMINI_API_KEY manquante"); process.exit(1); }
const LIRE = (process.env.LIRE_MODELES || "gemini-3.5-flash-lite").split(",").map((s) => s.trim()).filter(Boolean);
const TH_L = process.env.LIRE_THINKING || "minimal", TH_A = process.env.ANALYSE_THINKING || "low", MOD_A = process.env.ANALYSE_MODELE || "gemini-3.5-flash-lite";
const prep = async (file) => (await sharp(file).rotate().resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true }).flatten({ background: "#fff" }).jpeg({ quality: 80 }).toBuffer()).toString("base64");
const s = (ms) => (ms / 1000).toFixed(1) + " s";

const files = fs.readdirSync(DIR).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort();
const R = [`# Scan en 2 étapes : temps et stabilité`, ``, `${files.length} copies · ${RUNS} essais par étape · lecture : ${LIRE.join(" / ")} (réflexion ${TH_L}) · analyse : ${MOD_A} (réflexion ${TH_A})`, ``];
const demo = {};
for (const f of files) {
  const image = await prep(path.join(DIR, f));
  R.push(`## ${f}`);
  let best = null;
  for (const m of LIRE) {
    const runs = [];
    for (let k = 0; k < RUNS; k++) { const t0 = Date.now(); const r = await lireImage({ key, image, model: m, thinking: TH_L }); runs.push({ ...r, total: Date.now() - t0 }); }
    const ok = runs.filter((r) => r.data);
    const txt = ok.map((r) => r.data.lignes.map((l) => l.texte).join("\n"));
    const same = ok.length === RUNS && txt.every((t) => t === txt[0]);
    R.push(`Classement : ${ok.map((r) => r.data.type_image + " (" + r.data.confiance + ")").join(", ")}${ok[0] && ok[0].data.raison ? " · « " + ok[0].data.raison + " »" : ""}`);
    R.push(`### Lecture avec ${m} : ${runs.map((r) => (r.error ? "échec (" + r.error + ")" : s(r.total))).join(", ")} · ${same ? "✅ texte identique" : "⚠️ texte différent"} · modèle réel ${[...new Set(ok.map((r) => r.data.modele))].join(", ")}`);
    if (ok[0]) R.push("```", ...ok[0].data.lignes.map((l, i) => `[${i}] ${l.texte}`), "```");
    if (!same && ok.length > 1) for (let k = 1; k < ok.length; k++) if (txt[k] !== txt[0]) { const a = txt[0].split("\n"), b = txt[k].split("\n"); R.push(`essai ${k + 1} diffère : ` + b.map((l, i) => (l !== a[i] ? `[${i}] « ${a[i] ?? "∅"} » → « ${l} »` : null)).filter(Boolean).slice(0, 6).join(" ; ")); }
    if (!best && ok[0]) best = { m, data: ok[0].data };
  }
  if (!best) { R.push("Pas de transcription.", ""); continue; }
  if (best.data.type_image !== "copie_maths") { R.push(`➡️ Refusée avant l'analyse (${best.data.type_image}) : le scan s'arrête avec un message clair.`, ""); continue; }
  const lignes = best.data.lignes.map((l) => l.texte);
  const runs = [];
  for (let k = 0; k < RUNS; k++) { const t0 = Date.now(); const r = await analyserTexte({ key, lignes, model: MOD_A, thinking: TH_A }); runs.push({ ...r, total: Date.now() - t0 }); }
  const ok = runs.filter((r) => r.data);
  const sigs = ok.map((r) => JSON.stringify(signature({ erreurs: affiche(r.data) })));
  const same = ok.length === RUNS && sigs.every((x) => x === sigs[0]);
  R.push(`### Analyse (texte de ${best.m}) : ${runs.map((r) => (r.error ? "échec (" + r.error + ")" : s(r.total))).join(", ")} · ${same ? "✅ mêmes erreurs" : "⚠️ erreurs différentes"} · modèle réel ${[...new Set(ok.map((r) => r.data.modele))].join(", ")}`);
  if (ok[0]) R.push(`${ok[0].data.erreurs.length} erreur(s) lue(s), ${affiche(ok[0].data).length} affichée(s) après vérification par le calcul`);
  if (ok[0]) for (const e of ok[0].data.erreurs) {
    R.push(`- ${affiche({ erreurs: [e] }).length ? "" : "~~écartée~~ "}**${e.exercice}** [${e.type}, ${e.visu}, lignes ${e.lignes.join(",")}${e.etape_fausse >= 0 ? ", 1re fausse : " + e.lignes[e.etape_fausse] : ""}] élève \`${e.reponse_eleve}\``);
    R.push(`  - ${e.visu === "equation" ? `${e.gauche} = ${e.droite} · élève ${e.solutions_eleve.join(" ; ")}` : e.visu === "signe" ? `signe de ${e.expr_signe}` : e.visu === "valeur" ? `élève ${e.valeur_eleve} · correct ${e.valeur_correcte}` : e.visu === "inequation" ? `${e.gauche} ${e.relation} ${e.droite}` : `élève ${e.expr_eleve} · correct ${e.expr_correcte}`} — ${e.pourquoi_faux}`);
  }
  if (!same) ok.forEach((r, k) => R.push(`  - essai ${k + 1} : ${signature(r.data).join(" ‖ ")}`));
  R.push("");
  demo[f] = { lire: best.data, analyse: ok[0]?.data || null };
}
const md = R.join("\n");
fs.mkdirSync("eval/out", { recursive: true });
fs.writeFileSync("eval/out/rapport-2etapes.md", md);
fs.writeFileSync("eval/out/demo-2etapes.json", JSON.stringify(demo));
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
console.log(md);
console.log("::group::demo-json");
console.log("DEMOJSON " + JSON.stringify(demo));
console.log("::endgroup::");
