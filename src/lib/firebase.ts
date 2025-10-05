import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// IMPORTANT: Replace with your app's actual Firebase configuration
// You can find this in your Firebase project settings.
// It's highly recommended to store this configuration in environment variables.
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-auth-domain",
  projectId: "your-project-id",
  storageBucket: "your-storage-bucket",
  messagingSenderId: "your-messaging-sender-id",
  appId: "your-app-id"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

// NOTE: The prompt mentioned __firebase_config and __app_id.
// In a real-world Next.js app, you would access these via process.env:
// const firebaseConfig = JSON.parse(process.env.NEXT_PUBLIC_FIREBASE_CONFIG || '{}');
// const appId = process.env.NEXT_PUBLIC_APP_ID;
// For this implementation, we are using hardcoded placeholders above.

export { app, auth, db };
