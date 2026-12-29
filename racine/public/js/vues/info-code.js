// Exercice « écris le code » : un éditeur, Python dans le navigateur, et la cause de l'échec quand ça rate.
import { CODE_INFO } from "../donnees/info-code.js";
import { CHAPITRES_INFO } from "../donnees/info.js";
import { profil, sauver, gagnerXP } from "../moteur/profil.js";
import { prechauffer } from "../moteur/python.js";
import { corriger, reussit } from "../moteur/diagnostic-python.js";
import { esc, titrer, remplir, ICONES, rendreMaths } from "./ui.js";
import { colorer, codeInline } from "./info.js";

const copies = () => (profil().infoCode ||= {});
const INDENT = "    ";

export async function vue(el, { params, naviguer }) {
  const x = CODE_INFO.find((z) => z.id === params[0]);
  if (!x) return naviguer("#/info");
  const ch = CHAPITRES_INFO.find((c) => c.id === x.chapitre), kc = CHAPITRES_INFO.indexOf(ch);
  const liste = CODE_INFO, k = liste.indexOf(x), suiv = liste[k + 1];
  const etat = copies()[x.id] ||= { code: x.squelette, essais: 0, ok: false };
  let indices = 0;
  titrer(x.titre);
  const estProgramme = x.tests.some((t) => "entree" in t);
  remplir(el, `
    <header class="entete">
      <a class="lien-retour" href="#/info/${ch.id}">${ICONES.retour}Chapitre ${kc + 1} · ${esc(ch.titre)}</a>
      <span class="etiquette">Écrire du code${etat.ok ? " · déjà réussi" : ""}</span>
      <h1 class="titre">${esc(x.titre)}</h1>
    </header>
    <div class="code-page">
      <section class="code-gauche">
        <div class="bloc code-enonce"><p class="sur-titre">Énoncé</p><p>${codeInline(x.enonce)}</p>
          <p class="petit">${estProgramme ? "Les tests tapent les entrées à ta place, et comparent ce que ton programme affiche." : "Les tests appellent ta fonction et comparent ce qu'elle RENVOIE."}</p>
        </div>
        <div class="code-aides" data-aides></div>
        <div class="actions code-actions-aide">
          <button type="button" class="btn-discret" data-indice>Un indice</button>
          <button type="button" class="btn-discret" data-solution ${etat.essais || etat.ok ? "" : "hidden"}>Voir une correction</button>
        </div>
      </section>
      <section class="code-droite">
        <div class="editeur">
          <div class="editeur-tete"><span>Ta copie</span><span class="editeur-py" data-py>Python se charge…</span></div>
          <div class="editeur-corps"><pre class="editeur-num" aria-hidden="true" data-num></pre><textarea data-code spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Ton code Python"></textarea></div>
        </div>
        <div class="actions">
          <button type="button" class="btn btn-primaire" data-verifier>${ICONES.examens}Vérifier avec les tests</button>
          <span class="petit code-raccourci">Ctrl + Entrée</span>
        </div>
        <div data-resultat aria-live="polite"></div>
      </section>
    </div>`);
  rendreMaths(el);
  const ta = el.querySelector("[data-code]"), num = el.querySelector("[data-num]"), zone = el.querySelector("[data-resultat]");
  ta.value = etat.code;
  const numeroter = () => { num.textContent = ta.value.split("\n").map((_, i) => i + 1).join("\n"); num.scrollTop = ta.scrollTop; };
  let tSauve = null;
  ta.addEventListener("input", () => { numeroter(); clearTimeout(tSauve); tSauve = setTimeout(() => { etat.code = ta.value; sauver(); }, 400); });
  ta.addEventListener("scroll", () => { num.scrollTop = ta.scrollTop; });
  ta.addEventListener("keydown", (ev) => clavier(ev, ta, numeroter, () => verifier()));
  numeroter();
  setTimeout(() => { ta.focus(); ta.selectionStart = ta.selectionEnd = ta.value.length; }, 50);

  const py = el.querySelector("[data-py]");
  prechauffer().then((r) => { if (!el.isConnected) return; py.textContent = r && r.pret ? "Python prêt" : "Python indisponible : recharge la page"; py.classList.toggle("pret", !!(r && r.pret)); });

  el.querySelector("[data-indice]").addEventListener("click", (ev) => {
    if (indices < x.aide.length) indices++;
    remplir(el.querySelector("[data-aides]"), x.aide.slice(0, indices).map((a, i) => `<p class="code-aide"><b>Indice ${i + 1}</b> ${codeInline(a)}</p>`).join(""));
    if (indices >= x.aide.length) ev.currentTarget.hidden = true;
  });
  el.querySelector("[data-solution]").addEventListener("click", (ev) => {
    ev.currentTarget.hidden = true;
    el.querySelector("[data-aides]").insertAdjacentHTML("beforeend", `<div class="code-aide"><b>Une correction possible</b><pre class="info-code"><code>${colorer(x.solution)}</code></pre><p class="petit">Ne la recopie pas : ferme-la, puis réécris ta version de mémoire. C'est ce qui reste le jour du partiel.</p></div>`);
  });

  const bouton = el.querySelector("[data-verifier]");
  async function verifier() {
    if (bouton.disabled) return;
    etat.code = ta.value; sauver();
    bouton.disabled = true; bouton.lastChild.textContent = "Python exécute ta copie…";
    const c = await corriger(x, ta.value);
    bouton.disabled = false; bouton.lastChild.textContent = "Vérifier avec les tests";
    if (!el.isConnected) return;
    etat.essais++;
    const premier = c.ok && !etat.ok;
    if (c.ok) etat.ok = true;
    sauver();
    if (premier) gagnerXP(etat.essais === 1 ? 30 : 20, `Fonction écrite : ${x.titre}`);
    el.querySelector("[data-solution]").hidden = false;
    afficher(zone, x, c, suiv);
    if (c.syntaxe?.ligne) surligner(ta, c.syntaxe.ligne);
  }
  bouton.addEventListener("click", verifier);
}

function surligner(ta, ligne) {
  const lignes = ta.value.split("\n");
  const debut = lignes.slice(0, ligne - 1).reduce((s, l) => s + l.length + 1, 0);
  ta.focus(); ta.setSelectionRange(debut, debut + (lignes[ligne - 1] || "").length);
}

function clavier(ev, ta, apres, verifier) {
  if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); verifier(); return; }
  const { selectionStart: a, selectionEnd: b, value: v } = ta;
  const debutLigne = v.lastIndexOf("\n", a - 1) + 1;
  if (ev.key === "Tab") {
    ev.preventDefault();
    if (ev.shiftKey) {
      const l = v.slice(debutLigne), n = (l.match(/^ {1,4}/) || [""])[0].length;
      if (n) { ta.setRangeText("", debutLigne, debutLigne + n, "end"); ta.selectionStart = ta.selectionEnd = Math.max(debutLigne, a - n); }
    } else ta.setRangeText(INDENT, a, b, "end");
    apres(); ta.dispatchEvent(new Event("input"));
  } else if (ev.key === "Enter") {
    ev.preventDefault();
    const ligne = v.slice(debutLigne, a);
    let ind = (ligne.match(/^ */) || [""])[0];
    if (/:\s*(#.*)?$/.test(ligne)) ind += INDENT;
    if (/^\s*(return|break|continue|pass)\b/.test(ligne)) ind = ind.slice(0, Math.max(0, ind.length - 4));
    ta.setRangeText("\n" + ind, a, b, "end");
    apres(); ta.dispatchEvent(new Event("input"));
  } else if (ev.key === "Backspace" && a === b && a > debutLigne && /^ +$/.test(v.slice(debutLigne, a)) && (a - debutLigne) % 4 === 0) {
    ev.preventDefault();
    ta.setRangeText("", a - 4, a, "end");
    apres(); ta.dispatchEvent(new Event("input"));
  }
}

function libelleTest(t) {
  if (t.montre) return codeInline("`" + t.montre + "`");
  if (t.appel) return `<code>${esc(t.appel)}</code>`;
  return `Entrées tapées : <code>${esc(t.entree.split("\n").join(" ⏎ "))}</code>`;
}
function obtenu(t, r) {
  if (!r) return "";
  if (r.erreur) return `<span class="faux-texte">${esc(r.erreur.type)}${r.erreur.ligne ? ` ligne ${r.erreur.ligne}` : ""}</span>`;
  if ("sortie" in t) return `<code>${esc(r.affiche.replace(/\n+$/, "")) || "(rien)"}</code>`;
  return `<code>${esc(r.valeur)}</code>${r.affiche.trim() ? `<small>affiche : ${esc(r.affiche.trim().slice(0, 80))}</small>` : ""}`;
}

function afficher(zone, x, c, suiv) {
  const rs = c.resultats;
  const tableau = rs ? `<table class="code-tests"><thead><tr><th></th><th>Test</th><th>Attendu</th><th>Ta copie</th></tr></thead><tbody>${x.tests.map((t, i) => {
    const ok = reussit(t, rs[i]);
    return `<tr class="${ok ? "ok" : "rate"}"><td>${ok ? "✓" : "✗"}</td><td>${libelleTest(t)}</td><td><code>${esc("sortie" in t ? t.sortie : t.attendu)}</code></td><td>${obtenu(t, rs[i])}</td></tr>`;
  }).join("")}</tbody></table>` : "";
  if (c.ok) {
    remplir(zone, `
      <div class="retour retour-juste"><p class="retour-titre">Tous les tests passent.</p><p>${x.tests.length} tests sur ${x.tests.length}. C'est exactement ce que le correcteur attend.</p></div>
      ${tableau}
      <div class="actions">${suiv ? `<a class="btn btn-primaire" href="#/info/code/${suiv.id}">Exercice suivant</a>` : ""}<a class="btn btn-secondaire" href="#/info/${x.chapitre}">Retour au chapitre</a></div>`);
    return;
  }
  remplir(zone, `
    <div class="retour retour-faux"><p class="retour-titre">${esc(c.cause.titre)}</p><p>${codeInline(c.cause.texte)}</p>
      ${c.piege ? `<p class="petit">C'est une erreur classique : ton code se comporte exactement comme une copie typique qui fait cette erreur, sur tous les tests.</p>` : ""}
    </div>
    ${c.syntaxe ? `<pre class="info-code code-ligne-faute"><code>${c.syntaxe.ligne}  ${esc(c.syntaxe.texte || "")}</code></pre>` : ""}
    ${tableau}`);
}
