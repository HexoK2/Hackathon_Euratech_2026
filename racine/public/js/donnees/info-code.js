// Informatique : écrire du code comme sur la copie. L'étudiant écrit une fonction (ou un programme), Python
// l'exécute dans le navigateur sur des tests. Chaque « piège » est une copie fausse typique : si le code de
// l'étudiant se comporte exactement comme elle, on sait quelle idée fausse est en cause.
// Vérifié par outils/verifier-info.py : la solution passe tous les tests, chaque piège en rate au moins un.

const R = String.raw;

export const CODE_INFO = [
  // ------------------------------------------------------------ 1. valeurs, types, fonctions simples
  {
    id: "c-moyenne", chapitre: "py-1", titre: "Moyenne de trois notes",
    enonce: "Écris une fonction `moyenne3(a, b, c)` qui renvoie la moyenne des trois nombres `a`, `b` et `c`.",
    squelette: "def moyenne3(a, b, c):\n    ",
    tests: [
      { appel: "moyenne3(12, 15, 9)", attendu: "12.0" },
      { appel: "moyenne3(0, 0, 3)", attendu: "1.0" },
      { appel: "moyenne3(10, 10, 11)", attendu: "10.333333333333334" },
    ],
    solution: R`def moyenne3(a, b, c):
    return (a + b + c) / 3`,
    pieges: [
      { code: R`def moyenne3(a, b, c):
    return a + b + c / 3`, diag: "Sans parenthèses, Python divise seulement `c` par 3 : la division passe avant l'addition, comme en maths. Écris `(a + b + c) / 3`." },
    ],
    aide: ["La moyenne, c'est la somme divisée par le nombre de valeurs.", "Une fonction renvoie son résultat avec `return`, elle ne l'affiche pas."],
  },
  // ------------------------------------------------------------ 2. variables (suite), division entière
  {
    id: "c-decompose", chapitre: "py-2", titre: "Heures, minutes, secondes",
    enonce: "Écris une fonction `decompose(t)` qui reçoit une durée `t` en secondes (entier positif) et renvoie le triplet `(h, m, s)` : heures, minutes (moins de 60) et secondes (moins de 60). Par exemple `decompose(3725)` renvoie `(1, 2, 5)`.",
    squelette: "def decompose(t):\n    ",
    tests: [
      { appel: "decompose(3725)", attendu: "(1, 2, 5)" },
      { appel: "decompose(59)", attendu: "(0, 0, 59)" },
      { appel: "decompose(7200)", attendu: "(2, 0, 0)" },
      { appel: "decompose(86399)", attendu: "(23, 59, 59)" },
    ],
    solution: R`def decompose(t):
    h = t // 3600
    m = (t % 3600) // 60
    s = t % 60
    return (h, m, s)`,
    pieges: [
      { code: R`def decompose(t):
    h = t / 3600
    m = (t % 3600) / 60
    s = t % 60
    return (h, m, s)`, diag: "`/` est la division décimale : elle donne `1.0347…` et non `1`. Pour un quotient entier, c'est `//` ; le reste, c'est `%`." },
      { code: R`def decompose(t):
    h = t // 3600
    m = t // 60
    s = t % 60
    return (h, m, s)`, diag: "`t // 60` compte TOUTES les minutes, y compris celles déjà rangées dans les heures (62 pour 3725). Il faut d'abord enlever les heures : `(t % 3600) // 60`." },
    ],
    aide: ["Dans une heure il y a 3600 secondes : `t // 3600` donne les heures.", "Ce qui reste après les heures, c'est `t % 3600`. Combien de minutes dedans ?"],
  },
  // ------------------------------------------------------------ 3. booléens
  {
    id: "c-bissextile", chapitre: "py-3", titre: "Année bissextile",
    enonce: "Une année est bissextile si elle est divisible par 4 mais pas par 100, ou si elle est divisible par 400. Écris `bissextile(a)` qui renvoie `True` ou `False`, en une seule expression booléenne (sans `if`).",
    squelette: "def bissextile(a):\n    return ",
    tests: [
      { appel: "bissextile(2024)", attendu: "True" },
      { appel: "bissextile(2023)", attendu: "False" },
      { appel: "bissextile(1900)", attendu: "False" },
      { appel: "bissextile(2000)", attendu: "True" },
    ],
    solution: R`def bissextile(a):
    return (a % 4 == 0 and a % 100 != 0) or a % 400 == 0`,
    pieges: [
      { code: R`def bissextile(a):
    return a % 4 == 0`, diag: "Tu n'as gardé que la première règle : 1900 est divisible par 4, mais aussi par 100, donc elle n'est pas bissextile." },
      { code: R`def bissextile(a):
    return a % 4 == 0 and a % 100 != 0`, diag: "Il manque l'exception de l'exception : 2000 est divisible par 100, mais aussi par 400, donc elle EST bissextile. Ajoute `or a % 400 == 0`." },
    ],
    aide: ["« divisible par 4 » s'écrit `a % 4 == 0`.", "Traduis mot à mot : (… and …) or …"],
  },
  {
    id: "c-voyelle", chapitre: "py-3", titre: "Est-ce une voyelle ?",
    enonce: "Écris `est_voyelle(c)` qui renvoie `True` si la lettre minuscule `c` est une voyelle (a, e, i, o, u, y) et `False` sinon.",
    squelette: "def est_voyelle(c):\n    ",
    tests: [
      { appel: "est_voyelle('a')", attendu: "True" },
      { appel: "est_voyelle('y')", attendu: "True" },
      { appel: "est_voyelle('b')", attendu: "False" },
      { appel: "est_voyelle('z')", attendu: "False" },
    ],
    solution: R`def est_voyelle(c):
    return c in "aeiouy"`,
    pieges: [
      { code: R`def est_voyelle(c):
    return c == "a" or "e" or "i" or "o" or "u" or "y"`, diag: "`or` ne se distribue pas : Python lit `(c == \"a\") or \"e\" or …`. Une chaîne non vide comme `\"e\"` compte comme vraie, donc pour `'b'` la fonction renvoie `'e'`. Écris `c == \"a\" or c == \"e\" or …`, ou plus simplement `c in \"aeiouy\"`." },
    ],
    aide: ["L'opérateur `in` teste si un caractère apparaît dans une chaîne : `'a' in 'chat'` vaut `True`."],
  },
  // ------------------------------------------------------------ 4. conditionnelle
  {
    id: "c-mention", chapitre: "py-4", titre: "Mention au bac",
    enonce: "Écris `mention(note)` qui renvoie `\"Très bien\"` si la note est au moins 16, `\"Bien\"` si elle est au moins 14, `\"Assez bien\"` au moins 12, `\"Passable\"` au moins 10, et `\"Ajourné\"` sinon.",
    squelette: "def mention(note):\n    ",
    tests: [
      { appel: "mention(17)", attendu: "'Très bien'" },
      { appel: "mention(16)", attendu: "'Très bien'" },
      { appel: "mention(14)", attendu: "'Bien'" },
      { appel: "mention(12.5)", attendu: "'Assez bien'" },
      { appel: "mention(10)", attendu: "'Passable'" },
      { appel: "mention(9.99)", attendu: "'Ajourné'" },
    ],
    solution: R`def mention(note):
    if note >= 16:
        return "Très bien"
    elif note >= 14:
        return "Bien"
    elif note >= 12:
        return "Assez bien"
    elif note >= 10:
        return "Passable"
    else:
        return "Ajourné"`,
    pieges: [
      { code: R`def mention(note):
    if note >= 10:
        return "Passable"
    elif note >= 12:
        return "Assez bien"
    elif note >= 14:
        return "Bien"
    elif note >= 16:
        return "Très bien"
    else:
        return "Ajourné"`, diag: "L'ordre des tests compte : Python s'arrête au PREMIER test vrai. 17 est au moins 10, donc on renvoie « Passable » sans regarder la suite. Teste du seuil le plus haut au plus bas." },
      { code: R`def mention(note):
    if note > 16:
        return "Très bien"
    elif note > 14:
        return "Bien"
    elif note > 12:
        return "Assez bien"
    elif note > 10:
        return "Passable"
    else:
        return "Ajourné"`, diag: "« au moins 16 » veut dire 16 compris : c'est `>=`, pas `>`. Avec `>`, un 16 pile tombe dans la mention du dessous." },
    ],
    aide: ["Avec `if … elif … else`, seule la première branche vraie est exécutée.", "Commence par le seuil le plus élevé."],
  },
  {
    id: "c-max3", chapitre: "py-4", titre: "Le plus grand de trois",
    enonce: "Sans utiliser `max`, écris `max3(a, b, c)` qui renvoie le plus grand des trois nombres.",
    squelette: "def max3(a, b, c):\n    ",
    tests: [
      { appel: "max3(1, 2, 3)", attendu: "3" },
      { appel: "max3(3, 1, 5)", attendu: "5" },
      { appel: "max3(7, 2, 4)", attendu: "7" },
      { appel: "max3(2, 9, 9)", attendu: "9" },
      { appel: "max3(-1, -5, -3)", attendu: "-1" },
    ],
    solution: R`def max3(a, b, c):
    m = a
    if b > m:
        m = b
    if c > m:
        m = c
    return m`,
    pieges: [
      { code: R`def max3(a, b, c):
    if a > b:
        return a
    elif b > c:
        return b
    else:
        return c`, diag: "Savoir que `a > b` ne dit rien sur `c` : avec (3, 1, 5), `a > b` est vrai et la fonction renvoie 3 alors que 5 est plus grand. Garde le plus grand vu jusqu'ici dans une variable, et compare-le à chaque nombre." },
    ],
    aide: ["Pars de `m = a`, puis remplace `m` à chaque fois que tu vois plus grand."],
  },
  // ------------------------------------------------------------ 5. interactions avec l'utilisateur
  {
    id: "c-somme-input", chapitre: "py-5", titre: "Somme de deux entiers saisis",
    enonce: "Écris un PROGRAMME (pas une fonction) qui lit deux entiers tapés par l'utilisateur, un par ligne, puis affiche leur somme.",
    squelette: "",
    tests: [
      { entree: "3\n4", sortie: "7" },
      { entree: "10\n-2", sortie: "8" },
      { entree: "0\n0", sortie: "0" },
    ],
    solution: R`a = int(input())
b = int(input())
print(a + b)`,
    pieges: [
      { code: R`a = input()
b = input()
print(a + b)`, diag: "`input()` renvoie toujours du TEXTE. `\"3\" + \"4\"` colle les deux chaînes et donne `34`. Convertis avec `int(input())`." },
    ],
    aide: ["`input()` lit une ligne tapée au clavier, sous forme de chaîne.", "`int(\"3\")` vaut le nombre 3."],
  },
  {
    id: "c-bonjour", chapitre: "py-5", titre: "Message personnalisé",
    enonce: "Écris un programme qui lit un prénom puis un âge (deux lignes) et affiche exactement, par exemple pour Alice et 19 : `Bonjour Alice, tu auras 20 ans l'an prochain.`",
    squelette: "",
    tests: [
      { entree: "Alice\n19", sortie: "Bonjour Alice, tu auras 20 ans l'an prochain." },
      { entree: "Nour\n17", sortie: "Bonjour Nour, tu auras 18 ans l'an prochain." },
    ],
    solution: R`prenom = input()
age = int(input())
print("Bonjour " + prenom + ", tu auras " + str(age + 1) + " ans l'an prochain.")`,
    pieges: [
      { code: R`prenom = input()
age = int(input())
print("Bonjour", prenom, ", tu auras", age + 1, "ans l'an prochain.")`, diag: "`print(x, y)` met une ESPACE entre chaque élément : tu obtiens `Alice ,` avec une espace avant la virgule. Colle les morceaux avec `+` (et `str(age + 1)`), ou utilise `sep=\"\"`." },
    ],
    aide: ["Pour coller du texte et un nombre : `\"a\" + str(3)`.", "Le premier `input()` donne le prénom, le second l'âge (à convertir)."],
  },
  // ------------------------------------------------------------ 6. itérables et for
  {
    id: "c-somme", chapitre: "py-6", titre: "Somme d'une liste",
    enonce: "Sans utiliser `sum`, écris `somme(L)` qui renvoie la somme des éléments de la liste de nombres `L` (0 si la liste est vide).",
    squelette: "def somme(L):\n    ",
    tests: [
      { appel: "somme([1, 2, 3])", attendu: "6" },
      { appel: "somme([])", attendu: "0" },
      { appel: "somme([-1, 5])", attendu: "4" },
      { appel: "somme([10])", attendu: "10" },
    ],
    solution: R`def somme(L):
    s = 0
    for x in L:
        s = s + x
    return s`,
    pieges: [
      { code: R`def somme(L):
    s = 0
    for x in L:
        s = x
    return s`, diag: "`s = x` REMPLACE la valeur de `s` à chaque tour : à la fin, il ne reste que le dernier élément. Pour accumuler, il faut `s = s + x`." },
      { code: R`def somme(L):
    s = 0
    for x in L:
        s = s + x
        return s`, diag: "Ton `return` est dans la boucle (il est indenté) : la fonction s'arrête au premier tour. Décale `return s` au niveau du `for`." },
    ],
    aide: ["Un accumulateur : une variable qui part de 0 et à laquelle on ajoute chaque élément."],
  },
  {
    id: "c-factorielle", chapitre: "py-6", titre: "Factorielle",
    enonce: "Écris `factorielle(n)` qui renvoie $n! = 1\\times2\\times\\dots\\times n$ (avec $0! = 1$), à l'aide d'une boucle `for`.",
    squelette: "def factorielle(n):\n    ",
    tests: [
      { appel: "factorielle(0)", attendu: "1" },
      { appel: "factorielle(1)", attendu: "1" },
      { appel: "factorielle(5)", attendu: "120" },
      { appel: "factorielle(6)", attendu: "720" },
    ],
    solution: R`def factorielle(n):
    p = 1
    for k in range(1, n + 1):
        p = p * k
    return p`,
    pieges: [
      { code: R`def factorielle(n):
    p = 1
    for k in range(n):
        p = p * k
    return p`, diag: "`range(n)` commence à 0 : tu multiplies par 0 au premier tour, et tout le produit vaut 0. Il faut `range(1, n + 1)`." },
      { code: R`def factorielle(n):
    p = 1
    for k in range(1, n):
        p = p * k
    return p`, diag: "`range(1, n)` s'arrête AVANT `n` : tu calcules $(n-1)!$. La borne de fin de `range` est exclue, écris `range(1, n + 1)`." },
    ],
    aide: ["Un produit part de 1, pas de 0.", "`range(a, b)` donne a, a+1, …, b-1."],
  },
  {
    id: "c-voyelles", chapitre: "py-6", titre: "Compter les voyelles",
    enonce: "Écris `nb_voyelles(mot)` qui renvoie le nombre de voyelles (a, e, i, o, u, y) du mot en minuscules.",
    squelette: "def nb_voyelles(mot):\n    ",
    tests: [
      { appel: "nb_voyelles('bonjour')", attendu: "3" },
      { appel: "nb_voyelles('rythme')", attendu: "2" },
      { appel: "nb_voyelles('pfff')", attendu: "0" },
      { appel: "nb_voyelles('oiseau')", attendu: "5" },
    ],
    solution: R`def nb_voyelles(mot):
    n = 0
    for c in mot:
        if c in "aeiouy":
            n = n + 1
    return n`,
    pieges: [
      { code: R`def nb_voyelles(mot):
    for c in mot:
        n = 0
        if c in "aeiouy":
            n = n + 1
    return n`, diag: "Tu remets le compteur à 0 À CHAQUE tour, car `n = 0` est dans la boucle : il ne reste que le dernier caractère. L'initialisation se fait une seule fois, avant la boucle." },
    ],
    aide: ["Parcours la chaîne caractère par caractère avec `for c in mot`."],
  },
  // ------------------------------------------------------------ 7. indexation
  {
    id: "c-inverse", chapitre: "py-7", titre: "Retourner une chaîne",
    enonce: "Sans utiliser `[::-1]` ni `reversed`, écris `inverse(s)` qui renvoie la chaîne `s` écrite à l'envers, en parcourant ses indices.",
    squelette: "def inverse(s):\n    ",
    tests: [
      { appel: "inverse('abc')", attendu: "'cba'" },
      { appel: "inverse('')", attendu: "''" },
      { appel: "inverse('L1')", attendu: "'1L'" },
      { appel: "inverse('radar')", attendu: "'radar'" },
    ],
    solution: R`def inverse(s):
    r = ""
    for i in range(len(s) - 1, -1, -1):
        r = r + s[i]
    return r`,
    pieges: [
      { code: R`def inverse(s):
    r = ""
    for i in range(len(s) - 1, 0, -1):
        r = r + s[i]
    return r`, diag: "`range(len(s) - 1, 0, -1)` s'arrête AVANT 0 : le premier caractère (indice 0) est oublié. Pour descendre jusqu'à 0 inclus, la fin doit être `-1`." },
      { code: R`def inverse(s):
    r = ""
    for i in range(len(s)):
        r = r + s[len(s) - i]
    return r`, diag: "Le dernier indice d'une chaîne de longueur n est n - 1, pas n : `s[len(s)]` n'existe pas. Avec `i` de 0 à n - 1, le caractère à prendre est `s[len(s) - 1 - i]`." },
    ],
    aide: ["Les indices de `s` vont de 0 à `len(s) - 1`.", "`range(début, fin, -1)` compte à rebours, `fin` exclue."],
  },
  {
    id: "c-indice-max", chapitre: "py-7", titre: "Position du maximum",
    enonce: "Écris `indice_max(L)` qui renvoie l'INDICE du plus grand élément de la liste non vide `L` (le premier s'il y en a plusieurs).",
    squelette: "def indice_max(L):\n    ",
    tests: [
      { appel: "indice_max([3, 8, 2])", attendu: "1" },
      { appel: "indice_max([5])", attendu: "0" },
      { appel: "indice_max([1, 9, 9])", attendu: "1" },
      { appel: "indice_max([4, 2, 7])", attendu: "2" },
    ],
    solution: R`def indice_max(L):
    im = 0
    for i in range(1, len(L)):
        if L[i] > L[im]:
            im = i
    return im`,
    pieges: [
      { code: R`def indice_max(L):
    m = L[0]
    for x in L:
        if x > m:
            m = x
    return m`, diag: "Tu renvoies la VALEUR du maximum, pas sa position. Avec `for x in L` tu perds l'indice : parcours `range(len(L))` et retiens `i`." },
      { code: R`def indice_max(L):
    im = 0
    for i in range(1, len(L)):
        if L[i] >= L[im]:
            im = i
    return im`, diag: "Avec `>=`, une égalité fait aussi changer d'indice : tu obtiens le DERNIER maximum. Pour garder le premier, compare avec `>` strict." },
    ],
    aide: ["Garde dans `im` l'indice du plus grand vu jusqu'ici et compare `L[i]` à `L[im]`."],
  },
  // ------------------------------------------------------------ 8. itération conditionnelle (while)
  {
    id: "c-chiffres", chapitre: "py-8", titre: "Nombre de chiffres",
    enonce: "Avec une boucle `while` (sans convertir en chaîne), écris `nb_chiffres(n)` qui renvoie le nombre de chiffres de l'entier `n` positif ou nul. Attention : 0 s'écrit avec un chiffre.",
    squelette: "def nb_chiffres(n):\n    ",
    tests: [
      { appel: "nb_chiffres(12345)", attendu: "5" },
      { appel: "nb_chiffres(7)", attendu: "1" },
      { appel: "nb_chiffres(10)", attendu: "2" },
      { appel: "nb_chiffres(0)", attendu: "1" },
    ],
    solution: R`def nb_chiffres(n):
    k = 1
    while n >= 10:
        n = n // 10
        k = k + 1
    return k`,
    pieges: [
      { code: R`def nb_chiffres(n):
    k = 0
    while n > 0:
        n = n // 10
        k = k + 1
    return k`, diag: "Pour `n = 0`, la condition `n > 0` est fausse dès le départ : la boucle ne tourne jamais et tu renvoies 0. Teste toujours le cas limite. Pars de `k = 1` et boucle tant que `n >= 10`." },
      { code: R`def nb_chiffres(n):
    k = 0
    while n >= 10:
        n = n // 10
        k = k + 1
    return k`, diag: "Tu comptes les divisions par 10, pas les chiffres : 12345 se divise 4 fois avant de passer sous 10, mais il a 5 chiffres. Le compteur doit partir de 1." },
    ],
    aide: ["`n // 10` enlève le dernier chiffre.", "Combien de fois peut-on enlever un chiffre avant qu'il n'en reste qu'un ?"],
  },
  {
    id: "c-puissance", chapitre: "py-8", titre: "Première puissance de 2 qui dépasse",
    enonce: "Écris `premier_k(n)` qui renvoie le plus petit entier `k` tel que $2^k > n$ (avec `n` entier positif ou nul).",
    squelette: "def premier_k(n):\n    ",
    tests: [
      { appel: "premier_k(0)", attendu: "0" },
      { appel: "premier_k(1)", attendu: "1" },
      { appel: "premier_k(8)", attendu: "4" },
      { appel: "premier_k(100)", attendu: "7" },
    ],
    solution: R`def premier_k(n):
    k = 0
    while 2 ** k <= n:
        k = k + 1
    return k`,
    pieges: [
      { code: R`def premier_k(n):
    k = 0
    while 2 ** k < n:
        k = k + 1
    return k`, diag: "La boucle continue tant que la condition d'arrêt n'est PAS atteinte. On veut s'arrêter quand $2^k > n$, donc continuer tant que $2^k \\leq n$ : c'est `<=`. Avec `<`, pour n = 8 tu t'arrêtes à $2^3 = 8$, qui ne dépasse pas 8." },
    ],
    aide: ["La condition du `while` est la NÉGATION de la condition d'arrêt."],
  },
  // ------------------------------------------------------------ 9. parcours interrompu
  {
    id: "c-contient", chapitre: "py-9", titre: "La liste contient-elle x ?",
    enonce: "Sans utiliser `in` sur la liste, écris `contient(L, x)` qui renvoie `True` si `x` est dans `L`, `False` sinon. Arrête-toi dès que tu l'as trouvé.",
    squelette: "def contient(L, x):\n    ",
    tests: [
      { appel: "contient([1, 2, 3], 3)", attendu: "True" },
      { appel: "contient([1, 2, 3], 1)", attendu: "True" },
      { appel: "contient([1, 2, 3], 5)", attendu: "False" },
      { appel: "contient([], 1)", attendu: "False" },
    ],
    solution: R`def contient(L, x):
    for y in L:
        if y == x:
            return True
    return False`,
    pieges: [
      { code: R`def contient(L, x):
    for y in L:
        if y == x:
            return True
        else:
            return False`, diag: "Le `else: return False` s'exécute dès le premier élément différent : tu conclus après avoir regardé UN seul élément. On ne peut dire « absent » qu'après avoir tout parcouru : le `return False` va APRÈS la boucle." },
    ],
    aide: ["Trouver, c'est immédiat (`return True`). Ne pas trouver, on ne le sait qu'à la fin."],
  },
  {
    id: "c-premier-negatif", chapitre: "py-9", titre: "Premier négatif",
    enonce: "Écris `premier_negatif(L)` qui renvoie l'indice du PREMIER élément strictement négatif de `L`, ou `-1` s'il n'y en a pas.",
    squelette: "def premier_negatif(L):\n    ",
    tests: [
      { appel: "premier_negatif([3, -1, -5])", attendu: "1" },
      { appel: "premier_negatif([-2])", attendu: "0" },
      { appel: "premier_negatif([1, 2])", attendu: "-1" },
      { appel: "premier_negatif([])", attendu: "-1" },
    ],
    solution: R`def premier_negatif(L):
    i = 0
    while i < len(L) and L[i] >= 0:
        i = i + 1
    if i < len(L):
        return i
    return -1`,
    pieges: [
      { code: R`def premier_negatif(L):
    r = -1
    for i in range(len(L)):
        if L[i] < 0:
            r = i
    return r`, diag: "Ta boucle ne s'arrête pas quand elle trouve : un négatif plus loin écrase le premier, tu renvoies le DERNIER. Renvoie `i` dès que tu le trouves (ou utilise un `while` qui s'arrête)." },
    ],
    aide: ["`while i < len(L) and L[i] >= 0` : on avance tant qu'on n'a pas trouvé ET qu'il reste des éléments. L'ordre des deux tests compte."],
  },
  // ------------------------------------------------------------ 10. aliasing, listes de listes
  {
    id: "c-ajoute", chapitre: "py-10", titre: "Modifier une liste en place",
    enonce: "Écris `ajoute_partout(L, v)` qui MODIFIE la liste `L` en ajoutant `v` à chacun de ses éléments (la fonction ne renvoie rien).",
    squelette: "def ajoute_partout(L, v):\n    ",
    tests: [
      { appel: "(lambda L: (ajoute_partout(L, 2), L)[1])([1, 2, 3])", montre: "L = [1, 2, 3] ; ajoute_partout(L, 2) ; L", attendu: "[3, 4, 5]" },
      { appel: "(lambda L: (ajoute_partout(L, -1), L)[1])([0])", montre: "L = [0] ; ajoute_partout(L, -1) ; L", attendu: "[-1]" },
      { appel: "(lambda L: (ajoute_partout(L, 5), L)[1])([])", montre: "L = [] ; ajoute_partout(L, 5) ; L", attendu: "[]" },
    ],
    solution: R`def ajoute_partout(L, v):
    for i in range(len(L)):
        L[i] = L[i] + v`,
    pieges: [
      { code: R`def ajoute_partout(L, v):
    for x in L:
        x = x + v`, diag: "`x` est une simple copie de la valeur : `x = x + v` change `x`, pas la case de la liste. Pour modifier la liste, il faut écrire dans ses cases : `L[i] = L[i] + v`." },
      { code: R`def ajoute_partout(L, v):
    L = [x + v for x in L]`, diag: "`L = …` fabrique une NOUVELLE liste et fait pointer la variable locale `L` dessus ; la liste de l'appelant n'est pas touchée. Modifie les cases `L[i]` une par une." },
    ],
    aide: ["Pour changer une case : `L[i] = …`. Il te faut donc les indices."],
  },
  {
    id: "c-grille", chapitre: "py-10", titre: "Créer une grille",
    enonce: "Écris `grille(n, p)` qui renvoie une liste de `n` lignes, chacune étant une liste de `p` zéros. Les lignes doivent être indépendantes : modifier une case ne doit pas changer les autres lignes.",
    squelette: "def grille(n, p):\n    ",
    tests: [
      { appel: "grille(2, 3)", attendu: "[[0, 0, 0], [0, 0, 0]]" },
      { appel: "(lambda g: (g[0].__setitem__(0, 1), g)[1])(grille(2, 3))", montre: "g = grille(2, 3) ; g[0][0] = 1 ; g", attendu: "[[1, 0, 0], [0, 0, 0]]" },
      { appel: "grille(1, 1)", attendu: "[[0]]" },
    ],
    solution: R`def grille(n, p):
    g = []
    for i in range(n):
        g.append([0] * p)
    return g`,
    pieges: [
      { code: R`def grille(n, p):
    return [[0] * p] * n`, diag: "`[ligne] * n` ne copie pas la ligne : il met n fois LA MÊME liste. Changer `g[0][0]` change donc toutes les lignes (aliasing). Crée une nouvelle liste à chaque tour de boucle." },
    ],
    aide: ["`[0] * p` crée une nouvelle liste de p zéros chaque fois que cette expression est évaluée."],
  },
  {
    id: "c-colonne", chapitre: "py-10", titre: "Somme d'une colonne",
    enonce: "Une matrice est une liste de lignes. Écris `somme_colonne(M, j)` qui renvoie la somme des éléments de la colonne d'indice `j`.",
    squelette: "def somme_colonne(M, j):\n    ",
    tests: [
      { appel: "somme_colonne([[1, 2], [3, 4]], 1)", attendu: "6" },
      { appel: "somme_colonne([[1, 2], [3, 4]], 0)", attendu: "4" },
      { appel: "somme_colonne([[5, 1, 0]], 2)", attendu: "0" },
    ],
    solution: R`def somme_colonne(M, j):
    s = 0
    for ligne in M:
        s = s + ligne[j]
    return s`,
    pieges: [
      { code: R`def somme_colonne(M, j):
    s = 0
    for x in M[j]:
        s = s + x
    return s`, diag: "`M[j]` est la LIGNE d'indice j, pas la colonne. L'élément de la ligne i et de la colonne j est `M[i][j]` : parcours les lignes et prends `ligne[j]` dans chacune." },
    ],
    aide: ["`M[i][j]` : d'abord la ligne, puis la colonne."],
  },
  // ------------------------------------------------------------ 11. fichiers
  {
    id: "c-moyenne-fichier", chapitre: "py-11", titre: "Moyenne des notes d'un fichier",
    enonce: "Le fichier dont le nom est donné contient une note entière par ligne. Écris `moyenne_fichier(nom)` qui renvoie la moyenne de ces notes.",
    squelette: "def moyenne_fichier(nom):\n    ",
    tests: [
      { appel: "moyenne_fichier('notes.txt')", fichiers: { "notes.txt": "12\n15\n9\n" }, montre: "notes.txt contient 12, 15, 9 (une par ligne)", attendu: "12.0" },
      { appel: "moyenne_fichier('td.txt')", fichiers: { "td.txt": "10\n11\n" }, montre: "td.txt contient 10, 11", attendu: "10.5" },
    ],
    solution: R`def moyenne_fichier(nom):
    s = 0
    n = 0
    with open(nom, "r") as f:
        for ligne in f:
            s = s + int(ligne)
            n = n + 1
    return s / n`,
    pieges: [
      { code: R`def moyenne_fichier(nom):
    with open(nom, "r") as f:
        notes = f.read().split("\n")
    s = 0
    for x in notes:
        s = s + int(x)
    return s / len(notes)`, diag: "Le fichier se termine par un retour à la ligne : `split(\"\\n\")` produit une chaîne vide `''` à la fin, et `int('')` plante. Parcours plutôt les lignes avec `for ligne in f`, ou utilise `split()` sans argument." },
    ],
    aide: ["`for ligne in f` donne chaque ligne avec son `\\n` final ; `int(\"12\\n\")` marche quand même.", "Il faut la somme ET le nombre de notes."],
  },
  {
    id: "c-mots", chapitre: "py-11", titre: "Compter les mots d'un fichier",
    enonce: "Écris `compte_mots(nom)` qui renvoie le nombre de mots du fichier (les mots sont séparés par des espaces ou des retours à la ligne).",
    squelette: "def compte_mots(nom):\n    ",
    tests: [
      { appel: "compte_mots('a.txt')", fichiers: { "a.txt": "le chat dort\nla souris aussi\n" }, montre: "a.txt : « le chat dort » puis « la souris aussi »", attendu: "6" },
      { appel: "compte_mots('b.txt')", fichiers: { "b.txt": "bonjour\n" }, montre: "b.txt : « bonjour »", attendu: "1" },
    ],
    solution: R`def compte_mots(nom):
    n = 0
    with open(nom, "r") as f:
        for ligne in f:
            n = n + len(ligne.split())
    return n`,
    pieges: [
      { code: R`def compte_mots(nom):
    with open(nom, "r") as f:
        texte = f.read()
    return len(texte.split(" "))`, diag: "`split(\" \")` ne coupe qu'aux espaces : « dort\\nla » reste collé en un seul morceau. `split()` sans argument coupe à tous les blancs (espaces, retours à la ligne) et ignore les vides." },
    ],
    aide: ["`\"a b\\nc\".split()` donne `['a', 'b', 'c']`."],
  },
  // ------------------------------------------------------------ 12. révision
  {
    id: "c-monnaie", chapitre: "py-12", titre: "Rendu de monnaie",
    enonce: "On rend la monnaie avec des pièces de 200, 100, 50, 20, 10, 5, 2 et 1 centimes, en prenant toujours la plus grosse pièce possible. Écris `nb_pieces(s)` qui renvoie le nombre de pièces rendues pour `s` centimes.",
    squelette: "def nb_pieces(s):\n    pieces = [200, 100, 50, 20, 10, 5, 2, 1]\n    ",
    tests: [
      { appel: "nb_pieces(0)", attendu: "0" },
      { appel: "nb_pieces(3)", attendu: "2" },
      { appel: "nb_pieces(87)", attendu: "5" },
      { appel: "nb_pieces(400)", attendu: "2" },
      { appel: "nb_pieces(44)", attendu: "4" },
    ],
    solution: R`def nb_pieces(s):
    pieces = [200, 100, 50, 20, 10, 5, 2, 1]
    n = 0
    for p in pieces:
        while s >= p:
            s = s - p
            n = n + 1
    return n`,
    pieges: [
      { code: R`def nb_pieces(s):
    pieces = [200, 100, 50, 20, 10, 5, 2, 1]
    n = 0
    for p in pieces:
        if s >= p:
            s = s - p
            n = n + 1
    return n`, diag: "Avec `if`, chaque pièce n'est rendue qu'UNE fois au plus : pour 400 il faut deux pièces de 200. Il faut répéter tant que c'est possible : `while s >= p`." },
    ],
    aide: ["Pour chaque pièce, de la plus grosse à la plus petite, rends-la tant qu'elle ne dépasse pas ce qui reste."],
  },
  {
    id: "c-premier", chapitre: "py-12", titre: "Nombre premier",
    enonce: "Écris `est_premier(n)` qui renvoie `True` si l'entier `n` est premier (il a exactement deux diviseurs : 1 et lui-même), `False` sinon.",
    squelette: "def est_premier(n):\n    ",
    tests: [
      { appel: "est_premier(2)", attendu: "True" },
      { appel: "est_premier(13)", attendu: "True" },
      { appel: "est_premier(1)", attendu: "False" },
      { appel: "est_premier(9)", attendu: "False" },
      { appel: "est_premier(15)", attendu: "False" },
    ],
    solution: R`def est_premier(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d = d + 1
    return True`,
    pieges: [
      { code: R`def est_premier(n):
    for d in range(2, n):
        if n % d == 0:
            return False
    return True`, diag: "1 n'a qu'un seul diviseur, il n'est pas premier : ta boucle ne tourne pas pour n = 1 et tu renvoies `True`. Traite à part les cas `n < 2`." },
      { code: R`def est_premier(n):
    if n < 2:
        return False
    for d in range(2, n):
        if n % d == 0:
            return False
        else:
            return True`, diag: "Le `else: return True` conclut dès le premier diviseur testé : 9 n'est pas divisible par 2, donc tu dis « premier ». On ne peut dire « premier » qu'après avoir testé TOUS les diviseurs possibles : `return True` après la boucle." },
    ],
    aide: ["Cherche un diviseur entre 2 et n - 1 ; dès qu'il y en a un, ce n'est pas premier.", "Les cas 0 et 1 sont à part."],
  },
];
