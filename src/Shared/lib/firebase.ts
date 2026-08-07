import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB8VVSLANj__0mXKqh0WqpusknMN9iJX94",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "hireva-77197.firebaseapp.com",
  projectId: "hireva-77197",
  storageBucket: "hireva-77197.firebasestorage.app",
  messagingSenderId: "226282071211",
  appId: "1:226282071211:web:645d07868c2ad4073f83ee"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
