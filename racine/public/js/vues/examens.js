// Examens blancs : choix du sujet, épreuve chronométrée (copie sauvegardée en continu), correction et note sur 20.
import { notion, erreur as erreurDe } from "../moteur/racine.js";
import { MODES, EPREUVES, NIVEAUX_EXAMEN, epreuve, niveauConseille, partielsDe, enCours, demarrer, abandonner, memoriser, questionsDe, rendre, corrigerSujet, valider, historique } from "../moteur/examen.js";
import { preparation } from "../moteur/revision.js";
import { CHAPITRE } from "../donnees/programme.js";
import { BLOC, PARTIELS } from "../donnees/examens.js";
import { demonstrationsDe } from "../donnees/demonstrations.js";
import { esc, titrer, remplir, ICONES, pluriel, dateLongue, jourDe } from "./ui.js";
import { bonneReponse, lireNombre } from "./exercice.js";

const virgule = (n) => String(Math.round(n * 100) / 100).replace(".", ",");

export async function vue(el, { params, requete, naviguer }) {
  const [quoi, num] = params;
  if (quoi === "copie") return copie(el, { index: Number(num), naviguer });
  if (quoi === "correction") return correction(el, { naviguer });
  if (quoi === "epreuve") return epreuveEnCours(el, { naviguer });
  return accueil(el, { requete, naviguer });
}

// ------------------------------------------------------------------ accueil des examens
const FORMATS = {
  partiel: { nom: "Partiel blanc complet", duree: "2 h", detail: "Un vrai sujet : 4 ou 5 exercices en plusieurs questions qui s'enchaînent, surtout des démonstrations à rédiger. Coups de pouce facultatifs." },
  entrainement: { nom: "Entraînement ciblé", duree: "45 min", detail: "Quatre exercices courts, un par chapitre, au niveau de ta maîtrise. Pour viser tes points faibles." },
};

function accueil(el, { requete, naviguer }) {
  titrer("Examens blancs");
  const cours = enCours();
  let choixEp = EPREUVES.some((e) => e.id === requete.get("epreuve")) ? requete.get("epreuve") : "analyse";
  let format = requete.get("format") === "entrainement" ? "entrainement" : "partiel";
  let mode = "adapte";
  let choixPartiel = null;
  const hist = historique().slice().reverse();

  const dessiner = () => {
    const ep = epreuve(choixEp);
    const parts = partielsDe(choixEp);
    if (!parts.some((p) => p.id === choixPartiel)) choixPartiel = parts.find((p) => !historique(choixEp).some((h) => h.partiel === p.id))?.id || parts[0]?.id;
    const pa = parts.find((p) => p.id === choixPartiel);
    const niv = (ch) => ({ partiel: 2, fondamentaux: 1, exigeant: 3 }[mode] || niveauConseille(ch));
    const meilleure = (id) => { const n = historique(choixEp).filter((h) => h.partiel === id).map((h) => h.note); return n.length ? Math.max(...n) : null; };
    const sujetPartiel = pa ? `
        <div class="ex-sujet">
          <p class="ex-lib">Ton sujet</p>
          ${parts.length > 1 ? `<div class="segmente" role="group" aria-label="Sujet">${parts.map((p) => `<button type="button" data-partiel="${p.id}" aria-pressed="${p.id === choixPartiel}">${esc(p.court || p.titre)}${meilleure(p.id) != null ? ` · ${virgule(meilleure(p.id))}/20` : ""}</button>`).join("")}</div>` : ""}
          <ol class="ex-sujet-liste">${pa.exercices.map((e, k) => { const aide = niveauConseille(e.chapitre) === 1; return `<li><span class="ex-sujet-num">Exercice ${k + 1}</span><span class="ex-sujet-titre">${esc(e.titre)}<small>${esc(CHAPITRE.get(e.chapitre).titre)} · ${pluriel(e.questions.length, "question", "questions")}</small></span>${aide ? `<span class="ex-niveau ex-niveau-1">Coups de pouce conseillés</span>` : "<span></span>"}<span class="ex-sujet-pts">${virgule(BLOC.get(e.id).total)} pts</span></li>`; }).join("")}</ol>
          ${pa.modele ? `<p class="petit">${esc(pa.modele)} Barème indicatif : ${pa.exercices.map((e) => virgule(BLOC.get(e.id).total)).join(" + ")} = 20.</p>` : ""}
          <p class="petit">Comme au partiel, les questions s'appuient les unes sur les autres : si tu bloques, admets le résultat et continue. Chaque question a un coup de pouce : le révéler divise ses points par deux. ${pa.exercices.some((e) => niveauConseille(e.chapitre) === 1) ? "Sur les chapitres marqués, où ta maîtrise est encore fragile, utilise-les sans hésiter : mieux vaut la moitié des points que zéro." : ""}${meilleure(pa.id) != null ? ` Ta meilleure note sur ce sujet : ${virgule(meilleure(pa.id))}/20.` : ""}</p>
        </div>` : `<p class="petit">Pas encore de partiel blanc complet pour cette matière.</p>`;
    const sujetEntrainement = `
        <div class="ex-ligne"><p class="ex-lib">Niveau</p>
          <div class="ex-modes" role="radiogroup" aria-label="Niveau du sujet">${Object.entries(MODES).map(([id, m]) => `<label class="ex-mode${id === mode ? " actif" : ""}"><input type="radio" name="mode" value="${id}" ${id === mode ? "checked" : ""}><b>${esc(m.nom)}</b><span>${esc(m.detail)}</span></label>`).join("")}</div>
        </div>
        <div class="ex-sujet">
          <p class="ex-lib">Ton sujet</p>
          <ol class="ex-sujet-liste">${ep.chapitres.map((ch, k) => { const n = niv(ch); return `<li><span class="ex-sujet-num">Exercice ${k + 1}</span><span class="ex-sujet-titre">${esc(CHAPITRE.get(ch).titre)}</span><span class="ex-niveau ex-niveau-${n}">${esc(NIVEAUX_EXAMEN[n].nom)}</span><span class="ex-sujet-pts">5 pts</span></li>`; }).join("")}</ol>
          ${mode === "adapte" ? `<p class="petit">Le niveau de chaque exercice suit ta maîtrise du chapitre (${esc(preparation(choixEp).couverture + " %")} du programme couvert). Plus tu progresses, plus le sujet se rapproche du niveau partiel, puis au-delà.</p>` : ""}
        </div>`;
    remplir(el, `
      <header class="entete">
        <span class="etiquette">Conditions réelles · sur 20</span>
        <h1 class="titre">Examens blancs</h1>
        <p class="chapo">Le partiel blanc complet se passe comme le vrai : 2 h, des problèmes en plusieurs questions et des démonstrations à rédiger sur ta feuille. Tu corriges ensuite tes rédactions avec un barème détaillé, les calculs sont corrigés automatiquement. Chaque résultat a été recalculé par un logiciel de calcul formel.</p>
      </header>
      ${cours ? `<section class="bloc bloc-fort ex-reprendre">
        <div><p class="sur-titre">Examen en cours</p><p class="stat-val">${esc(epreuve(cours.epreuve)?.titre || "")} · ${esc(cours.format === "partiel" ? "partiel blanc" : "entraînement")} · commencé ${esc(dateLongue(jourDe(cours.debut)))}</p><p class="petit">${cours.rendu ? "Copie rendue : il reste à la corriger." : "Ta copie est sauvegardée, tu peux reprendre où tu en étais."}</p></div>
        <div class="actions"><a class="btn btn-primaire" href="${cours.rendu ? "#/examen/correction" : "#/examen/epreuve"}">${cours.rendu ? "Corriger ma copie" : "Reprendre"}</a><button type="button" class="btn btn-secondaire" data-abandon>Abandonner</button></div>
      </section>` : ""}
      <section class="bloc ex-config">
        <div class="ex-ligne"><p class="ex-lib">Matière</p>
          <div class="segmente" role="group" aria-label="Matière">${EPREUVES.map((e) => `<button type="button" data-ep="${e.id}" aria-pressed="${e.id === choixEp}">${esc(e.titre)}</button>`).join("")}</div>
        </div>
        <div class="ex-ligne"><p class="ex-lib">Format</p>
          <div class="ex-modes ex-formats" role="radiogroup" aria-label="Format">${Object.entries(FORMATS).map(([id, f]) => `<label class="ex-mode${id === format ? " actif" : ""}"><input type="radio" name="format" value="${id}" ${id === format ? "checked" : ""}><b>${esc(f.nom)} · ${esc(f.duree)}</b><span>${esc(f.detail)}</span></label>`).join("")}</div>
        </div>
        ${format === "partiel" ? sujetPartiel : sujetEntrainement}
        <div class="actions"><button type="button" class="btn btn-primaire btn-large" data-go ${(cours && !cours.rendu) || (format === "partiel" && !pa) ? "disabled" : ""}>${ICONES.examens}Commencer l'épreuve<span class="btn-note">${FORMATS[format].duree}</span></button></div>
        ${cours && !cours.rendu ? `<p class="petit">Termine ou abandonne l'examen en cours avant d'en commencer un autre.</p>` : ""}
      </section>
      ${hist.length ? `<section class="bloc rangee">
        <h2 class="bloc-titre">Tes copies</h2>
        <ul class="ex-histo">${hist.map((h) => { const i = historique().indexOf(h); return `<li><a href="#/examen/copie/${i}"><span class="ex-histo-note">${virgule(h.note)}<small>/20</small></span><span class="ex-histo-titre">${esc(epreuve(h.epreuve)?.titre || "")}<small>${esc(libelleCopie(h))} · ${esc(dateLongue(jourDe(h.fini)))}</small></span><span class="lien">Revoir</span></a></li>`; }).join("")}</ul>
      </section>` : ""}`);
    el.querySelectorAll("[data-ep]").forEach((b) => b.addEventListener("click", () => { choixEp = b.dataset.ep; dessiner(); }));
    el.querySelectorAll("[data-partiel]").forEach((b) => b.addEventListener("click", () => { choixPartiel = b.dataset.partiel; dessiner(); }));
    el.querySelectorAll("input[name=mode]").forEach((r) => r.addEventListener("change", () => { mode = r.value; dessiner(); }));
    el.querySelectorAll("input[name=format]").forEach((r) => r.addEventListener("change", () => { format = r.value; dessiner(); }));
    el.querySelector("[data-go]")?.addEventListener("click", () => { demarrer(choixEp, mode, format === "partiel" ? choixPartiel : null); naviguer("#/examen/epreuve"); });
    el.querySelector("[data-abandon]")?.addEventListener("click", () => { abandonner(); naviguer("#/examens"); });
  };
  dessiner();
}

function libelleCopie(h) {
  if (h.format === "partiel") return PARTIELS.find((p) => p.id === h.partiel)?.titre || "Partiel blanc";
  return `Entraînement · ${MODES[h.mode]?.nom || ""}`;
}

// ------------------------------------------------------------------ l'épreuve
function epreuveEnCours(el, { naviguer }) {
  const s = enCours();
  if (!s) { naviguer("#/examens"); return; }
  if (s.rendu) { naviguer("#/examen/correction"); return; }
  const ep = epreuve(s.epreuve);
  titrer(`Examen blanc · ${ep.titre}`);
  const qs = questionsDe(s);
  let page = s.page || 0;
  let minuteur = null;

  const dessiner = () => {
    const b = s.blocs[page];
    const bloc = BLOC.get(b.bloc);
    const repondues = qs.filter((q) => q.q.type === "redaction" ? (s.brouillons[q.cle] || "").trim() : s.reponses[q.cle] != null && s.reponses[q.cle] !== "").length;
    remplir(el, `
      <header class="ex-barre">
        <p class="ex-barre-titre"><b>${esc(ep.titre)}</b><span>${repondues}/${qs.length} questions remplies</span></p>
        <p class="ex-chrono" data-chrono aria-live="off"></p>
        <button type="button" class="btn btn-secondaire btn-petit" data-rendre>Rendre ma copie</button>
      </header>
      <nav class="ex-pages" aria-label="Exercices">${s.blocs.map((x, k) => `<button type="button" data-page="${k}" aria-current="${k === page ? "step" : "false"}"><span>Exercice ${k + 1}</span><small>${esc(CHAPITRE.get(x.chapitre).titre)}</small></button>`).join("")}</nav>
      <article class="bloc ex-exo">
        <header class="ex-exo-tete"><h1 class="ex-exo-titre">Exercice ${page + 1} · ${esc(bloc.titre)}</h1><span class="ex-sujet-pts">${virgule(bloc.total)} points</span></header>
        ${bloc.partiel ? `<p class="ex-redac-note">Les démonstrations se rédigent sur ta feuille, comme au partiel. Quand tu rendras ta copie, tu les corrigeras toi-même avec le barème détaillé. Si tu bloques sur une question, admets son résultat et continue.</p>` : ""}
        ${bloc.contexte ? `<div class="ex-contexte">${esc(bloc.contexte)}</div>` : ""}
        ${bloc.questions.map((q, k) => {
          const cle = `${bloc.id}/${q.id}`;
          const rep = s.reponses[cle];
          const pouce = s.pouces?.[cle];
          return `<section class="ex-q" data-cle="${esc(cle)}">
            <p class="ex-q-tete"><b>Question ${bloc.partiel ? `${esc(q.id)})` : k + 1}</b><span>${pouce ? `<s>${virgule(q.points)}</s> ${virgule(q.points / 2)}` : virgule(q.points)} pt${q.points > 1 && !pouce ? "s" : ""}</span></p>
            <div class="ex-q-enonce">${esc(q.enonce)}</div>
            ${q.pouce ? (pouce ? `<div class="ex-pouce"><p class="ex-pouce-titre">Coup de pouce</p><div>${esc(q.pouce)}</div></div>` : `<button type="button" class="btn-discret ex-pouce-btn" data-pouce="${esc(cle)}">Coup de pouce (la question ne vaudra plus que ${virgule(q.points / 2)} pt)</button>`) : ""}
            ${q.type === "qcm" ? `<div class="ex-qcm" role="radiogroup">${q.choix.map((c, i) => `<label class="ex-choix${rep === i ? " choisi" : ""}"><input type="radio" name="${esc(cle)}" value="${i}" ${rep === i ? "checked" : ""}><span>${esc(c.texte)}</span></label>`).join("")}</div>` : ""}
            ${q.type === "valeur" ? `<div class="ex-valeur"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ta réponse à la question ${k + 1}" placeholder="Ta réponse : 2,5 · 1/3 · sqrt(2) · pi/4" value="${esc(rep ?? "")}"><span class="ex-lu" data-lu></span></div>` : ""}
            ${q.type === "redaction" ? `${bloc.partiel ? `<p class="ex-redac-tag">À rédiger sur ta feuille</p>` : `<p class="ex-redac-note">Rédige ta réponse sur ta feuille, comme au partiel. Après avoir rendu ta copie, tu la corrigeras toi-même avec le barème détaillé.</p>`}<textarea rows="3" placeholder="Brouillon ou idées clés (facultatif)" aria-label="Brouillon de la question ${k + 1}">${esc(s.brouillons[cle] || "")}</textarea>` : ""}
          </section>`;
        }).join("")}
        <div class="ex-nav">
          ${page > 0 ? `<button type="button" class="btn btn-secondaire" data-aller="${page - 1}">${ICONES.retour}Exercice ${page}</button>` : "<span></span>"}
          ${page < s.blocs.length - 1 ? `<button type="button" class="btn btn-primaire" data-aller="${page + 1}">Exercice ${page + 2}</button>` : `<button type="button" class="btn btn-primaire" data-rendre>Rendre ma copie</button>`}
        </div>
      </article>`);

    el.querySelectorAll(".ex-q").forEach((zone) => {
      const cle = zone.dataset.cle;
      zone.querySelectorAll("input[type=radio]").forEach((r) => r.addEventListener("change", () => {
        s.reponses[cle] = Number(r.value);
        zone.querySelectorAll(".ex-choix").forEach((l) => l.classList.toggle("choisi", l.contains(r)));
        memoriser(); majCompte();
      }));
      const champ = zone.querySelector(".ex-valeur input");
      if (champ) {
        const lu = zone.querySelector("[data-lu]");
        const montrer = () => {
          const v = lireNombre(champ.value);
          lu.textContent = !champ.value.trim() ? "" : Number.isFinite(v) ? `lu : ${virgule(v)}` : "écriture non comprise";
          lu.classList.toggle("ex-lu-faux", !!champ.value.trim() && !Number.isFinite(v));
        };
        montrer();
        champ.addEventListener("input", () => { s.reponses[cle] = champ.value; montrer(); memoriser(); majCompte(); });
      }
      zone.querySelector("textarea")?.addEventListener("input", (ev) => { s.brouillons[cle] = ev.target.value; memoriser(); majCompte(); });
    });
    el.querySelectorAll("[data-pouce]").forEach((b) => b.addEventListener("click", () => {
      s.pouces = { ...(s.pouces || {}), [b.dataset.pouce]: true }; memoriser();
      const y = window.scrollY; dessiner(); window.scrollTo({ top: y });
    }));
    el.querySelectorAll("[data-page],[data-aller]").forEach((b) => b.addEventListener("click", () => { page = Number(b.dataset.page ?? b.dataset.aller); s.page = page; memoriser(); dessiner(); window.scrollTo({ top: 0 }); }));
    el.querySelectorAll("[data-rendre]").forEach((b) => b.addEventListener("click", rendreCopie));
    tic();
  };

  function majCompte() {
    const n = qs.filter((q) => q.q.type === "redaction" ? (s.brouillons[q.cle] || "").trim() : s.reponses[q.cle] != null && s.reponses[q.cle] !== "").length;
    const t = el.querySelector(".ex-barre-titre span");
    if (t) t.textContent = `${n}/${qs.length} questions remplies`;
  }

  function rendreCopie() {
    const vides = qs.filter((q) => q.q.type !== "redaction" && (s.reponses[q.cle] == null || s.reponses[q.cle] === "")).length;
    if (vides && !el.querySelector(".ex-confirmer")) {
      const barre = el.querySelector(".ex-barre");
      barre.insertAdjacentHTML("afterend", `<div class="alerte ex-confirmer" role="alert"><p>Il reste ${pluriel(vides, "question sans réponse", "questions sans réponse")}. Une question vide vaut 0.</p><div class="actions actions-serrees"><button type="button" class="btn btn-primaire btn-petit" data-oui>Rendre quand même</button><button type="button" class="btn btn-secondaire btn-petit" data-non>Continuer</button></div></div>`);
      el.querySelector("[data-oui]").addEventListener("click", finir);
      el.querySelector("[data-non]").addEventListener("click", () => el.querySelector(".ex-confirmer").remove());
      el.querySelector(".ex-confirmer").scrollIntoView({ block: "center" });
      return;
    }
    finir();
  }
  function finir() { rendre(s); naviguer("#/examen/correction"); }

  function tic() {
    const c = el.querySelector("[data-chrono]");
    if (!c) return;
    const reste = s.debut + s.duree * 60000 - Date.now();
    if (reste <= 0) { c.textContent = "Temps écoulé"; c.classList.add("ex-chrono-fini"); return; }
    const m = Math.floor(reste / 60000), sec = Math.floor((reste % 60000) / 1000);
    c.textContent = `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min${m < 10 ? ` ${String(sec).padStart(2, "0")} s` : ""}`;
    c.classList.toggle("ex-chrono-court", m < 15);
  }
  dessiner();
  minuteur = setInterval(tic, 1000);
  return () => clearInterval(minuteur);
}

// ------------------------------------------------------------------ correction (auto-évaluation des rédactions)
function correction(el, { naviguer }) {
  const s = enCours();
  if (!s || !s.rendu) { naviguer("#/examens"); return; }
  titrer("Correction");
  const dessiner = () => {
    const res = corrigerSujet(s);
    remplir(el, `
      <header class="entete">
        <span class="etiquette">${esc(epreuve(s.epreuve).titre)} · correction</span>
        <h1 class="titre">${res.aEvaluer ? "Corrige tes rédactions" : "Ta note"}</h1>
        <p class="chapo">${res.aEvaluer ? `Les calculs et les QCM sont corrigés. Pour ${pluriel(res.aEvaluer, "question rédigée", "questions rédigées")}, compare ta feuille au corrigé et coche honnêtement chaque point du barème que tu as vraiment écrit.` : "Vérifie le détail ci-dessous, puis enregistre ta note : elle met à jour ta carte et ta préparation."}</p>
      </header>
      ${noteBloc(res)}
      ${detailCopie(s, res, { editable: true })}
      <div class="actions rangee"><button type="button" class="btn btn-primaire btn-large" data-valider ${res.aEvaluer ? "disabled" : ""}>Enregistrer ma note</button></div>
      ${res.aEvaluer ? `<p class="petit">Coche le barème de chaque rédaction (même si tu n'as rien écrit : tu ne coches alors rien et tu valides).</p>` : ""}`);
    el.querySelectorAll("[data-critere]").forEach((c) => c.addEventListener("change", () => {
      const cle = c.dataset.cle;
      const boites = [...el.querySelectorAll(`[data-critere][data-cle="${CSS.escape(cle)}"]`)];
      s.autoeval[cle] = boites.map((b, i) => (b.checked ? i : -1)).filter((i) => i >= 0);
      memoriser();
      const y = window.scrollY; dessiner(); window.scrollTo({ top: y });
    }));
    el.querySelectorAll("[data-rien]").forEach((b) => b.addEventListener("click", () => {
      s.autoeval[b.dataset.rien] = []; memoriser();
      const y = window.scrollY; dessiner(); window.scrollTo({ top: y });
    }));
    el.querySelector("[data-valider]")?.addEventListener("click", () => {
      valider(s);
      naviguer(`#/examen/copie/${historique().length - 1}`);
    });
  };
  dessiner();
}

// ------------------------------------------------------------------ copie archivée
function copie(el, { index }) {
  const h = historique()[index];
  if (!h) { el.innerHTML = `<div class="vide"><h1 class="titre">Copie introuvable.</h1><a class="btn btn-primaire" href="#/examens">Examens blancs</a></div>`; return; }
  titrer("Ma copie");
  const res = corrigerSujet(h);
  const prec = historique().slice(0, index).filter((x) => x.epreuve === h.epreuve).pop();
  const pr = preparation(h.epreuve);
  const faibles = res.parBloc.filter((b) => b.points < 0.6 * b.max);
  remplir(el, `
    <header class="entete">
      <a class="lien-retour" href="#/examens">${ICONES.retour}Examens blancs</a>
      <span class="etiquette">${esc(epreuve(h.epreuve).titre)} · ${esc(libelleCopie(h))} · ${esc(dateLongue(jourDe(h.fini)))}</span>
      <h1 class="titre">${h.note >= 16 ? "Excellent." : h.note >= 12 ? "Bonne copie." : h.note >= 10 ? "La moyenne, et de la marge à prendre." : "Pas encore la moyenne. C'est le moment de le découvrir, pas le jour J."}</h1>
      <p class="chapo">${prec ? `${h.note >= prec.note ? `+${virgule(h.note - prec.note)}` : virgule(h.note - prec.note)} point${Math.abs(h.note - prec.note) >= 2 ? "s" : ""} par rapport à ta copie précédente. ` : ""}Préparation en ${esc(epreuve(h.epreuve).titre)} : ${pr.pct} %.</p>
    </header>
    ${noteBloc(res)}
    ${faibles.length ? `<section class="bloc bloc-fort rangee"><h2 class="bloc-titre">À retravailler en priorité</h2><ul class="ex-faibles">${faibles.map((b) => `<li><span><b>${esc(CHAPITRE.get(b.chapitre).titre)}</b> · ${virgule(b.points)}/${virgule(b.max)}</span><a class="btn btn-secondaire btn-petit" href="#/revision?chapitre=${b.chapitre}">Tester ce chapitre</a></li>`).join("")}</ul></section>` : ""}
    ${detailCopie(h, res, { editable: false })}
    <div class="actions rangee"><a class="btn btn-primaire" href="#/examens?epreuve=${h.epreuve}">Nouvel examen blanc</a><a class="btn btn-secondaire" href="#/programme">Mon programme</a></div>`);
}

// ------------------------------------------------------------------ morceaux communs
function noteBloc(res) {
  return `<section class="bloc bloc-fort ex-note">
    <div class="ex-note-grande"><b>${virgule(res.note)}</b><span>/20</span>${res.aEvaluer ? `<small>provisoire</small>` : ""}</div>
    <ul class="ex-note-blocs">${res.parBloc.map((b, k) => `<li><span class="ex-note-lib">Ex. ${k + 1} · ${esc(CHAPITRE.get(b.chapitre).titre)}${BLOC.get(b.bloc)?.partiel ? "" : `<span class="ex-niveau ex-niveau-${b.niveau}">${esc(NIVEAUX_EXAMEN[b.niveau].nom)}</span>`}</span><span class="mini-piste" aria-hidden="true"><span style="width:${(b.points / b.max) * 100}%"></span></span><b>${virgule(b.points)}/${virgule(b.max)}</b></li>`).join("")}</ul>
  </section>`;
}

function detailCopie(s, res, { editable }) {
  return s.blocs.map((b, k) => {
    const bloc = BLOC.get(b.bloc);
    const d = res.details.filter((x) => x.numBloc === k + 1);
    return `<section class="bloc rangee ex-corr">
      <h2 class="bloc-titre">Exercice ${k + 1} · ${esc(bloc.titre)}</h2>
      ${bloc.contexte ? `<div class="ex-contexte">${esc(bloc.contexte)}</div>` : ""}
      ${d.map((x, j) => {
        const q = x.q;
        const max = x.pouce ? q.points / 2 : q.points;
        const etat = q.type === "redaction" ? (x.aEvaluer ? "a-evaluer" : x.points >= max ? "juste" : x.points > 0 ? "partiel" : "faux") : x.ok ? "juste" : "faux";
        const e = x.erreur ? erreurDe(x.erreur) : null;
        let ta = "";
        if (q.type === "qcm") ta = x.rep == null ? "<i>pas de réponse</i>" : esc(q.choix[x.rep]?.texte || "");
        if (q.type === "valeur") ta = x.vide ? "<i>pas de réponse</i>" : esc(String(x.rep));
        return `<div class="ex-corr-q ex-corr-${etat}">
          <p class="ex-q-tete"><b>Question ${bloc.partiel ? `${esc(q.id)})` : j + 1}</b><span>${virgule(x.points)} / ${virgule(q.points)}${x.pouce ? " · coup de pouce utilisé" : ""}</span></p>
          <div class="ex-q-enonce">${esc(q.enonce)}</div>
          ${q.type !== "redaction" ? `<p class="ex-corr-ligne"><span>Ta réponse</span><span class="${x.ok ? "" : "faux-texte"}">${ta}</span></p>${x.ok ? "" : `<p class="ex-corr-ligne"><span>Attendu</span><span>${esc(bonneReponse(q))}</span></p>`}` : ""}
          ${q.type === "qcm" && !x.ok && x.rep != null && q.choix[x.rep]?.pourquoi ? `<p class="ex-corr-idee">${esc(q.choix[x.rep].pourquoi)}</p>` : ""}
          ${e ? `<p class="ex-corr-idee">C'est l'idée fausse <a href="#/labo/${esc(e.id)}">« ${esc(e.titre)} »</a>. Racine : <a href="#/notion/${esc(e.racine)}">${esc(notion(e.racine).titre)}</a>.</p>` : ""}
          ${q.type === "redaction" ? `<div class="ex-bareme"><p class="ex-bareme-titre">Barème${editable ? " : coche ce que tu as écrit" : ""}</p>${q.criteres.map((c, i) => `<label class="case ex-critere"><input type="checkbox" data-critere data-cle="${esc(x.cle)}" ${(s.autoeval[x.cle] || []).includes(i) ? "checked" : ""} ${editable ? "" : "disabled"}><span>${esc(c.texte)}</span><b>${virgule(c.points)}</b></label>`).join("")}${editable && x.aEvaluer ? `<button type="button" class="btn-discret" data-rien="${esc(x.cle)}">Je n'ai rien écrit de juste</button>` : ""}${s.brouillons?.[x.cle] ? `<p class="petit">Ton brouillon : ${esc(s.brouillons[x.cle])}</p>` : ""}</div>` : ""}
          <details class="ex-corrige" ${q.type === "redaction" && editable ? "open" : ""}><summary>Corrigé</summary><div>${esc(q.corrige)}</div><p class="petit">Notion : <a href="#/notion/${esc(q.notion)}">${esc(notion(q.notion).titre)}</a>${q.type === "redaction" && demonstrationsDe(q.notion)[0] ? ` · Démonstration rédigée du même type : <a href="#/demonstrations/${demonstrationsDe(q.notion)[0].id}">${esc(demonstrationsDe(q.notion)[0].titre)}</a>` : ""}</p></details>
        </div>`;
      }).join("")}
    </section>`;
  }).join("");
}
