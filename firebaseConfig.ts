import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getDatabase } from "firebase/database";
import { getFunctions } from "firebase/functions";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";

const firebaseConfig = {
  apiKey: "AIzaSyDDoljLSCfmTouxncKgVWOjwUsdsC5s9KU",
  authDomain: "wastream-tv-44805707-36afe.firebaseapp.com",
  projectId: "wastream-tv-44805707-36afe",
  storageBucket: "wastream-tv-44805707-36afe.firebasestorage.app",
  messagingSenderId: "498588709803",
  appId: "1:498588709803:web:865fc35fde346cf38698ee",
  databaseURL: "https://wastream-tv-44805707-36afe-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);

// Correctly initialize App Check only in production.
// import.meta.env.PROD is a Vite-specific environment variable.
if (import.meta.env.PROD) {
  initializeAppCheck(app, {
    provider: new ReCaptchaV3Provider('6Lf87wEqAAAAAINuAs2I83eTfL2x6ut1j0DoP8iY'),
    isTokenAutoRefreshEnabled: true
  });
}

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const database = getDatabase(app);
const functions = getFunctions(app);

export { app, auth, db, storage, database, functions };
