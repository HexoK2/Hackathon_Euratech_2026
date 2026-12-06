// État de l'élève, gardé dans le navigateur (localStorage). Firebase pourra le synchroniser plus tard.
const LEVELS = ["Curieux", "Explorateur", "Chasseur d'erreurs", "Analyste", "Mathématicien"];
// Lecture sûre d'un état JSON local : objet simple uniquement, sans clés qui touchent au prototype.
function lireEtat(cle, defauts) {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(cle) || "null"); } catch {}
  const out = { ...defauts };
  if (!d || typeof d !== "object" || Array.isArray(d)) return out;
  for (const k of Object.keys(d)) if (!["__proto__", "constructor", "prototype"].includes(k) && Object.prototype.hasOwnProperty.call(d, k)) out[k] = d[k];
  for (const k of Object.keys(defauts)) if (Array.isArray(defauts[k]) && !Array.isArray(out[k])) out[k] = defauts[k];
  return out;
}
const Store = {
  s: lireEtat("snap:state", { xp: 0, favs: [], done: [], quiz: [], fixed: 0 }),
  onSave: null, // branché par auth.js pour synchroniser Firestore
  save() { localStorage.setItem("snap:state", JSON.stringify(this.s)); renderXP(); if (this.onSave) this.onSave(this.s); },
  // Fusion local + cloud : on ne perd jamais de progression.
  merge(r) {
    const s = this.s, u = (a, b) => [...new Set([...(a || []), ...(b || [])])];
    s.xp = Math.max(s.xp || 0, r.xp || 0); s.fixed = Math.max(s.fixed || 0, r.fixed || 0);
    s.favs = u(s.favs, r.favs); s.done = u(s.done, r.done); s.quiz = u(s.quiz, r.quiz);
    s.blocs = { ...(r.blocs || {}), ...(s.blocs || {}) };
    for (const k in r.blocs || {}) s.blocs[k] = Math.max(s.blocs[k] || 0, r.blocs[k]);
    s.unlocked = { ...(r.unlocked || {}), ...(s.unlocked || {}) };
    s.lq = { ...(r.lq || {}), ...(s.lq || {}) };
    s.owl = s.owl || r.owl; s.filiere = s.filiere || r.filiere;
  },
  addXP(n, why) { this.s.xp += n; this.save(); toast(`+${n} XP · ${why}`); },
  isFav(id) { return this.s.favs.includes(id); },
  toggleFav(id) {
    const f = this.s.favs;
    this.isFav(id) ? f.splice(f.indexOf(id), 1) : f.push(id);
    this.save();
    toast(this.isFav(id) ? "Ajouté aux favoris" : "Retiré des favoris");
  },
  isDone(sec) { return this.s.done.includes(sec); },
  markDone(sec) { if (!this.isDone(sec)) { this.s.done.push(sec); this.addXP(5, "section lue"); } },
  solveQuiz(i) { if (!this.s.quiz.includes(i)) { this.s.quiz.push(i); this.addXP(10, "défi réussi"); } },
  level() { const n = Math.floor(this.s.xp / 100); return { n: n + 1, name: LEVELS[Math.min(n, LEVELS.length - 1)], pct: this.s.xp % 100 }; },
};

function renderXP() {
  const l = Store.level();
  document.getElementById("xp").textContent = Store.s.xp + " XP";
  document.getElementById("lvlNum").textContent = "Niveau " + l.n;
  document.getElementById("lvlName").textContent = l.name;
  document.getElementById("lvlXp").textContent = `${Store.s.xp} XP · ${100 - l.pct} avant le niveau ${l.n + 1}`;
  if (typeof renderOwls === "function") renderOwls();
}
let toastT;
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 1800);
}
function esc(t) { return String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }
