// Petits outils d'interface partagés par les vues (aucune vue à part entière ici).
import { NOM } from "../config.js";
import { rendreMaths, echapper } from "../maths.js";
import { monterVisu } from "../visu/index.js";
import { ETATS } from "../moteur/profil.js";

export const esc = echapper;
export { rendreMaths };

export function titrer(t) {
  document.title = t ? `${t} · ${NOM}` : NOM;
}

// Insère du HTML (avec $...$) et rend les maths
export function remplir(el, html) {
  el.innerHTML = html;
  rendreMaths(el);
  return el;
}

export function el(tag, classe = "", html = "") {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (html) { e.innerHTML = html; rendreMaths(e); }
  return e;
}

const SVG = (p, extra = "") => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${extra}>${p}</svg>`;
export const ICONES = {
  accueil: SVG('<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>'),
  diagnostic: SVG('<circle cx="10.5" cy="10.5" r="6"/><path d="m20 20-5-5"/>'),
  carte: SVG('<circle cx="5" cy="6" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="m7.4 7.2 9.2 3.6M7.4 16.8l9.2-3.6"/>'),
  atlas: SVG('<path d="M5 4.5h10.5A3.5 3.5 0 0 1 19 8v12H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>'),
  partiel: SVG('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/>'),
  promo: SVG('<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 5a3.5 3.5 0 0 1 0 7M18.5 14.5A6.5 6.5 0 0 1 21.5 20"/>'),
  profil: SVG('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  scan: SVG('<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M8 12h8"/>'),
  test: SVG('<rect x="4.5" y="3" width="15" height="18" rx="2.5"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>'),
  coach: SVG('<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-5 4v-4h0.5A1.5 1.5 0 0 1 4 14.5z"/><path d="M9 9.5h6M9 12.5h3.5"/>'),
  fermer: SVG('<path d="M6 6l12 12M18 6 6 18"/>'),
  serie: SVG('<path d="M12 3c.8 3.2 5.5 5.2 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.6 1.4-3.9 2.2-5.6.9 1 1.6 2 1.7 3.1.6-2.7.4-5.4 1.6-8z"/>'),
  photo: SVG('<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.4-2h5.6l1.4 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.5"/>'),
  image: SVG('<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5.5-5 4 3.5 2.5-2 4.5 3.5"/>'),
  envoyer: SVG('<path d="M4 12 20 4l-4 16-4.5-6.5z"/><path d="m11.5 13.5 4-4"/>'),
  labo: SVG('<path d="M9.5 3.5h5M10.5 3.5v5.5L5 18.5A1.5 1.5 0 0 0 6.3 20.5h11.4a1.5 1.5 0 0 0 1.3-2L13.5 9V3.5"/><path d="M7.5 14.5h9"/>'),
  cours: SVG('<path d="M3.5 6.5 12 3l8.5 3.5L12 10z"/><path d="M7 8.5V14c1.5 1.5 3.2 2 5 2s3.5-.5 5-2V8.5"/><path d="M20.5 6.5V12"/>'),
  reviser: SVG('<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>'),
  programme: SVG('<path d="M5 4.5h14v15H5z"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/><path d="M5 4.5 7 3h10l2 1.5"/>'),
  demonstrations: SVG('<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/><path d="M13 20h7"/>'),
  ateliers: SVG('<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7 3 3"/>'),
  info: SVG('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
  examens: SVG('<path d="M7 3.5h7.5L19 8v12.5H7z"/><path d="M14.5 3.5V8H19"/><path d="m9.5 14 2 2 4-4.5"/>'),
  coche: SVG('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  recherche: SVG('<circle cx="10.5" cy="10.5" r="6"/><path d="m20 20-5-5"/>'),
  retour: SVG('<path d="M15 5 8 12l7 7"/>'),
  logo: '<svg class="logo-marque" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 9v6M16 15l-8 7M16 15l8 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="7" r="4.2" fill="currentColor"/><circle cx="7" cy="24" r="3.6" fill="#fff" stroke="currentColor" stroke-width="2.6"/><circle cx="25" cy="24" r="3.6" fill="#fff" stroke="currentColor" stroke-width="2.6"/></svg>',
};

export function badgeEtat(etat, { court = false } = {}) {
  const info = ETATS[etat] || ETATS.inconnue;
  return `<span class="etat etat-${etat}"><i aria-hidden="true"></i>${esc(court ? info.nom : info.nom)}</span>`;
}

export function barreMaitrise(m, etiquette = "Maîtrise") {
  const v = m == null ? 0 : Math.round(m * 100);
  const lib = m == null ? "pas encore évaluée" : `${v} %`;
  return `<div class="maitrise" role="img" aria-label="${esc(etiquette)} : ${lib}"><span class="maitrise-piste"><span class="maitrise-jauge" style="width:${v}%"></span><span class="maitrise-seuil s1"></span><span class="maitrise-seuil s2"></span></span><span class="maitrise-val">${lib}</span></div>`;
}

export function autocollant(texte, classe = "") {
  return `<span class="autocollant ${classe}">${esc(texte)}</span>`;
}

export function pourcent(x) {
  return `${Math.round(x * 100)} %`;
}

export function pluriel(n, un, plusieurs) {
  return `${n} ${n > 1 ? plusieurs : un}`;
}

// Mélange stable (même ordre à chaque affichage pour une même graine)
export function melanger(liste, graine = "") {
  let h = 2166136261;
  for (const c of String(graine)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const r = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export const mouvementReduit = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Monte une visualisation avec un repli propre si le module manque ou plante.
export async function monterVisuSure(zone, ref, options = {}, repli = {}) {
  zone.innerHTML = `<div class="visu-attente" aria-live="polite"><span class="pastille-chargement" aria-hidden="true"></span>Chargement de la visualisation</div>`;
  if (!ref?.id) { afficherRepliVisu(zone, repli); return null; }
  try {
    const ctrl = await monterVisu(zone, ref, options);
    if (!ctrl && !zone.querySelector(".visu")) { afficherRepliVisu(zone, repli); return null; }
    return ctrl || { detruire() {} };
  } catch (e) {
    console.info("Visualisation indisponible :", ref.id, e?.message || e);
    afficherRepliVisu(zone, repli);
    return null;
  }
}

export function afficherRepliVisu(zone, { faux = "", juste = "", regle = "", texte = "" } = {}) {
  zone.innerHTML = `<div class="visu-repli">
    <p class="visu-repli-titre">La visualisation interactive arrive bientôt.</p>
    <p class="visu-repli-texte">${esc(texte || "En attendant, compare les deux écritures : c'est là que tout se joue.")}</p>
    ${faux || juste ? `<div class="duo">${faux ? `<div class="formule formule-faux"><span class="formule-lib">Faux</span><div>${esc(faux)}</div></div>` : ""}${juste ? `<div class="formule formule-juste"><span class="formule-lib">Juste</span><div>${esc(juste)}</div></div>` : ""}</div>` : ""}
    ${regle ? `<div class="regle-bloc">${esc(regle)}</div>` : ""}
  </div>`;
  rendreMaths(zone);
}

// Date lisible : « jeudi 24 décembre »
export function dateLongue(iso, { annee = false } = {}) {
  const [a, m, j] = iso.split("-").map(Number);
  return new Date(a, m - 1, j).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", ...(annee ? { year: "numeric" } : {}) });
}
export function dateCourte(iso) {
  const [a, m, j] = iso.split("-").map(Number);
  return new Date(a, m - 1, j).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
}
// Horodatage -> date ISO locale (pour dateLongue)
export function jourDe(t) {
  const d = new Date(t);
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
