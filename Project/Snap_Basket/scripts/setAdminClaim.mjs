/**
 * Trusted Backend Script: Assign Firebase Custom Claims for Admin Users.
 *
 * Usage (with Firebase Admin SDK and a service account key stored OUTSIDE the frontend):
 *   GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json node scripts/setAdminClaim.mjs admin@snapbasket.com
 *
 * Never expose serviceAccountKey.json or admin privileges in the frontend bundle.
 */
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const targetEmail = process.argv[2];
if (!targetEmail) {
  console.error('Usage: node scripts/setAdminClaim.mjs <user-email>');
  process.exit(1);
}

initializeApp({ credential: applicationDefault() });

const auth = getAuth();
const db = getFirestore();

async function grantAdminClaim(email) {
  const userRecord = await auth.getUserByEmail(email);
  await auth.setCustomUserClaims(userRecord.uid, {
    admin: true,
    role: 'admin',
  });

  await db.collection('users').doc(userRecord.uid).set(
    {
      uid: userRecord.uid,
      email: userRecord.email,
      role: 'admin',
    },
    { merge: true }
  );

  console.log(`Granted verified admin custom claims to ${email} (uid: ${userRecord.uid}).`);
  console.log('The user should sign out and sign back in to refresh their ID token.');
}

grantAdminClaim(targetEmail).catch((err) => {
  console.error('Failed to assign admin claim:', err);
  process.exit(1);
});
