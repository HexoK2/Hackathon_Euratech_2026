// Connexion Google (Firebase Auth) + synchronisation de la progression dans Firestore.
// Sans config ou hors connexion : tout reste en localStorage.
const V = "13.4.0";
const cfg = window.FIREBASE_CONFIG ? { ...window.FIREBASE_CONFIG } : null;
// La clé web n'est plus dans le code : on la demande au serveur. Sans elle, l'app reste en mode local.
if (cfg && !cfg.apiKey) {
  try { const r = await fetch("/api/config", { cache: "no-store" }); if (r.ok) cfg.apiKey = String((await r.json()).apiKey || "").replace(/^\uFEFF/, "").trim(); } catch {}
}
const loginBtn = document.getElementById("login"), avatar = document.getElementById("avatar");

if (cfg && cfg.apiKey) {
  const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
  const { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`);
  const { getFirestore, doc, getDoc, setDoc } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
  const app = initializeApp(cfg), auth = getAuth(app), db = getFirestore(app);
  let timer;

  loginBtn.hidden = false;
  loginBtn.onclick = () => signInWithPopup(auth, new GoogleAuthProvider()).catch((e) => toast("Connexion impossible : " + e.code));
  // Déconnexion : on repart d'un invité vierge sur cet appareil (la progression reste dans le compte).
  const lvlCard = document.querySelector(".lvl");
  if (lvlCard) lvlCard.addEventListener("click", (e) => { if (!window.snapUser) { e.preventDefault(); loginBtn.click(); } });
  window.snapSignOut = () => signOut(auth).then(() => { localStorage.removeItem("snap:state"); location.reload(); });

  onAuthStateChanged(auth, async (user) => {
    window.snapUser = user;
    if (window.renderHome) window.renderHome();
    loginBtn.hidden = !!user;
    avatar.hidden = !user;
    // Déconnecté : la carte du bas de la barre latérale ne montre que la mascotte et « Se connecter ».
    document.documentElement.classList.toggle("guest", !user);
    if (!user) { Store.onSave = null; avatar.textContent = "É"; dispatchEvent(new HashChangeEvent("hashchange")); return; }
    avatar.innerHTML = user.photoURL ? `<img src="${user.photoURL}" alt="" referrerpolicy="no-referrer">` : (user.displayName || "É")[0];
    const ref = doc(db, "users", user.uid);
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) Store.merge(snap.data().state || {});
      Store.onSave = (s) => { clearTimeout(timer); timer = setTimeout(() => setDoc(ref, { state: s, updated: Date.now() }).catch(console.error), 800); };
      Store.save();
      toast("Connecté : " + (user.displayName || user.email) + ". Progression synchronisée.");
      dispatchEvent(new HashChangeEvent("hashchange"));
    } catch (e) { console.error(e); toast("Synchro indisponible, progression gardée sur cet appareil."); }
  });
} else {
  avatar.title = "Mode local (Firebase non configuré)";
}
