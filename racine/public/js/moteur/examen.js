// Examens blancs : composition du sujet (adaptée à la maîtrise de chaque chapitre), sauvegarde de la copie,
// correction automatique des calculs et QCM, auto-évaluation guidée des rédactions, note sur 20.
import { profil, sauver, maitrise, noterErreur, noterReussite, gagnerXP } from "./profil.js";
import { EPREUVES, BLOC, blocDe, NIVEAUX_EXAMEN, PARTIELS } from "../donnees/examens.js";
import { CHAPITRE } from "../donnees/programme.js";
import { corriger } from "../vues/exercice.js";

export const MODES = {
  adapte: { nom: "Adapté à mon niveau", detail: "Chaque exercice suit ta maîtrise du chapitre" },
  partiel: { nom: "Niveau partiel", detail: "Le niveau d'un vrai sujet, pour tous les chapitres" },
  fondamentaux: { nom: "Fondamentaux", detail: "Les questions qu'on ne doit pas rater" },
  exigeant: { nom: "Exigeant", detail: "Pour viser la mention" },
};

export function epreuve(id) {
  return EPREUVES.find((e) => e.id === id) || null;
}

// Niveau conseillé pour un chapitre, d'après la maîtrise moyenne de ses notions (une notion jamais vue compte 0,3)
export function niveauConseille(idChap) {
  const ids = CHAPITRE.get(idChap)?.notions || [];
  if (!ids.length) return 2;
  const moy = ids.reduce((s, id) => s + (maitrise(id) ?? 0.3), 0) / ids.length;
  return moy < 0.45 ? 1 : moy < 0.75 ? 2 : 3;
}

export function composerSujet(idEpreuve, mode = "adapte", idPartiel = null) {
  const ep = epreuve(idEpreuve);
  if (!ep) return null;
  const base = { id: `${idEpreuve}-${Date.now()}`, epreuve: idEpreuve, debut: Date.now(), reponses: {}, brouillons: {}, autoeval: {}, pouces: {}, rendu: null };
  const pa = idPartiel ? PARTIELS.find((p) => p.id === idPartiel && p.epreuve === idEpreuve) : null;
  if (pa) return { ...base, format: "partiel", partiel: pa.id, mode: "partiel", duree: pa.duree, blocs: pa.exercices.map((e) => ({ chapitre: e.chapitre, niveau: 2, bloc: e.id })) };
  const fixe = { partiel: 2, fondamentaux: 1, exigeant: 3 }[mode];
  const blocs = ep.chapitres.map((ch) => {
    const niveau = fixe || niveauConseille(ch);
    return { chapitre: ch, niveau, bloc: blocDe(ch, niveau)?.id };
  }).filter((b) => b.bloc);
  return { ...base, format: "entrainement", mode, duree: ep.duree, blocs };
}

export function partielsDe(idEpreuve) {
  return PARTIELS.filter((p) => p.epreuve === idEpreuve);
}

export function enCours() { return profil().examenEnCours || null; }
export function demarrer(idEpreuve, mode, idPartiel = null) {
  const s = composerSujet(idEpreuve, mode, idPartiel);
  profil().examenEnCours = s;
  sauver();
  return s;
}
export function abandonner() { profil().examenEnCours = null; sauver(); }
export function memoriser() { sauver(); }

export function questionsDe(sujet) {
  const out = [];
  sujet.blocs.forEach((b, i) => {
    const bloc = BLOC.get(b.bloc);
    for (const q of bloc.questions) out.push({ cle: `${b.bloc}/${q.id}`, numBloc: i + 1, bloc, q });
  });
  return out;
}

export function rendre(sujet) {
  sujet.rendu = Date.now();
  sauver();
}

// Correction : points par question, par exercice, total sur 20 (arrondi au quart de point)
export function corrigerSujet(sujet) {
  const details = [];
  for (const { cle, numBloc, bloc, q } of questionsDe(sujet)) {
    const rep = sujet.reponses[cle];
    const pouce = !!sujet.pouces?.[cle];
    let points = 0, ok = null, erreur = null, aEvaluer = false;
    if (q.type === "redaction") {
      const coches = sujet.autoeval[cle];
      if (Array.isArray(coches)) points = coches.reduce((s, i) => s + (q.criteres[i]?.points || 0), 0);
      else aEvaluer = true;
      ok = points >= q.points * 0.75;
    } else if (rep == null || rep === "") {
      ok = false;
    } else {
      const r = corriger(q, rep);
      ok = r.ok; erreur = r.erreur;
      points = ok ? q.points : 0;
    }
    if (pouce) points = points / 2;
    details.push({ cle, numBloc, bloc: bloc.id, q, rep, points, pouce, ok, erreur, aEvaluer, vide: q.type !== "redaction" && (rep == null || rep === "") });
  }
  const parBloc = sujet.blocs.map((b, i) => {
    const d = details.filter((x) => x.numBloc === i + 1);
    return { ...b, titre: BLOC.get(b.bloc).titre, points: d.reduce((s, x) => s + x.points, 0), max: BLOC.get(b.bloc).total };
  });
  const brut = details.reduce((s, x) => s + x.points, 0);
  const note = Math.round(brut * 4) / 4;
  return { details, parBloc, note, aEvaluer: details.filter((d) => d.aEvaluer).length };
}

// Enregistre la note, met à jour la carte (chaque question compte comme une preuve) et donne l'XP
export function valider(sujet) {
  const res = corrigerSujet(sujet);
  const p = profil();
  for (const d of res.details) {
    if (d.ok) noterReussite(d.q.notion, "examen", d.q.type === "redaction" ? 0.1 : 0.06);
    else if (d.erreur) noterErreur(d.erreur, "examen", { notionId: d.q.notion, differer: true });
    else noterErreurSansIdee(d.q.notion);
  }
  const niveauMoyen = sujet.blocs.reduce((s, b) => s + b.niveau, 0) / sujet.blocs.length;
  const copie = { ...sujet, fini: Date.now(), note: res.note, niveauMoyen, parBloc: res.parBloc.map((b) => ({ chapitre: b.chapitre, niveau: b.niveau, points: b.points, max: b.max })) };
  p.examens = [...(p.examens || []), copie].slice(-30);
  p.examenEnCours = null;
  sauver();
  gagnerXP(20 + Math.round(res.note * 4), `Examen blanc : ${String(res.note).replace(".", ",")}/20`);
  return copie;
}

// Une question ratée sans idée fausse identifiée : la notion baisse un peu (pas de chute brutale)
function noterErreurSansIdee(idNotion) {
  const m = maitrise(idNotion);
  profil().maitrise[idNotion] = Math.max(0.05, Math.round(((m ?? 0.45) - 0.08) * 1000) / 1000);
  profil().preuves.push({ t: Date.now(), source: "examen", notion: idNotion, ok: false });
}

export function historique(idEpreuve = null) {
  return (profil().examens || []).filter((e) => !idEpreuve || e.epreuve === idEpreuve);
}

export { NIVEAUX_EXAMEN, EPREUVES };
