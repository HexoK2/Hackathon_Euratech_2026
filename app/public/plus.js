// « Plus » : la vision Éducation de demain (aperçu). Données de démonstration, gardées dans le navigateur.
// Étudiants : apprendre sans prof physique (parcours tiré du scan) + rendez-vous avec un tuteur.
// Écoles et entreprises : classes virtuelles, erreurs fréquentes de la classe (issues des scans), défis et évaluations.
(() => {
const KEY = "axio_plus";
const st = Object.assign({ tab: "etudiant", booked: [], classes: [], defis: [] }, JSON.parse(localStorage.getItem(KEY) || "{}"));
const save = () => localStorage.setItem(KEY, JSON.stringify(st));
const $ = (s, r = document) => r.querySelector(s);

const PARCOURS = [
  { sec: "7.1", bloc: 2, t: "Le signe dans le DL de cos x", why: "Erreur repérée sur ta copie : cos x ≈ 1 + x²/2", min: 8 },
  { sec: "3.1", bloc: 1, t: "Retrouver une droite à partir de 2 points", why: "Erreur repérée : pente et ordonnée inversées", min: 6 },
  { sec: "5.2", bloc: 3, t: "Dériver une composée", why: "Pour consolider avant le prochain DS", min: 10 },
];
const TUTEURS = [
  { nom: "Inès", role: "Tutrice, M2 maths", tags: ["DL", "Dérivées"], slots: ["Lun. 18h", "Mer. 12h30", "Jeu. 19h"], mode: "Visio" },
  { nom: "Karim", role: "Tuteur, ingénieur", tags: ["Complexes", "Équa. diff."], slots: ["Mar. 17h", "Sam. 10h"], mode: "Visio ou campus" },
  { nom: "Clara", role: "Enseignante (permanence)", tags: ["Limites", "Primitives"], slots: ["Ven. 14h", "Ven. 15h"], mode: "Campus, salle B204" },
];
const ERREURS = [
  { t: "Signe oublié dans le DL de cos x", sec: "7.1", bloc: 2, pct: 61 },
  { t: "Pente et ordonnée à l'origine inversées", sec: "3.1", bloc: 1, pct: 47 },
  { t: "Oubli de u' dans (eᵘ)'", sec: "5.2", bloc: 3, pct: 38 },
  { t: "Δ < 0 : solutions complexes oubliées", sec: "2.4", bloc: 3, pct: 29 },
];
const DEFIS_DEMO = [
  { t: "Défi DL express", cls: "L1 PEIP · Groupe A", n: 24, fin: "dim. 18h", top: ["Sami · 120 XP", "Lou · 110 XP", "Noé · 96 XP"] },
  { t: "Éval. dérivées (formation interne)", cls: "Équipe data · Onboarding", n: 9, fin: "lun. 9h", top: ["J. M. · 18/20", "A. K. · 17/20", "R. T. · 15/20"] },
];
const CLASSES_DEMO = [
  { nom: "L1 PEIP · Groupe A", type: "École", n: 28, code: "AXIO-7K2P" },
  { nom: "Équipe data · Onboarding", type: "Entreprise", n: 9, code: "AXIO-Q4TM" },
];
// Feuille de route affichée en tête : tout est verrouillé, le scan d'erreurs est la seule brique disponible aujourd'hui.
const ROADMAP = [
  { t: "Parcours sans prof", d: "Une révision construite à partir des erreurs de ta copie", q: "Bientôt" },
  { t: "Tuteurs à la demande", d: "20 min en visio avec un humain qui a déjà vu tes erreurs", q: "Bientôt" },
  { t: "Classes virtuelles", d: "Écoles et entreprises : un code, un tableau de bord des erreurs", q: "Bientôt" },
  { t: "Défis et évaluations", d: "Générés à partir des erreurs les plus fréquentes de la classe", q: "Bientôt" },
];
const code = () => "AXIO-" + Math.random().toString(36).slice(2, 6).toUpperCase();
const lessonLink = (e) => `#/lecon/${e.sec}/${e.bloc}`;

function etudiant() {
  return `
  <div class="grid2 px-two">
    <div class="card">
      <span class="tag">Sans prof, pas sans aide</span>
      <h2>Ton parcours de la semaine</h2>
      <p class="note">Construit à partir des erreurs de ta dernière copie. Chaque étape est une vraie leçon d'aXio.</p>
      <ol class="px-steps">${PARCOURS.map((p, i) => `
        <li><a href="${lessonLink(p)}"><b>${i + 1}. ${esc(p.t)}</b><small>${esc(p.why)} · ${p.min} min · cours ${p.sec}</small></a></li>`).join("")}
      </ol>
      <a class="btn" href="${lessonLink(PARCOURS[0])}">Commencer l'étape 1</a>
    </div>
    <div class="card">
      <span class="tag">Un humain quand il faut</span>
      <h2>Prendre rendez-vous</h2>
      <p class="note">Bloqué ? Réserve 20 min avec un tuteur. Il reçoit tes erreurs du scan avant le rendez-vous.</p>
      <div class="px-tutors">${TUTEURS.map((t, i) => `
        <div class="px-tutor">
          <span class="px-av">${t.nom[0]}</span>
          <div><b>${t.nom}</b> <small class="note">${t.role} · ${t.mode}</small>
            <div class="chips">${t.tags.map((g) => `<span class="tag soft">${g}</span>`).join("")}</div>
            <div class="chips px-slots">${t.slots.map((s) => { const id = i + "|" + s, on = st.booked.includes(id); return `<button class="chip ${on ? "on" : ""}" data-book="${id}">${on ? "✓ " : ""}${s}</button>`; }).join("")}</div>
          </div>
        </div>`).join("")}
      </div>
    </div>
  </div>
  <div class="grid3">
    <div class="card px-mini"><b>Scanne, corrige, retiens</b><small>Chaque erreur corrigée devient une révision espacée.</small></div>
    <div class="card px-mini"><b>Défis de ta classe</b><small>${DEFIS_DEMO.length + st.defis.length} défis en cours, rejoins avec un code.</small></div>
    <div class="card px-mini"><b>Progression partagée</b><small>Ton tuteur voit ce qui bloque, pas juste ta note.</small></div>
  </div>`;
}

function ecole() {
  const classes = [...CLASSES_DEMO, ...st.classes];
  const defis = [...st.defis, ...DEFIS_DEMO];
  return `
  <div class="grid2 px-two">
    <div class="card">
      <span class="tag">Écoles et entreprises</span>
      <h2>Classes virtuelles</h2>
      <p class="note">Une classe = un code. Les élèves ou salariés rejoignent, leurs scans alimentent ton tableau de bord.</p>
      <div class="px-classes">${classes.map((c) => `
        <div class="px-row"><div><b>${esc(c.nom)}</b><small class="note">${c.type} · ${c.n} membre${c.n > 1 ? "s" : ""}</small></div><code>${c.code}</code></div>`).join("")}
      </div>
      <form class="fix px-new" id="pxNew">
        <input id="pxName" placeholder="Nom de la classe (ex. BTS SIO 2)" maxlength="40" required>
        <select id="pxType"><option>École</option><option>Entreprise</option></select>
        <button class="btn">Créer</button>
      </form>
    </div>
    <div class="card">
      <span class="tag">Issu des scans de la classe</span>
      <h2>Erreurs les plus fréquentes</h2>
      <p class="note">L1 PEIP · Groupe A · 28 copies scannées cette semaine.</p>
      <div class="px-errs">${ERREURS.map((e, i) => `
        <div class="px-err">
          <div class="px-errh"><b>${esc(e.t)}</b><span>${e.pct} %</span></div>
          <div class="bar"><i style="width:${e.pct}%"></i></div>
          <div class="px-erra"><a href="${lessonLink(e)}">Voir la leçon ${e.sec}</a><button class="linkbtn" data-defi="${i}">Lancer un défi dessus</button></div>
        </div>`).join("")}
      </div>
    </div>
  </div>
  <div class="card">
    <h2 style="margin-top:0">Défis et évaluations</h2>
    <div class="grid3">${defis.map((d) => `
      <div class="px-defi">
        <div class="px-errh"><b>${esc(d.t)}</b><span class="pill ${d.n ? "" : "ok"}">${d.n ? d.n + " participants" : "Nouveau"}</span></div>
        <small class="note">${esc(d.cls)} · fin ${esc(d.fin)}</small>
        ${d.top.length ? `<ol class="px-top">${d.top.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` : `<p class="note">6 questions générées sur l'erreur, notées automatiquement.</p>`}
      </div>`).join("")}
    </div>
  </div>`;
}

function renderPlus() {
  const box = $("#plus");
  if (!box) return;
  box.innerHTML = `
    <div class="chips px-tabs">
      <button class="chip ${st.tab === "etudiant" ? "on" : ""}" data-tab="etudiant">Étudiants</button>
      <button class="chip ${st.tab === "ecole" ? "on" : ""}" data-tab="ecole">Écoles et entreprises</button>
    </div>
    <div class="px-road">${ROADMAP.map((r) => `<div class="px-roadi"><span class="px-lock"><svg class="ic sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span><b>${r.t}</b><small>${r.d}</small><span class="px-soon">${r.q}</span></div>`).join("")}</div>
    <p class="px-prev">Aperçu de ce qui arrive (maquette, non cliquable) :</p>
    <div class="px-locked">${st.tab === "etudiant" ? etudiant() : ecole()}</div>`;
  box.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { st.tab = b.dataset.tab; save(); renderPlus(); }));
  box.querySelectorAll("[data-book]").forEach((b) => (b.onclick = () => {
    const id = b.dataset.book, i = st.booked.indexOf(id);
    if (i < 0) { st.booked.push(id); toast("Rendez-vous réservé avec " + TUTEURS[+id.split("|")[0]].nom + " (démo)"); }
    else { st.booked.splice(i, 1); toast("Rendez-vous annulé"); }
    save(); renderPlus();
  }));
  box.querySelectorAll("[data-defi]").forEach((b) => (b.onclick = () => {
    const e = ERREURS[+b.dataset.defi];
    st.defis.unshift({ t: "Défi : " + e.t, cls: "L1 PEIP · Groupe A", n: 0, fin: "dans 7 jours", top: [] });
    save(); toast("Défi envoyé aux 28 élèves (démo)"); renderPlus();
  }));
  const f = $("#pxNew", box);
  if (f) f.onsubmit = (ev) => {
    ev.preventDefault();
    const c = { nom: $("#pxName", box).value.trim(), type: $("#pxType", box).value, n: 1, code: code() };
    if (!c.nom) return;
    st.classes.push(c); save(); toast("Classe créée. Code : " + c.code); renderPlus();
  };
}

addEventListener("hashchange", () => { if (location.hash.startsWith("#/plus")) renderPlus(); });
addEventListener("DOMContentLoaded", () => { if (location.hash.startsWith("#/plus")) renderPlus(); });
})();
