/**
 * setAdminClaim.ts
 *
 * ONE-TIME script: Sets the custom claim { role: 'admin' } on the admin Firebase user.
 * This claim is cryptographically signed by Google - no client can forge it.
 *
 * HOW TO RUN (once, from project root):
 *   npx ts-node scripts/setAdminClaim.ts
 *
 * PREREQUISITES:
 *   1. Download your Firebase service account key from:
 *      Firebase Console -> Project Settings -> Service Accounts -> Generate new private key
 *   2. Save it as scripts/serviceAccountKey.json  (DO NOT commit this file - add to .gitignore!)
 *
 * After running, the admin user must sign out and sign back in for the new
 * claim to appear in their Firebase ID token.
 */

import * as admin from 'firebase-admin';
import * as path from 'path';

const SERVICE_ACCOUNT_PATH = path.join(__dirname, 'serviceAccountKey.json');
const ADMIN_EMAIL = 'sanjaysv@securevitae.in';

async function main() {
  admin.initializeApp({
    credential: admin.credential.cert(SERVICE_ACCOUNT_PATH),
  });

  const auth = admin.auth();
  console.log(`Looking up user: ${ADMIN_EMAIL}`);
  const user = await auth.getUserByEmail(ADMIN_EMAIL);
  console.log(`Found user UID: ${user.uid}`);

  await auth.setCustomUserClaims(user.uid, { role: 'admin' });
  console.log(`Custom claim { role: 'admin' } set on UID: ${user.uid}`);
  console.log('Admin must sign out and sign back in for the claim to take effect.');

  process.exit(0);
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
