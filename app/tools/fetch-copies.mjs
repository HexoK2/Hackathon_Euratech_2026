// Rassemble de vraies copies manuscrites pour le banc de test du scan (exécuté sur GitHub Actions, qui a accès à Internet).
// Sources : jeu de données public FERMAT (copies manuscrites réelles de maths, avec erreurs), + la copie de démo d'aXio.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT = process.argv[2] || "eval/images";
const N = +(process.env.N_COPIES || 8);
fs.mkdirSync(OUT, { recursive: true });
const log = (...a) => console.log("[fetch]", ...a);

async function getJSON(u) { const r = await fetch(u, process.env.HF_TOKEN ? { headers: { authorization: `Bearer ${process.env.HF_TOKEN}` } } : {}); if (!r.ok) throw new Error(r.status + " " + u); return r.json(); }

// 1) Copie de démo (SVG -> PNG)
try {
  await sharp(fs.readFileSync(new URL("../public/demo/copie.svg", import.meta.url))).png().toFile(path.join(OUT, "00-demo-axio.png"));
  log("demo ok");
} catch (e) { log("demo KO", e.message); }

// 2) FERMAT via l'API datasets-server de Hugging Face
const KEYS = /deriv|quadratic|discriminant|inequal|equation|solve|integra|limit|sign|trigono|function|fraction|slope|graph/i;
for (const ds of ["allenai/DrawEduMath", "ai4bharat/FERMAT"]) {
  try {
    const sp = await getJSON(`https://datasets-server.huggingface.co/splits?dataset=${encodeURIComponent(ds)}`);
    const { config, split } = sp.splits[0];
    log("dataset", ds, config, split);
    let got = 0, offset = 0; const seen = new Set();
    while (got < N && offset < 600) {
      const page = await getJSON(`https://datasets-server.huggingface.co/rows?dataset=${encodeURIComponent(ds)}&config=${config}&split=${split}&offset=${offset}&length=100`);
      if (offset === 0) log("colonnes :", page.features.map((f) => f.name).join(", "));
      for (const { row, row_idx } of page.rows) {
        const img = Object.values(row).find((v) => v && typeof v === "object" && typeof v.src === "string");
        const text = Object.values(row).filter((v) => typeof v === "string").join(" ");
        const id = (img && img.src.split("?")[0].split("/").slice(-2).join("/")) || "";
        if (!img || !KEYS.test(text) || seen.has(id)) continue;
        seen.add(id);
        const buf = Buffer.from(await (await fetch(img.src)).arrayBuffer());
        const name = `${ds.split("/")[1].toLowerCase()}-${String(row_idx).padStart(4, "0")}.jpg`;
        await sharp(buf).jpeg({ quality: 90 }).toFile(path.join(OUT, name));
        fs.writeFileSync(path.join(OUT, name + ".txt"), text.slice(0, 1500));
        log("ok", name, text.slice(0, 120).replace(/\s+/g, " "));
        if (++got >= N) break;
      }
      offset += 100;
    }
    if (got) break;
  } catch (e) { log("KO", ds, e.message); }
}
// 3) Wikimedia Commons : photos de maths manuscrites (recherche plein texte dans les fichiers)
const seenC = new Set();
for (const q of ["handwritten equation", "handwritten mathematics", "math homework", "quadratic equation handwritten", "derivative handwritten", "devoir mathématiques", "calcul manuscrit"]) {
  try {
    const r = await getJSON(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q + " filetype:bitmap")}&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1600&format=json&origin=*`);
    const pages = Object.values(r.query?.pages || {}).filter((p) => /image\/(jpeg|png)/.test(p.imageinfo?.[0]?.mime || "") && !seenC.has(p.pageid)).sort((a, b) => a.index - b.index);
    log("commons", JSON.stringify(q), pages.map((p) => p.title).join(" | ").slice(0, 400));
    for (const p of pages.slice(0, +(process.env.N_COMMONS || 2))) {
      seenC.add(p.pageid);
      const u = p.imageinfo[0].thumburl || p.imageinfo[0].url;
      const resp = await fetch(u, { headers: { "user-agent": "axio-eval/1.0 (banc de test)" } });
      if (!resp.ok) { log("KO", u, resp.status); continue; }
      const name = `commons-${p.pageid}.jpg`;
      await sharp(Buffer.from(await resp.arrayBuffer())).jpeg({ quality: 90 }).toFile(path.join(OUT, name));
      fs.writeFileSync(path.join(OUT, name + ".txt"), p.title + " " + p.imageinfo[0].url);
      log("ok", name, p.title);
    }
  } catch (e) { log("KO commons", q, e.message); }
}
// 4) URL supplémentaires (une par ligne) dans eval/urls.txt
const extra = new URL("../eval/urls.txt", import.meta.url);
if (fs.existsSync(extra)) for (const [i, u] of fs.readFileSync(extra, "utf8").split("\n").map((s) => s.trim()).filter((s) => s && !s.startsWith("#")).entries()) {
  try { const buf = Buffer.from(await (await fetch(u)).arrayBuffer()); await sharp(buf).jpeg({ quality: 90 }).toFile(path.join(OUT, `url-${i}.jpg`)); log("ok url", u); } catch (e) { log("KO url", u, e.message); }
}
log("copies :", fs.readdirSync(OUT).filter((f) => /\.(png|jpg)$/.test(f)).length);
