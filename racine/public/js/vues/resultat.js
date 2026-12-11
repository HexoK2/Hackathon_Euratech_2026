// Résultat : l'écran signature. « 5 erreurs, 2 vraies causes », puis pour chaque idée fausse :
// ce que tu as écrit -> la chaîne des prérequis révélée pas à pas -> la vraie racine.
import { erreur, notion, chaineErreur, grouperParRacine, rangNiveau } from "../moteur/racine.js";
import { profil, etat } from "../moteur/profil.js";
import { esc, titrer, remplir, ICONES, badgeEtat, pluriel, mouvementReduit } from "./ui.js";

const NS = "http://www.w3.org/2000/svg";

export async function vue(el, { coach }) {
  titrer("Résultat");
  const p = profil();
  const d = p.diagnostic;
  if (!d) {
    remplir(el, `<div class="vide">
      <span class="etiquette">Résultat</span>
      <h1 class="titre">Pas encore de diagnostic.</h1>
      <p class="chapo">Fais le test express ou scanne une copie : on remontera chaque erreur jusqu'à sa vraie racine.</p>
      <div class="actions"><a class="btn btn-primaire btn-large" href="#/test">Faire le test express</a><a class="btn btn-secondaire btn-large" href="#/scan">Scanner une copie</a></div>
    </div>`);
    return;
  }

  // Erreurs : celles du catalogue, plus celles sans idée fausse identifiée (rattachées à leur notion)
  const items = d.items.map((it, k) => ({ ...it, k, source: d.source, e: it.erreur ? erreur(it.erreur) : null }));
  const cleRacine = (it) => it.e?.racine || it.notion || "?";
  const groupesMap = new Map();
  for (const it of items) {
    const r = cleRacine(it);
    if (!groupesMap.has(r)) groupesMap.set(r, []);
    groupesMap.get(r).push(it);
  }
  const groupes = [...groupesMap.entries()].map(([racine, its]) => ({ racine, items: its }))
    .sort((a, b) => b.items.length - a.items.length || rangNiveau(notion(a.racine).niveau) - rangNiveau(notion(b.racine).niveau));
  const nE = items.length, nR = groupes.length;
  // Ligne de grille où commence chaque groupe : la racine se centre face à ses erreurs
  const debutGroupe = (gi) => 1 + groupes.slice(0, gi).reduce((s, g) => s + g.items.length, 0);
  const lacunes = [...new Set(d.lacunes || [])];
  const source = d.source === "scan" ? (d.titre || "Copie scannée") : "Test express";

  if (!nE) {
    remplir(el, `
      <header class="entete">
        <span class="etiquette">Résultat · ${esc(source)}</span>
        <h1 class="titre">Aucune idée fausse détectée.</h1>
        <p class="chapo">${lacunes.length ? `Tu as passé ${pluriel(lacunes.length, "question", "questions")} : ces notions sont marquées comme trous, sans idée fausse. Commence par elles.` : "Ta carte s'est allumée. Continue avec ton partiel ou explore l'atlas des pièges."}</p>
      </header>
      ${blocLacunes(lacunes)}
      <div class="actions"><a class="btn btn-primaire btn-large" href="#/carte">Voir ma carte</a><a class="btn btn-secondaire btn-large" href="#/partiel">Préparer mon partiel</a></div>`);
    return;
  }

  const nPlusBas = items.filter((it) => it.e && it.e.racine && it.e.racine !== it.e.notion).length;
  const remonte = nPlusBas > 0;
  const phrase = nR < nE
    ? `Tu n'as pas ${pluriel(nE, "problème", "problèmes")}. Tu en as ${nR}${remonte ? `, plus ${nR > 1 ? "anciens" : "ancien"}` : ""} : ${nR > 1 ? "les réparer fait" : "la réparer fait"} tomber les autres.`
    : nE === 1 ? (remonte ? "Une seule erreur, mais elle vient de plus loin qu'elle n'en a l'air." : "Une seule erreur : on la répare à la source.")
    : remonte ? `Chaque erreur a sa propre racine, et ${nPlusBas === nE ? "toutes viennent" : `${nPlusBas} sur ${nE} viennent`} d'une notion plus ancienne que celle où elles se voient. On les prend une par une, en commençant par la plus ancienne.` : "Chaque erreur a sa propre racine. On les prend une par une, en commençant par la plus ancienne.";

  remplir(el, `
    <header class="entete entete-resultat">
      <span class="etiquette">Résultat · ${esc(source)}</span>
      <h1 class="titre titre-resultat"><span class="insecable">${pluriel(nE, "erreur", "erreurs")},</span> <span class="insecable">${pluriel(nR, "vraie cause", "vraies causes")}.</span></h1>
      <p class="chapo">${esc(phrase)}</p>
    </header>

    <section class="bloc bloc-fort convergence" aria-label="Tes erreurs et leurs vraies causes">
      <div class="convergence-tetes"><p>${nE > 1 ? `Tes ${nE} erreurs` : "Ton erreur"}</p><span></span><p>${nR > 1 ? "Leurs vraies causes" : "Sa vraie cause"}</p></div>
      <div class="convergence-corps" data-conv>
        <svg class="convergence-liens" aria-hidden="true"></svg>
        <ul class="convergence-col convergence-erreurs">
          ${groupes.flatMap((g, gi) => g.items.map((it, j) => `<li class="conv-erreur" data-g="${gi}" style="grid-row:${debutGroupe(gi) + j}"><button type="button" data-aller="erreur-${it.k}">${esc(it.e?.titre || it.titre || "Erreur de calcul")}</button></li>`)).join("")}
        </ul>
        <span></span>
        <ul class="convergence-col convergence-racines">
          ${groupes.map((g, gi) => `<li class="conv-racine" data-g="${gi}" style="grid-row:${debutGroupe(gi)} / span ${g.items.length}"><b>${esc(notion(g.racine).titre)}</b><span class="niveau-tag">${esc(notion(g.racine).niveau)}</span>${g.items.length > 1 ? `<span class="conv-compte">${g.items.length} erreurs</span>` : ""}</li>`).join("")}
        </ul>
      </div>
    </section>

    <h2 class="titre-section">D'où vient chaque erreur</h2>
    ${groupes.map((g, gi) => `
      <section class="groupe-racine" aria-labelledby="groupe-${gi}">
        <h3 class="groupe-titre" id="groupe-${gi}"><span class="groupe-num">Cause ${gi + 1}</span>${esc(notion(g.racine).titre)}<span class="niveau-tag">${esc(notion(g.racine).niveau)}</span></h3>
        ${g.items.map((it) => carteErreur(it)).join("")}
      </section>`).join("")}

    ${blocLacunes(lacunes)}

    <section class="bloc suite-resultat">
      <div><h2>Et maintenant ?</h2><p>Ta carte a été mise à jour avec ${nR > 1 ? "ces racines. Commence par la cause qui explique le plus d'erreurs" : "cette racine. Répare-la, et l'erreur tombe avec elle"}.</p></div>
      <div class="actions">
        <a class="btn btn-primaire" href="#/notion/${esc(groupes[0].racine)}">${ICONES.cours}Réparer : ${esc(notion(groupes[0].racine).titre)}</a>
        <a class="btn btn-secondaire" href="#/carte">Voir ma carte</a>
        <a class="btn btn-secondaire" href="#/partiel">Préparer mon partiel</a>
      </div>
    </section>`);

  el.querySelectorAll("[data-aller]").forEach((b) => b.addEventListener("click", () => {
    const cible = el.querySelector("#" + b.dataset.aller);
    cible?.scrollIntoView({ behavior: mouvementReduit() ? "auto" : "smooth", block: "start" });
    cible?.querySelectorAll("[data-pas]").forEach((x) => x.classList.add("vu"));
  }));

  // ------------------------------------------------------------------ liens de convergence
  const corps = el.querySelector("[data-conv]");
  const svgLiens = corps.querySelector("svg");
  function tracer() {
    const rc = corps.getBoundingClientRect();
    if (!rc.width) return;
    svgLiens.setAttribute("viewBox", `0 0 ${rc.width} ${rc.height}`);
    svgLiens.innerHTML = "";
    const racines = [...corps.querySelectorAll(".conv-racine")];
    corps.querySelectorAll(".conv-erreur").forEach((li, i) => {
      const a = li.getBoundingClientRect();
      const b = racines[Number(li.dataset.g)].getBoundingClientRect();
      const x1 = a.right - rc.left, y1 = a.top + a.height / 2 - rc.top;
      const x2 = b.left - rc.left, y2 = b.top + b.height / 2 - rc.top;
      const dx = (x2 - x1) / 2;
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", `M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`);
      path.style.setProperty("--i", i);
      svgLiens.appendChild(path);
      const dot = document.createElementNS(NS, "circle");
      dot.setAttribute("cx", x2); dot.setAttribute("cy", y2); dot.setAttribute("r", 4);
      svgLiens.appendChild(dot);
    });
  }
  const ro = new ResizeObserver(() => tracer());
  ro.observe(corps);
  tracer();
  requestAnimationFrame(() => corps.classList.add("trace"));

  // ------------------------------------------------------------------ révélation pas à pas
  const reduit = mouvementReduit();
  const io = new IntersectionObserver((entrees) => {
    for (const en of entrees) {
      if (!en.isIntersecting) continue;
      const carte = en.target;
      io.unobserve(carte);
      const pas = [...carte.querySelectorAll("[data-pas]")];
      if (reduit) { pas.forEach((x) => x.classList.add("vu")); continue; }
      pas.forEach((x, i) => setTimeout(() => x.classList.add("vu"), 250 + i * 420));
    }
  }, { threshold: 0.25 });
  el.querySelectorAll(".carte-erreur").forEach((c) => {
    if (!reduit) c.classList.add("a-reveler");
    io.observe(c);
  });

  // Coach sur la première idée fausse du catalogue
  const premiere = items.find((it) => it.e);
  coach.installer({ erreur: premiere?.erreur || null, notion: premiere?.e?.racine || groupes[0].racine });

  return () => { ro.disconnect(); io.disconnect(); };
}

function carteErreur(it) {
  const e = it.e;
  const ch = e ? chaineErreur(e) : [it.notion];
  const racine = ch[ch.length - 1];
  const nr = notion(racine);
  return `
    <article class="bloc carte-erreur" id="erreur-${it.k}">
      <div class="ce-ecrit" data-pas>
        <p class="lib-petit">${it.source === "test" ? "Ce que tu as choisi" : "Ce que tu as écrit"}</p>
        ${it.enonce ? `<p class="ce-enonce">${esc(it.enonce)}</p>` : ""}
        <div class="formule formule-faux">${esc(it.texte || e?.faux || "")}</div>
        <p class="ce-idee"><span class="ce-idee-lib">L'idée fausse</span> ${esc(e?.titre || it.titre || "Erreur sans idée fausse identifiée")}</p>
        ${it.pourquoi || e?.pourquoi ? `<p class="ce-pourquoi">${esc(it.pourquoi || e?.pourquoi)}</p>` : ""}
      </div>
      <ol class="chaine" aria-label="La chaîne des notions, de ton erreur à sa racine">
        ${ch.map((id, i) => {
          const n = notion(id);
          const dernier = i === ch.length - 1;
          return `<li class="chaine-pas${dernier ? " chaine-racine" : ""}" data-pas>
            <span class="chaine-lien">${ch.length === 1 ? "Ça se voit et ça prend racine en" : i === 0 ? "Ça se voit en" : "Qui repose sur"}</span>
            <span class="chaine-noeud etat-bord-${etat(id)}"><b>${esc(n.titre)}</b><span class="niveau-tag">${esc(n.niveau)}</span></span>
          </li>`;
        }).join("")}
      </ol>
      <div class="ce-racine" data-pas>
        <p class="ce-racine-titre"><span class="ce-racine-lib">La vraie racine</span> ${esc(nr.titre)} <span class="ce-racine-niv">(${esc(nr.niveau || "?")})</span></p>
        ${e?.pourquoi_racine ? `<p>${esc(e.pourquoi_racine)}</p>` : ""}
        <div class="actions">
          ${e ? `<a class="btn btn-secondaire" href="#/labo/${esc(e.id)}">${ICONES.labo}Voir la conséquence</a>` : ""}
          <a class="btn btn-primaire" href="#/notion/${esc(racine)}">${ICONES.cours}Réparer la racine</a>
        </div>
      </div>
    </article>`;
}

function blocLacunes(lacunes) {
  if (!lacunes.length) return "";
  return `<section class="bloc lacunes">
    <h2>Questions passées</h2>
    <p>Tu as dit « je ne sais pas » : ces notions sont marquées comme trous, sans idée fausse. C'est une information utile, pas un échec.</p>
    <ul class="puces">${lacunes.map((id) => `<li><a class="puce-notion etat-bord-${etat(id)}" href="#/notion/${esc(id)}">${esc(notion(id).titre)} <span class="niveau-tag">${esc(notion(id).niveau)}</span></a></li>`).join("")}</ul>
  </section>`;
}
