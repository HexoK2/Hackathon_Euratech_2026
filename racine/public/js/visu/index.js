// Registre des visualisations. Chaque module est chargé à la demande.
export const VISUS = {
  "tangente": () => import("./tangente.js"),
  "aire": () => import("./aire.js"),
  "limite": () => import("./limite.js"),
  "suite": () => import("./suite.js"),
  "exp-log": () => import("./exp-log.js"),
  "cercle-trigo": () => import("./cercle-trigo.js"),
  "identites": () => import("./identites.js"),
  "fractions": () => import("./fractions.js"),
  "inequation": () => import("./inequation.js"),
  "equation": () => import("./equation.js"),
  "transformation": () => import("./transformation.js"),
  "racine-carree": () => import("./racine-carree.js"),
  "logique": () => import("./logique.js"),
  "l1": () => import("./l1.js"),
  "l1b": () => import("./l1b.js"),
};

// Monte la visu `id` (cas `cas`) dans `el`. Retourne le contrôleur { detruire } ou null si inconnue.
export async function monterVisu(el, { id, cas }, options = {}) {
  const charger = VISUS[id];
  if (!charger) { el.textContent = ""; return null; }
  const mod = await charger();
  return mod.monter(el, { cas, ...options });
}

export async function metaVisu(id) {
  const charger = VISUS[id];
  return charger ? (await charger()).meta : null;
}
