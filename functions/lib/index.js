"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmailOnNewContent = exports.sendEmailOnNewMail = exports.createUser = void 0;
const admin = require("firebase-admin");
const firebase_functions_1 = require("firebase-functions");
const nodemailer = require("nodemailer");
admin.initializeApp();
// Configure Nodemailer with your email service provider's details
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: (0, firebase_functions_1.config)().gmail.email,
        pass: (0, firebase_functions_1.config)().gmail.password
    }
});
exports.createUser = firebase_functions_1.https.onCall(async (data, context) => {
    var _a;
    // Ensure the user is an admin.
    if (((_a = context.auth) === null || _a === void 0 ? void 0 : _a.token.role) !== "admin") {
        throw new firebase_functions_1.https.HttpsError("permission-denied", "The function must be called by an admin.");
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
    }
    catch (error) {
        throw new firebase_functions_1.https.HttpsError("internal", error.message);
    }
});
// New function to send email when a document is created in the 'mail' collection
exports.sendEmailOnNewMail = firebase_functions_1.firestore
    .document('mail/{mailId}')
    .onCreate(async (snap, context) => {
    const mailData = snap.data();
    const mailOptions = {
        from: (0, firebase_functions_1.config)().gmail.email,
        to: mailData.to,
        subject: mailData.subject,
        html: mailData.html
    };
    try {
        await transporter.sendMail(mailOptions);
        console.log('Email sent successfully');
    }
    catch (error) {
        console.error('Error sending email:', error);
    }
});
// Function to send email on new content submission
exports.sendEmailOnNewContent = firebase_functions_1.firestore
    .document('content/{contentId}')
    .onCreate(async (snap, context) => {
    var _a;
    const contentData = snap.data();
    const contentTitle = contentData.title || 'Untitled';
    const creatorId = contentData.creatorId;
    // Get creator details
    let creatorName = 'Unknown';
    if (creatorId) {
        const userDoc = await admin.firestore().collection('users').doc(creatorId).get();
        if (userDoc.exists) {
            creatorName = ((_a = userDoc.data()) === null || _a === void 0 ? void 0 : _a.name) || 'Unknown';
        }
    }
    const mailOptions = {
        from: (0, firebase_functions_1.config)().gmail.email,
        to: (0, firebase_functions_1.config)().gmail.email, // Sending to admin
        subject: `New Content Submission: ${contentTitle}`,
        html: `<h1>New Content Submission</h1>
                   <p>A new piece of content has been submitted by <strong>${creatorName}</strong>.</p>
                   <p><strong>Title:</strong> ${contentTitle}</p>
                   <p>Please review the new content in the admin dashboard.</p>`
    };
    try {
        await transporter.sendMail(mailOptions);
        console.log('New content submission email sent successfully');
    }
    catch (error) {
        console.error('Error sending new content submission email:', error);
    }
});
//# sourceMappingURL=index.js.map