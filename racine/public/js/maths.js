// Rendu des formules : KaTeX vendu localement (chargé dans index.html en script classique => window.katex).
// Dans les textes : $...$ en ligne, $$...$$ en bloc.
const DELIMS = [
  { left: "$$", right: "$$", display: true },
  { left: "$", right: "$", display: false },
];

export function rendreMaths(el) {
  if (!el || !window.renderMathInElement) return el;
  window.renderMathInElement(el, { delimiters: DELIMS, throwOnError: false, strict: "ignore" });
  return el;
}

// Formule seule (sans $) -> HTML
export function tex(formule, bloc = false) {
  if (!window.katex) return formule;
  return window.katex.renderToString(formule, { displayMode: bloc, throwOnError: false, strict: "ignore" });
}

// Échappe le HTML puis garde les $...$ intacts pour rendreMaths
export function echapper(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

// Crée un élément avec du texte contenant des maths, rendu immédiatement
export function texteMaths(tag, texte, classe = "") {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  el.innerHTML = echapper(texte);
  return rendreMaths(el);
}
