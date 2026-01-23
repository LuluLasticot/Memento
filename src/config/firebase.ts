import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

// Firebase configuration - Replace with your project config
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'memento-app',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

// Initialize Firebase only if config is valid
let app: ReturnType<typeof initializeApp> | null = null;
let db: ReturnType<typeof getFirestore> | null = null;

try {
    if (firebaseConfig.projectId) {
        app = initializeApp(firebaseConfig);
        db = getFirestore(app);
    }
} catch (error) {
    console.warn('Firebase initialization failed:', error);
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

export { db };
