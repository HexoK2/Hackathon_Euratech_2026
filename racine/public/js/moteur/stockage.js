// Stockage local (localStorage) avec le préfixe de config.js. Repli en mémoire si le navigateur refuse.
import { CLE_STOCKAGE } from "../config.js";

const memoire = new Map();
let dispo = true;
try {
  const t = CLE_STOCKAGE + "__test";
  window.localStorage.setItem(t, "1");
  window.localStorage.removeItem(t);
} catch {
  dispo = false;
}

export function lire(cle, defaut = null) {
  const k = CLE_STOCKAGE + cle;
  try {
    const brut = dispo ? window.localStorage.getItem(k) : memoire.get(k);
    if (brut == null) return defaut;
    return JSON.parse(brut);
  } catch {
    return defaut;
  }
}

export function ecrire(cle, valeur) {
  const k = CLE_STOCKAGE + cle;
  const brut = JSON.stringify(valeur);
  try {
    if (dispo) window.localStorage.setItem(k, brut);
    else memoire.set(k, brut);
  } catch {
    memoire.set(k, brut);
  }
}

export function effacer(cle) {
  const k = CLE_STOCKAGE + cle;
  try { if (dispo) window.localStorage.removeItem(k); } catch { /* rien */ }
  memoire.delete(k);
}

// Efface toutes les clés de l'application (et seulement elles)
export function toutEffacer() {
  try {
    if (dispo) {
      const cles = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(CLE_STOCKAGE)) cles.push(k);
      }
      cles.forEach((k) => window.localStorage.removeItem(k));
    }
  } catch { /* rien */ }
  memoire.clear();
}
