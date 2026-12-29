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
print(f"{len(exos)} programmes exécutés par Python {sys.version.split()[0]}")
if pbs:
    print("\n".join(" - " + p for p in pbs)); sys.exit(1)
print("Toutes les sorties annoncées sont celles de Python.")
