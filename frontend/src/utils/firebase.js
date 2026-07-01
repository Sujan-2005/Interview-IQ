
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "interviewiq-2fdca.firebaseapp.com",
  projectId: "interviewiq-2fdca",
  storageBucket: "interviewiq-2fdca.firebasestorage.app",
  messagingSenderId: "907614412656",
  appId:  "1:907614412656:web:bef5a062e41663c094f9b5"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const provider = new GoogleAuthProvider()

export {auth , provider}