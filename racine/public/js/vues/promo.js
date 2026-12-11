// Promo : vue enseignant sur une promo SIMULÉE (clairement marquée). Anonyme.
import { PROMO } from "../donnees/promo.js";
import { NIVEAUX, notion, erreur, rangNiveau } from "../moteur/racine.js";
import { esc, titrer, remplir, ICONES, pourcent, pluriel } from "./ui.js";

const virgule = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toString().replace(".", ",");

export async function vue(el) {
  titrer("Ma promo");
  const P = PROMO;
  const s = P.stats;
  const top = P.topPieges.filter((t) => erreur(t.id));
  const max = Math.max(0.01, ...top.map((t) => t.part));
  const aRefaire = P.aRefaire.slice(0, 3);
  const chaleur = [...P.chaleur].sort((a, b) => rangNiveau(a.niveau) - rangNiveau(b.niveau) || b.trou - a.trou);
  const niveaux = NIVEAUX.filter((n) => chaleur.some((c) => c.niveau === n));

  remplir(el, `
    <div class="bandeau-simule" role="note">
      <span class="bandeau-simule-tag">Données simulées pour la démo</span>
      <span>Promo fictive de ${P.effectif} étudiants de L1, générée à partir des fréquences du catalogue. Aucune donnée réelle, aucun nom.</span>
    </div>
    <header class="entete">
      <span class="etiquette">Côté enseignant · L1 maths</span>
      <h1 class="titre">Ta promo, en un coup d'œil.</h1>
      <p class="chapo">Les pièges où tombent tes étudiants, les trous qu'ils traînent depuis le lycée, et ce qui mérite une séance de TD cette semaine.</p>
    </header>

    <section class="chiffres" aria-label="Chiffres clés (simulés)">
      <div class="bloc chiffre"><p class="chiffre-val">${P.effectif}</p><p class="chiffre-lib">étudiants dans la promo</p></div>
      <div class="bloc chiffre"><p class="chiffre-val">${pourcent(s.partDiagnostic)}</p><p class="chiffre-lib">ont fait le diagnostic express</p></div>
      <div class="bloc chiffre"><p class="chiffre-val">${pourcent(s.partCauseAncienne)}</p><p class="chiffre-lib">des erreurs de Terminale et de L1 ont leur vraie cause plus bas</p></div>
      <div class="bloc chiffre"><p class="chiffre-val">${virgule(s.moyennePieges / Math.max(1, s.moyenneRacines))}</p><p class="chiffre-lib">idées fausses expliquées en moyenne par une seule vraie cause</p></div>
    </section>

    <section class="promo-section" aria-labelledby="td">
      <h2 class="titre-section" id="td">À refaire en TD cette semaine</h2>
      <p class="chapo-petit">Les racines qui expliquent le plus d'erreurs : somme des fréquences des idées fausses qu'elles provoquent.</p>
      <ol class="td-liste">
        ${aRefaire.map((r, i) => {
          const n = notion(r.racine);
          return `<li class="bloc ${i === 0 ? "bloc-fort" : ""} td-item">
            <span class="td-rang">${i + 1}</span>
            <div class="td-corps">
              <h3>${esc(n.titre)} <span class="niveau-tag">${esc(n.niveau)}</span></h3>
              <p class="td-meta">Cause de ${pluriel(r.erreurs.length, "idée fausse", "idées fausses")} du catalogue · trou chez ${pourcent(r.partTrou)} de la promo</p>
              <ul class="td-erreurs">${r.erreurs.slice(0, 3).map((id) => erreur(id) ? `<li><span>${esc(erreur(id).titre)}</span><b>${pourcent(erreur(id).frequence || 0)}</b></li>` : "").join("")}</ul>
            </div>
            <a class="btn btn-secondaire btn-petit" href="#/notion/${esc(r.racine)}">Voir le cours</a>
          </li>`;
        }).join("")}
      </ol>
    </section>

    <section class="promo-section bloc" aria-labelledby="top">
      <div class="bloc-tete"><h2 id="top">Top 10 des pièges</h2><span class="petit">Part de la promo qui tombe dedans · simulé</span></div>
      ${top[0] ? `<p class="promo-phrase"><b>${pourcent(top[0].part)} de ta promo</b> tombe dans le piège « ${esc(erreur(top[0].id).titre)} ». C'est ${Math.round(top[0].part * P.effectif)} étudiants sur ${P.effectif}.</p>` : ""}
      <ol class="barres">
        ${top.map((t, i) => `<li>
          <a class="barre-ligne" href="#/labo/${esc(t.id)}" title="${esc(erreur(t.id).titre)} : ${pourcent(t.part)} de la promo (${Math.round(t.part * P.effectif)} étudiants)">
            <span class="barre-rang">${i + 1}</span>
            <span class="barre-lib">${esc(erreur(t.id).titre)}<small>${esc(notion(erreur(t.id).notion).titre)}</small></span>
            <span class="barre-piste"><span class="barre-jauge" style="width:${(t.part / max) * 100}%"></span></span>
            <span class="barre-val">${pourcent(t.part)}</span>
          </a></li>`).join("")}
      </ol>
    </section>

    <section class="promo-section bloc" aria-labelledby="chaleur">
      <div class="bloc-tete"><h2 id="chaleur">Carte de chaleur des notions</h2><span class="petit">Simulé</span></div>
      <ul class="legende-etats legende-compacte" aria-label="Légende">
        <li class="legende-trou"><i aria-hidden="true"></i>Trou</li>
        <li class="legende-fragile"><i aria-hidden="true"></i>Fragile</li>
        <li class="legende-solide"><i aria-hidden="true"></i>Solide</li>
      </ul>
      <div class="chaleur">
        ${niveaux.map((niv) => `
          <div class="chaleur-niveau">
            <h3>${esc(niv)}</h3>
            ${chaleur.filter((c) => c.niveau === niv).map((c) => `
              <div class="chaleur-ligne" title="${esc(notion(c.notion).titre)} : trou ${pourcent(c.trou)}, fragile ${pourcent(c.fragile)}, solide ${pourcent(c.solide)}">
                <span class="chaleur-lib">${esc(notion(c.notion).titre)}</span>
                <span class="chaleur-barre" aria-hidden="true">
                  ${c.trou > 0 ? `<span class="seg seg-trou" style="flex-grow:${c.trou}"></span>` : ""}${c.fragile > 0 ? `<span class="seg seg-fragile" style="flex-grow:${c.fragile}"></span>` : ""}${c.solide > 0 ? `<span class="seg seg-solide" style="flex-grow:${c.solide}"></span>` : ""}
                </span>
                <span class="chaleur-val">${pourcent(c.trou)}<small> trou</small></span>
              </div>`).join("")}
          </div>`).join("")}
      </div>
      <details class="details-tableau">
        <summary>Voir le tableau des chiffres</summary>
        <div class="tableau-defile"><table>
          <thead><tr><th scope="col">Notion</th><th scope="col">Niveau</th><th scope="col">Trou</th><th scope="col">Fragile</th><th scope="col">Solide</th></tr></thead>
          <tbody>${chaleur.map((c) => `<tr><th scope="row">${esc(notion(c.notion).titre)}</th><td>${esc(c.niveau)}</td><td>${pourcent(c.trou)}</td><td>${pourcent(c.fragile)}</td><td>${pourcent(c.solide)}</td></tr>`).join("")}</tbody>
        </table></div>
      </details>
    </section>

    <section class="bloc promo-comment">
      <h2>Comment c'est calculé</h2>
      <p>Chaque étudiant simulé reçoit des trous cachés sur certaines notions racines, avec une probabilité tirée de la fréquence des idées fausses qu'elles provoquent. Il tombe ensuite dans ces idées fausses à la bonne fréquence. Graine fixe : les chiffres sont les mêmes à chaque visite. Avec une vraie promo, ces chiffres viendraient des diagnostics, de façon anonyme.</p>
    </section>`);
}
