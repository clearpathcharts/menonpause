'use client';

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

import firebaseConfig from '../../firebase-applet-config.json';

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase() {
  if (typeof window === 'undefined') {
    return {
      firebaseApp: null as any,
      auth: null as any,
      firestore: null as any,
      storage: null as any
    };
  }

  const apps = getApps();
  if (apps.length > 0) {
    return getSdks(apps[0]);
  }

  if (!firebaseConfig || !firebaseConfig.apiKey) {
    console.error("Firebase configuration is missing or invalid:", firebaseConfig);
    throw new Error("Firebase configuration is missing or invalid");
  }
  
  const firebaseApp = initializeApp(firebaseConfig);
  return getSdks(firebaseApp);
}

export function getSdks(firebaseApp: FirebaseApp) {
  if (!firebaseApp) {
    throw new Error("Firebase app is not initialized");
  }

  // Use the database ID from config if available
  const dbId = (firebaseConfig as any).firestoreDatabaseId;
  
  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: getFirestore(firebaseApp, dbId),
    storage: getStorage(firebaseApp)
  };
}
