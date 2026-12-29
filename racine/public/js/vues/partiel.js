// Mode partiel : date + périmètre -> plan jour par jour, cases persistées, partiel blanc de 8 questions.
import { NOTIONS, notion, erreur } from "../moteur/racine.js";
import { profil, partiel as lirePartiel, fixerPartiel, gagnerXP, noterErreur, noterReussite, recurrentes, jourISO, decalerJour, ecartJours, sauver } from "../moteur/profil.js";
import { genererPlan, joursRestants, libelleTache, notionsL1, perimetreIds, questionsPartielBlanc, assurerPlan } from "../moteur/partiel.js";
import { racinesVues } from "../moteur/parcours.js";
import { esc, titrer, remplir, ICONES, pluriel, dateLongue, dateCourte } from "./ui.js";
import { monterExercice, bonneReponse } from "./exercice.js";
import { notionsProgramme } from "../donnees/programme.js";

const TYPES = { labo: "Labo", cours: "Cours", piege: "Piège", pieges: "Pièges", blanc: "Examen blanc" };

export async function vue(el, { params, naviguer, actif }) {
  if (params[0] === "blanc") return partielBlanc(el, { naviguer });
  titrer("Mode partiel");
  const pa = assurerPlan();
  if (!pa?.date || !pa.plan) return formulaire(el, { naviguer });
  return plan(el, { naviguer });
}

// ------------------------------------------------------------------ formulaire
function formulaire(el, { naviguer }) {
  const pa = lirePartiel();
  const l1 = notionsProgramme();
  const auj = jourISO();
  const choix = Array.isArray(pa?.perimetre) ? new Set(pa.perimetre) : new Set();
  const mat = typeof pa?.perimetre === "string" ? pa.perimetre : null;
  const tout = !pa || mat === "tout" || (!mat && !choix.size);
  const parDefaut = pa?.date && joursRestants(pa.date) >= 1 ? pa.date : decalerJour(auj, 14);
  remplir(el, `
    <header class="entete">
      <span class="etiquette">Mode partiel</span>
      <h1 class="titre">Ton partiel, préparé jour par jour.</h1>
      <p class="chapo">Donne la date et le programme. On construit un plan de deux ou trois tâches par jour, sur tes racines et tes erreurs récurrentes, avec des retours espacés pour que ça tienne. Et un partiel blanc qui vise tes pièges.</p>
    </header>
    <form class="bloc bloc-fort form-partiel" novalidate>
      <div class="champ">
        <label for="date-partiel">Date du partiel</label>
        <input id="date-partiel" type="date" required min="${decalerJour(auj, 1)}" value="${parDefaut}">
        <p class="champ-aide" data-aide></p>
      </div>
      <fieldset class="champ">
        <legend>Programme</legend>
        <label class="radio"><input type="radio" name="perim" value="tout" ${tout ? "checked" : ""}><span>Tout le S1 : Analyse 1 et Algèbre 1 <small>(${pluriel(l1.length, "notion", "notions")})</small></span></label>
        <label class="radio"><input type="radio" name="perim" value="analyse" ${mat === "analyse" ? "checked" : ""}><span>Partiel d'Analyse 1 <small>(${pluriel(notionsProgramme("analyse").length, "notion", "notions")})</small></span></label>
        <label class="radio"><input type="radio" name="perim" value="algebre" ${mat === "algebre" ? "checked" : ""}><span>Partiel d'Algèbre 1 <small>(${pluriel(notionsProgramme("algebre").length, "notion", "notions")})</small></span></label>
        <label class="radio"><input type="radio" name="perim" value="choix" ${!tout && !mat ? "checked" : ""}><span>Je choisis les notions</span></label>
        <div class="cases-notions" data-cases ${!tout && !mat ? "" : "hidden"}>
          ${l1.map((id) => `<label class="case"><input type="checkbox" value="${esc(id)}" ${choix.has(id) ? "checked" : ""}><span>${esc(notion(id).titre)}</span></label>`).join("")}
        </div>
      </fieldset>
      <p class="alerte" role="alert" data-erreur hidden></p>
      <div class="actions">
        <button type="submit" class="btn btn-primaire btn-large">Construire mon plan</button>
        ${pa?.plan ? `<a class="btn btn-secondaire btn-large" href="#/partiel" data-annuler>Annuler</a>` : ""}
      </div>
    </form>`);
  const date = el.querySelector("#date-partiel");
  const aide = el.querySelector("[data-aide]");
  const majAide = () => {
    const j = date.value ? joursRestants(date.value) : null;
    aide.textContent = j == null || j < 1 ? "Choisis une date à partir de demain." : `Dans ${pluriel(j, "jour", "jours")}${j > 28 ? " : ton plan couvrira les 28 derniers jours." : "."}`;
  };
  date.addEventListener("input", majAide);
  majAide();
  const cases = el.querySelector("[data-cases]");
  el.querySelectorAll("input[name=perim]").forEach((r) => r.addEventListener("change", () => { cases.hidden = el.querySelector("input[name=perim]:checked").value !== "choix"; }));
  el.querySelector("[data-annuler]")?.addEventListener("click", (ev) => { ev.preventDefault(); plan(el, { naviguer }); });
  el.querySelector("form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const err = el.querySelector("[data-erreur]");
    const j = date.value ? joursRestants(date.value) : -1;
    if (!(j >= 1)) { err.hidden = false; err.textContent = "Choisis une date à partir de demain."; date.focus(); return; }
    const mode = el.querySelector("input[name=perim]:checked").value;
    const ids = [...el.querySelectorAll("[data-cases] input:checked")].map((c) => c.value);
    if (mode === "choix" && !ids.length) { err.hidden = false; err.textContent = "Coche au moins une notion, ou choisis tout le programme."; return; }
    const perimetre = mode === "choix" ? ids : mode;
    const ancien = lirePartiel();
    const nouveau = { date: date.value, perimetre, fait: {}, blancs: ancien?.blancs || [], xp: {} };
    nouveau.plan = genererPlan(nouveau);
    fixerPartiel(nouveau);
    plan(el, { naviguer });
  });
}

// ------------------------------------------------------------------ plan
function plan(el, { naviguer }) {
  titrer("Mode partiel");
  const pa = lirePartiel();
  const j = joursRestants(pa.date);
  const auj = jourISO();
  const jours = pa.plan.jours;
  const toutes = jours.flatMap((d) => d.taches);
  const faites = toutes.filter((t) => pa.fait?.[t.id]).length;
  const racines = racinesVues().length, rec = recurrentes().length;
  const passes = jours.filter((d) => d.date < auj);
  const avenir = jours.filter((d) => d.date >= auj);
  const dernierBlanc = pa.blancs?.[pa.blancs.length - 1];
  const nomJour = (iso) => iso === auj ? "Aujourd'hui" : iso === decalerJour(auj, 1) ? "Demain" : dateCourte(iso);
  const perim = perimetreIds(pa.perimetre);

  if (j < 0) {
    remplir(el, `<div class="vide">
      <span class="etiquette">Mode partiel</span>
      <h1 class="titre">Ton partiel est passé.</h1>
      <p class="chapo">On espère qu'il s'est bien passé. Ta carte garde tout ce que tu as réparé.</p>
      <div class="actions"><button type="button" class="btn btn-primaire btn-large" data-nouveau>Préparer un autre partiel</button></div></div>`);
    el.querySelector("[data-nouveau]").addEventListener("click", () => formulaire(el, { naviguer }));
    return;
  }

  const tacheHTML = (t, d) => {
    const l = libelleTache(t);
    const fait = !!pa.fait?.[t.id];
    const id = "t-" + t.id.replace(/[^\w-]/g, "_");
    return `<li class="tache${fait ? " fait" : ""}">
      <input type="checkbox" id="${id}" data-tache="${esc(t.id)}" ${fait ? "checked" : ""}>
      <label for="${id}"><span class="tache-type tache-${t.type}">${esc(TYPES[t.type] || t.type)}</span><span class="tache-titre">${esc(l.titre)}</span><span class="tache-detail">${esc(l.detail)} · ${l.duree} min</span></label>
      <a class="btn btn-secondaire btn-petit" href="${l.lien}" aria-label="Y aller : ${esc(l.titre)}">Y aller</a>
    </li>`;
  };
  const jourHTML = (d) => `<li class="jour bloc${d.date === auj ? " jour-auj bloc-fort" : ""}${d.taches.every((t) => pa.fait?.[t.id]) ? " jour-fait" : ""}">
      <p class="jour-date"><b>${esc(nomJour(d.date))}</b>${d.date === auj || d.date === decalerJour(auj, 1) ? `<span>${esc(dateCourte(d.date))}</span>` : ""}<span class="jour-j">J-${ecartJours(d.date, pa.date)}</span></p>
      <ul class="taches">${d.taches.map((t) => tacheHTML(t, d)).join("")}</ul>
    </li>`;

  remplir(el, `
    <header class="entete entete-partiel">
      <div class="compte-rebours compte-rebours-grand" aria-hidden="true"><b>${j === 0 ? "J" : `J-${j}`}</b></div>
      <div>
        <span class="etiquette">Mode partiel · ${pa.perimetre === "tout" ? "tout le S1" : pa.perimetre === "analyse" ? "Analyse 1" : pa.perimetre === "algebre" ? "Algèbre 1" : pluriel(perim.length, "notion", "notions")}</span>
        <h1 class="titre">${j === 0 ? "C'est aujourd'hui." : j === 1 ? "Ton partiel, c'est demain." : `Ton partiel dans ${j} jours.`}</h1>
        <p class="chapo">${esc(dateLongue(pa.date, { annee: true }))}. Ton plan vise ${pluriel(racines, "racine", "racines")} et ${pluriel(rec, "erreur récurrente", "erreurs récurrentes")}, avec des retours espacés sur tes pièges.</p>
      </div>
    </header>
    <div class="partiel-barre bloc">
      <div class="partiel-avancement">
        <p><b>${faites}</b> ${faites > 1 ? "tâches faites" : "tâche faite"} sur ${toutes.length}</p>
        <div class="progression" role="progressbar" aria-valuemin="0" aria-valuemax="${toutes.length}" aria-valuenow="${faites}" aria-label="Avancement du plan"><span style="width:${toutes.length ? Math.round((faites / toutes.length) * 100) : 0}%"></span></div>
      </div>
      <div class="actions actions-serrees">
        <a class="btn btn-primaire" href="#/examens">${ICONES.examens}Examen blanc complet</a><a class="btn btn-secondaire" href="#/partiel/blanc">${ICONES.test}Mini-partiel (8 questions)</a>
        <button type="button" class="btn btn-secondaire" data-modifier>Modifier</button>
      </div>
    </div>
    ${dernierBlanc ? `<p class="dernier-blanc">Dernier partiel blanc : <b>${dernierBlanc.score}/${dernierBlanc.total}</b>, ${esc(dateCourte(dernierBlanc.jour))}.</p>` : ""}
    ${pa.plan.horsPlan ? `<p class="petit">Ton plan garde l'essentiel : ${pluriel(pa.plan.horsPlan, "tâche moins urgente reste", "tâches moins urgentes restent")} en dehors, tes racines passent d'abord.</p>` : ""}
    ${jours[0].date > auj ? `<p class="petit">Ton plan démarre le ${esc(dateLongue(jours[0].date))} (il couvre les 28 derniers jours).</p>` : ""}
    <ol class="jours">${avenir.map(jourHTML).join("")}</ol>
    ${passes.length ? `<details class="jours-passes"><summary>${pluriel(passes.length, "jour passé", "jours passés")}</summary><ol class="jours">${passes.map(jourHTML).join("")}</ol></details>` : ""}`);

  el.querySelectorAll("[data-tache]").forEach((c) => c.addEventListener("change", () => {
    const p = lirePartiel();
    p.fait ||= {}; p.xp ||= {};
    p.fait[c.dataset.tache] = c.checked;
    c.closest(".tache").classList.toggle("fait", c.checked);
    const premier = c.checked && !p.xp[c.dataset.tache];
    if (premier) p.xp[c.dataset.tache] = true;
    fixerPartiel(p);
    if (premier) gagnerXP(5, "Tâche du plan cochée");
    const total = p.plan.jours.flatMap((d) => d.taches);
    const n = total.filter((t) => p.fait[t.id]).length;
    const barre = el.querySelector(".partiel-avancement");
    barre.querySelector("p").innerHTML = `<b>${n}</b> ${n > 1 ? "tâches faites" : "tâche faite"} sur ${total.length}`;
    barre.querySelector(".progression span").style.width = `${Math.round((n / total.length) * 100)}%`;
    barre.querySelector(".progression").setAttribute("aria-valuenow", n);
    const jour = c.closest(".jour");
    jour.classList.toggle("jour-fait", [...jour.querySelectorAll("[data-tache]")].every((x) => x.checked));
  }));
  el.querySelector("[data-modifier]").addEventListener("click", () => formulaire(el, { naviguer }));
}

// ------------------------------------------------------------------ partiel blanc
function partielBlanc(el, { naviguer }) {
  titrer("Partiel blanc");
  const pa = lirePartiel();
  const Q = questionsPartielBlanc(pa?.perimetre || "tout", 8);
  if (!Q.length) {
    remplir(el, `<div class="vide"><h1 class="titre">Pas encore assez de questions.</h1><p class="chapo">Les exercices sont en cours de rédaction.</p><a class="btn btn-primaire" href="#/partiel">Retour au plan</a></div>`);
    return;
  }
  const reps = [];
  let i = 0;
  function question() {
    const x = Q[i];
    remplir(el, `
      <div class="test">
        <header class="test-tete">
          <div class="test-tete-ligne"><span class="etiquette">Partiel blanc · sans correction</span><a class="btn-discret" href="#/partiel">Abandonner</a></div>
          <div class="progression" role="progressbar" aria-valuemin="0" aria-valuemax="${Q.length}" aria-valuenow="${i}" aria-label="Progression"><span style="width:${Math.round((i / Q.length) * 100)}%"></span></div>
        </header>
        <div class="bloc bloc-fort" data-q></div>
      </div>`);
    monterExercice(el.querySelector("[data-q]"), x, {
      mode: "examen", numero: i + 1, total: Q.length, etiquette: "Question",
      onReponse: (r) => {
        reps[i] = r;
        i++;
        if (i < Q.length) question(); else fin();
      },
    });
    el.querySelector(".exo-enonce")?.setAttribute("tabindex", "-1");
    el.querySelector(".exo-enonce")?.focus({ preventScroll: true });
  }
  function fin() {
    let score = 0;
    Q.forEach((x, k) => {
      const r = reps[k];
      if (r.ok) { score++; noterReussite(x.notion, "partiel", 0.06); }
      else if (r.erreur && erreur(r.erreur)) noterErreur(r.erreur, "partiel", { fort: true, notionId: x.notion });
      else noterReussite(x.notion, "partiel", -0.08);
    });
    const p = profil();
    if (p.partiel) { p.partiel.blancs ||= []; p.partiel.blancs.push({ jour: jourISO(), score, total: Q.length }); sauver(); }
    gagnerXP(10 + score * 5, "Partiel blanc terminé");
    titrer("Partiel blanc : résultat");
    const pieges = Q.map((x, k) => ({ x, r: reps[k] })).filter(({ r }) => !r.ok && r.erreur && erreur(r.erreur));
    remplir(el, `
      <header class="entete entete-score">
        <div class="score-grand" aria-hidden="true"><b>${score}</b><span>/${Q.length}</span></div>
        <div>
          <span class="etiquette">Partiel blanc</span>
          <h1 class="titre">${score === Q.length ? "Sans faute." : score >= Q.length * 0.75 ? "Solide, presque prêt." : score >= Q.length / 2 ? "La moitié du chemin." : "Des pièges à désamorcer."}</h1>
          <p class="chapo">${score} bonne${score > 1 ? "s" : ""} réponse${score > 1 ? "s" : ""} sur ${Q.length}. ${pieges.length ? `Tu es tombé dans ${pluriel(pieges.length, "piège", "pièges")} : ta carte et ton plan en tiennent compte.` : "Aucun piège ne t'a eu."}</p>
        </div>
      </header>
      <ol class="correction">
        ${Q.map((x, k) => {
          const r = reps[k];
          const e = r.erreur ? erreur(r.erreur) : null;
          const bonne = bonneReponse(x);
          const tienne = x.type === "qcm" ? x.choix[r.valeur]?.texte : String(r.valeur ?? "");
          return `<li class="bloc correction-item ${r.ok ? "correction-juste" : "correction-faux"}">
            <p class="correction-tete"><span class="pastille-num">${k + 1}</span><span class="correction-etat">${r.ok ? "Juste" : e ? "Piège" : "Faux"}</span>${x.piege ? `<span class="exo-piege">Exercice piège</span>` : ""}</p>
            <div class="correction-enonce">${esc(x.enonce)}</div>
            ${r.ok ? "" : `<p class="correction-ligne"><span class="lib-petit">Ta réponse</span><span class="formule formule-faux formule-inline">${esc(tienne || "")}</span></p>
            <p class="correction-ligne"><span class="lib-petit">Bonne réponse</span><span class="formule formule-juste formule-inline">${esc(bonne || "")}</span></p>`}
            ${e ? `<p class="correction-if">Idée fausse : <a href="#/labo/${esc(e.id)}">${esc(e.titre)}</a></p>` : ""}
            ${x.explication && !r.ok ? `<p class="petit">${esc(x.explication)}</p>` : ""}
          </li>`;
        }).join("")}
      </ol>
      <div class="actions">
        <a class="btn btn-primaire" href="#/partiel">Retour au plan</a>
        <button type="button" class="btn btn-secondaire" data-refaire>Refaire un partiel blanc</button>
        <a class="btn btn-secondaire" href="#/carte">Voir ma carte</a>
      </div>`);
    el.querySelector("[data-refaire]").addEventListener("click", () => partielBlanc(el, { naviguer }));
    window.scrollTo(0, 0);
  }
  question();
}
