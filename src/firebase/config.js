import { initializeApp, getApps, getApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyD4ShNobKYar4v7NHQjQB5K0KhvYRFTgJU',
  authDomain: 'audiolab-db.firebaseapp.com',
  projectId: 'audiolab-db',
  storageBucket: 'audiolab-db.firebasestorage.app',
  messagingSenderId: 'TU_MESSAGING_SENDER_ID_REAL',
  appId: 'TU_APP_ID_REAL',
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

export const db = getFirestore(app)
export const auth = getAuth(app)