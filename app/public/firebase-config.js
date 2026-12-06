// Config web Firebase (la sécurité vient des règles Firestore et de la restriction de la clé aux domaines d'aXio).
// Mettre à null pour rester en mode local.
window.FIREBASE_CONFIG = {
  // apiKey : plus dans le code. Elle est servie par /api/config (variable FIREBASE_API_KEY du projet Pages, et .dev.vars en local).
  authDomain: "axio-cdaf0.firebaseapp.com",
  projectId: "axio-cdaf0",
  storageBucket: "axio-cdaf0.firebasestorage.app",
  messagingSenderId: "1051984725462",
  appId: "1:1051984725462:web:692d37955da23732199077",
};
