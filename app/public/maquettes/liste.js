/* Maquettes de design d'aXio, à comparer dans l'app.
   Ajouter une maquette :
     1. crée maquettes/<id>.css (variables CSS + retouches, chargé APRÈS theme.css) ;
     2. ajoute une ligne ci-dessous : { id: "<id>", nom: "Nom affiché", css: "maquettes/<id>.css" } (js: "maquettes/<id>.js" en option, pour changer des textes).
   Choisir : menu « Maquette » en bas à droite, ou ?maquette=<id> dans l'URL.
   Le menu s'affiche en local ; en ligne, ajoute ?maquettes=1 (et ?maquettes=0 pour le cacher). */
window.AXIO_MAQUETTES = [
  { id: "axio", nom: "aXio (Atelier revisité, par défaut)", css: ["maquettes/maison.css", "maquettes/atelier.css", "maquettes/axio.css"], js: ["maquettes/maison.js", "maquettes/signature.js", "maquettes/axio.js"] },
  { id: "base", nom: "Violet (actuelle)" },
  { id: "logo", nom: "Logo officiel", css: "maquettes/logo.css" },
  { id: "tableau", nom: "Tableau (graphite)", theme: "b" },
  { id: "maison", nom: "Copie corrigée (refonte)", css: "maquettes/maison.css", js: "maquettes/maison.js" },
  { id: "nuit", nom: "Signature · Nuit (Keygraph)", css: ["maquettes/maison.css", "maquettes/nuit.css"], js: ["maquettes/maison.js", "maquettes/signature.js"] },
  { id: "cahier", nom: "Signature · Cahier", css: ["maquettes/maison.css", "maquettes/cahier.css"], js: ["maquettes/maison.js", "maquettes/signature.js"] },
  { id: "atelier", nom: "Signature · Atelier (LerpUp)", css: ["maquettes/maison.css", "maquettes/atelier.css"], js: ["maquettes/maison.js", "maquettes/signature.js"] },
  { id: "juice-orchidee", nom: "Juice · Orchidée", css: "maquettes/juice-orchidee.css", original: "maquettes/juice/orchidee.html" },
  { id: "juice-camel", nom: "Juice · Camel", css: "maquettes/juice-camel.css", original: "maquettes/juice/camel.html" },
  { id: "juice-gazelle", nom: "Juice · Gazelle", css: "maquettes/juice-gazelle.css", original: "maquettes/juice/gazelle.html" },
];
(function () {
  var q = location.search, L = window.AXIO_MAQUETTES, m = q.match(/[?&]maquette=([\w-]+)/);
  if (m) localStorage.setItem("axio_maquette", m[1]);
  var id = localStorage.getItem("axio_maquette") || "axio", mq = L.filter(function (x) { return x.id === id; })[0] || L[0];
  var h = document.documentElement; h.dataset.maquette = mq.id;
  if (mq.theme) h.dataset.theme = mq.theme; else delete h.dataset.theme;
  [].concat(mq.css || []).forEach(function (u, i) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = u; if (!i) l.id = "css-maquette"; document.head.appendChild(l); });
  /* Adaptation à la taille d'écran : toujours en dernier, quelle que soit la maquette */
  var ad = document.createElement("link"); ad.rel = "stylesheet"; ad.href = "adaptatif.css"; ad.id = "css-adaptatif"; document.head.appendChild(ad);
  [].concat(mq.js || []).forEach(function (u) { var sc = document.createElement("script"); sc.src = u; sc.defer = true; sc.async = false; document.head.appendChild(sc); });
})();
