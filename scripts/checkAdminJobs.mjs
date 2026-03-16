import admin from 'firebase-admin';
import path from 'path';

const serviceAccount = 'C:/Users/Selvaraj/Downloads/securevitae (1)/serviceAccountKey.json'; // The user usually has one if they are using firebase, if not I will catch error and ask them to create one.

try {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });

    const db = admin.firestore();

    async function checkJobs() {
        console.log("Checking all users for jobs...");
        const usersSnap = await db.collection('users').get();
        let totalJobs = 0;

        for (const userDoc of usersSnap.docs) {
            const jobsSnap = await db.collection(`users/${userDoc.id}/jobs`).get();
            if (!jobsSnap.empty) {
                console.log(`Found ${jobsSnap.size} jobs under HR ${userDoc.id}`);
                totalJobs += jobsSnap.size;

                // Print the first job to see its structure
                console.log("Sample job data:", jobsSnap.docs[0].data());
            }
        }

        console.log("Total jobs across all HRs:", totalJobs);

        // Check root jobs
        const rootJobsSnap = await db.collection('jobs').get();
        console.log("Total jobs in root '/jobs':", rootJobsSnap.size);
    }

    checkJobs().catch(console.error);

} catch (err) {
    console.log("No service account available or error:", err.message);
}
