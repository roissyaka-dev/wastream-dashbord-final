
import * as admin from "firebase-admin";
import { https, config, firestore } from "firebase-functions";
import * as nodemailer from "nodemailer";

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


    export async function getAdminDashboardStats() {
        try {
            const usersSnapshot = await db.collection('users').get();
            const contentSnapshot = await db.collection('content').get();
            const transactionsSnapshot = await db.collection('transactions').where('status', '==', 'completed').get();
    
            let totalRevenue = 0;
            transactionsSnapshot.forEach(doc => {
                totalRevenue += doc.data().amount;
            });
    
            const creatorsBalance = await getTotalCreatorsBalance();
            const platformBalance = totalRevenue - creatorsBalance;
    
            return {
                totalUsers: usersSnapshot.size,
                totalCreators: await getTotalCreators(),
                totalSubmissions: contentSnapshot.size,
                totalSales: transactionsSnapshot.size, 
                totalRevenue: totalRevenue,
                creatorsBalance: creatorsBalance,
                platformBalance: platformBalance
            };
        } catch (error) {
            console.error("Error fetching admin dashboard stats:", error);
            throw new Error('Failed to fetch admin dashboard stats');
        }
    }
    
    async function getTotalCreators() {
        const snapshot = await db.collection('users').where('role', '==', 'user').get();
        return snapshot.size;
    }
    
    async function getTotalCreatorsBalance() {
        const snapshot = await db.collection('users').where('role', '==', 'user').get();
        let totalBalance = 0;
        snapshot.forEach(doc => {
            totalBalance += doc.data().balance || 0;
        });
        return totalBalance;
    }
    
    export async function getSalesChartData(filter: string) {
        let query = db.collection('transactions').where('status', '==', 'completed');
    
        const now = new Date();
        let startDate: Date;
    
        if (filter.includes('days')) {
            const days = parseInt(filter);
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);
        } else {
            // Monthly filter
            startDate = new Date(now.getFullYear(), parseInt(filter), 1);
        }
    
        query = query.where('date', '>=', startDate.toISOString());
    
        try {
            const snapshot = await query.get();
            const salesByDate: { [key: string]: number } = {};
    
            snapshot.forEach(doc => {
                const transaction = doc.data();
                const date = new Date(transaction.date).toLocaleDateString();
                salesByDate[date] = (salesByDate[date] || 0) + transaction.amount;
            });
    
            return Object.keys(salesByDate).map(date => ({
                date,
                sales: salesByDate[date],
            }));
        } catch (error) {
            console.error("Error fetching sales chart data:", error);
            throw new Error('Failed to fetch sales chart data');
        }
    }
