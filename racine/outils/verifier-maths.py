#!/usr/bin/env python3
"""Recalcule avec sympy chaque réponse numérique de Racine (exercices et examens blancs).

Usage : python3 outils/verifier-maths.py      (sympy requis : pip install sympy)
- type "valeur" : l'expression `verif` (ou celle de la table ANCIENS ci-dessous) doit valoir `reponse` à `tolerance` près,
  et aucune valeur piège ne doit être acceptée comme juste ;
- type "qcm" ou "redaction" avec `verif` : l'expression doit être vraie.
"""
import json, os, subprocess, sys
from sympy import *  # noqa: F401,F403  (les expressions de verif utilisent le vocabulaire sympy)

x, n, k, t = symbols("x n k t")
y = Symbol("y", real=True)
ICI = os.path.dirname(os.path.abspath(__file__))

# Exercices écrits avant ce vérificateur : leur calcul de référence, recopié de l'énoncé.
ANCIENS = {
    "ex-fr-1": "Rational(2,3)+Rational(5,6)", "ex-fr-3": "Rational(1,2)+Rational(1,3)", "ex-fr-5": "3/Rational(1,4)",
    "ex-pu-1": "Integer(2)**5*Integer(2)**-2/Integer(2)**4", "ex-pu-3": "2**3*2**2", "ex-ra-1": "sqrt(12)*sqrt(3)",
    "ex-ra-3": "sqrt(6**2+8**2)", "ex-de-2": "Poly(expand((2*x+3)*(x-1)),x).coeff_monomial(x)", "ex-de-3": "101**2",
    "ex-de-5": "(7-2*x+5+x).subs(x,0)", "ex-eq-1": "solve(3*x-7-(2*x+5),x)[0]", "ex-eq-4": "sum(solve(x**2-49,x))",
    "ex-fo-1": "(x**2-3*x).subs(x,-2)", "ex-fo-3": "solve(4*x-3-9,x)[0]", "ex-va-1": "Abs(3-7)+Abs(-2)",
    "ex-va-3": "sqrt((2-5)**2)", "ex-sd-1": "3**2-4*2*(-2)", "ex-sd-6": "(-6)**2-4*1*5",
    "ex-tr-3": "solve(x+3,x)[0]", "ex-tr-4": "solve(2*x-6,x)[0]", "ex-dv-1": "diff(x**2+3*x,x).subs(x,2)",
    "ex-dv-3": "(x**2).subs(x,3)-diff(x**2,x).subs(x,3)*3", "ex-dv-4": "((3+Rational(1,10))**2-9)/Rational(1,10)",
    "ex-dr-2": "diff((2*x+1)/(x-1),x).subs(x,2)", "ex-dr-3": "diff((x**2+1)*(2*x-3),x).subs(x,2)",
    "ex-dr-4": "diff(4/x,x).subs(x,2)", "ex-su-1": "5+3*10", "ex-su-3": "round(20000*Rational(102,100)**10)",
    "ex-su-4": "3*2**4", "ex-ex-2": "solve(2*x-4,x)[0]", "ex-ex-3": "3*5", "ex-tg-1": "sqrt(1-Rational(6,10)**2)",
    "ex-tg-4": "sin(7*pi/6)", "ex-co-1": "(2*1+1)**2", "ex-dc-1": "diff(sqrt(x**2+9),x).subs(x,4)",
    "ex-dc-4": "diff((3*x-1)**4,x).subs(x,1)", "ex-ln-1": "solve(2*x-1-1,x)[0]", "ex-ln-3": "log(5)",
    "ex-ln-4": "2*3", "ex-li-2": "limit((3*x+1)/(x-2),x,oo)", "ex-li-3": "limit((5*x**2-x)/(2*x**2+7),x,oo)",
    "ex-sl-1": "limit(5-3*Rational(8,10)**n,n,oo)", "ex-pr-2": "integrate(6*x**2+2,(x,0,1))+1",
    "ex-pr-4": "integrate(exp(2*x),(x,0,log(3)))+Rational(1,2)", "ex-it-1": "integrate(2*x+1,(x,1,2))",
    "ex-it-3": "integrate(x-1,(x,0,3))", "ex-rs-1": "2**5-1", "ex-so-1": "summation(k,(k,1,100))",
    "ex-so-2": "summation(3**k,(k,0,9))", "ex-so-3": "summation(2*k+3,(k,1,20))", "ex-ir-1": "3+2",
    "ex-ir-3": "Rational(3,1+2)", "ex-lf-1": "floor(1/Rational(1,100))+1", "ex-dl-1": "limit((exp(x)-1-x)/x**2,x,0)",
    "ex-dl-2": "limit((log(1+x)-sin(x))/x**2,x,0)", "ex-ip-1": "integrate(log(x),(x,1,E))", "ex-ip-2": "integrate(x*exp(x),(x,0,1))",
    "ex-ed-1": "5*exp(-2*log(2))", "ex-ed-2": "limit(3-2*exp(-2*x),x,oo)", "ex-cx-1": "re(expand((2+3*I)*(1-I)))",
    "ex-cx-2": "Abs(3+4*I)", "ex-sy-1": "solve([2*x+t-7,x-t-2],[x,t])[x]",
}


def evaluer(expr):
    return eval(expr, globals())  # données du dépôt, écrites à la main : pas d'entrée utilisateur


def main():
    sortie = subprocess.run(["node", os.path.join(ICI, "exporter-verifs.mjs")], capture_output=True, text=True, check=True).stdout
    items = json.loads(sortie)
    pb, nb = [], 0
    for it in items:
        expr = it.get("verif") or ANCIENS.get(it["id"])
        if it["type"] == "valeur":
            if not expr:
                pb.append(f"{it['id']} : aucun calcul de référence"); continue
            try:
                c = complex(N(evaluer(expr), 15))
                if abs(c.imag) > 1e-9:
                    raise ValueError(f"résultat non réel {c}")
                v = c.real
            except Exception as e:  # noqa: BLE001
                pb.append(f"{it['id']} : calcul impossible « {expr} » ({e})"); continue
            nb += 1
            tol = it.get("tolerance") or 0.001
            if abs(v - it["reponse"]) > tol:
                pb.append(f"{it['id']} : réponse {it['reponse']} mais sympy donne {v:.6g}")
            for p in it["pieges"]:
                if abs(p - it["reponse"]) <= tol:
                    pb.append(f"{it['id']} : la valeur piège {p} serait acceptée comme juste")
        elif expr:
            try:
                r = evaluer(expr)
            except Exception as e:  # noqa: BLE001
                pb.append(f"{it['id']} : calcul impossible « {expr} » ({e})"); continue
            nb += 1
            if not (r is True or r == true or bool(r) is True):
                pb.append(f"{it['id']} : l'affirmation « {expr} » est fausse pour sympy")
    print(f"{nb} calculs refaits par sympy sur {len(items)} questions")
    if pb:
        print(f"\n{len(pb)} problème(s) :"); [print(" - " + m) for m in pb]; sys.exit(1)
    print("Toutes les réponses vérifiées sont justes.")


if __name__ == "__main__":
    main()
