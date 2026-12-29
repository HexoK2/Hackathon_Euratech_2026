// Démonstrations types : la copie parfaite, ligne par ligne, avec dans la marge ce que le correcteur regarde.
import { DEMONSTRATIONS, demonstration } from "../donnees/demonstrations.js";
import { ATELIERS } from "../donnees/ateliers.js";
import { PROGRAMME, CHAPITRE } from "../donnees/programme.js";
import { notion } from "../moteur/racine.js";
import { esc, titrer, remplir, ICONES } from "./ui.js";

export async function vue(el, { params }) {
  const id = params[0];
  if (id) return detail(el, id);
  titrer("Démonstrations types");
  remplir(el, `
    <header class="entete">
      <span class="etiquette">Rédaction · ce que le correcteur attend</span>
      <h1 class="titre">Démonstrations types</h1>
      <p class="chapo">Les preuves qui reviennent à chaque partiel, rédigées comme sur une copie qui a tous les points. Dans la marge : ce que le correcteur vérifie à chaque ligne. Lis-en une, cache-la, puis réécris-la sur ta feuille.</p>
    </header>
    ${PROGRAMME.map((m) => {
      const ds = DEMONSTRATIONS.filter((d) => m.chapitres.some((c) => c.id === d.chapitre));
      return ds.length ? `<section class="rangee">
        <h2 class="titre-section">${esc(m.titre)}</h2>
        <ul class="demo-liste">${ds.map((d) => `<li><a class="bloc demo-carte" href="#/demonstrations/${d.id}">
          <span class="demo-chap">${esc(CHAPITRE.get(d.chapitre).titre)}</span>
          <b>${esc(d.titre)}</b>
          <span class="petit">${esc(d.quand)}</span>
        </a></li>`).join("")}</ul>
      </section>` : "";
    }).join("")}`);
}

function detail(el, id) {
  const d = demonstration(id);
  if (!d) { remplir(el, `<div class="vide"><h1 class="titre">Démonstration introuvable.</h1><a class="btn btn-primaire" href="#/demonstrations">Toutes les démonstrations</a></div>`); return; }
  titrer(d.titre);
  const i = DEMONSTRATIONS.indexOf(d), suiv = DEMONSTRATIONS[i + 1];
  let cache = false;
  const dessiner = () => remplir(el, `
    <header class="entete">
      <a class="lien-retour" href="#/demonstrations">${ICONES.retour}Démonstrations types</a>
      <span class="etiquette">${esc(CHAPITRE.get(d.chapitre).titre)}</span>
      <h1 class="titre">${esc(d.titre)}</h1>
      <p class="chapo">Quand l'utiliser : ${esc(d.quand)}</p>
    </header>
    <section class="bloc bloc-fort demo-enonce"><p class="sur-titre">Énoncé</p><div>${esc(d.enonce)}</div></section>
    <section class="demo-redac rangee" aria-label="Copie rédigée">
      <div class="demo-redac-tete"><p class="sur-titre">La copie qui a tous les points</p><button type="button" class="btn btn-secondaire btn-petit" data-cacher>${cache ? "Montrer la rédaction" : "Cacher pour m'entraîner"}</button></div>
      ${cache ? `<div class="bloc demo-cachee"><p>Rédige la preuve sur ta feuille, puis réaffiche la copie et compare ligne par ligne, avec les remarques de la marge.</p></div>` : `<ol class="demo-lignes">${d.lignes.map((l) => `<li><div class="demo-texte">${esc(l.t)}</div>${l.note ? `<aside class="demo-note">${esc(l.note)}</aside>` : "<span></span>"}</li>`).join("")}</ol>`}
    </section>
    ${d.attention?.length ? `<section class="bloc demo-attention rangee"><p class="sur-titre">Là où on perd des points</p><ul>${d.attention.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></section>` : ""}
    <section class="rangee"><p class="petit">Notions : ${d.notions.map((n) => `<a href="#/notion/${n}">${esc(notion(n).titre)}</a>`).join(" · ")}</p></section>
    <div class="actions rangee">${ATELIERS.find((a) => a.demo === d.id) ? `<a class="btn btn-primaire" href="#/ateliers/${ATELIERS.find((a) => a.demo === d.id).id}">${ICONES.demonstrations}T'entraîner sur une autre</a>` : ""}${suiv ? `<a class="btn btn-secondaire" href="#/demonstrations/${suiv.id}">Suivante : ${esc(suiv.titre)}</a>` : ""}</div>`);
  const brancher = () => el.querySelector("[data-cacher]")?.addEventListener("click", () => { cache = !cache; dessiner(); brancher(); });
  dessiner(); brancher();
}
