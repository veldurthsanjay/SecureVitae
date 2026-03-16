import admin from 'firebase-admin';
import path from 'path';

const serviceAccount = 'C:/Users/Selvaraj/Downloads/securevitae (1)/serviceAccountKey.json';
let app;
try {
    app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
} catch (e) { /* ignore duplicate init */ }

const db = admin.firestore();

async function checkJobsStatus() {
    console.log('--- DIRECT ADMIN DB READ: CHECKING ALL JOBS STATUS ---');
    try {
        const jobsSnapshot = await db.collectionGroup('jobs').get();
        console.log(`FOUND ${jobsSnapshot.size} TOTAL JOBS IN ENTIRE DATABASE`);

        let count = 1;
        for (const doc of jobsSnapshot.docs) {
            const data = doc.data();
            console.log(`\nJOB #${count}: ${data.title}`);
            console.log(`-> Status: "${data.status}"`);
            console.log(`-> Requirements: "${data.requirements}"`);
            console.log(`-> Location: "${data.location}"`);
            count++;
        }

    } catch (error) {
        console.error('Script failed:', error);
    }
}

checkJobsStatus();
