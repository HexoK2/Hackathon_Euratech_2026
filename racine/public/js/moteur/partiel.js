// Mode partiel : plan jour par jour (répétition espacée sur les idées fausses récurrentes et les racines)
// et partiel blanc de 8 questions qui privilégie les pièges.
import { NOTIONS, EXERCICES, TEST_EXPRESS, notion, erreur, ancetres, exercicePiege } from "./racine.js";
import { profil, etat, maitrise, erreursVues, recurrentes, jourISO, decalerJour, ecartJours, fixerPartiel } from "./profil.js";
import { parcours } from "./parcours.js";
import { notionsProgramme } from "../donnees/programme.js";

export const MAX_JOURS = 28;

export function notionsL1() {
  return NOTIONS.filter((n) => n.niveau === "L1").map((n) => n.id);
}

export function perimetreIds(perimetre) {
  if (perimetre === "analyse" || perimetre === "algebre") return notionsProgramme(perimetre);
  if (perimetre === "tout" || !Array.isArray(perimetre) || !perimetre.length) {
    const prog = notionsProgramme();
    return prog.length ? prog : NOTIONS.map((n) => n.id);
  }
  return perimetre;
}

export function joursRestants(date) {
  return ecartJours(jourISO(), date);
}

const tache = (type, ref, k, extra = {}) => ({ id: `${type}:${ref}:${k}`, type, ref, ...extra });

export function libelleTache(t) {
  if (t.type === "labo") return { titre: `Labo : ${erreur(t.ref)?.titre || t.ref}`, detail: "Voir la conséquence et la réparer", duree: 5, lien: `#/labo/${t.ref}` };
  if (t.type === "cours") return { titre: `Réparer : ${notion(t.ref).titre}`, detail: `${notion(t.ref).niveau} · cours sur-mesure et 3 exercices`, duree: 15, lien: `#/notion/${t.ref}` };
  if (t.type === "piege") {
    const e = erreur(t.ref);
    return { titre: `Revoir le piège : ${e?.titre || t.ref}`, detail: "Répétition espacée sur une idée fausse récurrente", duree: 5, lien: e?.visu ? `#/labo/${t.ref}` : `#/notion/${e?.notion || ""}` };
  }
  if (t.type === "pieges") return { titre: `Exercices pièges : ${notion(t.ref).titre}`, detail: `${notion(t.ref).niveau} · entraînement ciblé`, duree: 10, lien: `#/notion/${t.ref}` };
  if (t.type === "blanc") {
    if (t.ref === "final") {
      const pa = profil().partiel;
      const ep = pa?.perimetre === "algebre" ? "algebre" : "analyse";
      return { titre: "Examen blanc complet", detail: "Sujet de 2 h noté sur 20, en conditions réelles", duree: 120, lien: `#/examens?epreuve=${ep}` };
    }
    return { titre: "Mini-partiel d'étape", detail: "8 questions qui visent tes pièges", duree: 20, lien: "#/partiel/blanc" };
  }
  return { titre: t.type, detail: "", duree: 5, lien: "#/" };
}

// Construit le plan. Retourne { debut, date, jours: [{ date, taches: [...] }], horsPlan: n }
export function genererPlan({ date, perimetre }) {
  const auj = jourISO();
  const total = ecartJours(auj, date);
  if (!(total >= 1)) return null;
  const D = Math.min(total, MAX_JOURS);
  const debut = decalerJour(date, -D);
  const jours = Array.from({ length: D }, (_, i) => ({ date: decalerJour(debut, i), taches: [] }));
  const dernier = D - 1;
  const ids = perimetreIds(perimetre);
  const etapes = parcours(ids);
  const vues = erreursVues();
  const rec = new Set(recurrentes());
  const racines = new Set(vues.map((v) => erreur(v)?.racine).filter(Boolean));

  const limite = D === 1 ? 1 : dernier; // les jours de travail (la veille est réservée au partiel blanc)
  const place = (t, depuis, max = 3) => {
    for (let d = Math.max(0, depuis); d < limite; d++) {
      if (jours[d].taches.length < max) { jours[d].taches.push(t); return d; }
    }
    return -1;
  };

  // Partiel blanc final (veille) et d'étape (milieu) si le plan est assez long
  jours[dernier].taches.push(tache("blanc", "final", 0));
  if (D >= 9) jours[Math.floor(dernier / 2)].taches.push(tache("blanc", "etape", 0));

  // Lots : pour chaque notion du parcours, éventuellement un labo puis le cours
  const dejaLabo = new Set();
  const lots = etapes.map((et) => {
    const lot = [];
    for (const idE of et.erreurs) {
      const e = erreur(idE);
      if (e?.visu && !dejaLabo.has(idE) && !profil().erreurs[idE]?.comprise) { lot.push(tache("labo", idE, 0)); dejaLabo.add(idE); break; }
    }
    lot.push(tache("cours", et.notion, 0));
    return { et, lot };
  });
  // Densité : 2 tâches par jour si ça tient, sinon 3 (jamais plus)
  const besoin = lots.reduce((n, l) => n + l.lot.length, 0);
  const parJour = D === 1 ? 3 : Math.min(3, Math.max(2, Math.ceil(besoin / Math.max(1, limite))));
  let curseur = 0, horsPlan = 0;
  const dejaPiege = new Set();
  for (const { et, lot } of lots) {
    let jourCours = -1;
    for (const t of lot) {
      while (curseur < limite && jours[curseur].taches.length >= parJour) curseur++;
      const d = curseur < limite ? place(t, curseur, parJour) : -1;
      if (d < 0) horsPlan++;
      else jourCours = d;
    }
    // Répétition espacée : chaque idée fausse récurrente (ou racine) revient à J+2, J+5, J+10, une seule série par idée
    if (jourCours >= 0) {
      const cible = et.erreurs.find((id) => (rec.has(id) || racines.has(et.notion)) && !dejaPiege.has(id));
      if (cible) dejaPiege.add(cible);
      [2, 5, 10].forEach((ecart, k) => {
        if (jourCours + ecart >= limite) return;
        if (!cible && k > 0) return; // sans idée fausse ciblée, un seul retour d'entraînement suffit
        const t = cible ? tache("piege", cible, `${et.notion}-${k + 1}`) : tache("pieges", et.notion, k + 1);
        place(t, jourCours + ecart, 3);
      });
    }
  }
  // Les jours encore légers : exercices pièges sur les notions du périmètre, les plus faibles d'abord
  const aTravailler = [...ids].sort((a, b) => (maitrise(a) ?? 0.3) - (maitrise(b) ?? 0.3));
  let k = 0;
  for (let d = 0; d < limite && D > 1 && aTravailler.length; d++) {
    let essais = 0;
    while (jours[d].taches.length < 2 && essais++ < aTravailler.length * 2) {
      const id = aTravailler[k % aTravailler.length];
      k++;
      if (jours[d].taches.some((t) => t.ref === id)) continue;
      jours[d].taches.push(tache("pieges", id, 100 + k));
    }
  }
  return { debut, date, cree: Date.now(), jours, horsPlan };
}

// Génère le plan s'il manque (profil de démo, ancien profil)
export function assurerPlan() {
  const pa = profil().partiel;
  if (pa?.date && !pa.plan && joursRestants(pa.date) >= 1) {
    pa.plan = genererPlan(pa);
    fixerPartiel(pa);
  }
  return pa;
}

// ------------------------------------------------------------------ partiel blanc
function alea(graine) {
  let a = graine >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 8 questions : d'abord les pièges sur TES idées fausses, puis les pièges les plus fréquents, puis le reste.
export function questionsPartielBlanc(perimetre, n = 8) {
  const ids = new Set();
  for (const id of perimetreIds(perimetre)) { ids.add(id); ancetres(id).forEach((a) => ids.add(a)); }
  const vues = new Map(erreursVues().map((id) => [id, profil().erreurs[id].n]));
  const r = alea(Date.now() % 100000);
  const concerne = (x) => ids.has(x.notion) || (x.cible && (ids.has(erreur(x.cible)?.notion) || ids.has(erreur(x.cible)?.racine)));
  const score = (x) => {
    let s = r() * 5;
    if (x.piege && vues.has(x.cible)) s += 100 + vues.get(x.cible) * 10;
    else if (x.piege) s += 50 + (erreur(x.cible)?.frequence || 0) * 40;
    const e = etat(x.notion);
    if (e === "trou") s += 25; else if (e === "fragile") s += 15; else if (e === "inconnue") s += 8;
    return s;
  };
  const pool = EXERCICES.filter((x) => (x.type === "qcm" || x.type === "valeur") && concerne(x)).map((x) => ({ x, s: score(x) }));
  // Repli : les questions du test express
  for (const q of TEST_EXPRESS) if (ids.has(q.notion) || pool.length < n) pool.push({ x: { ...q, type: "qcm", origine: "test" }, s: score(q) - 30 });
  pool.sort((a, b) => b.s - a.s);
  const choisis = [], parNotion = new Map(), vusIds = new Set();
  for (const { x } of pool) {
    if (choisis.length >= n) break;
    if (vusIds.has(x.id)) continue;
    const c = parNotion.get(x.notion) || 0;
    if (c >= 2) continue;
    choisis.push(x); vusIds.add(x.id); parNotion.set(x.notion, c + 1);
  }
  // Si la diversité bloque, on complète sans contrainte
  for (const { x } of pool) {
    if (choisis.length >= n) break;
    if (!vusIds.has(x.id)) { choisis.push(x); vusIds.add(x.id); }
  }
  return choisis;
}

// Pièges pour une idée fausse (utilisé par le labo)
export { exercicePiege };
