import * as admin from "firebase-admin";
import { https } from "firebase-functions";

admin.initializeApp();

export const createUser = https.onCall(async (data, context) => {
  // Ensure the user is an admin.
  if (context.auth?.token.role !== "admin") {
    throw new https.HttpsError(
      "permission-denied",
      "The function must be called by an admin."
    );
  }

  const { email, password, displayName, role, country } = data;

  try {
    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName,
    });

    await admin.auth().setCustomUserClaims(userRecord.uid, { role });

    // Create a user document in Firestore
    await admin.firestore().collection("users").doc(userRecord.uid).set({
      name: displayName,
      email,
      role,
      country,
      status: 'active',
      lastLogin: new Date().toLocaleDateString(),
      balance: 0,
      contentSales: [],
      transactions: [],
      salesHistory: []
    });

    return { uid: userRecord.uid };
  } catch (error) {
    throw new https.HttpsError("internal", (error as Error).message);
  }
});
