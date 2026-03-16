import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, setDoc, doc, collectionGroup } from "firebase/firestore";
import fs from 'fs';
import path from 'path';

// Try to parse firebase config from source
const fbRaw = fs.readFileSync(path.resolve('./src/Shared/lib/firebase.ts'), 'utf-8');
const configMatch = fbRaw.match(/const firebaseConfig = ({[\s\S]*?});/);

if (!configMatch) {
    console.error("Could not find firebase config");
    process.exit(1);
}

// Since VITE variables aren't natively injected here, let's extract the VITE values from the .env file
const envRaw = fs.existsSync(path.resolve('./.env')) ? fs.readFileSync(path.resolve('./.env'), 'utf-8') : '';
const envDict = {};
envRaw.split('\n').forEach(line => {
    const [key, ...vals] = line.split('=');
    if (key && vals.length) {
        envDict[key.trim()] = vals.join('=').trim().replace(/"/g, '').replace(/'/g, '');
    }
});

let configObjString = configMatch[1];
['API_KEY', 'AUTH_DOMAIN', 'PROJECT_ID', 'STORAGE_BUCKET', 'MESSAGING_SENDER_ID', 'APP_ID'].forEach(key => {
    const viteKey = `VITE_FIREBASE_${key}`;
    configObjString = configObjString.replace(new RegExp(`import\\.meta\\.env\\.${viteKey}`, 'g'), `"${envDict[viteKey]}"`);
});

const config = eval(`(${configObjString})`);
console.log("Firebase config loaded, project:", config.projectId);

const app = initializeApp(config);
const db = getFirestore(app);

async function check() {
    console.log("Checking collectionGroup(jobs)...");
    const groupSnap = await getDocs(collectionGroup(db, 'jobs'));
    console.log(`Found ${groupSnap.size} jobs total in subcollections.`);

    let toMigrate = [];
    groupSnap.forEach(d => {
        if (d.ref.path.split('/').length > 2) {
            toMigrate.push({ id: d.id, data: d.data() });
        }
    });

    console.log(`Checking root collection(jobs)...`);
    const rootSnap = await getDocs(collection(db, 'jobs'));
    console.log(`Found ${rootSnap.size} jobs already in the root collection.`);

    if (toMigrate.length > 0) {
        console.log(`Migrating ${toMigrate.length} jobs to root collection to ensure Job Seekers can see them...`);
        let count = 0;
        for (const job of toMigrate) {
            // Add required frontend rules checks
            if (job.data.status === undefined) job.data.status = 'open';
            if (job.data.isVerified === undefined) job.data.isVerified = true;

            await setDoc(doc(db, 'jobs', job.id), job.data, { merge: true });
            count++;
        }
        console.log(`Migrated ${count} jobs to root collection.`);
    }

    process.exit(0);
}

check().catch(console.error);
