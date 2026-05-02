import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBdp3-K5IXpgAuJsejNXvytFKBVjEf53FU",
  authDomain: "pathai-cd610.firebaseapp.com",
  projectId: "pathai-cd610",
  storageBucket: "pathai-cd610.firebasestorage.app",
  messagingSenderId: "987129255546",
  appId: "1:987129255546:web:5e346cef0199f00c564dc3"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;