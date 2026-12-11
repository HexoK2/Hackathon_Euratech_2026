// Atlas : toutes les idées fausses, groupées par niveau et notion, avec recherche et fréquence.
import { ERREURS, NIVEAUX, notion, rangNiveau } from "../moteur/racine.js";
import { vueCombien, erreursVues } from "../moteur/profil.js";
import { esc, titrer, remplir, ICONES, pourcent, pluriel, rendreMaths } from "./ui.js";

const normaliser = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[$\\{}^_]/g, " ").toLowerCase();

export async function vue(el, { requete }) {
  titrer("Atlas des pièges");
  const mes = new Set(erreursVues());
  const index = ERREURS.map((e) => ({
    e,
    texte: normaliser([e.titre, e.faux, e.juste, notion(e.notion).titre, notion(e.racine).titre, e.consequence].join(" ")),
  }));
  let filtre = requete.get("q") || "", seulementMoi = requete.get("mes") === "1", tri = "niveau";

  remplir(el, `
    <header class="entete">
      <span class="etiquette">Atlas · ${pluriel(ERREURS.length, "idée fausse", "idées fausses")}</span>
      <h1 class="titre">Atlas des pièges</h1>
      <p class="chapo">Toutes les idées fausses qu'on croise de la Seconde à la L1, avec la part des étudiants de L1 qui tombent dedans. Pour chacune, le labo te montre ce qu'elle provoque.</p>
    </header>
    <div class="atlas-outils">
      <label class="recherche">
        <span class="masque">Chercher un piège</span>
        ${ICONES.recherche}
        <input type="search" placeholder="Chercher : fraction, dérivée, ln, signe..." value="${esc(filtre)}" data-q>
      </label>
      <div class="segmente" role="group" aria-label="Filtrer">
        <button type="button" data-moi="0" aria-pressed="${!seulementMoi}">Toutes</button>
        <button type="button" data-moi="1" aria-pressed="${seulementMoi}">Mes pièges${mes.size ? ` (${mes.size})` : ""}</button>
      </div>
      <div class="segmente" role="group" aria-label="Trier">
        <button type="button" data-tri="niveau" aria-pressed="true">Par niveau</button>
        <button type="button" data-tri="frequence" aria-pressed="false">Les plus fréquentes</button>
      </div>
    </div>
    <p class="atlas-compte" aria-live="polite" data-compte></p>
    <div class="atlas-liste" data-liste></div>`);

  const liste = el.querySelector("[data-liste]");
  const compte = el.querySelector("[data-compte]");

  const item = (e) => {
    const v = vueCombien(e.id);
    const f = typeof e.frequence === "number" ? e.frequence : null;
    const r = notion(e.racine || e.notion);
    return `<article class="bloc atlas-item${v ? " atlas-item-moi" : ""}">
      <div class="atlas-item-tete">
        <h4>${esc(e.titre)}</h4>
        ${v ? `<span class="autocollant autocollant-petit">Tu es tombé dedans</span>` : ""}
      </div>
      <div class="atlas-formules">
        <span class="formule formule-faux formule-inline"><span class="masque">Faux : </span>${esc(e.faux)}</span>
        <span class="formule formule-juste formule-inline"><span class="masque">Juste : </span>${esc(e.juste)}</span>
      </div>
      ${f != null ? `<div class="frequence"><span class="frequence-piste"><span style="width:${Math.round(f * 100)}%"></span></span><span class="frequence-val">${pourcent(f)} des L1</span></div>` : ""}
      <div class="atlas-pied">
        <span class="atlas-racine">Vraie racine : <a href="#/notion/${esc(r.id)}">${esc(r.titre)}</a> <span class="niveau-tag">${esc(r.niveau)}</span></span>
        <a class="btn btn-secondaire btn-petit" href="#/labo/${esc(e.id)}">${ICONES.labo}Voir la conséquence</a>
      </div>
    </article>`;
  };

  function dessiner() {
    const q = normaliser(filtre).trim();
    const mots = q.split(/\s+/).filter(Boolean);
    const res = index.filter(({ e, texte }) => (!seulementMoi || mes.has(e.id)) && mots.every((m) => texte.includes(m))).map((x) => x.e);
    compte.textContent = res.length === ERREURS.length ? `${pluriel(res.length, "piège", "pièges")}` : `${pluriel(res.length, "piège trouvé", "pièges trouvés")} sur ${ERREURS.length}`;
    if (!res.length) {
      remplir(liste, `<div class="bloc vide-petit"><p>${seulementMoi && !mes.size ? "Tu n'es tombé dans aucun piège pour l'instant. Fais le diagnostic pour le savoir." : "Aucun piège ne correspond à ta recherche."}</p>${seulementMoi && !mes.size ? `<a class="btn btn-primaire" href="#/diagnostic">Faire le diagnostic</a>` : ""}</div>`);
      return;
    }
    if (tri === "frequence") {
      const tries = [...res].sort((a, b) => (b.frequence || 0) - (a.frequence || 0));
      remplir(liste, `<div class="atlas-grille">${tries.map(item).join("")}</div>`);
      return;
    }
    const parNiveau = new Map();
    for (const e of res) {
      const niv = notion(e.notion).niveau || "Autres";
      if (!parNiveau.has(niv)) parNiveau.set(niv, new Map());
      const m = parNiveau.get(niv);
      if (!m.has(e.notion)) m.set(e.notion, []);
      m.get(e.notion).push(e);
    }
    const niveaux = [...parNiveau.keys()].sort((a, b) => rangNiveau(a) - rangNiveau(b));
    remplir(liste, niveaux.map((niv) => `
      <section class="atlas-niveau">
        <h2 class="atlas-niveau-titre">${esc(niv)}</h2>
        ${[...parNiveau.get(niv).entries()].map(([nid, es]) => `
          <div class="atlas-notion">
            <h3 class="atlas-notion-titre"><a href="#/notion/${esc(nid)}">${esc(notion(nid).titre)}</a><span>${pluriel(es.length, "piège", "pièges")}</span></h3>
            <div class="atlas-grille">${es.sort((a, b) => (b.frequence || 0) - (a.frequence || 0)).map(item).join("")}</div>
          </div>`).join("")}
      </section>`).join(""));
  }

  const champ = el.querySelector("[data-q]");
  let minuterie = null;
  champ.addEventListener("input", () => { clearTimeout(minuterie); minuterie = setTimeout(() => { filtre = champ.value; dessiner(); }, 120); });
  el.querySelectorAll("[data-moi]").forEach((b) => b.addEventListener("click", () => {
    seulementMoi = b.dataset.moi === "1";
    el.querySelectorAll("[data-moi]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    dessiner();
  }));
  el.querySelectorAll("[data-tri]").forEach((b) => b.addEventListener("click", () => {
    tri = b.dataset.tri;
    el.querySelectorAll("[data-tri]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    dessiner();
  }));
  dessiner();
  return () => clearTimeout(minuterie);
}
