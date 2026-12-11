// Labo des conséquences : la visu en mode "erreur". L'étudiant voit ce que provoque l'idée fausse,
// la répare à la main, puis prouve qu'il a compris sur l'exercice piège.
import { notion, erreur, exercicePiege } from "../moteur/racine.js";
import { etat, maitrise, vueCombien, marquerComprise, noterReussite, noterErreur, gagnerXP, profil } from "../moteur/profil.js";
import { esc, titrer, remplir, rendreMaths, ICONES, badgeEtat, barreMaitrise, monterVisuSure, pourcent } from "./ui.js";
import { monterExercice } from "./exercice.js";

export async function vue(el, { params, coach, actif }) {
  const e = erreur(params[0]);
  if (!e) {
    titrer("Labo");
    remplir(el, `<div class="vide"><h1 class="titre">Cette idée fausse n'est pas (encore) au catalogue.</h1><p class="chapo">Parcours l'atlas pour en choisir une autre.</p><a class="btn btn-primaire" href="#/atlas">Ouvrir l'atlas</a></div>`);
    return;
  }
  titrer(`Labo : ${e.titre}`);
  const nN = notion(e.notion), nR = notion(e.racine || e.notion);
  const piege = exercicePiege(e.id);
  const vue = vueCombien(e.id);
  const mAvant = maitrise(e.notion);

  remplir(el, `
    <nav class="fil" aria-label="Fil d'Ariane"><a href="#/atlas">Atlas des pièges</a><span aria-hidden="true">/</span><span>${esc(nN.titre)}</span></nav>
    <header class="entete">
      <span class="etiquette">Labo des conséquences</span>
      <h1 class="titre">${esc(e.titre)}</h1>
      <p class="chapo">${esc(e.consequence || "")}</p>
    </header>
    <div class="labo-infos">
      ${nR.id === nN.id ? `<span class="info-puce"><span class="info-lib">Se voit et prend racine en</span><a href="#/notion/${esc(nR.id)}">${esc(nR.titre)}</a><span class="niveau-tag">${esc(nR.niveau)}</span></span>` : `
      <span class="info-puce"><span class="info-lib">Se voit en</span><a href="#/notion/${esc(e.notion)}">${esc(nN.titre)}</a></span>
      <span class="info-puce"><span class="info-lib">Vraie racine</span><a href="#/notion/${esc(nR.id)}">${esc(nR.titre)}</a><span class="niveau-tag">${esc(nR.niveau)}</span></span>`}
      ${typeof e.frequence === "number" ? `<span class="info-puce"><span class="info-lib">Fréquence</span><b>${pourcent(e.frequence)} des L1</b></span>` : ""}
      ${vue ? `<span class="autocollant autocollant-petit">Tu es tombé dedans${vue > 1 ? ` ${vue} fois` : ""}</span>` : ""}
    </div>
    <div class="labo">
      <section class="labo-faux bloc">
        <p class="lib-petit">L'idée fausse fait écrire</p>
        <div class="formule formule-faux">${esc(e.faux)}</div>
        <p class="labo-consigne">${e.visu ? "Regarde ce que ça provoque, puis répare-le toi-même dans la visualisation." : "Pas de figure pour celle-ci : cherche d'abord ce qui cloche, puis révèle la version juste."}</p>
      </section>
      <div class="zone-visu" data-visu></div>
      <section class="labo-apres" data-apres hidden></section>
    </div>`);

  coach.installer({ erreur: e.id, notion: e.notion });

  const apres = el.querySelector("[data-apres]");
  let deja = false;
  function reussite(viaVisu) {
    if (deja) return;
    deja = true;
    if (viaVisu) {
      marquerComprise(e.id);
      noterReussite(e.notion, "labo", 0.12);
      gagnerXP(30, "Conséquence réparée");
    }
    apres.hidden = false;
    remplir(apres, `
      <div class="bloc bloc-fort labo-repare">
        ${viaVisu ? `<span class="autocollant autocollant-tampon">Réparé · +30 XP</span>` : ""}
        <h2 class="labo-repare-titre">${viaVisu ? "Tu l'as réparé à la main." : "Voici la version juste."}</h2>
        <div class="duo">
          <div class="formule formule-faux"><span class="formule-lib">Faux</span><div>${esc(e.faux)}</div></div>
          <div class="formule formule-juste"><span class="formule-lib">Juste</span><div>${esc(e.juste)}</div></div>
        </div>
        ${e.pourquoi ? `<p>${esc(e.pourquoi)}</p>` : ""}
        ${e.pourquoi_racine ? `<p class="petit"><b>Pourquoi la racine est ${esc(nR.titre)} :</b> ${esc(e.pourquoi_racine)}</p>` : ""}
        <div class="labo-maitrise"><span class="lib-petit">${esc(nN.titre)}</span>${badgeEtat(etat(e.notion))}${barreMaitrise(maitrise(e.notion))}${viaVisu && maitrise(e.notion) > (mAvant ?? 0) ? `<span class="hausse">en hausse</span>` : ""}</div>
      </div>
      ${piege ? `<div class="labo-piege"><h2 class="titre-section">Prouve-le sur le piège</h2><p class="chapo-petit">Cet exercice est construit exprès pour faire retomber dans cette idée fausse.</p><div class="bloc exo-boite" data-piege></div></div>` : ""}
      <div class="actions" data-suite>
        <a class="btn btn-primaire" href="#/notion/${esc(nR.id)}">${ICONES.cours}Réparer la racine : ${esc(nR.titre)}</a>
        ${profil().diagnostic ? `<a class="btn btn-secondaire" href="#/resultat">Retour au résultat</a>` : `<a class="btn btn-secondaire" href="#/atlas">Retour à l'atlas</a>`}
      </div>`);
    if (piege) {
      monterExercice(apres.querySelector("[data-piege]"), piege, {
        etiquette: "Piège", mesErreurs: [e.id],
        onReponse: (r) => {
          if (r.erreur && r.provisoire) noterErreur(r.erreur, "exercice", { notionId: piege.notion });
          if (r.provisoire) return;
          if (r.ok) { noterReussite(piege.notion, "exercice", r.premiere ? 0.15 : 0.05); gagnerXP(r.premiere ? 15 : 5, "Piège déjoué"); }
        },
      });
    }
    if (viaVisu) apres.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const zone = el.querySelector("[data-visu]");
  let ctrl = null;
  if (e.visu) {
    ctrl = await monterVisuSure(zone, e.visu, { mode: "erreur", onReussite: () => reussite(true) }, { faux: e.faux, juste: e.juste, texte: e.consequence });
    if (!actif()) { ctrl?.detruire?.(); return; }
  }
  if (!ctrl) {
    // Pas de visualisation (ou pas encore prête) : on ne dévoile pas la version juste d'office
    zone.remove();
    const consigne = el.querySelector(".labo-consigne");
    if (consigne) consigne.textContent = "Cherche d'abord ce qui cloche, puis révèle la version juste.";
    const b = document.createElement("div");
    b.className = "labo-sans-visu";
    const q = Array.isArray(e.indices) ? e.indices[0] : "";
    b.innerHTML = `${q ? `<div class="labo-question"><span class="lib-petit">Avant de regarder</span><p>${esc(q)}</p></div>` : ""}
      <div class="actions"><button type="button" class="btn btn-primaire" data-reveler>Voir la version juste</button><span class="petit">Ou demande au coach, il ne te donnera pas la réponse.</span></div>`;
    rendreMaths(b);
    el.querySelector(".labo-faux").appendChild(b);
    b.querySelector("[data-reveler]").addEventListener("click", () => { b.remove(); reussite(false); });
  }
  return () => ctrl?.detruire?.();
}
