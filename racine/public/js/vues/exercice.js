// Composant d'exercice (QCM ou valeur) partagé par le cours, le labo et le partiel blanc.
// mode "immediat" : correction tout de suite ; un distracteur nomme l'idée fausse et donne un indice.
// mode "examen" : aucune correction, on enregistre la réponse.
import { erreur as erreurDe, notion as notionDe } from "../moteur/racine.js";
import { esc, remplir, melanger, ICONES, mouvementReduit } from "./ui.js";
import { evaluerExpression } from "../moteur/expression.js";

export function lireNombre(s) {
  return evaluerExpression(s);
}

// Réponse attendue, telle qu'on l'affiche à l'étudiant (forme exacte si on l'a, sinon le nombre à la française)
export function bonneReponse(x) {
  if (x.type === "qcm") return x.choix.find((c) => c.juste)?.texte || "";
  return x.affiche || String(x.reponse).replace(".", ",");
}

// Coupe une explication en étapes (une phrase par étape), sans couper à l'intérieur d'une formule $...$
export function etapes(texte) {
  const out = [];
  let cur = "", dans = false;
  const t = String(texte || "");
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    cur += c;
    if (c === "$") dans = !dans;
    if (!dans && c === "." && t[i + 1] === " " && /[A-ZÀ-Ý$0-9]/.test(t[i + 2] || "") && cur.trim().length > 25) {
      out.push(cur.trim()); cur = ""; i++;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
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
        : `<form class="exo-valeur"><label for="${idBase}-v">Ta réponse</label><div class="exo-valeur-ligne"><input id="${idBase}-v" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Par exemple 2,5 · 1/3 · sqrt(2) · pi/4"><button type="submit" class="btn btn-primaire">${mode === "examen" ? "Valider" : "Vérifier"}</button></div></form>`}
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
  // Ce que l'étudiant a répondu, tel qu'il l'a vu
  const saReponse = (v) => (x.type === "qcm" ? x.choix[v]?.texte || "" : String(v ?? ""));

  function retourFaux(idErreur, valeur) {
    const e = idErreur ? erreurDe(idErreur) : null;
    const choixPourquoi = x.type === "qcm" ? x.choix[valeur]?.pourquoi : null;
    const no = notionDe(x.notion);
    const ta = `<p class="retour-ta"><span>Ta réponse</span><span class="faux-texte">${esc(saReponse(valeur))}</span></p>`;
    if (tentatives >= 2) {
      remplir(retour, `<div class="retour retour-faux">
        <p class="retour-titre">Voici la solution complète.</p>
        ${ta}
        <p class="retour-ta"><span>La bonne réponse</span><span class="retour-bonne">${esc(bonneReponse(x))}</span></p>
      </div>
      <div class="explique">
        ${e || choixPourquoi ? `<section><h3 class="explique-titre">Pourquoi ta réponse ne marche pas</h3>${choixPourquoi ? `<p>${esc(choixPourquoi)}</p>` : ""}${e ? `<p>${esc(e.pourquoi)}</p>` : ""}</section>` : ""}
        ${x.explication ? `<section><h3 class="explique-titre">La méthode, étape par étape</h3><ol class="explique-etapes">${etapes(x.explication).map((t) => `<li>${esc(t)}</li>`).join("")}</ol></section>` : ""}
        <p class="explique-liens">${e?.visu ? `<a class="lien" href="#/labo/${esc(e.id)}">Voir ce que provoque cette erreur</a>` : ""}<a class="lien" href="#/notion/${esc(x.notion)}">Revoir le cours : ${esc(no.titre)}</a></p>
      </div>`);
      montrer();
      return true;
    }
    const piste = e ? e.indices?.[1] || e.indices?.[0] : null;
    remplir(retour, `<div class="retour retour-faux">
      <p class="retour-titre">${e ? `Tu viens de tomber dans un piège classique : « ${esc(e.titre)} ».` : "Pas tout à fait."}</p>
      ${ta}
    </div>
    <div class="explique">
      ${e ? `<section><h3 class="explique-titre">Ce qui cloche</h3>
        ${choixPourquoi ? `<p>${esc(choixPourquoi)}</p>` : ""}
        <div class="duo"><div class="formule formule-faux"><span class="formule-lib">L'idée fausse</span><div>${esc(e.faux)}</div></div><div class="formule formule-juste"><span class="formule-lib">Ce qui est vrai</span><div>${esc(e.juste)}</div></div></div>
        <p>${esc(e.pourquoi)}</p></section>`
      : `<section><h3 class="explique-titre">Rappel de la règle</h3>${no.regle ? `<div class="regle-bloc">${esc(no.regle)}</div>` : ""}<p>Reprends le calcul ligne par ligne en t'appuyant sur cette règle.</p></section>`}
      ${piste ? `<p class="explique-piste"><b>Pour réessayer :</b> ${esc(piste)}</p>` : ""}
      <p class="petit">Tu as encore un essai. Si tu te trompes encore, je te montre la solution complète.</p>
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
        const fin = retourFaux(r.erreur, i);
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
        remplir(retour, `<div class="retour retour-info"><p>Je n\'ai pas compris cette écriture. Tu peux taper un nombre (2,5), une fraction (1/3) ou une expression : sqrt(2), pi/4, e^2, ln(3).</p></div>`);
        return;
      }
      tentatives++;
      const r = corriger(x, entree.value);
      if (mode === "examen") { terminer(r.ok, r.erreur, entree.value); return; }
      if (r.ok) { entree.classList.add("juste"); retourJuste(); terminer(true, null, entree.value); }
      else {
        entree.classList.add("faux");
        const fin = retourFaux(r.erreur, entree.value);
        if (fin) terminer(false, r.erreur, entree.value);
        else { onReponse({ ok: false, erreur: r.erreur, provisoire: true, tentatives }); entree.select(); }
      }
    });
    entree.addEventListener("input", () => entree.classList.remove("faux"));
  }
  return { fini: () => fini };
}
