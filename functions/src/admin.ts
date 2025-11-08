/* eslint-disable max-len */
/* eslint-disable @typescript-eslint/no-explicit-any */
import * as functions from "firebase-functions";
import *.admin from "firebase-admin";
import {v4 as uuidv4} from "uuid";

admin.initializeApp();

const db = admin.firestore();

// Gets all submissions with their video data
export const getSubmissions = functions.https.onCall(async (data, context) => {
  // ... (check for admin authentication) ...
  const submissionsSnapshot = await db.collection("submissions").get();
  const submissions = await Promise.all(submissionsSnapshot.docs.map(async (doc) => {
    const submissionData = doc.data();
    // ... (fetch associated user and video data) ...
    return {
      id: doc.id,
      ...submissionData,
      user: userData,
      video: videoData,
    };
  }));
  return submissions;
});

// Updates the status of a submission
export const updateSubmissionStatus = functions.https.onCall(async (data, context) => {
  // ... (check for admin authentication, validate data) ...
  const {submissionId, status, salesLink} = data;
  await db.collection("submissions").doc(submissionId).update({status, salesLink});
  return {success: true};
});
