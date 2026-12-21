import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,    
  authDomain: "ai-interview-3e5c7.firebaseapp.com",
  projectId: "ai-interview-3e5c7",
  storageBucket: "ai-interview-3e5c7.firebasestorage.app",
  messagingSenderId: "1017931030355",
  appId: "1:1017931030355:web:1dd2c903cd1033256c0ba6",
};

const app = initializeApp(firebaseConfig);   
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();