// Import Firebase SDK
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"; 
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyACDCqMEBbRjWOSVjAhQGdMdQRQ6McmIsM",
  authDomain: "nar-ecommerce.firebaseapp.com",
  projectId: "nar-ecommerce",
  storageBucket: "nar-ecommerce.appspot.com",  // Fix the storage URL
  messagingSenderId: "942622362425",
  appId: "1:942622362425:web:8037a77b5e0bee2f4ff6e8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app); // Initialize Firestore

// Export Firestore database
export { db };
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();