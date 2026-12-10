import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyArozQkG7JhWOGU_OK8eYqZEunCN3s9DvQ',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'whippy-bois.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'whippy-bois',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'whippy-bois.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '394860284542',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:394860284542:web:80d847fd15c1b86833e62f',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-GCPXFZJVD9',
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
)

let app = null
let auth = null
let db = null

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig)
  auth = getAuth(app)
  db = getFirestore(app)
}

export { app, auth, db, firebaseConfig }
