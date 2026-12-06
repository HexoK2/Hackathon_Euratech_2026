/* Menu discret pour basculer entre les maquettes (voir maquettes/liste.js). */
(function () {
  var q = location.search, m = q.match(/[?&]maquettes=(0|1)/);
  if (m) localStorage.setItem("axio_maquettes", m[1]);
  var pref = localStorage.getItem("axio_maquettes"), local = /^(localhost|127\.|192\.168\.)/.test(location.hostname);
  if (pref === "0" || (!local && pref !== "1")) return;
  var L = window.AXIO_MAQUETTES || [], cur = document.documentElement.dataset.maquette;
  var box = document.createElement("div"); box.className = "mq";
  box.innerHTML = '<button class="mq-btn" aria-expanded="false">Maquette : <b></b></button><ul class="mq-list" hidden></ul>';
  var btn = box.querySelector(".mq-btn"), ul = box.querySelector(".mq-list");
  btn.querySelector("b").textContent = (L.filter(function (x) { return x.id === cur; })[0] || L[0] || {}).nom || "";
  L.forEach(function (x) {
    var li = document.createElement("li"), b = document.createElement("button");
    b.textContent = x.nom; if (x.id === cur) b.className = "on";
    b.onclick = function () { localStorage.setItem("axio_maquette", x.id); location.search = ""; };
    li.appendChild(b); ul.appendChild(li);
  });
  var o = (L.filter(function (x) { return x.id === cur; })[0] || {}).original;
  if (o) { var li2 = document.createElement("li"), a = document.createElement("a"); a.href = o; a.target = "_blank"; a.rel = "noopener"; a.className = "mq-orig"; a.textContent = "Voir l'original Juice"; li2.appendChild(a); ul.appendChild(li2); }
  btn.onclick = function () { var o = ul.hidden; ul.hidden = !o; btn.setAttribute("aria-expanded", o); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { ul.hidden = true; btn.setAttribute("aria-expanded", false); } });
  document.body.appendChild(box);
})();
