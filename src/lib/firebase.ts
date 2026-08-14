import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getAuth, type Auth } from "firebase/auth";
import rawConfig from "../../firebase-applet-config.json";

const resolvedConfig = {
  projectId:
    (import.meta.env?.VITE_FIREBASE_PROJECT_ID as string) ||
    (process.env?.VITE_FIREBASE_PROJECT_ID as string) ||
    (process.env?.FIREBASE_PROJECT_ID as string) ||
    rawConfig?.projectId ||
    "extreme-epigram-007pf",
  appId:
    (import.meta.env?.VITE_FIREBASE_APP_ID as string) ||
    (process.env?.VITE_FIREBASE_APP_ID as string) ||
    rawConfig?.appId ||
    "1:1042647328984:web:3184dc383f957f58bf0fad",
  apiKey: rawConfig?.apiKey || "AIzaSyC-UFzc3VOwkVf041k4QrO1cP0DTDPL5X4",
  authDomain: rawConfig?.authDomain || "extreme-epigram-007pf.firebaseapp.com",
  firestoreDatabaseId:
    (import.meta.env?.VITE_FIREBASE_DATABASE_ID as string) ||
    (process.env?.VITE_FIREBASE_DATABASE_ID as string) ||
    rawConfig?.firestoreDatabaseId ||
    "ai-studio-spookarchiveshar-2610c813-42cc-4a02-8651-f87d23d5545f",
  storageBucket: rawConfig?.storageBucket || "extreme-epigram-007pf.firebasestorage.app",
  messagingSenderId: rawConfig?.messagingSenderId || "1042647328984",
  oAuthClientId: rawConfig?.oAuthClientId || "",
};

if (typeof window !== "undefined") {
  if (!import.meta.env?.VITE_FIREBASE_PROJECT_ID && !process.env?.FIREBASE_PROJECT_ID) {
    console.info(
      "[Firebase Config] Using production default project ID:",
      resolvedConfig.projectId,
    );
  }
  if (!import.meta.env?.VITE_FIREBASE_APP_ID) {
    console.info("[Firebase Config] Using production default App ID:", resolvedConfig.appId);
  }
}

let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(resolvedConfig);
} else {
  app = getApp();
}

const db: Firestore =
  resolvedConfig.firestoreDatabaseId && resolvedConfig.firestoreDatabaseId !== "(default)"
    ? getFirestore(app, resolvedConfig.firestoreDatabaseId)
    : getFirestore(app);

const auth: Auth = getAuth(app);

export { app, db, auth, resolvedConfig as firebaseConfig };
