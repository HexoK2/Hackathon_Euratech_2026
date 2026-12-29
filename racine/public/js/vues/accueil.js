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
  const niv = niveauXP(p.xp);
  const s = serie();
  const c = compterEtats();
  const prochaine = prochaineReparation();
  const diag = p.diagnostic;
  const ids = diag ? diag.items.map((i) => i.erreur).filter((id) => erreur(id)) : [];
  const groupes = grouperParRacine(ids);
  const part = assurerPlan();
  const jr = part?.date ? joursRestants(part.date) : null;
  const tachesAuj = part?.plan?.jours?.find((j) => j.date === jourISO())?.taches || [];

  let blocProchaine;
  if (prochaine) {
    const no = notion(prochaine.notion);
    const nbErr = prochaine.erreurs.length;
    blocProchaine = `
      <section class="bloc bloc-fort prochaine">
        <p class="sur-titre">Ta prochaine réparation</p>
        <h2 class="prochaine-titre">${esc(no.titre)}</h2>
        <p class="prochaine-meta"><span class="niveau-tag">${esc(no.niveau)}</span>${badgeEtat(prochaine.etat)}${nbErr ? `<span class="prochaine-explique">explique ${pluriel(nbErr, "de tes erreurs", "de tes erreurs")}</span>` : ""}</p>
        ${no.resume ? `<p class="prochaine-resume">${esc(no.resume)}</p>` : ""}
        <div class="actions">
          ${prochaine.erreurLabo ? `<a class="btn btn-secondaire" href="#/labo/${esc(prochaine.erreurLabo)}">${ICONES.labo}Voir la conséquence</a>` : ""}
          <a class="btn btn-primaire" href="#/notion/${esc(prochaine.notion)}">${ICONES.cours}Réparer ${prochaine.etat === "trou" ? "la racine" : "cette notion"}</a>
        </div>
        ${prochaine.reste ? `<p class="petit">Ensuite : ${pluriel(prochaine.reste, "autre notion", "autres notions")} dans ton parcours.</p>` : ""}
      </section>`;
  } else {
    blocProchaine = `
      <section class="bloc bloc-fort prochaine">
        <p class="sur-titre">Ta prochaine réparation</p>
        <h2 class="prochaine-titre">${c.inconnue === NOTIONS.length ? "Commence par un diagnostic" : "Rien d'urgent à réparer"}</h2>
        <p class="prochaine-resume">${c.inconnue === NOTIONS.length ? "Dix minutes pour allumer ta carte et trouver tes vraies racines." : "Aucun trou ni notion fragile sur ton parcours. Un nouveau diagnostic peut en révéler d'autres."}</p>
        <div class="actions"><a class="btn btn-primaire" href="#/diagnostic">Faire un diagnostic</a></div>
      </section>`;
  }

  remplir(el, `
    <header class="entete">
      <span class="etiquette">${p.demo ? "Profil de démo" : "Ton tableau de bord"}</span>
      <h1 class="titre">${s > 1 ? `${s} jours d'affilée. On continue.` : "Content de te revoir."}</h1>
    </header>
    ${blocPartiels()}
    <div class="tableau">
      ${blocProchaine}
      <aside class="colonne-stats">
        <div class="bloc stat-xp">
          <span class="autocollant autocollant-grand">${p.xp} XP</span>
          <div><p class="stat-lib">Niveau ${niv.rang}</p><p class="stat-val">${esc(niv.nom)}</p>
          <span class="niveau-piste"><span style="width:${Math.round(niv.progression * 100)}%"></span></span>
          <p class="petit">${niv.max ? `${niv.reste} XP avant ${esc(niv.suivant)}` : "Niveau maximal"}</p></div>
        </div>
        <div class="bloc stat-ligne">
          <span class="stat-ico">${ICONES.serie}</span>
          <div>${s ? `<p class="stat-val">${pluriel(s, "jour", "jours")}</p><p class="stat-lib">de série</p>` : `<p class="stat-val">Lance ta série</p><p class="stat-lib">Un exercice par jour suffit</p>`}</div>
        </div>
        ${part?.date && jr != null && jr >= 0 ? `
        <a class="bloc stat-partiel" href="#/partiel">
          <span class="compte-rebours"><b>${jr === 0 ? "J" : `J-${jr}`}</b></span>
          <div><p class="stat-val">${jr === 0 ? "Partiel aujourd'hui" : `Partiel ${jr === 1 ? "demain" : `dans ${jr} jours`}`}</p><p class="stat-lib">${esc(dateLongue(part.date))}</p></div>
        </a>` : `
        <a class="bloc stat-partiel stat-partiel-vide" href="#/partiel">
          <span class="stat-ico">${ICONES.partiel}</span>
          <div><p class="stat-val">Un partiel bientôt ?</p><p class="stat-lib">Construis ton plan jour par jour</p></div>
        </a>`}
      </aside>
    </div>
    <div class="grille-2 rangee">
      <section class="bloc carte-mini">
        <div class="bloc-tete"><h2>Ma carte</h2><a class="lien" href="#/carte">Ouvrir</a></div>
        <a class="carte-mini-graphe" href="#/carte" aria-label="Ouvrir ma carte" data-mini></a>
        <ul class="legende-etats legende-compacte">
          ${["solide", "fragile", "trou", "inconnue"].map((e) => `<li class="legende-${e}"><i aria-hidden="true"></i><b>${c[e]}</b> ${e}${c[e] > 1 ? "s" : ""}</li>`).join("")}
        </ul>
      </section>
      <section class="bloc bloc-pile">
        ${tachesAuj.length ? `
          <div class="bloc-tete"><h2>Aujourd'hui</h2><a class="lien" href="#/partiel">Mon plan</a></div>
          <ul class="taches-auj">${tachesAuj.map((t) => { const l = libelleTache(t); const fait = part.fait?.[t.id]; return `<li class="${fait ? "fait" : ""}"><a href="${l.lien}"><span class="tache-type tache-${t.type}">${esc(t.type === "blanc" ? "Examen" : t.type === "pieges" || t.type === "piege" ? "Pièges" : t.type === "labo" ? "Labo" : "Cours")}</span><span class="tache-titre">${esc(l.titre)}</span><span class="tache-duree">${l.duree} min</span></a></li>`; }).join("")}</ul>` : ""}
        ${diag ? `
          <div class="bloc-tete${tachesAuj.length ? " bloc-tete-sep" : ""}"><h2>Ton dernier diagnostic</h2><a class="lien" href="#/resultat">Revoir</a></div>
          <p class="resume-chiffres"><b>${pluriel(ids.length, "erreur", "erreurs")}</b>, <b>${pluriel(groupes.length, "vraie cause", "vraies causes")}</b>.</p>
          <ul class="liste-racines">${groupes.slice(0, 3).map((g) => `<li><span>${esc(notion(g.racine).titre)}</span><span class="liste-racines-meta"><span class="niveau-tag">${esc(notion(g.racine).niveau)}</span>${badgeEtat(etat(g.racine))}</span></li>`).join("")}</ul>`
        : tachesAuj.length ? "" : `<div class="bloc-tete"><h2>Ton diagnostic</h2></div><p>Pas encore de diagnostic. Dix minutes suffisent pour trouver tes vraies racines.</p>`}
        <div class="actions actions-serrees">
          <a class="btn btn-secondaire btn-petit" href="#/test">Test express</a>
          <a class="btn btn-secondaire btn-petit" href="#/scan">Scanner une copie</a>
        </div>
      </section>
    </div>`);
  dessinerGraphe(el.querySelector("[data-mini]"), { mini: true, etiquette: `Miniature de ta carte : ${c.solide} solides, ${c.fragile} fragiles, ${c.trou} trous, ${c.inconnue} inconnues` });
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
