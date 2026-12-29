// Corrige un exercice « écris le code » : exécute la copie sur les tests, puis cherche la vraie cause de l'échec.
// Ordre : erreur de syntaxe, boucle infinie, copie fausse connue (piège), erreur Python traduite, symptôme typique.
import { executer } from "./python.js";

export function reussit(t, r) {
  if (!r || r.erreur) return false;
  if ("attendu" in t && r.valeur !== t.attendu) return false;
  if ("sortie" in t && r.affiche.replace(/\n+$/, "") !== t.sortie) return false;
  return true;
}

const signature = (rs) => JSON.stringify((rs || []).map((r) => [r.valeur, (r.affiche || "").replace(/\n+$/, ""), r.erreur && r.erreur.type]));

// Messages de Python traduits en ce qu'ils veulent dire pour un débutant.
export function traduireErreur(e, x) {
  const m = e.msg || "";
  const ligne = e.ligne ? ` (ligne ${e.ligne})` : "";
  const nomFonction = (x.solution.match(/^def (\w+)/m) || [])[1];
  let r;
  switch (e.type) {
    case "NameError": {
      const nom = (m.match(/'(\w+)'/) || [])[1];
      if (nom && nom === nomFonction) r = `Python ne trouve aucune fonction \`${nom}\` : vérifie le nom après \`def\` (orthographe, majuscules), il doit être exactement \`${nom}\`.`;
      else r = `\`${nom || "?"}\` est utilisé${ligne} sans avoir été défini avant. Faute de frappe, variable créée seulement dans une branche du \`if\`, ou variable d'une autre fonction ?`;
      break;
    }
    case "UnboundLocalError": r = `Tu utilises une variable${ligne} avant de lui avoir donné une valeur dans la fonction. Initialise-la avant la boucle.`; break;
    case "TypeError":
      if (/can only concatenate str/.test(m) || /unsupported operand type\(s\) for \+: 'int' and 'str'/.test(m) || /'str' and 'int'/.test(m))
        r = `Tu mélanges du texte et un nombre${ligne}. \`input()\` renvoie toujours du texte : convertis avec \`int(…)\`. Pour coller un nombre à du texte : \`str(…)\`.`;
      else if (/NoneType/.test(m)) r = `Une valeur vaut \`None\`${ligne} : une fonction qui n'a pas de \`return\` renvoie \`None\`.`;
      else if (/takes (\d+) positional arguments? but (\d+)/.test(m) || /missing \d+ required positional/.test(m)) r = `Ta fonction n'a pas le bon nombre de paramètres : reprends exactement la première ligne de l'énoncé.`;
      else if (/does not support item assignment/.test(m)) r = `On ne peut pas modifier une case d'une chaîne ou d'un tuple${ligne} : ils sont non modifiables. Construis une nouvelle chaîne.`;
      else if (/not subscriptable/.test(m)) r = `Tu utilises des crochets \`[ ]\` sur quelque chose qui n'est pas une liste ou une chaîne${ligne}.`;
      else if (/not iterable/.test(m)) r = `Tu fais une boucle \`for\` sur un nombre${ligne}. Pour compter de 0 à n - 1, c'est \`for i in range(n)\`.`;
      else if (/indices must be integers/.test(m)) r = `Un indice doit être un entier${ligne}. Avec \`/\` tu obtiens un flottant : utilise \`//\`.`;
      else r = `Opération impossible entre ces types${ligne} : ${m}.`;
      break;
    case "IndexError": r = `Indice hors de la liste${ligne}. Les indices vont de \`0\` à \`len(L) - 1\` : \`L[len(L)]\` n'existe pas. Vérifie les bornes de ton \`range\`.`; break;
    case "ZeroDivisionError": r = `Division par zéro${ligne}. Ton diviseur vaut 0 dans un des tests : cas d'une liste vide, ou compteur jamais augmenté ?`; break;
    case "ValueError":
      r = /invalid literal for int\(\) with base 10: ''/.test(m) ? `\`int('')\`${ligne} : tu convertis une chaîne vide. Souvent la dernière ligne vide d'un fichier après un \`split("\\n")\`.` : `Valeur impossible à convertir${ligne} : ${m}.`;
      break;
    case "EOFError": r = `Ton programme appelle \`input()\` plus de fois qu'il n'y a de lignes tapées.`; break;
    case "StopIteration": r = `Ton programme appelle \`input()\` plus de fois qu'il n'y a de lignes tapées.`; break;
    case "RecursionError": r = `Ta fonction s'appelle elle-même sans fin.`; break;
    case "AttributeError": r = `${m}${ligne} : cette méthode n'existe pas pour ce type (par exemple \`append\` existe pour les listes, pas pour les chaînes).`; break;
    case "FileNotFoundError": r = `Fichier introuvable${ligne} : ouvre le fichier dont le nom est le PARAMÈTRE de la fonction, sans guillemets autour de la variable.`; break;
    default: r = `${e.type}${ligne} : ${m}`;
  }
  return r;
}

export function traduireSyntaxe(s) {
  const m = s.msg || "";
  const ligne = s.ligne ? `Ligne ${s.ligne} : ` : "";
  if (/expected ':'/.test(m)) return `${ligne}il manque les deux-points \`:\` à la fin de la ligne (après \`def\`, \`if\`, \`elif\`, \`else\`, \`for\`, \`while\`).`;
  if (/expected an indented block/.test(m)) return `${ligne}après une ligne qui finit par \`:\`, le bloc doit être décalé (4 espaces).`;
  if (/unexpected indent/.test(m)) return `${ligne}cette ligne est décalée alors qu'elle ne devrait pas l'être.`;
  if (/unindent does not match/.test(m)) return `${ligne}le décalage ne correspond à aucun bloc au-dessus : aligne-la exactement sur le bloc voulu.`;
  if (/Maybe you meant '==' /.test(m) || /cannot assign to/.test(m)) return `${ligne}pour COMPARER, c'est \`==\` ; un seul \`=\` sert à affecter une variable.`;
  if (/was never closed/.test(m)) return `${ligne}une parenthèse ou un crochet ouvert n'est jamais fermé.`;
  if (/unterminated string/.test(m)) return `${ligne}une chaîne de caractères n'est pas fermée : il manque un guillemet.`;
  if (/'return' outside function/.test(m)) return `${ligne}\`return\` n'a de sens que dans une fonction : vérifie le décalage.`;
  return `${ligne}Python ne comprend pas cette ligne (${m}).`;
}

// Résultat : { ok, syntaxe?, delai?, resultats, cause: {titre, texte} | null, piege? }
export async function corriger(x, code) {
  const r = await executer(code, x.tests);
  if (r.interne) return { ok: false, cause: { titre: "Python n'a pas pu démarrer", texte: r.interne } };
  if (r.syntaxe) return { ok: false, syntaxe: r.syntaxe, cause: { titre: "Python ne peut pas lire ta copie", texte: traduireSyntaxe(r.syntaxe) } };
  if (r.delai) return { ok: false, delai: true, cause: { titre: "Ton programme ne s'arrête jamais", texte: "Au bout de 4 secondes, il tournait encore : une boucle `while` dont la condition reste toujours vraie. Vérifie que la variable testée change à chaque tour, dans le bon sens." } };
  const rs = r.resultats;
  const ok = x.tests.every((t, k) => reussit(t, rs[k]));
  if (ok) return { ok, resultats: rs, cause: null };
  // Copie fausse connue ?
  const sig = signature(rs);
  for (const pg of x.pieges || []) {
    const rp = await executer(pg.code, x.tests);
    if (rp.resultats && signature(rp.resultats) === sig) return { ok, resultats: rs, piege: pg, cause: { titre: "L'erreur derrière ton erreur", texte: pg.diag } };
  }
  const k = x.tests.findIndex((t, i) => !reussit(t, rs[i]));
  const t = x.tests[k], res = rs[k];
  if (res.erreur) return { ok, resultats: rs, cause: { titre: `Python s'arrête sur une erreur (${res.erreur.type})`, texte: traduireErreur(res.erreur, x) } };
  if (t.attendu != null && res.valeur === "None") {
    return { ok, resultats: rs, cause: res.affiche.trim()
      ? { titre: "Tu affiches au lieu de renvoyer", texte: "Ta fonction fait `print(…)` : le résultat s'affiche à l'écran, mais la fonction renvoie `None`. L'énoncé demande de RENVOYER : remplace `print(…)` par `return …`." }
      : { titre: "Ta fonction ne renvoie rien", texte: "Elle se termine sans `return` (ou le `return` est dans une branche qui n'est pas atteinte) : elle renvoie `None`." } };
  }
  if (t.attendu != null && /^-?\d+$/.test(t.attendu) && res.valeur === `${t.attendu}.0`) return { ok, resultats: rs, cause: { titre: "Un flottant au lieu d'un entier", texte: "`/` donne toujours un flottant (`2.0`). Pour un quotient entier, utilise `//`." } };
  if (t.attendu != null && /^'.*'$/.test(t.attendu) && res.valeur === t.attendu.slice(1, -1)) return { ok, resultats: rs, cause: { titre: "Un nombre au lieu d'un texte", texte: "On attend une chaîne de caractères (entre guillemets), ta fonction renvoie un nombre." } };
  if (t.sortie != null && res.affiche.replace(/\n+$/, "").replace(/\s+/g, " ") === t.sortie.replace(/\s+/g, " ")) return { ok, resultats: rs, cause: { titre: "Presque : une question d'espaces", texte: "Le texte est bon mais les espaces ou les retours à la ligne diffèrent. `print(a, b)` ajoute une espace entre a et b." } };
  return { ok, resultats: rs, cause: { titre: "Ton résultat n'est pas le bon", texte: "Regarde le premier test raté ci-dessous et refais le calcul à la main avec ton code, ligne par ligne, en notant la valeur de chaque variable." } };
}
