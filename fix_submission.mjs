
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';

// Configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDDoljLSCfmTouxncKgVWOjwUsdsC5s9KU",
  authDomain: "wastream-tv-44805707-36afe.firebaseapp.com",
  projectId: "wastream-tv-44805707-36afe",
  storageBucket: "wastream-tv-44805707-36afe.firebasestorage.app",
  messagingSenderId: "498588709803",
  appId: "1:498588709803:web:865fc35fde346cf38698ee",
  databaseURL: "https://wastream-tv-44805707-36afe-default-rtdb.firebaseio.com"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const fixSubmission = async () => {
    const userEmail = "malolo1976@yahoo.fr";
    const submissionId = "F5266ZIS9utX20kne6WQ";

    try {
        console.log(`Recherche de l\'utilisateur avec l\'email : ${userEmail}`);
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("email", "==", userEmail));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            console.log(`Erreur : Aucun utilisateur trouvé avec l\'email : ${userEmail}`);
            return;
        }

        const userId = querySnapshot.docs[0].id;
        console.log(`Utilisateur trouvé avec l\'ID : ${userId}`);

        console.log(`Mise à jour de la soumission ${submissionId}...`);
        const submissionRef = doc(db, "submissions", submissionId);
        await updateDoc(submissionRef, {
            userId: userId
        });

        console.log(`La soumission ${submissionId} a été mise à jour avec succès avec l\'userId ${userId}.`);

    } catch (error) {
        console.error("Erreur lors de la correction de la soumission : ", error);
    } finally {
        // Termine le processus pour s\'assurer que le script s\'arrête
        process.exit(0);
    }
};

fixSubmission();
