'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase() {
  const app = getOrCreateFirebaseApp();
  const firestore = getFirestore(app);
  
  return {
    firebaseApp: app,
    auth: getAuth(app),
    firestore: firestore,
  };
}

function getOrCreateFirebaseApp() {
    if (getApps().length > 0) {
        return getApp();
    }

    try {
        // App Hosting provides config via environment variables.
        return initializeApp();
    } catch (e) {
        console.warn(
            'Automatic Firebase initialization failed, falling back to firebaseConfig. This is normal in development.',
            e
        );
        return initializeApp(firebaseConfig);
    }
}


export function getSdks(firebaseApp: FirebaseApp) {
  const firestore = getFirestore(firebaseApp);

  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: firestore,
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
