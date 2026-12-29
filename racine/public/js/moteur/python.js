// Interface avec le worker Python. Un appel = le code de l'étudiant exécuté sur une liste de tests,
// chacun dans un espace de noms neuf. Au-delà du délai, on suppose une boucle infinie et on relance le worker.
let worker = null, suivant = 1;
const attente = new Map();
let pretPromesse = null;

function creer() {
  worker = new Worker(new URL("./python-worker.js", import.meta.url), { type: "module" });
  worker.onmessage = (ev) => { const r = attente.get(ev.data.id); if (r) { attente.delete(ev.data.id); r(ev.data); } };
  worker.onerror = (e) => { for (const [id, r] of attente) { attente.delete(id); r({ interne: e.message || "Python n'a pas pu démarrer" }); } };
  pretPromesse = null;
}

function envoyer(msg, delai) {
  if (!worker) creer();
  const id = suivant++;
  return new Promise((ok) => {
    let fini = false;
    const t = delai ? setTimeout(() => {
      if (fini) return; fini = true; attente.delete(id);
      worker.terminate(); worker = null; pretPromesse = null;
      ok({ delai: true });
    }, delai) : null;
    attente.set(id, (r) => { if (fini) return; fini = true; clearTimeout(t); ok(r); });
    worker.postMessage({ id, ...msg });
  });
}

// Charge Python (quelques secondes la première fois, ensuite en cache).
export function prechauffer() {
  if (!worker) creer();
  if (!pretPromesse) pretPromesse = envoyer({ code: null }, 0);
  return pretPromesse;
}

export async function executer(code, tests, delai = 4000) {
  const r = await prechauffer();
  if (!r || !r.pret) {
    // Python n'a pas pu se charger : on repart de zéro au prochain essai, et surtout pas de faux « boucle infinie »
    if (worker) worker.terminate();
    worker = null; pretPromesse = null;
    return { interne: "Python n'a pas pu se charger (connexion lente ou coupée). Recharge la page puis réessaie." };
  }
  return envoyer({ code, tests }, delai);
}
