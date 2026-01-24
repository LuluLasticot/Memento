import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp, type Firestore } from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';

// Firebase configuration - Replace with your project config
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

// Initialize Firebase only if config is valid (apiKey is required)
let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

const isConfigValid = firebaseConfig.apiKey && firebaseConfig.projectId;

if (isConfigValid) {
    try {
        app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        auth = getAuth(app);
    } catch (error) {
        console.warn('Firebase initialization failed:', error);
    }
}

export interface EventSuggestion {
    title: string;
    date: string;
    location: string;
    category: string;
    summary: string;
    funFact?: string;
    sourceUrl?: string;
    submitterEmail?: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: unknown;
}

export async function submitSuggestion(suggestion: Omit<EventSuggestion, 'status' | 'createdAt'>): Promise<boolean> {
    if (!db) {
        console.warn('Firebase not configured. Suggestion stored locally.');
        // Fallback: store in localStorage
        const suggestions = JSON.parse(localStorage.getItem('memento_suggestions') || '[]');
        suggestions.push({ ...suggestion, status: 'pending', createdAt: new Date().toISOString() });
        localStorage.setItem('memento_suggestions', JSON.stringify(suggestions));
        return true;
    }

    try {
        await addDoc(collection(db, 'suggestions'), {
            ...suggestion,
            status: 'pending',
            createdAt: serverTimestamp()
        });
        return true;
    } catch (error) {
        console.error('Error submitting suggestion:', error);
        return false;
    }
}

export { db, auth };
