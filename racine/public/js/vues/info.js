// Essai pour l'informatique (Python) : chapitres, l'essentiel à retenir, exercices « Qu'affiche ce programme ? »
// avec l'explication de chaque mauvaise réponse, et un mini-partiel noté sur 20.
import { CHAPITRES_INFO, EXOS_INFO } from "../donnees/info.js";
import { profil, sauver, gagnerXP } from "../moteur/profil.js";
import { esc, titrer, remplir, ICONES, melanger } from "./ui.js";

const MOTS = new Set("def return if elif else for while in and or not with as import from pass break continue".split(" "));
const FONCTIONS = new Set("print range len input int float str open list append sort count strip readlines write copy".split(" "));
function colorer(code) {
  return code.split(/("[^"\n]*"|'[^'\n]*'|#[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/).map((t, i) => {
    if (i % 2 === 0) return esc(t);
    if (/^["']/.test(t)) return `<span class="py-ch">${esc(t)}</span>`;
    if (t[0] === "#") return `<span class="py-com">${esc(t)}</span>`;
    if (/^\d/.test(t)) return `<span class="py-nb">${t}</span>`;
    if (MOTS.has(t)) return `<span class="py-mot">${t}</span>`;
    if (t === "True" || t === "False" || t === "None") return `<span class="py-nb">${t}</span>`;
    if (FONCTIONS.has(t)) return `<span class="py-fn">${t}</span>`;
    return esc(t);
  }).join("");
}
const codeInline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
const resultats = () => (profil().info ||= {});
const chap = (id) => CHAPITRES_INFO.find((c) => c.id === id);

export async function vue(el, { params, naviguer }) {
  const [quoi] = params;
  if (quoi === "examen") return examen(el, { naviguer });
  if (quoi && chap(quoi)) return chapitre(el, chap(quoi));
  accueil(el);
}

function accueil(el) {
  titrer("Informatique (essai)");
  const r = resultats();
  remplir(el, `
    <header class="entete">
      <span class="etiquette">Essai · Informatique · Python</span>
      <h1 class="titre">Informatique : lire un programme comme Python</h1>
      <p class="chapo">Le piège en info, c'est de lire le code comme on aimerait qu'il marche. Ici, tu prédis ce qu'affiche chaque programme. Chaque réponse a été obtenue en exécutant vraiment le code avec Python, et chaque mauvaise réponse est expliquée.</p>
    </header>
    <section class="bloc bloc-fort info-examen-carte">
      <div><p class="sur-titre">Mini-partiel d'info</p><p>10 programmes tirés au hasard dans tout le cours, sans correction avant la fin. Note sur 20.</p></div>
      <a class="btn btn-primaire" href="#/info/examen">${ICONES.examens}Commencer</a>
    </section>
    <ol class="info-chapitres rangee">${CHAPITRES_INFO.map((c, k) => {
      const ex = EXOS_INFO.filter((x) => x.chapitre === c.id);
      const ok = ex.filter((x) => r[x.id]).length;
      return `<li><a class="bloc info-chap" href="#/info/${c.id}"><span class="prog-chap-num">${k + 1}</span><span class="info-chap-titre"><b>${esc(c.titre)}</b><small>${ok}/${ex.length} réussi${ok > 1 ? "s" : ""}</small></span><span class="mini-piste" aria-hidden="true"><span style="width:${ex.length ? (ok / ex.length) * 100 : 0}%"></span></span></a></li>`;
    }).join("")}</ol>
    <p class="petit rangee">Essai construit sur les titres des chapitres de ton cours. Envoie-moi tes TP ou annales d'info pour coller exactement au style de tes partiels.</p>`);
}

function chapitre(el, c) {
  titrer(c.titre);
  const exos = EXOS_INFO.filter((x) => x.chapitre === c.id);
  const k = CHAPITRES_INFO.indexOf(c), suiv = CHAPITRES_INFO[k + 1];
  let i = 0;
  const dessiner = () => {
    remplir(el, `
      <header class="entete">
        <a class="lien-retour" href="#/info">${ICONES.retour}Informatique</a>
        <span class="etiquette">Chapitre ${k + 1}</span>
        <h1 class="titre">${esc(c.titre)}</h1>
      </header>
      <section class="bloc regle"><p class="sur-titre">À retenir</p><ul class="info-retenir">${c.retenir.map((t) => `<li>${codeInline(t)}</li>`).join("")}</ul></section>
      <section class="rangee" data-exo></section>`);
    if (i < exos.length) exercice(el.querySelector("[data-exo]"), exos[i], { numero: i + 1, total: exos.length, suite: () => { i++; dessiner(); } });
    else remplir(el.querySelector("[data-exo]"), `<div class="bloc"><p class="sur-titre">Chapitre terminé</p><p>Refais-le dans quelques jours : on retient en se trompant, puis en réussissant plus tard.</p><div class="actions">${suiv ? `<a class="btn btn-primaire" href="#/info/${suiv.id}">Chapitre ${k + 2} : ${esc(suiv.titre)}</a>` : ""}<a class="btn btn-secondaire" href="#/info">Tous les chapitres</a></div></div>`);
  };
  dessiner();
}

function blocCode(x) {
  return `<pre class="info-code"><code>${colorer(x.code)}</code></pre>${x.entree ? `<p class="petit">L'utilisateur tape : <code>${esc(x.entree.trim())}</code> puis Entrée.</p>` : ""}`;
}

function exercice(zone, x, { numero, total, suite, examen = false, onChoix }) {
  const ordre = melanger(x.choix.map((_, j) => j), x.id);
  remplir(zone, `
    <article class="bloc exo info-exo">
      <p class="exo-num">${examen ? "Question" : "Exercice"} ${numero} sur ${total}</p>
      <p class="info-question">Qu'affiche ce programme ?</p>
      ${blocCode(x)}
      <div class="info-choix" role="group" aria-label="Réponses">${ordre.map((j) => `<button type="button" class="info-rep" data-j="${j}"><pre>${esc(x.choix[j].t)}</pre></button>`).join("")}</div>
      <div data-retour></div>
    </article>`);
  zone.querySelectorAll("[data-j]").forEach((b) => b.addEventListener("click", () => {
    const j = Number(b.dataset.j), c = x.choix[j];
    zone.querySelectorAll("[data-j]").forEach((z) => { z.disabled = true; });
    if (examen) { onChoix(!!c.juste, j); return; }
    resultats()[x.id] = !!c.juste; sauver();
    if (c.juste) gagnerXP(10, "Programme bien lu");
    b.classList.add(c.juste ? "juste" : "faux");
    if (!c.juste) zone.querySelector(`[data-j="${x.choix.findIndex((z) => z.juste)}"]`).classList.add("juste");
    remplir(zone.querySelector("[data-retour]"), `
      <div class="retour ${c.juste ? "retour-juste" : "retour-faux"}"><p class="retour-titre">${c.juste ? "Juste." : "Ce n'est pas ce qu'affiche Python."}</p></div>
      <div class="explique">
        ${c.juste ? "" : `<p class="explique-titre">Pourquoi ta réponse ne marche pas</p><p>${codeInline(c.pourquoi || "")}</p>`}
        <p class="explique-titre">Ce que fait le programme</p><p>${codeInline(x.explication)}</p>
        <p class="explique-titre">Sortie réelle (obtenue en exécutant le code)</p><pre class="info-sortie">${esc(x.choix.find((z) => z.juste).t)}</pre>
      </div>
      <div class="actions"><button type="button" class="btn btn-primaire" data-suite>${numero < total ? "Exercice suivant" : "Terminer"}</button></div>`);
    zone.querySelector("[data-suite]").addEventListener("click", suite);
  }));
}

function examen(el, { naviguer }) {
  titrer("Mini-partiel d'info");
  const sujet = melanger(EXOS_INFO.slice(), String(Date.now())).slice(0, 10);
  const reps = [];
  let i = 0;
  const dessiner = () => {
    if (i < sujet.length) {
      remplir(el, `<header class="entete"><a class="lien-retour" href="#/info">${ICONES.retour}Informatique</a><span class="etiquette">Mini-partiel · sans correction avant la fin</span><h1 class="titre">Question ${i + 1} sur ${sujet.length}</h1></header><section data-exo></section>`);
      exercice(el.querySelector("[data-exo]"), sujet[i], { numero: i + 1, total: sujet.length, examen: true, onChoix: (ok, j) => { reps.push({ ok, j }); i++; setTimeout(dessiner, 150); } });
      return;
    }
    const n = reps.filter((r) => r.ok).length, note = n * 2;
    sujet.forEach((x, k) => { resultats()[x.id] = reps[k].ok; }); sauver();
    gagnerXP(10 + n * 3, `Mini-partiel d'info : ${note}/20`);
    remplir(el, `
      <header class="entete"><a class="lien-retour" href="#/info">${ICONES.retour}Informatique</a><span class="etiquette">Mini-partiel d'info</span><h1 class="titre">${note}/20</h1><p class="chapo">${n} programme${n > 1 ? "s" : ""} bien lu${n > 1 ? "s" : ""} sur 10. Voici la correction de chaque question.</p></header>
      ${sujet.map((x, k) => { const r = reps[k], c = x.choix[r.j]; return `<section class="bloc rangee ex-corr-q ex-corr-${r.ok ? "juste" : "faux"}">
        <p class="ex-q-tete"><b>Question ${k + 1} · ${esc(chap(x.chapitre).titre)}</b><span>${r.ok ? 2 : 0} / 2</span></p>
        ${blocCode(x)}
        <p class="ex-corr-ligne"><span>Ta réponse</span><span class="${r.ok ? "" : "faux-texte"}"><code>${esc(c.t).replace(/\n/g, "<br>")}</code></span></p>
        ${r.ok ? "" : `<p class="ex-corr-ligne"><span>Sortie réelle</span><span><code>${esc(x.choix.find((z) => z.juste).t).replace(/\n/g, "<br>")}</code></span></p><p>${codeInline(c.pourquoi || "")}</p>`}
        <p class="petit">${codeInline(x.explication)}</p>
      </section>`; }).join("")}
      <div class="actions rangee"><a class="btn btn-primaire" href="#/info/examen" data-refaire>Un autre mini-partiel</a><a class="btn btn-secondaire" href="#/info">Les chapitres</a></div>`);
    el.querySelector("[data-refaire]").addEventListener("click", (ev) => { ev.preventDefault(); examen(el, { naviguer }); window.scrollTo({ top: 0 }); });
  };
  dessiner();
}
