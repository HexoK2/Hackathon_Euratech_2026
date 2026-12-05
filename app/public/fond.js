// Fond animé « la copie qui se corrige » : des bouts de formules écrits à l'encre bleue dérivent doucement
// derrière le contenu ; de temps en temps, le stylo rouge en souligne une, puis elle passe en vert (corrigée).
// Quand tu gagnes des XP, plusieurs formules se corrigent en même temps. Léger : ~14 éléments, transform/opacity seulement.
(() => {
const F = ["x² − 4x = 1", "Δ = b² − 4ac", "f′(x) = 3x² − 2", "cos x ≈ 1 − x²/2", "∫₀¹ x dx = ½", "(a + b)² = a² + 2ab + b²",
  "x(x − 4) = 1", "(uv)′ = u′v + uv′", "ln(ab) = ln a + ln b", "|3 + 4i| = 5", "y′ + y = 0", "sin²x + cos²x = 1", "lim (1 + 1/n)ⁿ = e", "√2 ≈ 1,414"];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let rnd = 20261206; const r = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
// papier quadrillé fixe derrière toutes les pages (statique)
const grille = document.createElement("div"); grille.id = "grille"; grille.setAttribute("aria-hidden", "true"); document.body.prepend(grille);
// formules animées : seulement dans la zone d'accueil, à droite du texte, pour ne jamais gêner la lecture
const hero = document.querySelector(".hero2");
if (!hero) return;
const box = document.createElement("div");
box.id = "fond"; box.setAttribute("aria-hidden", "true");
F.forEach((t, i) => {
  const s = document.createElement("span");
  s.className = "fx";
  s.textContent = t;
  const x = 46 + (i % 2) * 24 + r() * 16, y = (i / F.length) * 100 + r() * 5;
  s.style.cssText = `left:${x}%;top:${y}%;--rot:${(r() * 8 - 4).toFixed(1)}deg;--dur:${(38 + r() * 30).toFixed(0)}s;--del:-${(r() * 60).toFixed(0)}s;font-size:${(18 + r() * 10).toFixed(0)}px`;
  box.appendChild(s);
});
hero.prepend(box);
if (reduce) return;

const visible = () => [...box.children].filter((s) => { const b = s.getBoundingClientRect(); return b.top > 70 && b.bottom < innerHeight - 20 && b.width && !s.classList.contains("fix"); });
function corrige(s) {
  if (!s) return;
  s.classList.add("fix");
  setTimeout(() => s.classList.add("ok"), 900);
  setTimeout(() => s.classList.remove("fix", "ok"), 3600);
}
setInterval(() => { if (!document.hidden) { const v = visible(); corrige(v[Math.floor(r() * v.length)]); } }, 4200);
// gamification : chaque gain d'XP corrige plusieurs formules d'un coup
const wait = setInterval(() => {
  if (typeof Store === "undefined" || !Store.addXP) return;
  clearInterval(wait);
  const orig = Store.addXP.bind(Store);
  Store.addXP = (n, why) => { orig(n, why); visible().slice(0, Math.min(5, 1 + Math.ceil(n / 5))).forEach((s, k) => setTimeout(() => corrige(s), k * 180)); };
}, 200);
})();
