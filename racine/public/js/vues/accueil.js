// Accueil : proposition forte à la première visite, tableau de bord pour l'étudiant qui revient.
import { NOM } from "../config.js";
import { ERREURS, NOTIONS, notion, erreur, chaineErreur, grouperParRacine } from "../moteur/racine.js";
import { profil, compterEtats, niveauXP, serie, chargerDemo, jourISO, etat } from "../moteur/profil.js";
import { prochaineReparation } from "../moteur/parcours.js";
import { joursRestants, libelleTache, assurerPlan } from "../moteur/partiel.js";
import { esc, titrer, remplir, ICONES, badgeEtat, pluriel, dateLongue } from "./ui.js";
import { dessinerGraphe } from "./carte.js";
import { etatRevision, compterDues, preparation } from "../moteur/revision.js";
import { enCours as examenEnCours } from "../moteur/examen.js";
import { PROGRAMME } from "../donnees/programme.js";
import { ATELIERS } from "../donnees/ateliers.js";
import { CODE_INFO } from "../donnees/info-code.js";

export function estNouveau() {
  const p = profil();
  return !p.diagnostic && p.xp === 0 && !p.preuves.length;
}

// L'idée fausse qui illustre le mieux la promesse : vue en L1, racine en Seconde, chaîne lisible (3 ou 4 notions), fréquente
function exempleSignature() {
  let best = null, score = -1;
  for (const e of ERREURS) {
    const ch = chaineErreur(e);
    const debut = notion(ch[0]).niveau, fin = notion(ch[ch.length - 1]).niveau;
    const s = (debut === "L1" ? 2 : debut === "Terminale" ? 1 : 0) + (fin === "Seconde" ? 2 : 0)
      + (ch.length === 3 || ch.length === 4 ? 2 : ch.length >= 5 ? 1 : 0) + (e.frequence || 0);
    if (s > score) { best = e; score = s; }
  }
  return best;
}

function chaineMini(e) {
  const ch = chaineErreur(e);
  return `<ol class="chaine-mini">
    <li class="chaine-mini-faux"><span class="chaine-mini-lib">Ce que tu écris</span><span class="formule-ligne faux-texte">${esc(e.faux)}</span></li>
    ${ch.map((id, i) => `<li class="${i === ch.length - 1 ? "chaine-mini-racine" : ""}"><span class="chaine-mini-lib">${i === ch.length - 1 ? "La vraie racine" : i === 0 ? "Là où ça se voit" : "Qui repose sur"}</span><span><b>${esc(notion(id).titre)}</b> <span class="niveau-tag">${esc(notion(id).niveau)}</span></span></li>`).join("")}
  </ol>`;
}

function premiereVisite(el) {
  const ex = exempleSignature();
  remplir(el, `
    <section class="heros">
      <div class="heros-texte">
        <span class="etiquette">Maths · L1 MIASHS · partiels du S1</span>
        <h1 class="titre titre-heros">Tu bloques en L1 à cause d'un trou de Seconde. On le trouve, tu le répares.</h1>
        <p class="chapo">Les autres corrigent l'étape fausse. ${esc(NOM)} remonte à l'erreur derrière l'erreur : la notion du lycée qui te manque vraiment. Tu vois ce qu'elle provoque, tu la répares à la main.</p>
        <div class="actions">
          <a class="btn btn-primaire btn-large" href="#/test">${ICONES.test}Faire le diagnostic express<span class="btn-note">10 min</span></a>
          <a class="btn btn-secondaire btn-large" href="#/scan">${ICONES.scan}Scanner une copie</a>
        </div>
        <button type="button" class="btn-discret" data-demo>Voir avec un profil de démo</button>
      </div>
      ${ex ? `<figure class="heros-exemple bloc bloc-fort" aria-label="Exemple de remontée à la racine">
        <figcaption class="heros-exemple-tete"><span class="puce-sombre">Exemple réel du catalogue</span><span class="frequence-mini">${Math.round((ex.frequence || 0) * 100)} % des L1 tombent dedans</span></figcaption>
        ${chaineMini(ex)}
      </figure>` : ""}
    </section>
    <section class="angles" aria-label="Ce qui change">
      ${[
        ["01", "L'erreur derrière l'erreur", "Chaque erreur est reliée à une idée fausse, puis on remonte les prérequis jusqu'à la vraie cause."],
        ["02", "Le labo des conséquences", "Tu vois ce que ton erreur provoque sur une figure, et tu la répares toi-même en manipulant."],
        ["03", "Prêt pour les partiels", "Tout le programme du S1 de L1 MIASHS, une révision par jour, et des examens blancs vérifiés qui s'adaptent à ton niveau."],
      ].map(([n, t, d]) => `<article class="bloc angle"><span class="angle-num">${n}</span><h2>${esc(t)}</h2><p>${esc(d)}</p></article>`).join("")}
    </section>
    <a class="bandeau-lien bloc" href="#/promo">
      <span class="bandeau-ico">${ICONES.promo}</span>
      <span><b>Tu enseignes ?</b> Vois les pièges de ta promo et ce qu'il faut refaire en TD cette semaine.</span>
    </a>`);
}

function blocPartiels() {
  const r = etatRevision();
  const dues = compterDues();
  const ex = examenEnCours();
  const fait = Math.min(r.faites, r.objectif);
  return `<section class="accueil-partiels" aria-label="Préparation des partiels">
    <div class="bloc bloc-fort rev-jour">
      <div class="rev-jour-corps">
        <div class="rev-anneau" style="--p100:${Math.round((fait / r.objectif) * 100)}" role="img" aria-label="${fait} questions sur ${r.objectif} aujourd'hui"><b>${fait}</b><span>sur ${r.objectif}</span></div>
        <div><p class="sur-titre">Révision du jour</p><p class="stat-val">${r.faites >= r.objectif ? "Objectif atteint" : r.faites ? `Encore ${r.objectif - r.faites} questions` : "10 questions pour toi"}</p><p class="petit">${ex && !ex.rendu ? "Tu as un examen blanc en cours." : dues ? `${pluriel(dues, "question revient", "questions reviennent")} aujourd'hui` : "Tes notions faibles d'abord"}</p></div>
      </div>
      <div class="actions">${ex && !ex.rendu ? `<a class="btn btn-secondaire" href="#/examen/epreuve">Reprendre l'examen</a>` : ""}<a class="btn btn-primaire" href="#/revision?go=1">${ICONES.reviser}${r.faites ? "Continuer" : "Commencer"}</a></div>
    </div>
    ${PROGRAMME.map((m) => { const p = preparation(m.id); return `<a class="bloc pret-mini" href="#/programme"><div class="jauge-pret" style="--p100:${p.pct}"><b>${p.pct} %</b><span>prêt</span></div><div><p class="stat-val">${esc(m.titre)}</p><p class="petit">${p.note == null ? "Pas encore d'examen blanc" : `Dernier examen : ${String(Math.round(p.note * 4) / 4).replace(".", ",")}/20`}</p></div></a>`; }).join("")}
  </section>`;
}

function tableauDeBord(el) {
  const p = profil();
  const s = serie();
  const c = compterEtats();
  const prochaine = prochaineReparation();
  const diag = p.diagnostic;
  const ids = diag ? diag.items.map((i) => i.erreur).filter((id) => erreur(id)) : [];
  const groupes = grouperParRacine(ids);
  const part = assurerPlan();
  const jr = part?.date ? joursRestants(part.date) : null;
  const r = etatRevision();
  const ex = examenEnCours();
  const auj = jourISO();
  const at = profil().ateliers || {}, co = profil().infoCode || {};
  const atelierDuJour = ATELIERS.find((a) => !at[a.id]) || ATELIERS.slice().sort((x, y) => (at[x.id].meilleur / at[x.id].total) - (at[y.id].meilleur / at[y.id].total))[0];
  const codeDuJour = CODE_INFO.find((x) => !co[x.id]?.ok);
  const faitAuj = (t) => t && jourISO(new Date(t)) === auj;

  const etapes = [
    { fait: r.faites >= r.objectif, titre: r.faites >= r.objectif ? "Révision du jour faite" : `Révision : ${r.faites ? `encore ${r.objectif - r.faites} questions` : `${r.objectif} questions`}`, meta: "Tes notions fragiles reviennent au bon moment.", lien: "#/revision?go=1", bouton: r.faites ? "Continuer" : "Commencer", ico: ICONES.reviser },
    prochaine ? { fait: false, titre: `Réparer la racine : ${notion(prochaine.notion).titre}`, meta: prochaine.erreurs.length ? `Elle explique ${pluriel(prochaine.erreurs.length, "de tes erreurs", "de tes erreurs")}.` : `${notion(prochaine.notion).niveau} · ${prochaine.etat === "trou" ? "un trou à combler" : "notion fragile"}`, lien: `#/notion/${prochaine.notion}`, bouton: "Réparer", ico: ICONES.cours }
      : { fait: false, titre: "Trouver tes vraies racines", meta: "Un diagnostic de 10 minutes allume ta carte des notions.", lien: "#/diagnostic", bouton: "Diagnostic", ico: ICONES.diagnostic },
    atelierDuJour && { fait: faitAuj(at[atelierDuJour.id]?.date), titre: `Rédiger : ${atelierDuJour.titre}`, meta: "Une démonstration ligne par ligne, comme au partiel.", lien: `#/ateliers/${atelierDuJour.id}`, bouton: "Rédiger", ico: ICONES.demonstrations },
    codeDuJour && { fait: false, titre: `Écrire du code : ${codeDuJour.titre}`, meta: "Python l'exécute et te dit où est l'erreur.", lien: `#/info/code/${codeDuJour.id}`, bouton: "Coder", ico: ICONES.info },
  ].filter(Boolean);

  const matieres = [
    ...PROGRAMME.map((m) => { const pr = preparation(m.id); return { titre: m.titre, val: pr.pct, texte: `${pr.pct} % prêt`, lien: "#/programme" }; }),
    { titre: "Informatique", val: Math.round(100 * CODE_INFO.filter((x) => co[x.id]?.ok).length / CODE_INFO.length), texte: `${CODE_INFO.filter((x) => co[x.id]?.ok).length}/${CODE_INFO.length} fonctions écrites`, lien: "#/info" },
  ];

  remplir(el, `
    <header class="entete">
      <span class="etiquette">${p.demo ? "Profil de démo" : esc(dateLongue(auj))}</span>
      <h1 class="titre">${jr != null && jr >= 0 ? (jr === 0 ? "Partiel aujourd'hui." : `Partiel ${jr === 1 ? "demain" : `dans ${jr} jours`}.`) : s > 1 ? `${s} jours d'affilée.` : "Content de te revoir."}</h1>
      <p class="chapo">${etapes.filter((e) => !e.fait).length ? `Ta séance d'aujourd'hui : ${pluriel(etapes.filter((e) => !e.fait).length, "étape", "étapes")}, dans l'ordre.` : "Séance du jour terminée. Un examen blanc pour finir ?"}</p>
    </header>
    ${ex && !ex.rendu ? `<a class="bloc bandeau-examen rangee" href="#/examen/epreuve"><b>Examen blanc en cours</b><span>Reprendre là où tu t'es arrêté</span></a>` : ""}
    <ol class="seance rangee">${etapes.map((e, k) => `<li class="bloc seance-etape ${e.fait ? "fait" : ""}">
      <span class="seance-num">${e.fait ? ICONES.coche : k + 1}</span>
      <div class="seance-texte"><b>${esc(e.titre)}</b><span>${esc(e.meta)}</span></div>
      <a class="btn ${k === etapes.findIndex((z) => !z.fait) ? "btn-primaire" : "btn-secondaire"}" href="${e.lien}">${e.ico}${esc(e.bouton)}</a>
    </li>`).join("")}</ol>
    <div class="accueil-bas rangee">
      <section>
        <h2 class="titre-section">Où tu en es</h2>
        <ul class="matieres">${matieres.map((m) => `<li><a href="${m.lien}"><span class="matiere-nom">${esc(m.titre)}</span><span class="mini-piste"><span style="width:${m.val}%"></span></span><span class="matiere-val">${esc(m.texte)}</span></a></li>`).join("")}</ul>
        <div class="actions"><a class="btn btn-secondaire" href="#/examens">${ICONES.examens}Examen blanc</a>${part?.date ? `<a class="btn-discret" href="#/partiel">Mon plan jusqu'au partiel</a>` : `<a class="btn-discret" href="#/partiel">Fixer la date du partiel</a>`}</div>
      </section>
      <section>
        <h2 class="titre-section">Tes vraies racines</h2>
        ${groupes.length ? `<p class="petit">Ton dernier diagnostic : ${pluriel(ids.length, "erreur", "erreurs")}, ${pluriel(groupes.length, "vraie cause", "vraies causes")}.</p>
        <ul class="liste-racines">${groupes.slice(0, 3).map((g) => `<li><a href="#/notion/${g.racine}">${esc(notion(g.racine).titre)}</a><span class="liste-racines-meta"><span class="niveau-tag">${esc(notion(g.racine).niveau)}</span>${badgeEtat(etat(g.racine))}</span></li>`).join("")}</ul>`
        : `<p class="petit">Chaque erreur que tu fais est reliée à la notion qui manque vraiment, souvent bien avant la L1. ${c.trou ? `Tu as ${pluriel(c.trou, "trou", "trous")} sur ta carte.` : "Fais un diagnostic pour les trouver."}</p>`}
        <div class="actions"><a class="btn-discret" href="#/carte">Ma carte des notions</a></div>
      </section>
    </div>`);
}

export async function vue(el, { naviguer }) {
  const dessiner = () => {
    if (estNouveau()) { titrer(""); premiereVisite(el); }
    else { titrer("Accueil"); tableauDeBord(el); }
    el.querySelector("[data-demo]")?.addEventListener("click", () => {
      chargerDemo();
      naviguer("#/");
    });
  };
  dessiner();
}
