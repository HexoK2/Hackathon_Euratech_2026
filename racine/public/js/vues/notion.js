// Cours sur-mesure : centré sur TON erreur. Visu, règle, 3 exercices dont le piège construit sur ton idée fausse.
import { N, EXERCICES, notion, erreur, prerequis, suivantes, exercicesDeNotion } from "../moteur/racine.js";
import { etat, maitrise, erreursVues, vueCombien, noterErreur, noterReussite, gagnerXP, consoliderNotion, marquerComprise } from "../moteur/profil.js";
import { etapeApres } from "../moteur/parcours.js";
import { esc, titrer, remplir, ICONES, badgeEtat, barreMaitrise, monterVisuSure, pluriel } from "./ui.js";
import { monterExercice } from "./exercice.js";
import { demonstrationsDe } from "../donnees/demonstrations.js";
import { ateliersDe } from "../donnees/ateliers.js";
import { EXEMPLES_L1 } from "../donnees/exemples-l1.js";

function choisirExercices(id, lies) {
  const mesPieges = EXERCICES.filter((x) => x.piege && lies.includes(x.cible))
    .sort((a, b) => (a.notion === id ? 0 : 1) - (b.notion === id ? 0 : 1) || lies.indexOf(a.cible) - lies.indexOf(b.cible));
  const propres = exercicesDeNotion(id);
  const normaux = propres.filter((x) => !x.piege);
  const autresPieges = propres.filter((x) => x.piege && !lies.includes(x.cible));
  const res = [];
  const ajouter = (x) => { if (x && res.length < 3 && !res.includes(x)) res.push(x); };
  ajouter(mesPieges[0]);
  normaux.forEach(ajouter);
  mesPieges.slice(1).forEach(ajouter);
  autresPieges.forEach(ajouter);
  // Le piège sur ton erreur en deuxième position : on s'échauffe d'abord
  if (res.length >= 2 && mesPieges[0] && res[0] === mesPieges[0]) [res[0], res[1]] = [res[1], res[0]];
  return res;
}

export async function vue(el, { params, coach, actif }) {
  const id = params[0];
  if (!N.has(id)) {
    titrer("Notion introuvable");
    remplir(el, `<div class="vide"><h1 class="titre">Cette notion n'existe pas (encore).</h1><p class="chapo">Retourne sur ta carte pour en choisir une autre.</p><a class="btn btn-primaire" href="#/carte">Ma carte</a></div>`);
    return;
  }
  const no = notion(id);
  titrer(no.titre);
  const lies = erreursVues().filter((v) => { const e = erreur(v); return e && (e.notion === id || e.racine === id); });
  const principale = lies.length ? erreur(lies[0]) : null;
  const exos = choisirExercices(id, lies);
  const avant = { etat: etat(id), m: maitrise(id) };
  const pre = prerequis(id), apres = suivantes(id);

  remplir(el, `
    <nav class="fil" aria-label="Fil d'Ariane"><a href="#/carte?n=${esc(id)}">Ma carte</a><span aria-hidden="true">/</span><span>${esc(no.niveau)}</span></nav>
    <header class="entete entete-notion">
      <span class="etiquette">Cours sur-mesure · ${esc(no.niveau)}</span>
      <h1 class="titre">${esc(no.titre)}</h1>
      <div class="notion-etat" data-etat>${badgeEtat(avant.etat)}${barreMaitrise(avant.m)}</div>
      ${no.resume ? `<p class="chapo">${esc(no.resume)}</p>` : ""}
    </header>
    <div class="cours">
      <div class="cours-principal">
        ${principale ? `
        <section class="bloc ton-erreur" aria-labelledby="ton-erreur">
          <h2 id="ton-erreur" class="sur-titre">Ton erreur${vueCombien(principale.id) > 1 ? ` · vue ${vueCombien(principale.id)} fois` : ""}</h2>
          <p class="ton-erreur-titre">${esc(principale.titre)}</p>
          <div class="duo">
            <div class="formule formule-faux"><span class="formule-lib">Ce que tu écris</span><div>${esc(principale.faux)}</div></div>
            <div class="formule formule-juste"><span class="formule-lib">Ce qui est vrai</span><div>${esc(principale.juste)}</div></div>
          </div>
          ${principale.pourquoi ? `<p>${esc(principale.pourquoi)}</p>` : ""}
          ${principale.racine === id && principale.notion !== id ? `<p class="petit">Elle se voit en ${esc(notion(principale.notion).titre)}, mais c'est ici qu'elle prend racine.</p>` : ""}
        </section>` : ""}

        <section class="cours-section" aria-labelledby="titre-visu">
          <h2 class="titre-section" id="titre-visu">${lies.some((v) => erreur(v)?.visu) ? "Vois ce que ton erreur provoque" : "Manipule pour comprendre"}</h2>
          <div class="zone-visu" data-visu></div>
        </section>

        <section class="bloc regle" aria-labelledby="titre-regle">
          <h2 class="sur-titre" id="titre-regle">La règle</h2>
          ${no.regle ? `<div class="regle-bloc">${esc(no.regle)}</div>` : ""}
          ${no.explication ? `<p class="regle-texte">${esc(no.explication)}</p>` : ""}
        </section>

        ${EXEMPLES_L1[id] ? `<section class="bloc rangee exemple-pas" aria-labelledby="titre-exemple" data-exemple>
          <h2 class="sur-titre" id="titre-exemple">Exemple corrigé, pas à pas</h2>
          <div class="exemple-enonce">${esc(EXEMPLES_L1[id].enonce)}</div>
          <p class="petit">Cherche chaque étape sur ta feuille avant de la dévoiler.</p>
          <ol class="exemple-etapes">${EXEMPLES_L1[id].etapes.map((e, k) => `<li data-etape="${k}" ${k ? "hidden" : ""}><div class="exemple-t">${esc(e.t)}</div><p class="exemple-pourquoi"><b>Pourquoi</b> ${esc(e.pourquoi)}</p></li>`).join("")}</ol>
          <div class="actions"><button type="button" class="btn btn-secondaire" data-etape-suivante>Étape suivante</button></div>
          <p class="exemple-piege" hidden data-piege><b>Le piège</b> ${esc(EXEMPLES_L1[id].piege)}</p>
        </section>` : ""}
        ${ateliersDe(id).length ? `<section class="bloc rangee demo-renvoi"><p class="sur-titre">Rédiger comme au partiel</p><ul>${ateliersDe(id).map((a) => `<li><a href="#/ateliers/${a.id}">${esc(a.titre)}</a><span class="petit"> · atelier de rédaction, ligne par ligne</span></li>`).join("")}</ul></section>` : ""}
        ${demonstrationsDe(id).length ? `<section class="bloc rangee demo-renvoi"><p class="sur-titre">Démonstration rédigée</p><ul>${demonstrationsDe(id).map((d) => `<li><a href="#/demonstrations/${d.id}">${esc(d.titre)}</a><span class="petit"> · ${esc(d.quand)}</span></li>`).join("")}</ul></section>` : ""}
        <section class="cours-section" aria-labelledby="titre-exos">
          <h2 class="titre-section" id="titre-exos">À toi${exos.length ? ` : ${pluriel(exos.length, "exercice", "exercices")}` : ""}</h2>
          <div data-exos></div>
        </section>
      </div>
      <aside class="cours-cote">
        <div class="bloc cote-bloc">
          <p class="sur-titre">Repose sur</p>
          ${pre.length ? `<ul class="liste-notions">${pre.map((p) => `<li><a href="#/notion/${esc(p)}"><span class="pastille-etat etat-${etat(p)}" aria-hidden="true"></span>${esc(notion(p).titre)}</a><span class="niveau-tag">${esc(notion(p).niveau)}</span></li>`).join("")}</ul>` : `<p class="petit">Notion de base.</p>`}
        </div>
        ${apres.length ? `<div class="bloc cote-bloc">
          <p class="sur-titre">Elle débloque</p>
          <ul class="liste-notions">${apres.map((p) => `<li><a href="#/notion/${esc(p)}"><span class="pastille-etat etat-${etat(p)}" aria-hidden="true"></span>${esc(notion(p).titre)}</a><span class="niveau-tag">${esc(notion(p).niveau)}</span></li>`).join("")}</ul>
        </div>` : ""}
        ${lies.length > 1 ? `<div class="bloc cote-bloc">
          <p class="sur-titre">Tes autres idées fausses ici</p>
          <ul class="liste-notions">${lies.slice(1).map((v) => `<li><a href="#/labo/${esc(v)}">${esc(erreur(v).titre)}</a></li>`).join("")}</ul>
        </div>` : ""}
      </aside>
    </div>`);

  coach.installer({ erreur: principale?.id || null, notion: id });

  // ---------------------------------------------------------------- exemple pas à pas
  const ex = el.querySelector("[data-exemple]");
  ex?.querySelector("[data-etape-suivante]").addEventListener("click", (ev) => {
    const cache = ex.querySelector("[data-etape][hidden]");
    if (cache) { cache.hidden = false; cache.classList.add("exemple-nouvelle"); }
    if (!ex.querySelector("[data-etape][hidden]")) { ex.querySelector("[data-piege]").hidden = false; ev.currentTarget.hidden = true; }
  });

  // ---------------------------------------------------------------- visualisation
  let ctrlVisu = null;
  const zoneVisu = el.querySelector("[data-visu]");
  // Visu en mode erreur sur TON idée fausse (la principale, ou à défaut une autre de tes idées fausses ici qui en a une)
  const erreurVisu = principale?.visu ? principale : lies.map(erreur).find((e) => e?.visu) || null;
  const refVisu = erreurVisu?.visu || no.visu;
  const modeVisu = erreurVisu ? "erreur" : "libre";
  if (refVisu) {
    ctrlVisu = await monterVisuSure(zoneVisu, refVisu, {
      mode: modeVisu,
      onReussite: () => {
        if (erreurVisu) { marquerComprise(erreurVisu.id); noterReussite(id, "labo", 0.08); }
        gagnerXP(30, "Conséquence réparée");
        majEtat();
      },
    }, { faux: erreurVisu?.faux || principale?.faux, juste: erreurVisu?.juste || principale?.juste, regle: no.regle });
    if (!actif()) { ctrlVisu?.detruire?.(); return; }
    // Visualisation pas encore prête : la règle juste en dessous suffit, pas de doublon
    if (!ctrlVisu) zoneVisu.closest(".cours-section")?.remove();
  } else {
    zoneVisu.closest(".cours-section").remove();
  }

  function majEtat() {
    const z = el.querySelector("[data-etat]");
    if (z) remplir(z, `${badgeEtat(etat(id))}${barreMaitrise(maitrise(id))}`);
  }

  // ---------------------------------------------------------------- exercices
  const zoneExos = el.querySelector("[data-exos]");
  const resultats = [];
  function exercice(i) {
    if (!exos.length) {
      remplir(zoneExos, `<div class="bloc vide-petit"><p>Les exercices de cette notion arrivent bientôt. En attendant, explore la visualisation et l'atlas des pièges.</p><a class="btn btn-secondaire" href="#/atlas">Ouvrir l'atlas</a></div>`);
      return;
    }
    const x = exos[i];
    const boite = document.createElement("div");
    boite.className = "bloc exo-boite";
    zoneExos.innerHTML = "";
    zoneExos.appendChild(boite);
    const suiteEl = document.createElement("div");
    suiteEl.className = "exo-suite";
    const deja = new Set();
    monterExercice(boite, x, {
      numero: i + 1, total: exos.length, mesErreurs: lies,
      onReponse: (r) => {
        if (r.erreur && !deja.has(r.erreur)) { deja.add(r.erreur); noterErreur(r.erreur, "exercice", { notionId: x.notion }); }
        if (r.provisoire) { majEtat(); return; }
        resultats[i] = r;
        if (r.ok) {
          noterReussite(x.notion, "exercice", r.premiere ? (x.piege ? 0.15 : 0.1) : 0.04);
          gagnerXP(r.premiere ? (x.piege ? 15 : 10) : 5, x.piege ? "Piège déjoué" : "Exercice juste");
        } else if (!r.erreur) noterReussite(x.notion, "exercice", -0.06);
        majEtat();
        boite.appendChild(suiteEl);
        remplir(suiteEl, `<button type="button" class="btn btn-primaire" data-suite>${i + 1 < exos.length ? "Exercice suivant" : "Voir mon bilan"}</button>`);
        const b = suiteEl.querySelector("[data-suite]");
        b.addEventListener("click", () => (i + 1 < exos.length ? exercice(i + 1) : bilan()));
        b.focus({ preventScroll: true });
      },
    });
  }

  function bilan() {
    const justes = resultats.filter((r) => r?.ok && r.premiere).length;
    const reussi = justes >= Math.min(2, exos.length);
    if (reussi) { consoliderNotion(id, 0.8); gagnerXP(50, "Notion réparée"); }
    majEtat();
    const ensuite = etapeApres(id);
    remplir(zoneExos, `
      <section class="bloc bloc-fort bilan ${reussi ? "bilan-reussi" : ""}" aria-live="polite">
        ${reussi ? `<span class="autocollant autocollant-grand autocollant-tampon">Notion réparée</span>` : ""}
        <h3 class="bilan-titre">${reussi ? `${esc(no.titre)} est maintenant solide.` : "Pas encore solide, mais tu avances."}</h3>
        <p>${pluriel(justes, "exercice réussi", "exercices réussis")} du premier coup sur ${exos.length}.${reussi ? " Les notions qui en dépendent remontent aussi un peu sur ta carte." : " Refais les exercices ou regarde la visualisation encore une fois : l'idée va se fixer."}</p>
        <div class="bilan-etat">${badgeEtat(etat(id))}${barreMaitrise(maitrise(id))}</div>
        ${ensuite ? `<div class="prochaine-etape"><p class="sur-titre">Prochaine étape de ton parcours</p><p class="prochaine-etape-titre"><b>${esc(notion(ensuite.notion).titre)}</b><span class="niveau-tag">${esc(notion(ensuite.notion).niveau)}</span>${badgeEtat(ensuite.etat)}</p></div>` : `<p class="petit">Ton parcours ne contient plus de notion à réparer. Bravo.</p>`}
        <div class="actions">
          ${ensuite ? `<a class="btn btn-primaire" href="#/notion/${esc(ensuite.notion)}">Continuer : ${esc(notion(ensuite.notion).titre)}</a>` : ""}
          ${!reussi ? `<button type="button" class="btn btn-secondaire" data-refaire>Refaire les exercices</button>` : ""}
          <a class="btn btn-secondaire" href="#/carte?n=${esc(id)}">Voir ma carte</a>
        </div>
      </section>`);
    zoneExos.querySelector("[data-refaire]")?.addEventListener("click", () => { resultats.length = 0; exercice(0); });
    zoneExos.querySelector(".bilan")?.scrollIntoView({ block: "nearest" });
  }

  exercice(0);
  return () => ctrlVisu?.detruire?.();
}
