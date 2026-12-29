// Exécute du Python (Pyodide, CPython compilé en WebAssembly) hors du fil principal :
// une boucle infinie ne bloque pas la page, on termine simplement ce worker.
import { loadPyodide } from "../../vendor/pyodide/pyodide.mjs";

const HARNAIS = `
import sys, io, json, builtins, traceback, os
_input_orig = builtins.input
def _racine_run(code, tests_json):
    tests = json.loads(tests_json)
    try:
        compile(code, "<ta copie>", "exec")
    except SyntaxError as e:
        return json.dumps({"syntaxe": {"type": type(e).__name__, "msg": e.msg, "ligne": e.lineno, "texte": (e.text or "").rstrip()}})
    sortie = []
    for t in tests:
        os.chdir("/tmp")
        for nom, contenu in (t.get("fichiers") or {}).items():
            with open(nom, "w", encoding="utf-8") as f:
                f.write(contenu)
        ns = {"__name__": "__main__"}
        buf = io.StringIO()
        lignes = iter((t.get("entree") or "").split("\\n"))
        def _input(message=""):
            try:
                return next(lignes)
            except StopIteration:
                raise EOFError("le programme demande une entrée de plus que prévu")
        res = {"affiche": "", "valeur": None, "erreur": None}
        ancien = sys.stdout
        sys.stdout = buf
        builtins.input = _input
        try:
            exec(compile(code, "<ta copie>", "exec"), ns)
            if t.get("appel"):
                res["valeur"] = repr(eval(t["appel"], ns))
        except BaseException as e:
            pile = traceback.extract_tb(e.__traceback__)
            ligne = None
            for f in pile:
                if f.filename == "<ta copie>":
                    ligne = f.lineno
            res["erreur"] = {"type": type(e).__name__, "msg": str(e), "ligne": ligne}
        finally:
            sys.stdout = ancien
            builtins.input = _input_orig
        res["affiche"] = buf.getvalue()
        sortie.append(res)
    return json.dumps({"resultats": sortie})
`;

let py = null;
async function pret() {
  if (!py) {
    py = await loadPyodide({ indexURL: new URL("../../vendor/pyodide/", import.meta.url).href });
    py.runPython(HARNAIS);
  }
  return py;
}

self.onmessage = async (ev) => {
  const { id, code, tests } = ev.data;
  try {
    const p = await pret();
    if (code == null) { self.postMessage({ id, pret: true, version: p.version }); return; }
    const f = p.globals.get("_racine_run");
    const r = f(code, JSON.stringify(tests || []));
    f.destroy();
    self.postMessage({ id, ...JSON.parse(r) });
  } catch (e) {
    self.postMessage({ id, interne: String(e && e.message || e) });
  }
};
