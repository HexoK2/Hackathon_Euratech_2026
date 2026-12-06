/* Vitrine pour le pitch (#/vitrine) : confidentialité, sécurité, modèle économique, avec des démos animées. */
(function () {
  const main = document.querySelector(".main"), foot = document.querySelector("footer.foot");
  if (!main) return;
  const ic = (d) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ok = ic('<path d="M20 6 9 17l-5-5"/>'), non = ic('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');
  const sec = document.createElement("section");
  sec.className = "view vitrine"; sec.dataset.view = "vitrine"; sec.hidden = true;
  sec.innerHTML = `
  <header class="vt-head">
    <h1>Sérieux avec les données, simple à acheter.</h1>
    <p class="lead">Ce qu'une école, un parent ou un DPO demande avant de dire oui : où va la copie, qui peut l'envoyer, combien ça coûte.</p>
    <nav class="vt-sommaire"><a href="#vt-rgpd">Confidentialité</a><a href="#vt-secu">Sécurité</a><a href="#vt-eco">Tarifs</a></nav>
  </header>

  <article class="vt-bloc" id="vt-rgpd">
    <div class="vt-txt">
      <span class="vt-num">1</span>
      <h2>Le nom de l'élève ne quitte jamais son téléphone</h2>
      <p>Avant la lecture, l'élève noircit son nom d'un geste, ou le haut de la page en un clic. Le masque est peint dans l'image <b>sur l'appareil</b> : l'IA reçoit des pixels noirs, rien d'autre. En plus, la consigne de lecture interdit de recopier un nom, une classe ou un établissement.</p>
      <div class="vt-actions"><a class="btn" href="#/scanner">Essayer le masquage</a><button type="button" class="btn ghost" id="vtEffacer">Effacer mes copies</button></div>
      <p class="vt-mini" id="vtEffaceMsg"></p>
    </div>
    <div class="vt-demo" aria-label="Animation : le nom est masqué sur le téléphone avant l'envoi à l'IA">
      <div class="an-scene">
        <div class="an-zone an-tel"><small>Téléphone de l'élève</small></div>
        <div class="an-zone an-ia"><small>Serveur aXio, puis IA</small></div>
        <div class="an-copie">
          <div class="an-nom">Léa Martin · 1re B<i class="an-noir"></i></div>
          <div class="an-l">x² − 4x = 1</div><div class="an-l">x(x − 4) = 1</div><div class="an-l bad">soit x = 1</div>
        </div>
      </div>
      <ol class="vt-ret">
        <li><b>Photo</b><span>jamais stockée</span></li>
        <li><b>Texte lu</b><span>24 h en cache</span></li>
        <li><b>Erreurs trouvées</b><span>7 jours</span></li>
        <li><b>Ton navigateur</b><span>30 jours, ou tout de suite</span></li>
      </ol>
    </div>
  </article>

  <article class="vt-bloc inv" id="vt-secu">
    <div class="vt-txt">
      <span class="vt-num">2</span>
      <h2>Chaque envoi passe 6 contrôles</h2>
      <p>Une photo n'atteint l'IA que si elle vient de notre site, en HTTPS, est vraiment une image (on lit ses premiers octets, pas son extension), pèse moins de 4,5 Mo et ne fait pas partie d'une rafale. La clé de l'IA reste sur le serveur. Un fichier piégé renommé en .jpg est refusé au contrôle du type.</p>
      <p class="vt-audit"><b>Audit de sécurité</b> prévu avec CyberDefend et Régis avant l'ouverture aux établissements.</p>
    </div>
    <div class="vt-demo">
      <div class="sc-file" id="scFile"><span id="scNom">copie-lea.jpg</span></div>
      <ol class="sc-gates" id="scGates">
        <li>HTTPS de bout en bout</li>
        <li>Origine : notre site uniquement</li>
        <li>Type vérifié par les octets</li>
        <li>4,5 Mo au plus</li>
        <li>20 copies par minute au plus</li>
        <li>Clé IA côté serveur</li>
      </ol>
      <p class="sc-verdict" id="scVerdict"></p>
    </div>
  </article>

  <article class="vt-bloc" id="vt-eco">
    <div class="vt-txt">
      <span class="vt-num">3</span>
      <h2>On paie au nombre de copies corrigées</h2>
      <p>Gratuit pour l'élève qui découvre. Pour les établissements et les organismes de formation, un prix par scan, dégressif : on paie ce que les élèves utilisent vraiment.</p>
      <div class="eco-calc">
        <label for="ecoN">Un lycée de <b id="ecoEl">600</b> élèves, <b id="ecoPar">4</b> copies par élève et par mois</label>
        <input type="range" id="ecoN" min="100" max="3000" step="50" value="600" aria-label="Nombre d'élèves">
        <input type="range" id="ecoP" min="1" max="12" step="1" value="4" aria-label="Copies par élève et par mois">
        <p class="eco-res"><span id="ecoScans">2 400</span> scans par mois · <b id="ecoPrix">192 €</b> par mois, soit <span id="ecoParEl">0,32 €</span> par élève</p>
      </div>
      <p class="vt-mini">Tarifs indicatifs pour le pitch.</p>
    </div>
    <div class="vt-demo eco">
      <div class="eco-t"><h3>Élève</h3><p class="eco-p">0 €</p><p>10 copies par mois, tous les cours.</p></div>
      <div class="eco-t"><h3>Élève+</h3><p class="eco-p">4,99 € <small>/ mois</small></p><p>Copies illimitées, parcours personnalisé.</p></div>
      <div class="eco-t on"><h3>Établissement</h3><p class="eco-p">0,08 € <small>/ copie</small></p><p>0,05 € au-delà de 5 000 par mois. Tableau de bord des erreurs de la classe.</p></div>
      <div class="eco-t"><h3>Entreprise</h3><p class="eco-p">Sur devis</p><p>Défis et évaluations construits sur les erreurs de l'équipe, connexion unique (SSO).</p></div>
    </div>
  </article>`;
  (foot && foot.parentNode === main ? foot : null) ? main.insertBefore(sec, foot) : main.appendChild(sec);

  // Liens : barre latérale (avant « Plus ») et pied de page.
  const plus = document.querySelector('.side nav a[data-nav="plus"]');
  if (plus) { const a = document.createElement("a"); a.href = "#/vitrine"; a.dataset.nav = "vitrine";
    a.innerHTML = ic('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>') + "Confiance et tarifs";
    plus.before(a); }
  if (foot) { const a = document.createElement("a"); a.href = "#/vitrine"; a.textContent = "Sécurité et tarifs"; foot.appendChild(a); }
  sec.querySelectorAll(".vt-sommaire a").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); document.querySelector(a.getAttribute("href")).scrollIntoView({ behavior: "smooth" }); }));

  // Effacer mes copies (vraie suppression locale).
  sec.querySelector("#vtEffacer").onclick = () => {
    const n = window.effacerCopies ? window.effacerCopies() : 0;
    sec.querySelector("#vtEffaceMsg").textContent = n ? `${n} résultat${n > 1 ? "s" : ""} de scan effacé${n > 1 ? "s" : ""} de ce navigateur.` : "Aucune copie gardée dans ce navigateur.";
  };

  // Calcul du tarif établissement.
  const fmt = (x, d = 0) => x.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const calc = () => {
    const el = +sec.querySelector("#ecoN").value, par = +sec.querySelector("#ecoP").value, n = el * par;
    const prix = Math.min(n, 5000) * 0.08 + Math.max(0, n - 5000) * 0.05;
    sec.querySelector("#ecoEl").textContent = fmt(el); sec.querySelector("#ecoPar").textContent = par;
    sec.querySelector("#ecoScans").textContent = fmt(n); sec.querySelector("#ecoPrix").textContent = fmt(prix) + " €";
    sec.querySelector("#ecoParEl").textContent = fmt(prix / el, 2) + " €";
  };
  sec.querySelectorAll(".eco-calc input").forEach((i) => i.addEventListener("input", calc)); calc();

  // Démo sécurité : une vraie copie passe les 6 contrôles, puis un fichier piégé est arrêté au contrôle du type.
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gates = [...sec.querySelectorAll("#scGates li")], file = sec.querySelector("#scFile"), nom = sec.querySelector("#scNom"), verdict = sec.querySelector("#scVerdict");
  const attendre = (ms) => new Promise((r) => setTimeout(r, reduit ? 0 : ms));
  async function cycle(piege) {
    gates.forEach((g) => (g.className = "")); file.className = "sc-file" + (piege ? " piege" : ""); verdict.textContent = ""; verdict.className = "sc-verdict";
    nom.textContent = piege ? "devoir.jpg (en fait un .exe)" : "copie-lea.jpg";
    for (let i = 0; i < gates.length; i++) {
      gates[i].className = "cur"; file.style.setProperty("--i", i); await attendre(520);
      if (piege && i === 2) { gates[i].className = "ko"; file.classList.add("stop"); verdict.textContent = "Refusé : ce n'est pas une image. Rien n'est envoyé à l'IA."; verdict.classList.add("ko"); return; }
      gates[i].className = "ok";
    }
    file.classList.add("pass"); verdict.textContent = "Accepté : la copie part à la lecture."; verdict.classList.add("ok");
  }
  let tourne = false;
  async function boucle() {
    if (tourne) return; tourne = true;
    while (!sec.hidden) { await cycle(false); await attendre(1800); if (sec.hidden) break; await cycle(true); await attendre(2200); }
    tourne = false;
  }
  addEventListener("hashchange", () => setTimeout(() => { if (!sec.hidden) boucle(); }, 50));
  addEventListener("DOMContentLoaded", () => setTimeout(() => { if (!sec.hidden) boucle(); }, 50));
})();
