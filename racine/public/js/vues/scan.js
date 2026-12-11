// Scan d'une copie : photo -> POST /api/scan -> copie avec les lignes fautives surlignées -> résultat.
// Sans IA (toute réponse non 200) : on propose les deux copies de démo pré-analysées.
import { erreur, notion } from "../moteur/racine.js";
import { appliquerDiagnostic, gagnerXP } from "../moteur/profil.js";
import { iaDisponible, marquerIndisponible } from "../moteur/ia.js";
import { esc, titrer, remplir, ICONES, pluriel } from "./ui.js";

const DEMOS = [
  { id: 1, titre: "Copie 1 · équations", detail: "Exercice de Seconde, résolution d'équations", image: "demo/copie-1.jpg" },
  { id: 2, titre: "Copie 2 · factorisations", detail: "Factoriser avec les identités remarquables", image: "demo/copie-2.jpg" },
];

// Réduit la photo (côté long 1600 px) et la renvoie en JPEG base64
function preparerImage(fichier) {
  return new Promise((ok, ko) => {
    const lecteur = new FileReader();
    lecteur.onerror = () => ko(new Error("Lecture impossible"));
    lecteur.onload = () => {
      const img = new Image();
      img.onerror = () => ko(new Error("Ce fichier n'est pas une image lisible."));
      img.onload = () => {
        const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        const url = c.toDataURL("image/jpeg", 0.86);
        ok({ url, base64: url.split(",")[1], mime: "image/jpeg" });
      };
      img.src = lecteur.result;
    };
    lecteur.readAsDataURL(fichier);
  });
}

export async function vue(el, { naviguer, actif }) {
  titrer("Scanner une copie");
  let photo = null;

  function etapeTag(n) { return `<span class="etiquette">Scanner · étape ${n} sur 3</span>`; }

  function lienDemos() {
    return `<p class="demos-lien">Pas de copie sous la main ? Essaie ${DEMOS.map((d) => `<button type="button" class="lien" data-demo="${d.id}">la ${d.titre.toLowerCase()}</button>`).join(" ou ")}.</p>`;
  }

  function brancherDemos() {
    el.querySelectorAll("[data-demo]").forEach((b) => b.addEventListener("click", () => chargerDemo(Number(b.dataset.demo))));
  }

  // ---------------------------------------------------------------- étape 1 : dépôt
  function depot(message = "") {
    remplir(el, `
      <header class="entete">
        ${etapeTag(1)}
        <h1 class="titre">Scanner une copie</h1>
        <p class="chapo">Une photo de ta copie, de ton DS ou de ton DM. On te montre la ligne qui coince et la notion qui la cause, sans te donner la réponse.</p>
      </header>
      ${message ? `<div class="alerte" role="alert">${esc(message)}</div>` : ""}
      <div class="depot" data-depot tabindex="0" role="group" aria-label="Zone de dépôt de la photo">
        <span class="depot-ico">${ICONES.scan}</span>
        <p class="depot-titre">Dépose ta photo ici</p>
        <p class="depot-sous">JPG ou PNG, ou une photo prise avec ton téléphone</p>
        <div class="actions actions-centre">
          <label class="btn btn-primaire">${ICONES.photo}Prendre une photo<input class="masque" type="file" accept="image/*" capture="environment" data-fichier></label>
          <label class="btn btn-secondaire">${ICONES.image}Importer une image<input class="masque" type="file" accept="image/*" data-fichier></label>
        </div>
        ${lienDemos()}
      </div>
      <section class="etapes" aria-label="Ce qui se passe">
        ${[["01", "Photo", "Ta photo est réduite sur ton appareil avant l'envoi."], ["02", "Lecture", "Chaque ligne de ta copie est lue et reliée à l'énoncé."], ["03", "Vraie cause", "Les lignes qui coincent sont reliées à une idée fausse, puis à sa vraie cause."]]
          .map(([k, t, d]) => `<article class="bloc etape"><span class="etape-num">${k}</span><h3>${t}</h3><p>${d}</p></article>`).join("")}
      </section>`);
    const zone = el.querySelector("[data-depot]");
    el.querySelectorAll("[data-fichier]").forEach((inp) => {
      inp.addEventListener("change", () => inp.files?.[0] && recevoir(inp.files[0]));
      inp.addEventListener("focus", () => inp.parentElement.classList.add("focus-dans"));
      inp.addEventListener("blur", () => inp.parentElement.classList.remove("focus-dans"));
    });
    ["dragenter", "dragover"].forEach((t) => zone.addEventListener(t, (ev) => { ev.preventDefault(); zone.classList.add("survol"); }));
    ["dragleave", "drop"].forEach((t) => zone.addEventListener(t, (ev) => { ev.preventDefault(); zone.classList.remove("survol"); }));
    zone.addEventListener("drop", (ev) => { const f = ev.dataTransfer?.files?.[0]; if (f) recevoir(f); });
    brancherDemos();
  }

  async function recevoir(fichier) {
    if (!fichier.type.startsWith("image/")) { depot("Ce fichier n'est pas une image. Essaie une photo JPG ou PNG."); return; }
    try { photo = await preparerImage(fichier); }
    catch (e) { depot(e.message); return; }
    if (!actif()) return;
    apercu();
  }

  // ---------------------------------------------------------------- étape 2 : aperçu et analyse
  function apercu(enCours = false) {
    remplir(el, `
      <header class="entete">
        ${etapeTag(2)}
        <h1 class="titre">${enCours ? "Lecture de ta copie" : "C'est la bonne photo ?"}</h1>
        <p class="chapo">${enCours ? "On lit chaque ligne et on cherche celles qui coincent." : "Vérifie que les calculs sont lisibles. Ton nom n'a pas besoin d'apparaître."}</p>
      </header>
      <div class="scan-apercu">
        <figure class="copie${enCours ? " copie-lecture" : ""}"><img src="${photo.url}" alt="Aperçu de ta copie"><span class="copie-faisceau" aria-hidden="true"></span></figure>
        <div class="scan-apercu-actions">
          ${enCours ? `<p class="statut" role="status"><span class="pastille-chargement" aria-hidden="true"></span>Analyse en cours…</p>` : `
          <button type="button" class="btn btn-primaire btn-large" data-analyser>Analyser ma copie</button>
          <button type="button" class="btn btn-secondaire" data-changer>Changer de photo</button>`}
        </div>
      </div>`);
    el.querySelector("[data-analyser]")?.addEventListener("click", analyser);
    el.querySelector("[data-changer]")?.addEventListener("click", () => { photo = null; depot(); });
  }

  async function analyser() {
    apercu(true);
    let res = null;
    const ia = await iaDisponible();
    if (!ia) await new Promise((ok) => setTimeout(ok, 900)); // le temps de voir la lecture démarrer
    if (ia) try {
      const ctrl = new AbortController();
      const minuterie = setTimeout(() => ctrl.abort(), 60000);
      const r = await fetch("/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: photo.base64, mime: photo.mime }), signal: ctrl.signal });
      clearTimeout(minuterie);
      if (r.status === 200) res = await r.json();
      else marquerIndisponible();
    } catch { /* repli démo */ }
    if (!actif()) return;
    if (res && Array.isArray(res.lignes)) { res.image = photo.url; afficherCopie(res); }
    else sansIA();
  }

  function sansIA() {
    remplir(el, `
      <header class="entete">
        ${etapeTag(2)}
        <h1 class="titre">L'analyse automatique n'est pas branchée ici.</h1>
        <p class="chapo">Sur cette version, la lecture des copies par l'IA n'est pas disponible. Choisis une copie de démo déjà analysée : tu verras exactement ce que donne le scan.</p>
      </header>
      <div class="grille-2 demos">
        ${DEMOS.map((d) => `<button type="button" class="bloc demo-copie" data-demo="${d.id}">
          <img src="${d.image}" alt="" loading="lazy">
          <span class="demo-copie-texte"><b>${esc(d.titre)}</b><span>${esc(d.detail)}</span></span>
        </button>`).join("")}
      </div>
      <button type="button" class="btn-discret" data-retour>Revenir au dépôt de photo</button>`);
    brancherDemos();
    el.querySelector("[data-retour]").addEventListener("click", () => { photo = null; depot(); });
  }

  async function chargerDemo(n) {
    try {
      const r = await fetch(`demo/copie-${n}.json`);
      if (!r.ok) throw new Error("introuvable");
      const res = await r.json();
      if (!actif()) return;
      afficherCopie(res);
    } catch {
      depot("La copie de démo n'a pas pu être chargée.");
    }
  }

  // ---------------------------------------------------------------- étape 3 : la copie surlignée
  function afficherCopie(res) {
    const lignes = Array.isArray(res.lignes) ? res.lignes : [];
    const erreurs = Array.isArray(res.erreurs) ? res.erreurs : [];
    const bloc = new Set(), principales = new Map();
    erreurs.forEach((e, k) => {
      (e.lignes || [e.ligne]).forEach((i) => bloc.add(i));
      if (Number.isInteger(e.ligne)) principales.set(e.ligne, k + 1);
    });
    const avecBoites = res.image && lignes.some((l) => Array.isArray(l.bbox));
    // bbox [ymin, xmin, ymax, xmax] sur 1000, avec une petite marge : l'écriture manuscrite déborde souvent de la boîte lue
    const boite = (b) => {
      const y0 = Math.max(0, b[0] - 6), x0 = Math.max(0, b[1] - 8), y1 = Math.min(1000, b[2] + 6), x1 = Math.min(1000, b[3] + 8);
      return `top:${y0 / 10}%;left:${x0 / 10}%;height:${(y1 - y0) / 10}%;width:${(x1 - x0) / 10}%`;
    };
    titrer("Ta copie");
    remplir(el, `
      <header class="entete">
        ${etapeTag(3)}
        <h1 class="titre">${erreurs.length ? `${pluriel(erreurs.length, "ligne coince", "lignes coincent")} sur ta copie.` : "Aucune erreur trouvée."}</h1>
        <p class="chapo">${res.demo ? `${esc(res.titre || "Copie de démo")}, déjà analysée. ` : ""}${erreurs.length ? "Les lignes surlignées montrent où ça décroche. Reste à trouver pourquoi." : "Belle copie. Tente le test express pour vérifier le reste de ta carte."}</p>
      </header>
      <div class="scan-resultat">
        ${avecBoites ? `<figure class="copie copie-annotee">
          <img src="${esc(res.image)}" alt="Ta copie, avec les lignes fautives surlignées">
          ${lignes.map((l, i) => Array.isArray(l.bbox) && bloc.has(i) ? `<span class="surlignage${principales.has(i) ? " surlignage-fort" : ""}" style="${boite(l.bbox)}" title="${esc(l.texte)}">${principales.has(i) ? `<span class="surlignage-num">${principales.get(i)}</span>` : ""}</span>` : "").join("")}
        </figure>` : `<ol class="transcription">${lignes.map((l, i) => `<li class="${bloc.has(i) ? "ligne-fautive" : ""}${principales.has(i) ? " ligne-fautive-forte" : ""}">${esc(l.texte)}</li>`).join("")}</ol>`}
        <div class="scan-erreurs">
          ${erreurs.map((e, k) => {
            const cat = e.erreur ? erreur(e.erreur) : null;
            return `<article class="bloc scan-erreur">
              <p class="scan-erreur-num"><span class="pastille-num">${k + 1}</span>${e.enonce ? esc(e.enonce) : `Ligne ${Number(e.ligne) + 1}`}</p>
              <p class="lib-petit">Ce que tu as écrit</p>
              <p class="formule formule-faux formule-inline">${esc(e.reponse_eleve || lignes[e.ligne]?.texte || "")}</p>
              <h2 class="scan-erreur-titre">${esc(cat?.titre || e.titre || "Erreur")}</h2>
              ${e.pourquoi ? `<p>${esc(e.pourquoi)}</p>` : ""}
              <p class="scan-erreur-notion">Se voit dans : <b>${esc(notion(e.notion || cat?.notion).titre)}</b>${cat && cat.racine && cat.racine !== cat.notion ? ` · la cause est plus bas` : ""}</p>
            </article>`;
          }).join("")}
          ${erreurs.length ? `<button type="button" class="btn btn-primaire btn-large" data-racine>Voir l'erreur derrière l'erreur</button>` : `<a class="btn btn-primaire" href="#/test">Faire le test express</a>`}
          <details class="details-lecture"><summary>Voir la lecture ligne par ligne</summary><ol class="transcription">${lignes.map((l, i) => `<li class="${bloc.has(i) ? "ligne-fautive" : ""}">${esc(l.texte)}</li>`).join("")}</ol></details>
          <button type="button" class="btn-discret" data-autre>Scanner une autre copie</button>
        </div>
      </div>`);
    el.querySelector("[data-autre]").addEventListener("click", () => { photo = null; titrer("Scanner une copie"); depot(); });
    el.querySelector("[data-racine]")?.addEventListener("click", () => {
      const items = erreurs.map((e) => ({
        erreur: e.erreur && erreur(e.erreur) ? e.erreur : null,
        notion: e.notion || erreur(e.erreur)?.notion || null,
        texte: e.reponse_eleve || lignes[e.ligne]?.texte || "",
        enonce: e.enonce || "",
        titre: e.titre || "",
        pourquoi: e.pourquoi || "",
        ligne: e.ligne,
      }));
      appliquerDiagnostic({ source: "scan", items, justes: [], lacunes: [], titre: res.titre || "Copie scannée" });
      gagnerXP(20, "Copie analysée");
      naviguer("#/resultat");
    });
  }

  depot();
}
