// Coach socratique : bouton flottant + panneau de discussion.
// Avec l'IA : POST /api/coach. Sans IA (toute réponse non 200) : échelle d'indices du catalogue,
// puis relances socratiques génériques. Le repli ne donne JAMAIS la réponse.
import { ICONES, esc, rendreMaths } from "./vues/ui.js";
import { erreur as erreurDe, notion as notionDe } from "./moteur/racine.js";
import { resumeCarte } from "./moteur/profil.js";
import { iaDisponible, marquerIndisponible } from "./moteur/ia.js";

const RELANCES = [
  "Essaie avec une valeur simple, par exemple $x = 1$ ou $x = 0$. Les deux écritures donnent-elles le même nombre ?",
  "Quelle règle du cours s'applique ici ? Écris-la mot pour mot avant de calculer quoi que ce soit.",
  "À quelle ligne ton calcul s'éloigne-t-il de cette règle ? Montre-moi l'étape exacte.",
  "Qu'est-ce qui te permettrait de vérifier ton résultat sans refaire tout le calcul ?",
  "Si tu devais l'expliquer à quelqu'un de Seconde, par quoi commencerais-tu ?",
  "Qu'est-ce qui change entre ce que tu as écrit et ce que la règle dit ? Un seul mot suffit.",
];
const TROUVE = /trouv|compris|je crois|j'ai|c'est bon|réponse/i;

let ctx = null;
let bouton = null, panneau = null;
let fil = [];
let iIndice = 0, iRelance = 0, horsLigne = false, attente = false;

export function installer({ erreur = null, notion = null } = {}) {
  retirer();
  ctx = { erreur, notion };
  fil = []; iIndice = 0; iRelance = 0; attente = false;
  bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "coach-bouton";
  bouton.setAttribute("aria-expanded", "false");
  bouton.setAttribute("aria-controls", "coach-panneau");
  bouton.innerHTML = `${ICONES.coach}<span>Coach</span>`;
  bouton.addEventListener("click", () => (panneau ? fermer() : ouvrir()));
  document.body.appendChild(bouton);
}

export function retirer() {
  panneau?.remove(); panneau = null;
  bouton?.remove(); bouton = null;
  ctx = null;
  document.removeEventListener("keydown", surTouche);
}

function surTouche(ev) {
  if (ev.key === "Escape" && panneau) { fermer(); bouton?.focus(); }
}

function sujet() {
  const e = ctx?.erreur ? erreurDe(ctx.erreur) : null;
  if (e) return `l'idée fausse « ${e.titre} »`;
  if (ctx?.notion) return `la notion « ${notionDe(ctx.notion).titre} »`;
  return "ce que tu travailles";
}

function ouvrir() {
  if (!ctx) return;
  panneau = document.createElement("section");
  panneau.id = "coach-panneau";
  panneau.className = "coach-panneau";
  panneau.setAttribute("role", "dialog");
  panneau.setAttribute("aria-labelledby", "coach-titre");
  panneau.innerHTML = `
    <header class="coach-tete">
      <div>
        <h2 id="coach-titre">Coach</h2>
        <p>Il ne te donne pas la réponse : il t'aide à la trouver.</p>
      </div>
      <button type="button" class="icone-btn" data-fermer aria-label="Fermer le coach">${ICONES.fermer}</button>
    </header>
    <p class="coach-sujet">On parle de ${esc(sujet())}</p>
    <div class="coach-fil" role="log" aria-live="polite"></div>
    <div class="coach-suggestions">
      <button type="button" class="puce-btn" data-dire="Donne-moi un indice.">Un indice</button>
      <button type="button" class="puce-btn" data-dire="Je ne comprends pas pourquoi c'est faux.">Je ne comprends pas</button>
      <button type="button" class="puce-btn" data-dire="Je crois que j'ai trouvé.">J'ai trouvé</button>
    </div>
    <form class="coach-saisie">
      <label class="masque" for="coach-entree">Ton message au coach</label>
      <input id="coach-entree" type="text" autocomplete="off" placeholder="Écris ta question ou ton raisonnement">
      <button type="submit" class="btn btn-primaire btn-icone" aria-label="Envoyer">${ICONES.envoyer}</button>
    </form>`;
  document.body.appendChild(panneau);
  bouton?.setAttribute("aria-expanded", "true");
  bouton?.classList.add("ouvert");
  panneau.querySelector("[data-fermer]").addEventListener("click", fermer);
  panneau.querySelectorAll("[data-dire]").forEach((b) => b.addEventListener("click", () => envoyer(b.dataset.dire)));
  const form = panneau.querySelector("form");
  const entree = panneau.querySelector("input");
  form.addEventListener("submit", (ev) => { ev.preventDefault(); const t = entree.value.trim(); if (t) { entree.value = ""; envoyer(t); } });
  document.addEventListener("keydown", surTouche);
  if (!fil.length) {
    const e = ctx.erreur ? erreurDe(ctx.erreur) : null;
    fil.push({ role: "model", local: true, texte: e
      ? `On regarde ensemble ${sujet()}. Je ne vais pas te donner la réponse, mais je peux te poser les bonnes questions. Par quoi veux-tu commencer ?`
      : `On travaille ${sujet()}. Dis-moi où tu bloques : je te pose des questions, tu trouves.` });
  }
  dessinerFil();
  entree.focus();
}

function fermer() {
  panneau?.remove(); panneau = null;
  bouton?.setAttribute("aria-expanded", "false");
  bouton?.classList.remove("ouvert");
  document.removeEventListener("keydown", surTouche);
}

function dessinerFil() {
  if (!panneau) return;
  const zone = panneau.querySelector(".coach-fil");
  zone.innerHTML = fil.map((m) => `<div class="bulle bulle-${m.role === "user" ? "moi" : "coach"}">${m.etiquette ? `<span class="bulle-etiquette">${esc(m.etiquette)}</span>` : ""}${esc(m.texte)}</div>`).join("")
    + (attente ? `<div class="bulle bulle-coach bulle-attente" aria-label="Le coach réfléchit"><i></i><i></i><i></i></div>` : "")
    + (horsLigne ? `<p class="coach-note">Mode indices : l'IA n'est pas connectée ici, je te guide avec les indices du catalogue.</p>` : "");
  rendreMaths(zone);
  zone.scrollTop = zone.scrollHeight;
}

async function envoyer(texte) {
  if (attente || !ctx) return;
  fil.push({ role: "user", texte });
  attente = true;
  dessinerFil();
  let reponse = null;
  if (!horsLigne && !(await iaDisponible())) horsLigne = true;
  if (!horsLigne) {
    try {
      const ctrl = new AbortController();
      const minuterie = setTimeout(() => ctrl.abort(), 15000);
      const r = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: fil.filter((m) => !m.local).map((m) => ({ role: m.role, texte: m.texte })),
          contexte: { erreur: ctx.erreur, notion: ctx.notion, carte: resumeCarte() },
        }),
        signal: ctrl.signal,
      });
      clearTimeout(minuterie);
      if (r.status === 200) {
        const j = await r.json();
        if (j && typeof j.texte === "string" && j.texte.trim()) reponse = { role: "model", texte: j.texte.trim() };
      }
    } catch { /* repli local */ }
    if (!reponse) { horsLigne = true; marquerIndisponible(); }
  } else {
    await new Promise((ok) => setTimeout(ok, 450));
  }
  if (!panneau && !ctx) return;
  attente = false;
  fil.push(reponse || repliLocal(texte));
  dessinerFil();
}

function repliLocal(texte) {
  const e = ctx?.erreur ? erreurDe(ctx.erreur) : null;
  const indices = Array.isArray(e?.indices) ? e.indices.filter(Boolean) : [];
  if (TROUVE.test(texte) && !/indice/i.test(texte)) {
    return { role: "model", local: true, texte: "Super. Explique-moi ton raisonnement en une phrase : qu'est-ce qui change par rapport à ce que tu avais écrit ? Ensuite, vérifie sur une valeur simple." };
  }
  if (iIndice < indices.length) {
    const i = iIndice++;
    return { role: "model", local: true, etiquette: `Indice ${i + 1} sur ${indices.length}`, texte: indices[i] };
  }
  const t = RELANCES[iRelance++ % RELANCES.length];
  return { role: "model", local: true, texte: indices.length ? `Tu as eu tous les indices. ${t}` : t };
}
