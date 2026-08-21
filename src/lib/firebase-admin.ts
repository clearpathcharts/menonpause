import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json';

let adminApp: App;

if (getApps().length === 0) {
  adminApp = initializeApp({
    projectId: firebaseConfig.projectId,
  });
} else {
  adminApp = getApps()[0];
}

export const adminDb = getFirestore(adminApp);
export const adminAuth = getAuth(adminApp);

// Use the database ID if provided in the config
if ((firebaseConfig as any).firestoreDatabaseId) {
    // Note: In some environments, you might need to specify the databaseId
    // but for the default database it's not needed.
    // adminDb = getFirestore(adminApp, (firebaseConfig as any).firestoreDatabaseId);
}
