// Disponibilité de l'IA côté serveur (GET /api/statut -> { ia: boolean }), demandée une seule fois.
// Sans réponse 200 avec ia === true, l'application reste sur ses replis locaux (copies de démo, coach par indices)
// et n'appelle pas /api/scan ni /api/coach : aucune requête vouée à l'échec.
let promesse = null;

export function iaDisponible() {
  if (!promesse) {
    promesse = (async () => {
      try {
        const ctrl = new AbortController();
        const minuterie = setTimeout(() => ctrl.abort(), 4000);
        const r = await fetch("/api/statut", { headers: { Accept: "application/json" }, signal: ctrl.signal });
        clearTimeout(minuterie);
        if (r.status !== 200) return false;
        const j = await r.json();
        return j?.ia === true;
      } catch {
        return false;
      }
    })();
  }
  return promesse;
}

// Après un échec d'appel (clé révoquée, quota) : on bascule sur les replis pour la suite de la session.
export function marquerIndisponible() {
  promesse = Promise.resolve(false);
}
