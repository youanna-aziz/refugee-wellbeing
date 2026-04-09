import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCWOMB7TflDO346F0jVxf4cVQDoLTwcD4A",
  authDomain: "itc404web-aa1df.firebaseapp.com",
  projectId: "itc404web-aa1df",
  storageBucket: "itc404web-aa1df.firebasestorage.app",
  messagingSenderId: "1094877771048",
  appId: "1:1094877771048:web:c5ff3a4bbeb25c910e4c1d",
  measurementId: "G-J1WGM9M2VG",
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
