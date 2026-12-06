/* Confidentialité côté navigateur.
   1) Masquage avant le scan : l'élève trace des rectangles sur son nom (ou on propose le bandeau du haut).
      Les rectangles sont peints en noir DANS l'image avant l'envoi : l'IA ne reçoit jamais ces pixels.
   2) Rétention locale : les résultats de scan gardés dans le navigateur sont effacés après 30 jours,
      et « Effacer mes copies » les supprime tout de suite. */
(function () {
  const $ = (s) => document.querySelector(s);
  const JOURS = 30, J = 86400000;
  let masques = [], mode = false, debut = null, courant = null;

  /* ---------- Rétention locale ---------- */
  const cleScan = (k) => /^(lire|analyse):/.test(k);
  function purger(tout) {
    const now = Date.now(); let n = 0;
    for (const k of Object.keys(localStorage)) {
      if (!cleScan(k)) continue;
      let d = null; try { d = JSON.parse(localStorage.getItem(k)); } catch {}
      if (tout || !d || (d._t && now - d._t > JOURS * J)) { localStorage.removeItem(k); n++; }
      else if (!d._t) { d._t = now; localStorage.setItem(k, JSON.stringify(d)); }
    }
    return n;
  }
  purger(false);
  window.effacerCopies = () => purger(true);
  const setItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    if (this === localStorage && cleScan(k)) { try { const d = JSON.parse(v); if (d && typeof d === "object" && !d._t) { d._t = Date.now(); v = JSON.stringify(d); } } catch {} }
    return setItem.call(this, k, v);
  };

  /* ---------- Masquage ---------- */
  const sheet = $("#sheet"); if (!sheet) return;
  const calque = document.createElement("div"); calque.className = "masques"; sheet.appendChild(calque);
  const barre = document.createElement("div"); barre.className = "anon"; barre.hidden = true;
  barre.innerHTML = `<button type="button" class="btn ghost" id="anonBtn"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/></svg>Masquer mon nom</button>
    <button type="button" class="linkbtn" id="anonHaut">Masquer le haut de la page</button>
    <span class="anon-info" id="anonInfo">Les zones masquées sont noircies sur ton téléphone, avant l'envoi : l'IA ne les voit jamais.</span>`;
  $(".copyhead").after(barre);

  const dessiner = () => {
    calque.innerHTML = masques.map((m, i) => `<button type="button" class="masque" data-i="${i}" title="Retirer ce masque" style="left:${m.x0 * 100}%;top:${m.y0 * 100}%;width:${(m.x1 - m.x0) * 100}%;height:${(m.y1 - m.y0) * 100}%"><span>masqué</span></button>`).join("")
      + (courant ? `<div class="masque tmp" style="left:${courant.x0 * 100}%;top:${courant.y0 * 100}%;width:${(courant.x1 - courant.x0) * 100}%;height:${(courant.y1 - courant.y0) * 100}%"></div>` : "");
    $("#anonInfo").textContent = masques.length ? `${masques.length} zone${masques.length > 1 ? "s" : ""} masquée${masques.length > 1 ? "s" : ""}, noircie${masques.length > 1 ? "s" : ""} avant l'envoi. Touche une zone pour la retirer.` : "Les zones masquées sont noircies sur ton téléphone, avant l'envoi : l'IA ne les voit jamais.";
  };
  const basculer = (on) => {
    mode = on; sheet.classList.toggle("masking", on); sheet.classList.toggle("cropping", !on);
    $("#anonBtn").classList.toggle("on", on);
    $("#anonBtn").lastChild.textContent = on ? "Terminer le masquage" : "Masquer mon nom";
  };
  $("#anonBtn").onclick = () => basculer(!mode);
  $("#anonHaut").onclick = () => { masques.push({ x0: 0, y0: 0, x1: 1, y1: 0.1 }); dessiner(); };
  calque.addEventListener("click", (e) => { const b = e.target.closest(".masque[data-i]"); if (b && !sheet.classList.contains("lu")) { masques.splice(+b.dataset.i, 1); dessiner(); } });
  const pt = (ev) => { const r = $("#img").getBoundingClientRect(); return { x: Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height)) }; };
  sheet.addEventListener("pointerdown", (ev) => { if (!mode || ev.target.closest(".masque[data-i]")) return; ev.preventDefault(); ev.stopImmediatePropagation(); debut = pt(ev); sheet.setPointerCapture(ev.pointerId); }, true);
  sheet.addEventListener("pointermove", (ev) => { if (!mode || !debut) return; ev.stopImmediatePropagation(); const p = pt(ev); courant = { x0: Math.min(debut.x, p.x), y0: Math.min(debut.y, p.y), x1: Math.max(debut.x, p.x), y1: Math.max(debut.y, p.y) }; dessiner(); }, true);
  sheet.addEventListener("pointerup", (ev) => { if (!mode) return; ev.stopImmediatePropagation(); if (courant && courant.x1 - courant.x0 > 0.02 && courant.y1 - courant.y0 > 0.01) masques.push(courant); debut = courant = null; dessiner(); }, true);

  // Nouvelle photo : on repart sans masque et on propose le masquage.
  const scanFile0 = window.scanFile;
  window.scanFile = async function (f) { masques = []; basculer(false); sheet.classList.remove("lu"); dessiner(); const r = await scanFile0(f); barre.hidden = false; return r; };
  // Lecture : les masques sont peints dans l'image AVANT le recadrage et l'envoi.
  const crop0 = window.cropImage;
  window.cropImage = function (url, box, max) {
    if (!masques.length) return crop0(url, box, max);
    return new Promise((ok, ko) => {
      const im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
        const g = c.getContext("2d"); g.drawImage(im, 0, 0); g.fillStyle = "#111";
        masques.forEach((m) => g.fillRect(m.x0 * im.width, m.y0 * im.height, (m.x1 - m.x0) * im.width, (m.y1 - m.y0) * im.height));
        crop0(c.toDataURL("image/jpeg", 0.92), box, max).then(ok, ko);
      };
      im.onerror = ko; im.src = url;
    });
  };
  const lire0 = window.lireCopie;
  window.lireCopie = async function () { basculer(false); sheet.classList.remove("masking", "cropping"); barre.hidden = true; sheet.classList.add("lu"); try { return await lire0(); } finally { masques = []; dessiner(); } };
  // Le bouton « Lire » d'app.js pointe sur l'ancienne fonction : on le rebranche.
  const lb = $("#lire"); if (lb) { const nb = lb.cloneNode(true); lb.replaceWith(nb); nb.addEventListener("click", () => window.lireCopie()); }
  /* ---------- Masquage automatique après la lecture ----------
     La lecture repère les zones « Nom : … », « Prénom : … », « Classe : … » (champ perso) sans recopier leur contenu.
     Ici, on retire aussi toute ligne de ce type qui serait passée (filet de sécurité), puis on noircit ces zones
     dans l'image affichée et gardée : le nom ne reste ni dans la copie numérique, ni sur la photo. */
  const PERSO = /^\s*(nom|pr[ée]nom|classe|[ée]l[èe]ve|[ée]tablissement|lyc[ée]e|n[ée]e?\s+le)\b\s*[:.\-–]?\s*\S/i;
  window.masquerPerso = async function (data) {
    const zones = (data.perso || []).map((z) => z.bbox).filter((b) => Array.isArray(b) && b.length === 4);
    const lignes = [];
    for (const l of data.lignes || []) {
      if (PERSO.test(l.texte || "") || /^\[?masqu[ée]\]?$/i.test((l.texte || "").trim())) { if (l.bbox) zones.push(l.bbox); }
      else lignes.push(l);
    }
    // Une même zone peut venir deux fois (repérée + ligne retirée) : on garde les zones distinctes.
    const inter = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    const aire = (a) => (a[2] - a[0]) * (a[3] - a[1]);
    const uniques = zones.filter((z, i) => !zones.slice(0, i).some((y) => inter(y, z) > 0.5 * Math.min(aire(y), aire(z))));
    zones.length = 0; zones.push(...uniques);
    if (zones.length) {
      const img = $("#img");
      await new Promise((ok) => {
        const im = new Image();
        im.onload = () => {
          const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
          const g = c.getContext("2d"); g.drawImage(im, 0, 0); g.fillStyle = "#111";
          const pad = 0.012;
          zones.forEach(([y0, x0, y1, x1]) => {
            const X0 = Math.max(0, x0 / 1000 - pad), Y0 = Math.max(0, y0 / 1000 - pad), X1 = Math.min(1, x1 / 1000 + pad), Y1 = Math.min(1, y1 / 1000 + pad);
            g.fillRect(X0 * c.width, Y0 * c.height, (X1 - X0) * c.width, (Y1 - Y0) * c.height);
          });
          img.src = c.toDataURL("image/jpeg", 0.92); ok();
        };
        im.onerror = ok; im.src = img.src;
      });
      let b = $("#persoInfo");
      if (!b) { b = document.createElement("p"); b.id = "persoInfo"; b.className = "perso-info"; $(".copyhead").after(b); }
      b.hidden = false;
      b.textContent = `Nom masqué automatiquement : ${zones.length} zone${zones.length > 1 ? "s" : ""} noircie${zones.length > 1 ? "s" : ""} sur la photo et retirée${zones.length > 1 ? "s" : ""} de la copie numérique.`;
    }
    return { ...data, lignes };
  };
  const cacherInfo = () => { const b = $("#persoInfo"); if (b) b.hidden = true; };
  const scanFile1 = window.scanFile; window.scanFile = async function (f) { cacherInfo(); return scanFile1(f); };

  const ag = $("#again"); if (ag) ag.addEventListener("click", () => { barre.hidden = true; masques = []; dessiner(); cacherInfo(); });
})();
