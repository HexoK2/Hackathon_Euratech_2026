// Programme du S1 : les chapitres de tes deux cours, ce que tu maîtrises dans chacun, et « prêt à X % » par matière.
import { notion } from "../moteur/racine.js";
import { etat, maitrise } from "../moteur/profil.js";
import { preparation, avancementChapitre, derniersExamens } from "../moteur/revision.js";
import { PROGRAMME } from "../donnees/programme.js";
import { esc, titrer, remplir, ICONES, badgeEtat } from "./ui.js";

const note = (n) => String(Math.round(n * 4) / 4).replace(".", ",");

export async function vue(el) {
  titrer("Programme");
  remplir(el, `
    <header class="entete">
      <span class="etiquette">L1 MIASHS · Semestre 1</span>
      <h1 class="titre">Ton programme de partiels</h1>
      <p class="chapo">Les chapitres de tes cours d'Analyse 1 et d'Algèbre 1, et ce que tu maîtrises vraiment dans chacun. Une notion devient solide quand tu as réussi ses exercices plusieurs fois, pas quand tu as lu le cours.</p>
    </header>
    <div class="prog-outils"><a class="bloc" href="#/demonstrations"><b>Démonstrations types</b><span class="petit">Les preuves qui tombent à chaque partiel, rédigées comme une copie à 20.</span></a><a class="bloc" href="#/info"><b>Informatique (essai)</b><span class="petit">Python : prédis ce qu'affiche un programme, mini-partiel sur 20.</span></a></div>
    ${PROGRAMME.map((m) => {
      const pr = preparation(m.id);
      const ex = derniersExamens(m.id, 1)[0];
      return `
      <section class="prog-matiere">
        <div class="bloc bloc-fort prog-tete">
          <div class="jauge-pret" style="--p100:${pr.pct}" role="img" aria-label="Prêt à ${pr.pct} pour cent"><b>${pr.pct} %</b><span>prêt</span></div>
          <div class="prog-tete-texte">
            <h2 class="prog-titre">${esc(m.titre)}</h2>
            <p class="prog-message">${esc(pr.message)}</p>
            <p class="petit">Programme couvert à ${pr.couverture} %${ex ? ` · dernier examen blanc : ${note(ex.note)}/20` : " · pas encore d'examen blanc"}</p>
          </div>
          <div class="actions prog-actions">
            <a class="btn btn-primaire" href="#/revision?matiere=${m.id}">${ICONES.reviser}Réviser</a>
            <a class="btn btn-secondaire" href="#/examens?epreuve=${m.id}">${ICONES.examens}Examen blanc</a>
          </div>
        </div>
        <ol class="prog-chapitres">
          ${m.chapitres.map((c, k) => {
            const a = avancementChapitre(c.id);
            const pct = Math.round(a.couverture * 100);
            return `<li class="bloc prog-chap">
              <div class="prog-chap-tete">
                <span class="prog-chap-num">${k + 1}</span>
                <div class="prog-chap-texte"><h3>${esc(c.titre)}</h3><p class="petit">${esc(c.detail)}</p></div>
                <div class="prog-chap-pct"><b>${pct} %</b><span class="mini-piste" aria-hidden="true"><span style="width:${pct}%"></span></span></div>
              </div>
              <ul class="prog-notions">${c.notions.map((id) => `<li><a class="puce-notion etat-bord-${etat(id)}" href="#/notion/${id}" title="${esc(notion(id).titre)}">${esc(notion(id).titre)}<span class="niveau-tag">${esc(notion(id).niveau)}</span></a></li>`).join("")}</ul>
              <div class="prog-chap-pied">
                <span class="petit">${a.etats.solide}/${a.total} solides${a.etats.trou ? ` · ${a.etats.trou} à réparer` : ""}${a.etats.inconnue ? ` · ${a.etats.inconnue} pas encore testées` : ""}</span>
                <a class="btn btn-secondaire btn-petit" href="#/revision?chapitre=${c.id}">Tester ce chapitre</a>
              </div>
            </li>`;
          }).join("")}
        </ol>
      </section>`;
    }).join("")}
    <p class="petit rangee">Hors programme du S1 (mais dans Racine) : développements limités, intégration par parties, équations différentielles, systèmes linéaires. Les notions de lycée restent accessibles depuis ta carte.</p>`);
}
