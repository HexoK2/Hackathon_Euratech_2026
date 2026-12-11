// Diagnostic : choisir entre le test express et le scan d'une copie.
import { TEST_EXPRESS } from "../moteur/racine.js";
import { testEnCours, profil } from "../moteur/profil.js";
import { esc, titrer, remplir, ICONES, pluriel } from "./ui.js";

export async function vue(el) {
  titrer("Diagnostic");
  const t = testEnCours();
  const n = TEST_EXPRESS.length;
  const enCours = t && t.index > 0 && t.index < n;
  const dejaFait = !!profil().diagnostic;
  remplir(el, `
    <header class="entete">
      <span class="etiquette">Diagnostic à la racine</span>
      <h1 class="titre">Trouve tes vraies racines.</h1>
      <p class="chapo">Deux façons de commencer. Dans les deux cas, chaque erreur est reliée à une idée fausse, puis on remonte les prérequis jusqu'à la notion qui manque vraiment.</p>
    </header>
    <div class="grille-2 choix-diag">
      <article class="bloc bloc-fort option">
        <span class="option-ico option-ico-violet">${ICONES.test}</span>
        <h2>Test express</h2>
        <p class="option-meta">${pluriel(n, "question", "questions")} · 10 minutes · du lycée vers la L1</p>
        <p>Une question à la fois. Pas de correction pendant le test : on regarde où tu tombes, pas si tu as bon. Si tu ne sais pas, dis-le, ça compte aussi.</p>
        <div class="actions">
          <a class="btn btn-primaire btn-large" href="#/test">${enCours ? `Reprendre le test (question ${t.index + 1} sur ${n})` : dejaFait ? "Refaire le test express" : "Commencer le test"}</a>
        </div>
      </article>
      <article class="bloc option">
        <span class="option-ico option-ico-jaune">${ICONES.scan}</span>
        <h2>Scanner une copie</h2>
        <p class="option-meta">Une photo · ton DS, ton DM ou ton brouillon</p>
        <p>On lit ta copie ligne par ligne et on surligne celles qui coincent, sans te donner la réponse. Pas de copie sous la main ? Deux copies de démo t'attendent.</p>
        <div class="actions">
          <a class="btn btn-secondaire btn-large" href="#/scan">Scanner une copie</a>
        </div>
      </article>
    </div>
    <section class="etapes" aria-label="Comment ça marche">
      ${[
        ["01", "Tu réponds ou tu scannes", "Tes réponses fausses ne sont pas des fautes : ce sont des indices."],
        ["02", "On nomme l'idée fausse", "Chaque mauvaise réponse correspond à une idée fausse connue du catalogue."],
        ["03", "On remonte à la racine", "Le graphe des prérequis mène à la notion du lycée qui cause tout."],
      ].map(([k, t, d]) => `<article class="bloc etape"><span class="etape-num">${k}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join("")}
    </section>`);
}
