// Ateliers de rédaction : construire une démonstration ligne par ligne, comme sur la copie.
// Deux façons : choisir chaque ligne (chaque mauvais choix est expliqué et relié à sa racine), ou rédiger seul
// sur sa feuille puis comparer ligne par ligne avec ce que le correcteur attend.
import { ATELIERS, atelier } from "../donnees/ateliers.js";
import { demonstration, DEMONSTRATIONS } from "../donnees/demonstrations.js";
import { PROGRAMME, CHAPITRE } from "../donnees/programme.js";
import { notion } from "../moteur/racine.js";
import { profil, sauver, gagnerXP, noterFaiblesse, noterReussite } from "../moteur/profil.js";
import { esc, titrer, remplir, ICONES, melanger } from "./ui.js";

const scores = () => (profil().ateliers ||= {});

export async function vue(el, { params, naviguer }) {
  if (params[0]) {
    const a = atelier(params[0]);
    if (!a) return naviguer("#/ateliers");
    return detail(el, a);
  }
  liste(el);
}

function liste(el) {
  titrer("Rédiger une démonstration");
  const sc = scores();
  const faits = ATELIERS.filter((a) => sc[a.id]).length;
  remplir(el, `
    <header class="entete">
      <span class="etiquette">Maths · rédaction</span>
      <h1 class="titre">Rédiger comme au partiel</h1>
      <p class="chapo">Au partiel, la moitié des points vient de la rédaction. Ici tu construis une démonstration ligne par ligne. À chaque ligne, une seule rédaction a tous les points ; les autres sont des erreurs qu'on voit sur les vraies copies, et on te dit d'où elles viennent.</p>
    </header>
    <section class="bloc atelier-modeles rangee">
      <div><p class="sur-titre">Avant de t'entraîner</p><p>Les ${DEMONSTRATIONS.length} preuves types du programme, rédigées comme une copie à 20, avec les remarques du correcteur.</p></div>
      <a class="btn btn-secondaire" href="#/demonstrations">${ICONES.demonstrations}Voir les démonstrations modèles</a>
    </section>
    <p class="petit rangee">${faits}/${ATELIERS.length} ateliers faits.</p>
    ${PROGRAMME.map((m) => {
      const as = ATELIERS.filter((a) => m.chapitres.some((c) => c.id === a.chapitre));
      return as.length ? `<section class="rangee">
        <h2 class="titre-section">${esc(m.titre)}</h2>
        <ul class="demo-liste">${as.map((a) => { const s = sc[a.id]; return `<li><a class="bloc demo-carte atelier-carte" href="#/ateliers/${a.id}">
          <span class="demo-chap">${esc(CHAPITRE.get(a.chapitre).titre)}</span>
          <b>${esc(a.titre)}</b>
          <span class="petit">${a.etapes.length} lignes à rédiger</span>
          ${s ? `<span class="info-etat ${s.meilleur === s.total ? "ok" : "essai"}">${s.meilleur}/${s.total}</span>` : ""}
        </a></li>`; }).join("")}</ul>
      </section>` : "";
    }).join("")}`);
}

function detail(el, a) {
  titrer(a.titre);
  const modele = a.demo && demonstration(a.demo);
  const k = ATELIERS.indexOf(a), suiv = ATELIERS[k + 1];
  let mode = null; // "choix" | "feuille"
  let i = 0;
  const essais = a.etapes.map(() => []); // indices des mauvais choix tentés
  const ordres = a.etapes.map((e, j) => melanger(e.choix.map((_, z) => z), a.id + j + Date.now()));
  const auto = []; // mode feuille : l'étudiant dit s'il avait la ligne

  const entete = () => `
    <header class="entete">
      <a class="lien-retour" href="#/ateliers">${ICONES.retour}Rédiger</a>
      <span class="etiquette">${esc(CHAPITRE.get(a.chapitre).titre)}</span>
      <h1 class="titre">${esc(a.titre)}</h1>
    </header>
    <section class="bloc bloc-fort demo-enonce"><p class="sur-titre">Énoncé</p><div>${esc(a.enonce)}</div></section>`;

  const juste = (e) => e.choix.find((c) => c.juste);
  const copie = (n, { notes = true } = {}) => n ? `<ol class="demo-lignes atelier-copie">${a.etapes.slice(0, n).map((e, j) => `<li><div class="demo-texte">${esc(juste(e).t)}</div><div class="demo-note">${notes ? esc(e.note) : ""}${essais[j].length ? `<span class="atelier-marque">${essais[j].length} essai${essais[j].length > 1 ? "s" : ""} raté${essais[j].length > 1 ? "s" : ""}</span>` : ""}</div></li>`).join("")}</ol>` : "";

  const choisirMode = () => {
    remplir(el, `${entete()}
      <section class="atelier-modes rangee">
        <button type="button" class="bloc bloc-fort atelier-mode" data-mode="feuille"><span class="sur-titre">Le plus proche du partiel</span><b>Je rédige sur ma feuille</b><span>Écris toute la preuve à la main, puis compare ligne par ligne avec ce que le correcteur attend.</span></button>
        <button type="button" class="bloc atelier-mode" data-mode="choix"><span class="sur-titre">Si tu ne sais pas par où commencer</span><b>Je construis ligne par ligne</b><span>À chaque ligne, choisis la bonne rédaction. Chaque mauvais choix est expliqué.</span></button>
      </section>
      ${modele ? `<p class="petit rangee">Bloqué ? Relis d'abord la preuve modèle : <a href="#/demonstrations/${modele.id}">${esc(modele.titre)}</a>.</p>` : ""}`);
    el.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => { mode = b.dataset.mode; mode === "choix" ? etape() : feuille(); window.scrollTo({ top: 0 }); }));
  };

  // ------------------------------------------------ mode « je construis ligne par ligne »
  const etape = () => {
    if (i >= a.etapes.length) return fin();
    const e = a.etapes[i];
    remplir(el, `${entete()}
      <section class="rangee"><p class="sur-titre">Ta copie</p>${copie(i) || `<p class="petit atelier-vide">Ta copie est vide. Première ligne ci-dessous.</p>`}</section>
      <section class="bloc atelier-etape rangee">
        <p class="exo-num">Ligne ${i + 1} sur ${a.etapes.length}</p>
        <p class="atelier-consigne">${esc(e.consigne)}</p>
        <div class="atelier-choix">${ordres[i].map((z) => `<button type="button" class="atelier-rep ${essais[i].includes(z) ? "faux" : ""}" data-z="${z}" ${essais[i].includes(z) ? "disabled" : ""}>${esc(e.choix[z].t)}</button>`).join("")}</div>
        <div data-retour aria-live="polite">${essais[i].length ? explication(e.choix[essais[i][essais[i].length - 1]]) : ""}</div>
      </section>`);
    el.querySelectorAll("[data-z]").forEach((b) => b.addEventListener("click", () => {
      const z = Number(b.dataset.z), c = e.choix[z];
      if (c.juste) { i++; etape(); el.querySelector(".atelier-copie li:last-child")?.classList.add("atelier-nouvelle"); return; }
      essais[i].push(z);
      if (c.racine) noterFaiblesse(c.racine, "atelier");
      etape();
      el.querySelector("[data-retour]")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }));
  };

  const explication = (c) => `<div class="retour retour-faux atelier-explique"><p class="retour-titre">Cette ligne perdrait des points</p><p>${esc(c.pourquoi)}</p>
    ${c.racine ? `<p class="atelier-racine"><span>La racine de cette erreur</span><a href="#/notion/${c.racine}">${esc(notion(c.racine)?.titre || c.racine)}</a></p>` : ""}</div>`;

  const fin = () => {
    const total = a.etapes.length, bons = essais.filter((x) => !x.length).length;
    enregistrer(bons, total);
    const ratees = a.etapes.map((e, j) => ({ e, j })).filter(({ j }) => essais[j].length);
    remplir(el, `${entete()}
      <section class="bloc bloc-fort atelier-bilan rangee">
        <p class="sur-titre">Ta copie est complète</p>
        <p class="atelier-score">${bons}/${total} <small>lignes justes du premier coup</small></p>
        <p>${bons === total ? "Rédaction sans faute. Refais-la dans quelques jours sur ta feuille, sans les choix." : "Relis les lignes où tu t'es trompé : ce sont exactement les endroits où un correcteur enlèverait des points."}</p>
      </section>
      <section class="rangee"><p class="sur-titre">La copie qui a tous les points</p>${copie(total)}</section>
      ${ratees.length ? `<section class="bloc rangee"><p class="sur-titre">Tes erreurs et leur racine</p><ul class="atelier-erreurs">${ratees.map(({ e, j }) => essais[j].map((z) => { const c = e.choix[z]; return `<li><p class="faux-texte atelier-barre">${esc(c.t)}</p><p>${esc(c.pourquoi)}</p>${c.racine ? `<p class="atelier-racine"><span>Racine</span><a href="#/notion/${c.racine}">${esc(notion(c.racine)?.titre || c.racine)}</a></p>` : ""}</li>`; }).join("")).join("")}</ul></section>` : ""}
      <div class="actions rangee">${suiv ? `<a class="btn btn-primaire" href="#/ateliers/${suiv.id}">Atelier suivant</a>` : ""}<button type="button" class="btn btn-secondaire" data-refaire>La refaire sur ma feuille</button></div>`);
    el.querySelector("[data-refaire]").addEventListener("click", () => { essais.forEach((x) => { x.length = 0; }); i = 0; feuille(); window.scrollTo({ top: 0 }); });
  };

  // ------------------------------------------------ mode « je rédige sur ma feuille »
  const feuille = () => {
    mode = "feuille";
    auto.length = 0;
    remplir(el, `${entete()}
      <section class="bloc atelier-feuille rangee">
        <p class="sur-titre">Sur ta feuille</p>
        <p>Rédige toute la démonstration à la main, comme au partiel. Prends ton temps : ${a.etapes.length} étapes sont attendues.</p>
        <ul class="atelier-plan">${a.etapes.map((e, j) => `<li><span>${j + 1}</span>${esc(e.consigne)}</li>`).join("")}</ul>
        <div class="actions"><button type="button" class="btn btn-primaire" data-comparer>J'ai fini, je compare</button><button type="button" class="btn-discret" data-sansplan>Cacher le plan</button></div>
      </section>`);
    el.querySelector("[data-sansplan]").addEventListener("click", (ev) => { el.querySelector(".atelier-plan").hidden = !el.querySelector(".atelier-plan").hidden; ev.currentTarget.textContent = el.querySelector(".atelier-plan").hidden ? "Montrer le plan" : "Cacher le plan"; });
    el.querySelector("[data-comparer]").addEventListener("click", () => { comparer(0); window.scrollTo({ top: 0 }); });
  };

  const comparer = (j) => {
    if (j >= a.etapes.length) {
      const bons = auto.filter(Boolean).length;
      enregistrer(bons, a.etapes.length);
      remplir(el, `${entete()}
        <section class="bloc bloc-fort atelier-bilan rangee"><p class="sur-titre">Ton auto-correction</p><p class="atelier-score">${bons}/${a.etapes.length} <small>lignes que tu avais</small></p>
        <p>${bons === a.etapes.length ? "Ta copie aurait tous les points de rédaction." : "Pour les lignes manquantes, refais l'atelier en mode « ligne par ligne » : tu verras pourquoi les autres rédactions perdent des points."}</p></section>
        <section class="rangee"><p class="sur-titre">La copie qui a tous les points</p>${copie(a.etapes.length)}</section>
        <div class="actions rangee">${suiv ? `<a class="btn btn-primaire" href="#/ateliers/${suiv.id}">Atelier suivant</a>` : ""}<button type="button" class="btn btn-secondaire" data-choix>Refaire ligne par ligne</button></div>`);
      el.querySelector("[data-choix]").addEventListener("click", () => { i = 0; essais.forEach((x) => { x.length = 0; }); etape(); window.scrollTo({ top: 0 }); });
      return;
    }
    const e = a.etapes[j];
    const pieges = e.choix.filter((c) => !c.juste);
    remplir(el, `${entete()}
      ${j ? `<section class="rangee"><p class="sur-titre">Déjà comparé</p>${copie(j)}</section>` : ""}
      <section class="bloc atelier-etape rangee">
        <p class="exo-num">Étape ${j + 1} sur ${a.etapes.length} · ${esc(e.consigne)}</p>
        <p class="sur-titre">Ce que le correcteur attend</p>
        <div class="atelier-attendu">${esc(juste(e).t)}</div>
        <p class="demo-note atelier-note">${esc(e.note)}</p>
        <details class="atelier-pieges"><summary>Les erreurs fréquentes à cette ligne</summary><ul>${pieges.map((c) => `<li><p class="atelier-barre">${esc(c.t)}</p><p class="petit">${esc(c.pourquoi)}</p></li>`).join("")}</ul></details>
        <p class="atelier-question">Sur ta feuille, tu avais cette ligne, avec la justification ?</p>
        <div class="actions"><button type="button" class="btn btn-primaire" data-oui>Oui, avec la justification</button><button type="button" class="btn btn-secondaire" data-non>Non, ou incomplète</button></div>
      </section>`);
    const repondre = (ok) => { auto[j] = ok; if (!ok) essais[j].push(-1); comparer(j + 1); };
    el.querySelector("[data-oui]").addEventListener("click", () => repondre(true));
    el.querySelector("[data-non]").addEventListener("click", () => repondre(false));
  };

  const enregistrer = (bons, total) => {
    const sc = scores(), avant = sc[a.id];
    sc[a.id] = { meilleur: Math.max(bons, avant?.meilleur ?? 0), total, dernier: bons, date: Date.now() };
    sauver();
    if (bons / total >= 0.75) a.notions.forEach((n) => noterReussite(n, "atelier", 0.08));
    gagnerXP(10 + bons * 5, `Atelier de rédaction : ${a.titre}`);
  };

  choisirMode();
}
