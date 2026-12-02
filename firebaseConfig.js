// Firebase setup: Authentication + Cloud Firestore (Backend-as-a-Service)
import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// TODO: replace with your own config from Firebase Console > Project settings > Your apps > Web app
const firebaseConfig = {
  apiKey: "AIzaSyB3Iaodw6YM4mz5w5bhz1GrhKnOEJO3drk",
  authDomain: "csc457p2.firebaseapp.com",
  projectId: "csc457p2",
  storageBucket: "csc457p2.firebasestorage.app",
  messagingSenderId: "828451550622",
  appId: "1:828451550622:web:cbf9c3537f8b290bc6d28f",
  measurementId: "G-T9X17FH7BW"
};

const app = initializeApp(firebaseConfig);

// Keep the user logged in between app restarts
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);


