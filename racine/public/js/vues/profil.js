// Profil et paramètres : XP, niveau, série, notions réparées, profil de démo, réinitialisation.
import { NOM } from "../config.js";
import { NOTIONS, notion, erreur } from "../moteur/racine.js";
import { profil, niveauXP, serie, compterEtats, erreursVues, recurrentes, chargerDemo, reinitialiser, NIVEAUX_XP, etat } from "../moteur/profil.js";
import { assurerPlan } from "../moteur/partiel.js";
import { trophees } from "../moteur/revision.js";
import { esc, titrer, remplir, ICONES, pluriel, badgeEtat } from "./ui.js";

export async function vue(el, { naviguer }) {
  titrer("Profil");
  const p = profil();
  const niv = niveauXP(p.xp);
  const s = serie();
  const c = compterEtats();
  const reparees = p.reparees.filter((id) => NOTIONS.some((n) => n.id === id));
  const vues = erreursVues().filter((id) => erreur(id));
  const rec = recurrentes();
  remplir(el, `
    <header class="entete">
      <span class="etiquette">${p.demo ? "Profil de démo" : "Ton profil"}</span>
      <h1 class="titre">Niveau ${niv.rang} · ${esc(niv.nom)}</h1>
      <p class="chapo">Ton profil reste sur cet appareil. Rien n'est envoyé sans toi.</p>
    </header>
    <div class="profil-grille">
      <section class="bloc bloc-fort profil-xp">
        <span class="autocollant autocollant-grand">${p.xp} XP</span>
        <div class="profil-xp-corps">
          <span class="niveau-piste niveau-piste-grande"><span style="width:${Math.round(niv.progression * 100)}%"></span></span>
          <p>${niv.max ? `Encore <b>${niv.reste} XP</b> avant le niveau ${niv.rang + 1}, ${esc(niv.suivant)}.` : "Tu as atteint le niveau maximal."}</p>
          <ol class="paliers">${NIVEAUX_XP.map((n, i) => `<li class="${i + 1 <= niv.rang ? "atteint" : ""}${i + 1 === niv.rang ? " actuel" : ""}"><b>${esc(n.nom)}</b><span>${n.min} XP</span></li>`).join("")}</ol>
        </div>
      </section>
      <section class="bloc profil-stat"><span class="stat-ico">${ICONES.serie}</span><p class="stat-val">${pluriel(s, "jour", "jours")}</p><p class="stat-lib">de série</p></section>
      <section class="bloc profil-stat"><span class="stat-ico">${ICONES.coche}</span><p class="stat-val">${pluriel(reparees.length, "notion", "notions")}</p><p class="stat-lib">réparée${reparees.length > 1 ? "s" : ""}</p></section>
      <section class="bloc profil-stat"><span class="stat-ico">${ICONES.carte}</span><p class="stat-val">${c.solide} / ${NOTIONS.length}</p><p class="stat-lib">notions solides</p></section>
    </div>
    <div class="grille-2 rangee">
      <section class="bloc">
        <h2 class="bloc-titre">Notions réparées</h2>
        ${reparees.length ? `<ul class="liste-notions">${reparees.map((id) => `<li><a href="#/notion/${esc(id)}"><span class="pastille-etat etat-${etat(id)}" aria-hidden="true"></span>${esc(notion(id).titre)}</a><span class="niveau-tag">${esc(notion(id).niveau)}</span></li>`).join("")}</ul>` : `<p class="petit">Aucune pour l'instant. Termine un cours sur-mesure pour en réparer une.</p>`}
      </section>
      <section class="bloc">
        <h2 class="bloc-titre">Tes idées fausses</h2>
        ${vues.length ? `<ul class="liste-notions">${vues.slice(0, 8).map((id) => `<li><a href="#/labo/${esc(id)}">${esc(erreur(id).titre)}</a><span class="niveau-tag">${rec.includes(id) ? "récurrente" : "vue 1 fois"}</span></li>`).join("")}</ul>${vues.length > 8 ? `<a class="lien" href="#/atlas?mes=1">Toutes (${vues.length})</a>` : ""}` : `<p class="petit">Aucune détectée. Le diagnostic express les trouve en dix minutes.</p>`}
      </section>
    </div>
    <section class="bloc rangee">
      <h2 class="bloc-titre">Trophées</h2>
      <ul class="trophees">${trophees().map((t) => `<li class="${t.ok ? "oui" : "non"}"><b>${esc(t.nom)}</b><span>${esc(t.detail)}</span></li>`).join("")}</ul>
    </section>
    <section class="bloc parametres rangee">
      <h2 class="bloc-titre">Paramètres</h2>
      <div class="parametre">
        <div><p class="parametre-titre">Charger le profil de démo</p><p class="petit">Un étudiant de L1 réaliste : diagnostic fait, deux racines, un partiel dans 12 jours. Remplace ton profil actuel.</p></div>
        <button type="button" class="btn btn-secondaire" data-demo>Charger la démo</button>
      </div>
      <div class="parametre">
        <div><p class="parametre-titre">Réinitialiser</p><p class="petit">Efface ta carte, ton XP et ton plan sur cet appareil.</p></div>
        <button type="button" class="btn btn-secondaire btn-danger" data-reset>Tout effacer</button>
      </div>
      <div class="parametre">
        <div><p class="parametre-titre">Côté enseignant</p><p class="petit">La vue promo, sur des données simulées.</p></div>
        <a class="btn btn-secondaire" href="#/promo">${ICONES.promo}Ma promo</a>
      </div>
    </section>
    <p class="pied">${esc(NOM)} · prototype de démonstration</p>`);

  el.querySelector("[data-demo]").addEventListener("click", () => {
    chargerDemo();
    assurerPlan();
    naviguer("#/");
  });
  el.querySelector("[data-reset]").addEventListener("click", (ev) => {
    const b = ev.currentTarget;
    if (b.dataset.confirme) {
      reinitialiser();
      naviguer("#/");
      return;
    }
    b.dataset.confirme = "1";
    b.textContent = "Confirmer l'effacement";
    b.classList.add("btn-danger-actif");
    setTimeout(() => { if (b.isConnected) { delete b.dataset.confirme; b.textContent = "Tout effacer"; b.classList.remove("btn-danger-actif"); } }, 4000);
  });
}
