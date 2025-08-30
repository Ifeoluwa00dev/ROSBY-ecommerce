// auth-functions.js
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    updateProfile
  } from 'firebase/auth';
  import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
  import { auth, db } from './firebase';
  
  // Sign up with email/password
  export const signUpWithEmail = async (email, password, displayName) => {
    try {
      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Update profile with display name
      await updateProfile(user, { displayName });
      
      // Create user document in Firestore
      await setDoc(doc(db, "users", user.uid), {
        email,
        displayName,
        createdAt: serverTimestamp(),
        points: 100, // Welcome bonus
        orderCount: 0,
        savedItemsCount: 0
      });
      
      return user;
    } catch (error) {
      throw error;
    }
  };
  
  // Sign in with email/password
  export const signInWithEmail = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  };
  
  // Sign in with Google
  export const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;
      
      // Check if this is a new user and create profile if needed
      const userDocRef = doc(db, "users", user.uid);
      await setDoc(userDocRef, {
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        createdAt: serverTimestamp(),
        points: 100, // Welcome bonus
        orderCount: 0,
        savedItemsCount: 0,
        lastLogin: serverTimestamp()
      }, { merge: true }); // merge: true ensures we don't overwrite existing data
      
      return user;
    } catch (error) {
      throw error;
    }
  };
  
  // Sign out
  export const signOutUser = async () => {
    return auth.signOut();
  };