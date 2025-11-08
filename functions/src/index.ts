
import * as admin from "firebase-admin";
import { https, config, firestore } from "firebase-functions";
import * as nodemailer from "nodemailer";
import { getAdminDashboardStats, getSalesChartData } from "./admin";

admin.initializeApp();

// Configure Nodemailer with your email service provider's details
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: config().gmail.email,
        pass: config().gmail.password
    }
});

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

// New function to send email when a document is created in the 'mail' collection
export const sendEmailOnNewMail = firestore
    .document('mail/{mailId}')
    .onCreate(async (snap, context) => {
        const mailData = snap.data();

        const mailOptions = {
            from: config().gmail.email,
            to: mailData.to,
            subject: mailData.subject,
            html: mailData.html
        };

        try {
            await transporter.sendMail(mailOptions);
            console.log('Email sent successfully');
        } catch (error) {
            console.error('Error sending email:', error);
        }
    });

// Function to send email on new content submission
export const sendEmailOnNewContent = firestore
    .document('content/{contentId}')
    .onCreate(async (snap, context) => {
        const contentData = snap.data();
        const contentTitle = contentData.title || 'Untitled';
        const creatorId = contentData.creatorId;

        // Get creator details
        let creatorName = 'Unknown';
        if (creatorId) {
            const userDoc = await admin.firestore().collection('users').doc(creatorId).get();
            if (userDoc.exists) {
                creatorName = userDoc.data()?.name || 'Unknown';
            }
        }

        const mailOptions = {
            from: config().gmail.email,
            to: config().gmail.email, // Sending to admin
            subject: `New Content Submission: ${contentTitle}`,
            html: `<h1>New Content Submission</h1>
                   <p>A new piece of content has been submitted by <strong>${creatorName}</strong>.</p>
                   <p><strong>Title:</strong> ${contentTitle}</p>
                   <p>Please review the new content in the admin dashboard.</p>`
        };

        try {
            await transporter.sendMail(mailOptions);
            console.log('New content submission email sent successfully');
        } catch (error) {
            console.error('Error sending new content submission email:', error);
        }
    });

// Admin dashboard functions
export const adminDashboardStats = https.onCall(async (data, context) => {
    if (context.auth?.token.role !== "admin") {
        throw new https.HttpsError(
            "permission-denied",
            "The function must be called by an admin."
        );
    }
    return await getAdminDashboardStats();
});

export const salesChartData = https.onCall(async (data, context) => {
    if (context.auth?.token.role !== "admin") {
        throw new https.HttpsError(
            "permission-denied",
            "The function must be called by an admin."
        );
    }
    const { filter } = data;
    return await getSalesChartData(filter);
});
