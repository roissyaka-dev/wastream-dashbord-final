// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDDoljLSCfmTouxncKgVWOjwUsdsC5s9KU",
  authDomain: "wastream-tv-44805707-36afe.firebaseapp.com",
  projectId: "wastream-tv-44805707-36afe",
  storageBucket: "wastream-tv-44805707-36afe.firebasestorage.app",
  messagingSenderId: "498588709803",
  appId: "1:498588709803:web:865fc35fde346cf38698ee"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };
