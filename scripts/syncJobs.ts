import { collection, getDocs, setDoc, doc, collectionGroup } from 'firebase/firestore';
import { db } from '../src/Shared/lib/firebase'; // Assumes running from root

async function syncJobs() {
    console.log("Fetching all jobs from HR subcollections...");
    let synced = 0;
    try {
        const jobsSnapshot = await getDocs(collectionGroup(db, 'jobs'));
        for (const jobDoc of jobsSnapshot.docs) {
            const data = jobDoc.data();

            // Fix missing fields required by the frontend/rules
            if (data.status === undefined) data.status = 'open';
            if (data.isVerified === undefined) data.isVerified = true;

            // Only write to the global collection if it's not already global
            // path looks like "users/123/jobs/456", so length is 4
            if (jobDoc.ref.path.split('/').length > 2) {
                await setDoc(doc(db, 'jobs', jobDoc.id), data, { merge: true });
                synced++;
            }
        }
        console.log(`Successfully synced ${synced} jobs directly to the global 'jobs' collection!`);
        process.exit(0);
    } catch (e) {
        console.error("Failed to sync jobs:", e);
        process.exit(1);
    }
}

syncJobs();
