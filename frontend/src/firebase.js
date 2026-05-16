// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCyW2FvcLIGZNJ4p8T9VKzrL0qGawaJY5E",
  authDomain: "readme-a833a.firebaseapp.com",
  projectId: "readme-a833a",
  storageBucket: "readme-a833a.firebasestorage.app",
  messagingSenderId: "628277316548",
  appId: "1:628277316548:web:ff313507d0c172bb667291",
  measurementId: "G-C0Q7WSQCM4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export default app;
