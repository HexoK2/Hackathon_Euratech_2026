// Lit une réponse tapée par l'étudiant : un nombre ou une petite expression exacte.
// Accepte : 2,5  -3/4  sqrt(2)  √3/2  2pi/3  π/4  e^2  ln(2)  3^(1/2)  arctan(1)  5/sqrt(2)  2*(1+3)
// Retourne un nombre (NaN si l'écriture n'est pas comprise). Aucun eval : analyseur à descente récursive.

const FONCTIONS = {
  sqrt: Math.sqrt, racine: Math.sqrt, ln: Math.log, log: Math.log, exp: Math.exp,
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
  abs: Math.abs,
};
const CONSTANTES = { pi: Math.PI, e: Math.E };

function jetons(s) {
  const t = String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "pi")
    .replace(/√/g, "sqrt")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/\s+/g, "");
  const out = [];
  let i = 0;
  while (i < t.length) {
    const c = t[i];
    const num = t.slice(i).match(/^(\d+(\.\d*)?|\.\d+)/);
    if (num) { out.push({ k: "n", v: Number(num[0]) }); i += num[0].length; continue; }
    const mot = t.slice(i).match(/^[a-z]+/);
    if (mot) {
      // Un mot peut coller plusieurs noms : « pie » n'existe pas, mais « 2pi » oui. On découpe goulûment.
      let w = mot[0];
      while (w) {
        const nom = Object.keys(FONCTIONS).concat(Object.keys(CONSTANTES)).sort((a, b) => b.length - a.length).find((n) => w.startsWith(n));
        if (!nom) return null;
        out.push(FONCTIONS[nom] ? { k: "f", v: nom } : { k: "c", v: nom });
        w = w.slice(nom.length);
      }
      i += mot[0].length;
      continue;
    }
    if ("+-*/^()".includes(c)) { out.push({ k: c }); i++; continue; }
    return null;
  }
  // Multiplication implicite : 2pi, 2(…), )(, pi sqrt(2), 3sqrt(2)
  const res = [];
  for (const j of out) {
    const p = res[res.length - 1];
    const finValeur = p && (p.k === "n" || p.k === "c" || p.k === ")");
    const debutValeur = j.k === "n" || j.k === "c" || j.k === "f" || j.k === "(";
    if (finValeur && debutValeur) res.push({ k: "*" });
    res.push(j);
  }
  return res;
}

export function evaluerExpression(s) {
  const J = jetons(s);
  if (!J || !J.length) return NaN;
  let i = 0;
  const voir = () => J[i];
  const prendre = (k) => (J[i] && J[i].k === k ? J[i++] : null);

  function somme() {
    let v = produit();
    for (;;) {
      if (prendre("+")) v += produit();
      else if (prendre("-")) v -= produit();
      else return v;
    }
  }
  function produit() {
    let v = unaire();
    for (;;) {
      if (prendre("*")) v *= unaire();
      else if (prendre("/")) v /= unaire();
      else return v;
    }
  }
  function unaire() {
    if (prendre("-")) return -unaire();
    if (prendre("+")) return unaire();
    return puissance();
  }
  function puissance() {
    const b = atome();
    if (prendre("^")) return Math.pow(b, unaire()); // associatif à droite : 2^3^2 = 2^9
    return b;
  }
  function atome() {
    const j = voir();
    if (!j) throw new Error("fin");
    if (j.k === "n") { i++; return j.v; }
    if (j.k === "c") { i++; return CONSTANTES[j.v]; }
    if (j.k === "f") {
      i++;
      // sqrt 2 (sans parenthèses) : la fonction s'applique à l'atome suivant
      const arg = prendre("(") ? fermer(somme()) : puissance();
      return FONCTIONS[j.v](arg);
    }
    if (prendre("(")) return fermer(somme());
    throw new Error("jeton inattendu");
  }
  function fermer(v) {
    if (!prendre(")")) throw new Error("parenthèse");
    return v;
  }
  try {
    const v = somme();
    if (i !== J.length) return NaN;
    return Number.isFinite(v) ? v : NaN;
  } catch {
    return NaN;
  }
}
