#!/usr/bin/env python3
"""Exécute chaque programme des exercices d'info et vérifie que la bonne réponse est exactement ce qu'affiche Python
et que les mauvaises réponses sont différentes. Usage : python3 outils/verifier-info.py"""
import json, os, subprocess, sys, tempfile

ICI = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(ICI, "..", "public", "js", "donnees", "info.js")
js = "import(process.argv[1]).then(m => process.stdout.write(JSON.stringify(m.EXOS_INFO)))"
exos = json.loads(subprocess.run(["node", "--input-type=module", "-e", js, "file://" + os.path.abspath(src)], capture_output=True, text=True, check=True).stdout)
pbs = []
for x in exos:
    with tempfile.TemporaryDirectory() as d:
        r = subprocess.run([sys.executable, "-I", "-c", x["code"]], input=x.get("entree", ""), capture_output=True, text=True, cwd=d, timeout=10)
    sortie = r.stdout.rstrip("\n")
    if r.returncode:
        pbs.append(f"{x['id']} : erreur Python {r.stderr.strip().splitlines()[-1]}"); continue
    justes = [c for c in x["choix"] if c.get("juste")]
    if len(justes) != 1: pbs.append(f"{x['id']} : {len(justes)} bonnes réponses")
    elif justes[0]["t"] != sortie: pbs.append(f"{x['id']} : Python affiche {sortie!r}, la bonne réponse dit {justes[0]['t']!r}")
    for c in x["choix"]:
        if not c.get("juste") and c["t"] == sortie: pbs.append(f"{x['id']} : une mauvaise réponse est la vraie sortie")
        if not c.get("juste") and not c.get("pourquoi"): pbs.append(f"{x['id']} : mauvaise réponse sans explication")
# ---------------------------------------------------------------- exercices « écris le code »
HARNAIS = r"""
import sys, io, json, builtins, os
d = json.loads(sys.stdin.read())
code, tests = d["code"], d["tests"]
out = []
for t in tests:
    for nom, contenu in (t.get("fichiers") or {}).items():
        open(nom, "w", encoding="utf-8").write(contenu)
    ns = {"__name__": "__main__"}
    buf = io.StringIO()
    lignes = iter((t.get("entree") or "").split("\n"))
    builtins.input = lambda m="": next(lignes)
    res = {"affiche": "", "valeur": None, "erreur": None}
    ancien, sys.stdout = sys.stdout, buf
    try:
        exec(compile(code, "<ta copie>", "exec"), ns)
        if t.get("appel"):
            res["valeur"] = repr(eval(t["appel"], ns))
    except BaseException as e:
        res["erreur"] = type(e).__name__
    finally:
        sys.stdout = ancien
    res["affiche"] = buf.getvalue()
    out.append(res)
print(json.dumps(out))
"""
def executer(code, tests):
    with tempfile.TemporaryDirectory() as d:
        r = subprocess.run([sys.executable, "-I", "-c", HARNAIS], input=json.dumps({"code": code, "tests": tests}), capture_output=True, text=True, cwd=d, timeout=20)
    return json.loads(r.stdout)
def reussit(t, r):
    if r["erreur"]: return False
    if "attendu" in t and r["valeur"] != t["attendu"]: return False
    if "sortie" in t and r["affiche"].rstrip("\n") != t["sortie"]: return False
    return True
src2 = os.path.join(ICI, "..", "public", "js", "donnees", "info-code.js")
js2 = "Promise.all([import(process.argv[1]), import(process.argv[2])]).then(([a, b]) => process.stdout.write(JSON.stringify({code: a.CODE_INFO, chap: b.CHAPITRES_INFO.map(c => c.id)})))"
d2 = json.loads(subprocess.run(["node", "--input-type=module", "-e", js2, "file://" + os.path.abspath(src2), "file://" + os.path.abspath(src)], capture_output=True, text=True, check=True).stdout)
ids = set()
nb_pieges = 0
for x in d2["code"]:
    if x["id"] in ids: pbs.append(f"{x['id']} : identifiant en double")
    ids.add(x["id"])
    if x["chapitre"] not in d2["chap"]: pbs.append(f"{x['id']} : chapitre inconnu")
    for t in x["tests"]:
        if "attendu" not in t and "sortie" not in t: pbs.append(f"{x['id']} : test sans résultat attendu")
    rs = executer(x["solution"], x["tests"])
    for t, r in zip(x["tests"], rs):
        if not reussit(t, r): pbs.append(f"{x['id']} : la solution rate {t.get('appel') or t.get('entree')!r} -> {r}")
    for k, pg in enumerate(x.get("pieges", [])):
        nb_pieges += 1
        rp = executer(pg["code"], x["tests"])
        if all(reussit(t, r) for t, r in zip(x["tests"], rp)): pbs.append(f"{x['id']} : le piège {k + 1} passe tous les tests")
        if rp == rs: pbs.append(f"{x['id']} : le piège {k + 1} se comporte comme la solution")
        if not pg.get("diag"): pbs.append(f"{x['id']} : piège {k + 1} sans diagnostic")
print(f"{len(d2['code'])} exercices « écris le code » : solutions et {nb_pieges} copies fausses exécutées")

print(f"{len(exos)} programmes exécutés par Python {sys.version.split()[0]}")
if pbs:
    print("\n".join(" - " + p for p in pbs)); sys.exit(1)
print("Toutes les sorties annoncées sont celles de Python.")
