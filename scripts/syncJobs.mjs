import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, setDoc, doc, collectionGroup } from "firebase/firestore";
import fs from 'fs';

// Setup from their config
const rawData = fs.readFileSync('./src/lib/firebase.ts', 'utf-8');
const configMatch = rawData.match(/const firebaseConfig = ({[\s\S]*?});/);

if (!configMatch) {
    console.error("Could not find firebase config");
    process.exit(1);
}

// Very hacky but safe way to parse the config object literal from the TS file
let configObjString = configMatch[1]
    .replace(/import\.meta\.env\.VITE_FIREBASE_API_KEY/, `"${process.env.VITE_FIREBASE_API_KEY}"`)
    .replace(/import\.meta\.env\.VITE_FIREBASE_AUTH_DOMAIN/, `"${process.env.VITE_FIREBASE_AUTH_DOMAIN}"`)
    .replace(/import\.meta\.env\.VITE_FIREBASE_PROJECT_ID/, `"${process.env.VITE_FIREBASE_PROJECT_ID}"`)
    .replace(/import\.meta\.env\.VITE_FIREBASE_STORAGE_BUCKET/, `"${process.env.VITE_FIREBASE_STORAGE_BUCKET}"`)
    .replace(/import\.meta\.env\.VITE_FIREBASE_MESSAGING_SENDER_ID/, `"${process.env.VITE_FIREBASE_MESSAGING_SENDER_ID}"`)
    .replace(/import\.meta\.env\.VITE_FIREBASE_APP_ID/, `"${process.env.VITE_FIREBASE_APP_ID}"`);

// Evaluate to an object
const config = eval(`(${configObjString})`);
console.log("Parsed config projectId: ", config.projectId);

const app = initializeApp(config);
const db = getFirestore(app);

async function syncJobs() {
    console.log("Fetching all jobs from HR subcollections...");
    let synced = 0;
    try {
        const jobsSnapshot = await getDocs(collectionGroup(db, 'jobs'));
        for (const jobDoc of jobsSnapshot.docs) {
            const data = jobDoc.data();

            // Fix missing fields
            if (data.status === undefined) data.status = 'open';
            if (data.isVerified === undefined) data.isVerified = true;

            // Only write to the global collection if it's not already global
            // path looks like users/123/jobs/456, so length is 4
            if (jobDoc.ref.path.split('/').length > 2) {
                await setDoc(doc(db, 'jobs', jobDoc.id), data, { merge: true });
                synced++;
            }
        }
        console.log(`Successfully synced ${synced} jobs directly to the global/jobs collection!`);
    } catch (e) {
        console.error("Failed to sync jobs:", e);
    }
}

syncJobs();
