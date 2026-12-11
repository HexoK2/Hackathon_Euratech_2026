// Promo SIMULÉE pour la démo (vue enseignant). Aucune donnée réelle, aucun nom : graine fixe,
// tirages construits pour que chaque idée fausse touche à peu près la part `frequence` de la promo.
// Module pur (aucun accès au DOM).
import { ERREURS } from "./erreurs.js";
import { NOTIONS, NIVEAUX } from "./notions.js";

export const TAILLE_PROMO = 180;
export const GRAINE_PROMO = 20261210;

function alea(graine) {
  let a = graine >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const niveaux = Array.isArray(NIVEAUX) && NIVEAUX.length ? NIVEAUX : ["Seconde", "Première", "Terminale", "L1"];
const rang = (niv) => { const i = niveaux.indexOf(niv); return i < 0 ? niveaux.length : i; };

export function genererPromo(n = TAILLE_PROMO, graine = GRAINE_PROMO) {
  const r = alea(graine);
  const ids = new Set(NOTIONS.map((x) => x.id));
  const freq = (e) => Math.max(0, Math.min(1, Number(e.frequence) || 0));
  const racineDe = (e) => (ids.has(e.racine) ? e.racine : ids.has(e.notion) ? e.notion : null);

  // Probabilité d'avoir un trou caché sur chaque racine : un peu au-dessus de l'idée fausse la plus fréquente qu'elle provoque
  const parRacine = new Map();
  for (const e of ERREURS) {
    const rac = racineDe(e);
    if (!rac) continue;
    if (!parRacine.has(rac)) parRacine.set(rac, []);
    parRacine.get(rac).push(e);
  }
  const qRacine = new Map([...parRacine].map(([rac, es]) => [rac, Math.min(0.92, Math.max(...es.map(freq)) * 1.12 + 0.02)]));

  const etudiants = [];
  for (let i = 0; i < n; i++) {
    const fragilite = 0.6 + r() * 0.8; // moyenne 1 : certains étudiants cumulent, d'autres moins
    const trousCaches = new Set();
    for (const [rac, q] of qRacine) if (r() < Math.min(0.97, q * fragilite)) trousCaches.add(rac);
    const pieges = [];
    for (const e of ERREURS) {
      const rac = racineDe(e);
      if (!rac) continue;
      const q = qRacine.get(rac);
      if (trousCaches.has(rac) && r() < Math.min(1, freq(e) / q)) pieges.push(e.id);
    }
    const tombes = new Set(pieges.map((id) => ERREURS.find((e) => e.id === id)?.notion));
    const racinesTouchees = new Set(pieges.map((id) => racineDe(ERREURS.find((e) => e.id === id))));
    const etats = {};
    for (const no of NOTIONS) {
      if (racinesTouchees.has(no.id)) etats[no.id] = "trou";
      else if (tombes.has(no.id)) etats[no.id] = "fragile";
      else {
        const x = r() / fragilite, k = rang(no.niveau);
        etats[no.id] = x < 0.04 + 0.03 * k ? "trou" : x < 0.2 + 0.08 * k ? "fragile" : "solide";
      }
    }
    etudiants.push({ id: `E-${String(i + 1).padStart(3, "0")}`, pieges, etats });
  }

  const pct = (k) => k / n;
  const compte = (pred) => etudiants.filter(pred).length;

  const topPieges = ERREURS
    .map((e) => ({ id: e.id, part: pct(compte((s) => s.pieges.includes(e.id))), frequence: freq(e) }))
    .sort((a, b) => b.part - a.part)
    .slice(0, 10);

  const chaleur = NOTIONS.map((no) => {
    const c = { trou: 0, fragile: 0, solide: 0 };
    for (const s of etudiants) c[s.etats[no.id]]++;
    return { notion: no.id, niveau: no.niveau, trou: pct(c.trou), fragile: pct(c.fragile), solide: pct(c.solide) };
  });

  // À refaire en TD : les racines qui expliquent le plus d'erreurs (somme des fréquences des idées fausses qu'elles causent)
  const aRefaire = [...parRacine]
    .map(([rac, es]) => ({
      racine: rac,
      poids: es.reduce((s, e) => s + freq(e), 0),
      erreurs: es.map((e) => e.id).sort((a, b) => freq(ERREURS.find((e) => e.id === b)) - freq(ERREURS.find((e) => e.id === a))),
      partTrou: pct(compte((s) => s.etats[rac] === "trou")),
    }))
    .sort((a, b) => b.poids - a.poids)
    .slice(0, 5);

  const lycee = new Set(NOTIONS.filter((no) => rang(no.niveau) < niveaux.indexOf("L1")).map((no) => no.id));
  const stats = {
    effectif: n,
    moyennePieges: etudiants.reduce((s, x) => s + x.pieges.length, 0) / n,
    moyenneRacines: etudiants.reduce((s, x) => s + new Set(x.pieges.map((id) => racineDe(ERREURS.find((e) => e.id === id)))).size, 0) / n,
    partTrouLycee: pct(compte((s) => Object.entries(s.etats).some(([id, et]) => et === "trou" && lycee.has(id)))),
    partDiagnostic: 0.87,
  };
  // Part des erreurs commises en Terminale ou en L1 dont la vraie cause est une notion plus ancienne
  let hauts = 0, venusDeBas = 0;
  for (const s of etudiants) for (const id of s.pieges) {
    const e = ERREURS.find((x) => x.id === id);
    const nN = NOTIONS.find((x) => x.id === e?.notion);
    if (!nN || rang(nN.niveau) < 2) continue;
    hauts++;
    if (racineDe(e) !== e.notion) venusDeBas++;
  }
  stats.partCauseAncienne = hauts ? venusDeBas / hauts : 0;

  return { simulee: true, effectif: n, etudiants, topPieges, chaleur, aRefaire, stats };
}

export const PROMO = genererPromo();
