// Test express : une question à la fois, pas de correction pendant le test.
import { TEST_EXPRESS, notion, erreur } from "../moteur/racine.js";
import { testEnCours, fixerTestEnCours, appliquerDiagnostic, gagnerXP } from "../moteur/profil.js";
import { esc, titrer, remplir, melanger, ICONES } from "./ui.js";

export async function vue(el, { naviguer }) {
  titrer("Test express");
  const Q = TEST_EXPRESS;
  if (!Q.length) {
    remplir(el, `<div class="vide"><h1 class="titre">Le test arrive.</h1><p class="chapo">Les questions sont en cours de rédaction.</p><a class="btn btn-primaire" href="#/scan">Scanner une copie à la place</a></div>`);
    return;
  }
  let etat = testEnCours();
  if (!etat || !etat.reponses || etat.index >= Q.length) etat = { index: 0, reponses: {}, debut: Date.now() };
  // Les questions ont pu changer depuis : on ne garde que celles qui existent
  etat.reponses = Object.fromEntries(Object.entries(etat.reponses).filter(([id]) => Q.some((q) => q.id === id)));

  function sauver() { fixerTestEnCours(etat); }

  function terminer() {
    const items = [], justes = [], lacunes = [];
    for (const q of Q) {
      const r = etat.reponses[q.id];
      if (!r || r.choix === "nsp") { lacunes.push(q.notion); continue; }
      const c = q.choix[r.choix];
      if (!c) { lacunes.push(q.notion); continue; }
      if (c.juste) justes.push(q.notion);
      else {
        const e = c.erreur ? erreur(c.erreur) : null;
        items.push({ erreur: e ? c.erreur : null, notion: e?.notion || q.notion, texte: c.texte, enonce: q.enonce, question: q.id });
      }
    }
    appliquerDiagnostic({ source: "test", items, justes, lacunes, titre: "Test express" });
    fixerTestEnCours(null);
    gagnerXP(40, "Test express terminé");
    naviguer("#/resultat");
  }

  function dessiner() {
    const i = etat.index;
    const q = Q[i];
    const r = etat.reponses[q.id];
    const ordre = melanger(q.choix.map((_, k) => k), q.id);
    const fin = i === Q.length - 1;
    const pct = Math.round((i / Q.length) * 100);
    remplir(el, `
      <div class="test">
        <header class="test-tete">
          <div class="test-tete-ligne">
            <span class="etiquette">Test express</span>
            <a class="btn-discret" href="#/diagnostic">Quitter</a>
          </div>
          <div class="progression" role="progressbar" aria-valuemin="0" aria-valuemax="${Q.length}" aria-valuenow="${i}" aria-label="Progression du test"><span style="width:${pct}%"></span></div>
          <p class="test-compteur">Question <b>${i + 1}</b> sur ${Q.length}<span class="niveau-tag">${esc(notion(q.notion).niveau || "")}</span></p>
        </header>
        <section class="bloc bloc-fort test-carte" aria-labelledby="enonce">
          <h1 class="test-enonce" id="enonce" tabindex="-1">${esc(q.enonce)}</h1>
          <div class="exo-choix" role="radiogroup" aria-labelledby="enonce">
            ${ordre.map((k, n) => `<button type="button" role="radio" class="choix${r && r.choix === k ? " choisi" : ""}" aria-checked="${r && r.choix === k ? "true" : "false"}" data-k="${k}"><span class="choix-lettre" aria-hidden="true">${"ABCDEF"[n]}</span><span class="choix-texte">${esc(q.choix[k].texte)}</span></button>`).join("")}
          </div>
          <div class="test-actions">
            ${i > 0 ? `<button type="button" class="btn btn-discret-bord" data-prec>${ICONES.retour}Précédente</button>` : "<span></span>"}
            <div class="test-actions-droite">
              <button type="button" class="btn btn-secondaire${r?.choix === "nsp" ? " choisi-nsp" : ""}" data-nsp>Je ne sais pas</button>
              <button type="button" class="btn btn-primaire" data-suiv ${r && r.choix !== "nsp" ? "" : "disabled"}>${fin ? "Voir mon résultat" : "Question suivante"}</button>
            </div>
          </div>
        </section>
        <p class="test-note">Pas de correction pendant le test : on cherche où tu tombes.<span class="masque-mobile"> Astuce : touches A, B, C, D puis Entrée.</span></p>
      </div>`);
    const boutons = [...el.querySelectorAll(".choix")];
    const suiv = el.querySelector("[data-suiv]");
    const choisir = (b) => {
      etat.reponses[q.id] = { choix: Number(b.dataset.k) };
      boutons.forEach((o) => { o.classList.toggle("choisi", o === b); o.setAttribute("aria-checked", o === b ? "true" : "false"); });
      el.querySelector("[data-nsp]").classList.remove("choisi-nsp");
      suiv.disabled = false;
      sauver();
    };
    boutons.forEach((b) => b.addEventListener("click", () => choisir(b)));
    const avancer = () => {
      if (fin) terminer();
      else { etat.index++; sauver(); dessiner(); el.querySelector(".test-enonce")?.focus?.(); }
    };
    suiv.addEventListener("click", avancer);
    el.querySelector("[data-nsp]").addEventListener("click", () => {
      etat.reponses[q.id] = { choix: "nsp" };
      sauver();
      avancer();
    });
    el.querySelector("[data-prec]")?.addEventListener("click", () => { etat.index--; sauver(); dessiner(); });
    clavier = (ev) => {
      if (ev.target.closest?.("input, textarea")) return;
      const k = "abcdef".indexOf(ev.key.toLowerCase());
      if (k >= 0 && k < boutons.length && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); choisir(boutons[k]); boutons[k].focus(); }
      else if (ev.key === "Enter" && !suiv.disabled && (!ev.target.closest?.("button, a") || ev.target.closest?.(".choix"))) { ev.preventDefault(); avancer(); }
    };
  }

  let clavier = () => {};
  const ecoute = (ev) => clavier(ev);
  document.addEventListener("keydown", ecoute);
  sauver();
  dessiner();
  return () => document.removeEventListener("keydown", ecoute);
}
