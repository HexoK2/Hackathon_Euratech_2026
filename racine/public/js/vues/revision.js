// Réviser : la session du jour (10 questions), une matière ou un chapitre.
// Répétition espacée, notions faibles d'abord, combo de bonnes réponses, bilan à la fin.
import { notion } from "../moteur/racine.js";
import { noterErreur, noterReussite, gagnerXP, etat } from "../moteur/profil.js";
import { composerSession, noterCarte, noterCombo, etatRevision, compterDues, xpReponse, avancementChapitre, preparation } from "../moteur/revision.js";
import { PROGRAMME, CHAPITRE, MATIERE } from "../donnees/programme.js";
import { esc, titrer, remplir, ICONES, badgeEtat, pluriel } from "./ui.js";
import { monterExercice } from "./exercice.js";

export async function vue(el, { requete, naviguer }) {
  const matiere = MATIERE.has(requete.get("matiere")) ? requete.get("matiere") : null;
  const chapitre = CHAPITRE.has(requete.get("chapitre")) ? requete.get("chapitre") : null;
  if (requete.get("go") || matiere || chapitre) return session(el, { matiere, chapitre, naviguer });
  return choix(el);
}

// ------------------------------------------------------------------ écran de choix
function choix(el) {
  titrer("Réviser");
  const r = etatRevision();
  const dues = compterDues();
  const fait = Math.min(r.faites, r.objectif);
  remplir(el, `
    <header class="entete">
      <span class="etiquette">Révision du jour</span>
      <h1 class="titre">${r.faites >= r.objectif ? "Objectif du jour atteint." : "Dix questions, et tu avances."}</h1>
      <p class="chapo">Chaque jour, ${esc(String(r.objectif))} questions choisies pour toi : d'abord celles qui reviennent (répétition espacée), puis tes notions les plus faibles du programme. Une erreur et la question revient demain ; juste, elle revient de plus en plus tard.</p>
    </header>
    <section class="bloc bloc-fort rev-jour">
      <div class="rev-jour-corps">
        <div class="rev-anneau" style="--p100:${Math.round((fait / r.objectif) * 100)}" role="img" aria-label="${fait} questions sur ${r.objectif} aujourd'hui"><b>${fait}</b><span>sur ${r.objectif}</span></div>
        <div>
          <p class="stat-val">${r.faites ? `${pluriel(r.faites, "question faite", "questions faites")} aujourd'hui, ${r.justes} du premier coup` : "Pas encore de question aujourd'hui"}</p>
          <p class="petit">${dues ? `${pluriel(dues, "question revient", "questions reviennent")} aujourd'hui.` : "Aucune question en retard : on travaille tes notions faibles."}</p>
        </div>
      </div>
      <div class="actions"><a class="btn btn-primaire btn-large" href="#/revision?go=1">${ICONES.reviser}${r.faites ? "Encore 10 questions" : "Commencer ma révision"}</a></div>
    </section>
    <h2 class="titre-section">Ou cible une matière, un chapitre</h2>
    <div class="grille-2">
      ${PROGRAMME.map((m) => {
        const pr = preparation(m.id);
        return `<section class="bloc">
          <div class="bloc-tete"><h2>${esc(m.titre)}</h2><span class="puce-pct">Prêt à ${pr.pct} %</span></div>
          <ul class="rev-chapitres">${m.chapitres.map((c) => {
            const a = avancementChapitre(c.id);
            return `<li><a href="#/revision?chapitre=${c.id}"><span class="rev-chap-titre">${esc(c.titre)}</span><span class="mini-piste" aria-hidden="true"><span style="width:${Math.round(a.couverture * 100)}%"></span></span><span class="rev-chap-pct">${Math.round(a.couverture * 100)} %</span></a></li>`;
          }).join("")}</ul>
          <div class="actions actions-serrees"><a class="btn btn-secondaire btn-petit" href="#/revision?matiere=${m.id}">Réviser toute l'${m.id === "analyse" ? "analyse" : "algèbre"}</a></div>
        </section>`;
      }).join("")}
    </div>`);
}

// ------------------------------------------------------------------ session
function session(el, { matiere, chapitre, naviguer }) {
  const ch = chapitre ? CHAPITRE.get(chapitre) : null;
  const titre = ch ? ch.titre : matiere ? MATIERE.get(matiere).titre : "Révision du jour";
  titrer(titre);
  const n = ch ? 8 : 10;
  const liste = composerSession({ matiere, chapitre, n });
  if (!liste.length) {
    remplir(el, `<div class="vide"><h1 class="titre">Rien à réviser ici pour l'instant.</h1><a class="btn btn-primaire" href="#/revision">Retour</a></div>`);
    return;
  }
  const res = [];
  let i = 0, combo = 0, xp = 0;
  const avantChap = ch ? avancementChapitre(chapitre).couverture : null;

  remplir(el, `
    <header class="rev-tete">
      <a class="lien-retour" href="#/revision">${ICONES.retour}Réviser</a>
      <p class="rev-titre"><b>${esc(titre)}</b>${ch ? `<span class="niveau-tag">Test de chapitre</span>` : ""}</p>
      <div class="rev-barre" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="${liste.length}" aria-valuenow="0"><span></span></div>
      <span class="rev-combo" data-combo hidden></span>
    </header>
    <div data-zone></div>
    <div class="exo-suite" data-suite hidden><button type="button" class="btn btn-primaire" data-suivant>Question suivante</button></div>`);
  const zone = el.querySelector("[data-zone]");
  const barre = el.querySelector(".rev-barre");
  const suite = el.querySelector("[data-suite]");
  const bouton = el.querySelector("[data-suivant]");
  const pastille = el.querySelector("[data-combo]");

  function majCombo() {
    pastille.hidden = combo < 2;
    pastille.textContent = `${combo} d'affilée`;
    pastille.classList.remove("rebond"); void pastille.offsetWidth; pastille.classList.add("rebond");
  }

  function poser() {
    const x = liste[i];
    suite.hidden = true;
    barre.setAttribute("aria-valuenow", String(i));
    barre.firstElementChild.style.width = `${(i / liste.length) * 100}%`;
    let premiere = null;
    monterExercice(zone, x, {
      numero: i + 1, total: liste.length, etiquette: notion(x.notion).titre + " ·",
      onReponse: (r) => {
        if (premiere == null) {
          premiere = r.ok;
          noterCarte(x.id, r.ok);
          if (r.ok) { combo++; noterCombo(combo); } else combo = 0;
          majCombo();
        }
        if (r.provisoire) return;
        if (r.ok) {
          noterReussite(x.notion, "revision", r.premiere ? 0.08 : 0.03);
          const g = xpReponse(true, r.premiere, combo);
          xp += g;
        } else if (r.erreur) noterErreur(r.erreur, "revision", { notionId: x.notion });
        res.push({ x, ok: r.ok, premiere: r.premiere, erreur: r.erreur });
        suite.hidden = false;
        bouton.textContent = i + 1 < liste.length ? "Question suivante" : "Voir mon bilan";
        bouton.focus({ preventScroll: true });
      },
    });
  }
  bouton.addEventListener("click", () => {
    i++;
    if (i < liste.length) { poser(); window.scrollTo({ top: 0 }); }
    else bilan();
  });

  function bilan() {
    const justes = res.filter((r) => r.ok && r.premiere).length;
    if (xp > 0) gagnerXP(xp, `Révision : ${justes}/${res.length} du premier coup`);
    const r = etatRevision();
    const parNotion = new Map();
    for (const x of res) { const k = parNotion.get(x.x.notion) || { ok: 0, n: 0 }; k.n++; if (x.ok && x.premiere) k.ok++; parNotion.set(x.x.notion, k); }
    const apresChap = ch ? avancementChapitre(chapitre).couverture : null;
    const ratees = res.filter((x) => !(x.ok && x.premiere));
    remplir(el, `
      <header class="entete">
        <span class="etiquette">${esc(titre)}</span>
        <h1 class="titre">${justes === res.length ? "Sans faute." : justes >= res.length * 0.7 ? "Belle session." : "C'est en se trompant ici qu'on ne se trompe plus au partiel."}</h1>
        <p class="chapo"><b>${justes} sur ${res.length}</b> du premier coup${xp ? `, +${xp} XP` : ""}. ${ratees.length ? `Les ${pluriel(ratees.length, "question ratée reviendra", "questions ratées reviendront")} dès demain.` : "Ces questions reviendront plus tard pour vérifier que ça tient."}</p>
      </header>
      ${ch ? `<section class="bloc bloc-fort rev-chap-bilan"><p class="sur-titre">${esc(ch.titre)}</p><p class="stat-val">Chapitre maîtrisé à ${Math.round(apresChap * 100)} %</p><span class="mini-piste mini-piste-grande" aria-hidden="true"><span style="width:${Math.round(apresChap * 100)}%"></span></span><p class="petit">${apresChap > avantChap ? `+${Math.round((apresChap - avantChap) * 100)} points depuis le début du test.` : "Refais ce test demain : la répétition fixe les automatismes."}</p></section>` : ""}
      <section class="bloc rangee">
        <h2 class="bloc-titre">Notions travaillées</h2>
        <ul class="rev-notions">${[...parNotion.entries()].map(([id, k]) => `<li><a href="#/notion/${id}">${esc(notion(id).titre)}</a><span class="rev-notions-score">${k.ok}/${k.n}</span>${badgeEtat(etat(id))}</li>`).join("")}</ul>
      </section>
      <div class="actions rangee">
        <a class="btn btn-primaire" href="#/revision?go=1${matiere ? `&matiere=${matiere}` : ""}${chapitre ? `&chapitre=${chapitre}` : ""}" data-encore>Encore ${n} questions</a>
        <a class="btn btn-secondaire" href="#/programme">Voir mon programme</a>
      </div>
      <p class="petit rangee">Aujourd'hui : ${pluriel(r.faites, "question", "questions")}, objectif ${r.objectif}.</p>`);
    el.querySelector("[data-encore]").addEventListener("click", (ev) => { ev.preventDefault(); naviguer(ev.currentTarget.getAttribute("href").replace("go=1", `go=${Date.now()}`)); });
    window.scrollTo({ top: 0 });
  }
  poser();
}
