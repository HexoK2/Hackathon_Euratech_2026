// Axio, la chouette mascotte : couleur au choix, accessoires débloqués par niveau. Dessin SVG original.
const OWL_COLORS = [
  { id: "violet", body: "#8b6cf0", belly: "#d9cffc" },
  { id: "vert", body: "#3cc48a", belly: "#c9f1de" },
  { id: "corail", body: "#ff7a6b", belly: "#ffd6d0" },
  { id: "bleu", body: "#4aa8f0", belly: "#cfe7fb" },
  { id: "jaune", body: "#f2b73a", belly: "#fbe8b8" },
];
const OWL_ACC = [
  { id: "aucun", label: "Aucun", lvl: 1 },
  { id: "lunettes", label: "Lunettes", lvl: 2 },
  { id: "echarpe", label: "Écharpe", lvl: 3 },
  { id: "chapeau", label: "Toque de diplômé", lvl: 4 },
  { id: "couronne", label: "Couronne", lvl: 5 },
];
const FILIERES = [
  "Prépa MPSI / MP", "Prépa PCSI / PC", "Prépa ECG", "École d'ingénieur — Informatique", "École d'ingénieur — Généraliste",
  "Licence Mathématiques", "Licence Informatique", "Licence Économie", "BUT Informatique",
];

function owlSVG(colorId, accId, size = 40) {
  const c = OWL_COLORS.find((x) => x.id === colorId) || OWL_COLORS[0];
  const acc = {
    lunettes: `<g fill="none" stroke="#1d1b2e" stroke-width="2.4"><circle cx="38" cy="44" r="10"/><circle cx="62" cy="44" r="10"/><path d="M48 44h4"/></g>`,
    echarpe: `<path d="M26 70q24 10 48 0v8q-24 10-48 0z" fill="#ff5b4a"/><path d="M62 74l6 18h-9l-4-15z" fill="#e04434"/>`,
    chapeau: `<path d="M50 4l30 11-30 11-30-11z" fill="#1d1b2e"/><rect x="38" y="16" width="24" height="9" rx="2" fill="#1d1b2e"/><path d="M78 15v14" stroke="#f2b73a" stroke-width="2.5"/><circle cx="78" cy="31" r="3" fill="#f2b73a"/>`,
    couronne: `<path d="M30 22l6-14 7 9 7-12 7 12 7-9 6 14z" fill="#f2b73a" stroke="#d99a1e" stroke-width="1.5"/>`,
  }[accId] || "";
  return `<svg class="owl" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
    <ellipse cx="50" cy="94" rx="26" ry="4" fill="#00000014"/>
    <path d="M24 30l4-18 14 12z M76 30l-4-18-14 12z" fill="${c.body}"/>
    <ellipse cx="50" cy="56" rx="32" ry="36" fill="${c.body}"/>
    <ellipse cx="50" cy="66" rx="20" ry="22" fill="${c.belly}"/>
    <circle cx="38" cy="44" r="11" fill="#fff"/><circle cx="62" cy="44" r="11" fill="#fff"/>
    <circle cx="40" cy="45" r="5" fill="#1d1b2e"/><circle cx="60" cy="45" r="5" fill="#1d1b2e"/>
    <circle cx="41.5" cy="43" r="1.6" fill="#fff"/><circle cx="61.5" cy="43" r="1.6" fill="#fff"/>
    <path d="M46 54l4 6 4-6z" fill="#f2a33a"/>
    <path d="M42 74l4 4m0-4l-4 4" stroke="${c.body}" stroke-width="2" stroke-linecap="round"/>
    ${acc}
  </svg>`;
}
function myOwl(size) {
  const o = Store.s.owl || {};
  const lvl = Store.level().n, acc = OWL_ACC.find((a) => a.id === o.acc);
  return owlSVG(o.color || "violet", acc && acc.lvl <= lvl ? acc.id : "aucun", size);
}
function renderOwls() {
  const m = document.querySelector(".brand .mark"); if (m) { m.classList.add("owlmark"); m.innerHTML = myOwl(40); }
  const l = document.getElementById("lvlOwl"); if (l) l.innerHTML = myOwl(52);
}
