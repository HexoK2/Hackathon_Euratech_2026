// Routeur par hash + coquille de l'application (barre latérale, barre du haut, onglets mobiles).
import { NOM, SLOGAN } from "./config.js";
import { ICONES, esc, titrer } from "./vues/ui.js";
import { profil, niveauXP, serie, ecouter } from "./moteur/profil.js";
import * as coach from "./coach.js";

const ROUTES = [
  { re: /^\/?$/, vue: "accueil", nav: "accueil" },
  { re: /^\/diagnostic$/, vue: "diagnostic", nav: "diagnostic" },
  { re: /^\/test$/, vue: "test", nav: "diagnostic" },
  { re: /^\/scan$/, vue: "scan", nav: "diagnostic" },
  { re: /^\/resultat$/, vue: "resultat", nav: "diagnostic" },
  { re: /^\/carte$/, vue: "carte", nav: "carte" },
  { re: /^\/notion\/([\w-]+)$/, vue: "notion", nav: "carte" },
  { re: /^\/labo\/([\w-]+)$/, vue: "labo", nav: "atlas" },
  { re: /^\/atlas$/, vue: "atlas", nav: "atlas" },
  { re: /^\/partiel$/, vue: "partiel", nav: "partiel" },
  { re: /^\/partiel\/(blanc)$/, vue: "partiel", nav: "partiel" },
  { re: /^\/promo$/, vue: "promo", nav: "promo" },
  { re: /^\/profil$/, vue: "profil", nav: "profil" },
  { re: /^\/revision$/, vue: "revision", nav: "reviser" },
  { re: /^\/programme$/, vue: "programme", nav: "programme" },
  { re: /^\/examens$/, vue: "examens", nav: "examens" },
  { re: /^\/examen\/(epreuve|correction)$/, vue: "examens", nav: "examens" },
  { re: /^\/examen\/(copie)\/(\d+)$/, vue: "examens", nav: "examens" },
  { re: /^\/info$/, vue: "info", nav: "info" },
  { re: /^\/info\/([\w-]+)$/, vue: "info", nav: "info" },
  { re: /^\/demonstrations$/, vue: "demonstrations", nav: "demonstrations" },
  { re: /^\/demonstrations\/([\w-]+)$/, vue: "demonstrations", nav: "demonstrations" },
];

const NAV = [
  { id: "accueil", lien: "#/", lib: "Accueil", court: "Accueil" },
  { id: "reviser", lien: "#/revision", lib: "Réviser", court: "Réviser" },
  { id: "programme", lien: "#/programme", lib: "Programme", court: "Programme" },
  { id: "examens", lien: "#/examens", lib: "Examens blancs", court: "Examens" },
  { id: "carte", lien: "#/carte", lib: "Ma carte", court: "Carte" },
];
const OUTILS = [
  { id: "demonstrations", lien: "#/demonstrations", lib: "Démonstrations types" },
  { id: "info", lien: "#/info", lib: "Info · Python (essai)" },
  { id: "diagnostic", lien: "#/diagnostic", lib: "Diagnostic" },
  { id: "atlas", lien: "#/atlas", lib: "Atlas des pièges" },
  { id: "partiel", lien: "#/partiel", lib: "Plan de partiel" },
];

function lienNav(n, ico = n.id) {
  return `<a class="nav-lien" data-nav="${n.id}" href="${n.lien}">${ICONES[ico] || ""}<span>${esc(n.lib)}</span></a>`;
}

function construireCoquille() {
  const app = document.getElementById("app");
  app.innerHTML = `
  <a class="evitement" href="#contenu">Aller au contenu</a>
  <div class="coquille">
    <aside class="laterale" aria-label="Navigation principale">
      <a class="marque" href="#/" aria-label="${esc(NOM)}, accueil">${ICONES.logo}<span class="marque-nom">${esc(NOM)}</span></a>
      <nav class="nav">
        ${NAV.map((n) => lienNav(n)).join("")}
        <p class="nav-section">Outils</p>
        ${OUTILS.map((n) => lienNav(n)).join("")}
        <p class="nav-section">Côté enseignant</p>
        ${lienNav({ id: "promo", lien: "#/promo", lib: "Ma promo" })}
        <p class="nav-section">Toi</p>
        ${lienNav({ id: "profil", lien: "#/profil", lib: "Profil" })}
      </nav>
      <a class="niveau-carte" href="#/profil" data-niveau-carte></a>
    </aside>
    <div class="zone">
      <header class="haut">
        <a class="marque marque-mobile" href="#/" aria-label="${esc(NOM)}, accueil">${ICONES.logo}<span class="marque-nom">${esc(NOM)}</span></a>
        <p class="haut-slogan">${esc(SLOGAN)}</p>
        <div class="haut-droite" data-haut></div>
      </header>
      <main id="contenu" class="page" tabindex="-1"></main>
    </div>
  </div>
  <nav class="onglets" aria-label="Navigation">
    ${NAV.map((n) => `<a class="onglet" data-nav="${n.id}" href="${n.lien}">${ICONES[n.id]}<span>${esc(n.court)}</span></a>`).join("")}
  </nav>
  <div class="annonce" aria-live="polite" data-annonce></div>
  <div class="toasts" aria-live="polite" data-toasts></div>`;
}

function majIndicateurs() {
  const p = profil();
  const niv = niveauXP(p.xp);
  const s = serie();
  const haut = document.querySelector("[data-haut]");
  if (haut) {
    haut.innerHTML = `
      ${s > 0 ? `<span class="puce-serie" title="Série de jours">${ICONES.serie}<b>${s}</b><span class="masque-mobile">${s > 1 ? "jours" : "jour"}</span></span>` : ""}
      <a class="autocollant autocollant-haut" href="#/profil" aria-label="${p.xp} points d'expérience, niveau ${niv.rang}">${p.xp} XP</a>
      <a class="avatar" href="#/profil" aria-label="Ton profil">${ICONES.profil}</a>`;
  }
  const carte = document.querySelector("[data-niveau-carte]");
  if (carte) {
    carte.innerHTML = `
      <span class="niveau-rang">Niveau ${niv.rang}</span>
      <b class="niveau-nom">${esc(niv.nom)}</b>
      <span class="niveau-piste"><span style="width:${Math.round(niv.progression * 100)}%"></span></span>
      <span class="niveau-reste">${niv.max ? `${p.xp} XP · ${niv.reste} avant ${esc(niv.suivant)}` : `${p.xp} XP · niveau maximal`}</span>`;
  }
}

function toast(html, classe = "") {
  const zone = document.querySelector("[data-toasts]");
  if (!zone) return;
  const t = document.createElement("div");
  t.className = "toast " + classe;
  t.innerHTML = html;
  zone.appendChild(t);
  setTimeout(() => t.classList.add("sortie"), 2600);
  setTimeout(() => t.remove(), 3100);
}

ecouter((type, d) => {
  majIndicateurs();
  if (type === "xp" && d.n > 0) {
    toast(`<span class="autocollant">+${d.n} XP</span><span class="toast-texte">${esc(d.raison || "Bien joué")}</span>`);
    if (d.monte) setTimeout(() => toast(`<span class="autocollant">Niveau ${d.monte.rang}</span><span class="toast-texte">Tu passes ${esc(d.monte.nom)}</span>`, "toast-niveau"), 500);
  }
});

// ------------------------------------------------------------------ routeur
let jeton = 0;
let nettoyage = null;

async function router() {
  const chemin = decodeURIComponent(location.hash.replace(/^#/, "")) || "/";
  const [base] = chemin.split("?");
  let route = null, params = [];
  for (const r of ROUTES) {
    const m = base.match(r.re);
    if (m) { route = r; params = m.slice(1); break; }
  }
  if (!route) { location.replace("#/"); return; }

  const monJeton = ++jeton;
  try { nettoyage?.(); } catch (e) { console.error(e); }
  nettoyage = null;
  coach.retirer();

  document.querySelectorAll("[data-nav]").forEach((a) => {
    const actif = a.dataset.nav === route.nav;
    a.classList.toggle("actif", actif);
    if (actif) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });

  const main = document.getElementById("contenu");
  main.dataset.vue = route.vue;
  main.classList.remove("entree");
  let mod;
  try {
    mod = await import(`./vues/${route.vue}.js`);
  } catch (e) {
    console.error(e);
    main.innerHTML = `<div class="vide"><h1 class="titre">Cette page n'a pas pu se charger.</h1><p class="chapo">Recharge la page ou reviens à l'accueil.</p><a class="btn btn-primaire" href="#/">Accueil</a></div>`;
    return;
  }
  if (monJeton !== jeton) return;
  main.innerHTML = "";
  const params0 = new URLSearchParams(chemin.split("?")[1] || "");
  try {
    const res = await mod.vue(main, { params, requete: params0, naviguer, coach, actif: () => monJeton === jeton });
    if (monJeton !== jeton) { if (typeof res === "function") res(); return; }
    nettoyage = typeof res === "function" ? res : null;
  } catch (e) {
    console.error(e);
    main.innerHTML = `<div class="vide"><h1 class="titre">Oups, un souci d'affichage.</h1><p class="chapo">${esc(e.message || "")}</p><a class="btn btn-primaire" href="#/">Accueil</a></div>`;
  }
  void main.offsetWidth;
  main.classList.add("entree");
  window.scrollTo(0, 0);
  if (sessionStorage.getItem("nav-clavier")) main.focus({ preventScroll: true });
  const h1 = main.querySelector("h1");
  const annonce = document.querySelector("[data-annonce]");
  if (annonce) annonce.textContent = h1 ? h1.textContent : document.title;
}

export function naviguer(lien) {
  if (location.hash === lien) router();
  else location.hash = lien;
}

// Le focus ne saute sur le contenu qu'en navigation au clavier (pas de cadre de focus au clic)
window.addEventListener("keydown", (e) => { if (e.key === "Tab") sessionStorage.setItem("nav-clavier", "1"); });
window.addEventListener("pointerdown", () => sessionStorage.removeItem("nav-clavier"));

construireCoquille();
majIndicateurs();
document.querySelector(".evitement")?.addEventListener("click", (ev) => {
  ev.preventDefault();
  const main = document.getElementById("contenu");
  main.focus();
  main.scrollIntoView();
});
titrer("");
window.addEventListener("hashchange", router);
router();
