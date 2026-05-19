import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCkZH-zeu6ycCugktJC97vwRYva5X5W_gQ",
  authDomain: "showroom-93684.firebaseapp.com",
  projectId: "showroom-93684",
  storageBucket: "showroom-93684.firebasestorage.app",
  messagingSenderId: "280318303764",
  appId: "1:280318303764:web:2d4f530595c1da5010d101",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
