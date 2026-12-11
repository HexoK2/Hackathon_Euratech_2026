// Composant d'exercice (QCM ou valeur) partagé par le cours, le labo et le partiel blanc.
// mode "immediat" : correction tout de suite ; un distracteur nomme l'idée fausse et donne un indice.
// mode "examen" : aucune correction, on enregistre la réponse.
import { erreur as erreurDe } from "../moteur/racine.js";
import { esc, remplir, melanger, ICONES, mouvementReduit } from "./ui.js";

export function lireNombre(s) {
  const t = String(s || "").trim().replace(/\s/g, "").replace(/−/g, "-").replace(",", ".");
  if (!t) return NaN;
  const f = t.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (f) return Number(f[1]) / Number(f[2]);
  return Number(t);
}

// Corrige une réponse. Retourne { ok, erreur (id|null) }
export function corriger(x, reponse) {
  if (x.type === "valeur") {
    const v = lireNombre(reponse);
    const tol = typeof x.tolerance === "number" ? x.tolerance : 1e-3;
    if (Number.isFinite(v) && Math.abs(v - x.reponse) <= tol) return { ok: true, erreur: null };
    const p = (x.pieges || []).find((p) => Number.isFinite(v) && Math.abs(v - p.valeur) <= Math.max(tol, 1e-6));
    return { ok: false, erreur: p?.erreur || null };
  }
  const c = x.choix?.[reponse];
  return { ok: !!c?.juste, erreur: c?.erreur || null };
}

// zone : élément ; x : exercice ; options : { mode, numero, total, onReponse, etiquette, mesErreurs }
export function monterExercice(zone, x, { mode = "immediat", numero = 1, total = 1, onReponse = () => {}, mesErreurs = [], etiquette = "Exercice" } = {}) {
  const ordre = x.type === "qcm" ? melanger(x.choix.map((_, i) => i), x.id) : [];
  const cibleMoi = x.piege && mesErreurs.includes(x.cible);
  let tentatives = 0, fini = false, choixExamen = null;
  const idBase = "ex-" + x.id.replace(/[^\w-]/g, "");

  remplir(zone, `
    <article class="exo" aria-labelledby="${idBase}-titre">
      <header class="exo-tete">
        <span class="exo-num" id="${idBase}-titre">${esc(etiquette)} ${numero} sur ${total}</span>
        ${x.piege && mode !== "examen" ? `<span class="exo-piege">${cibleMoi ? "Piège construit sur ton erreur" : "Exercice piège"}</span>` : ""}
      </header>
      <div class="exo-enonce">${esc(x.enonce)}</div>
      ${x.type === "qcm"
        ? `<div class="exo-choix" role="group" aria-label="Choix de réponse">${ordre.map((i, k) => `<button type="button" class="choix" data-i="${i}"><span class="choix-lettre" aria-hidden="true">${"ABCDEF"[k]}</span><span class="choix-texte">${esc(x.choix[i].texte)}</span></button>`).join("")}</div>`
        : `<form class="exo-valeur"><label for="${idBase}-v">Ta réponse</label><div class="exo-valeur-ligne"><input id="${idBase}-v" type="text" inputmode="decimal" autocomplete="off" placeholder="Un nombre, par exemple 2,5 ou 1/3"><button type="submit" class="btn btn-primaire">${mode === "examen" ? "Valider" : "Vérifier"}</button></div></form>`}
      ${mode === "examen" && x.type === "qcm" ? `<div class="exo-actions"><button type="button" class="btn btn-primaire" data-valider disabled>Valider</button></div>` : ""}
      <div class="exo-retour" aria-live="polite"></div>
    </article>`);

  const retour = zone.querySelector(".exo-retour");
  const boutons = [...zone.querySelectorAll(".choix")];

  function terminer(ok, idErreur, valeur) {
    fini = true;
    boutons.forEach((b) => { b.disabled = true; });
    zone.querySelector(".exo-valeur input")?.setAttribute("readonly", "");
    zone.querySelector(".exo-valeur button")?.setAttribute("disabled", "");
    onReponse({ ok, erreur: idErreur, premiere: tentatives === 1, tentatives, valeur });
  }

  const montrer = () => requestAnimationFrame(() => {
    const r = retour.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 90 || r.top < 70) retour.scrollIntoView({ block: "center", behavior: mouvementReduit() ? "auto" : "smooth" });
  });
  function retourJuste() {
    remplir(retour, `<div class="retour retour-juste"><p class="retour-titre">${ICONES.coche}Juste${tentatives > 1 ? ", au deuxième essai" : ""}.</p>${x.explication ? `<p>${esc(x.explication)}</p>` : ""}</div>`);
    montrer();
  }
  function retourFaux(idErreur) {
    const e = idErreur ? erreurDe(idErreur) : null;
    const indice = e?.indices?.[Math.min(tentatives - 1, (e.indices.length || 1) - 1)];
    if (tentatives >= 2) {
      const bonne = x.type === "qcm" ? x.choix.find((c) => c.juste)?.texte : String(x.reponse).replace(".", ",");
      remplir(retour, `<div class="retour retour-faux">
        ${e ? `<p class="retour-titre">C'est encore l'idée fausse « ${esc(e.titre)} ».</p>` : `<p class="retour-titre">Pas encore.</p>`}
        <p>La bonne réponse : <span class="retour-bonne">${esc(bonne)}</span></p>
        ${x.explication ? `<p>${esc(x.explication)}</p>` : ""}
      </div>`);
      montrer();
      return true;
    }
    remplir(retour, `<div class="retour retour-faux">
      ${e ? `<p class="retour-titre">Tu viens de tomber dans l'idée fausse « ${esc(e.titre)} ».</p>` : `<p class="retour-titre">Pas tout à fait.</p>`}
      ${indice ? `<p><b>Indice :</b> ${esc(indice)}</p>` : `<p>Relis l'énoncé calmement, puis réessaie.</p>`}
      <p class="petit">Réessaie : tu as encore une chance.</p>
    </div>`);
    montrer();
    return false;
  }

  if (x.type === "qcm") {
    boutons.forEach((b) => b.addEventListener("click", () => {
      if (fini) return;
      const i = Number(b.dataset.i);
      if (mode === "examen") {
        choixExamen = i;
        boutons.forEach((o) => { o.classList.toggle("choisi", o === b); o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        zone.querySelector("[data-valider]").disabled = false;
        return;
      }
      tentatives++;
      const r = corriger(x, i);
      if (r.ok) {
        b.classList.add("juste");
        retourJuste();
        terminer(true, null, i);
      } else {
        b.classList.add("faux");
        b.disabled = true;
        const fin = retourFaux(r.erreur);
        if (fin) {
          boutons.find((o) => x.choix[Number(o.dataset.i)].juste)?.classList.add("juste");
          terminer(false, r.erreur, i);
        } else onReponse({ ok: false, erreur: r.erreur, provisoire: true, tentatives });
      }
    }));
    zone.querySelector("[data-valider]")?.addEventListener("click", () => {
      if (choixExamen == null || fini) return;
      tentatives = 1;
      const r = corriger(x, choixExamen);
      terminer(r.ok, r.erreur, choixExamen);
    });
  } else {
    const form = zone.querySelector(".exo-valeur");
    const entree = form.querySelector("input");
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      if (fini) return;
      if (!Number.isFinite(lireNombre(entree.value))) {
        remplir(retour, `<div class="retour retour-info"><p>Écris un nombre (par exemple 2,5 ou 1/3).</p></div>`);
        return;
      }
      tentatives++;
      const r = corriger(x, entree.value);
      if (mode === "examen") { terminer(r.ok, r.erreur, entree.value); return; }
      if (r.ok) { entree.classList.add("juste"); retourJuste(); terminer(true, null, entree.value); }
      else {
        entree.classList.add("faux");
        const fin = retourFaux(r.erreur);
        if (fin) terminer(false, r.erreur, entree.value);
        else { onReponse({ ok: false, erreur: r.erreur, provisoire: true, tentatives }); entree.select(); }
      }
    });
    entree.addEventListener("input", () => entree.classList.remove("faux"));
  }
  return { fini: () => fini };
}
