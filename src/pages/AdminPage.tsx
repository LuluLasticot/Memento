import { useState, useEffect } from 'react';
import { auth, db } from '../config/firebase';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { collection, setDoc, doc, getDocs } from 'firebase/firestore';
import eventsData from '../data/events.json';

export function AdminPage() {
    const [user, setUser] = useState<User | null>(null);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [migrationStatus, setMigrationStatus] = useState('');

    useEffect(() => {
        if (!auth) return;
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
        });
        return () => unsubscribe();
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!auth) {
            setError('Auth not initialized');
            setLoading(false);
            return;
        }

        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        if (auth) await signOut(auth);
    };

    const runMigration = async () => {
        if (!db) return;
        if (!confirm('Are you sure you want to overwrite all Firestore data with events.json?')) return;

        setMigrationStatus('Starting migration...');
        try {
            let count = 0;
            for (const event of eventsData) {
                // Use event.id as the document ID
                await setDoc(doc(db, 'events', event.id), event);
                count++;
                setMigrationStatus(`Migrated ${count} / ${eventsData.length} events...`);
            }
            setMigrationStatus(`✅ Migration Complete! ${count} events uploaded.`);
        } catch (err: any) {
            console.error(err);
            setMigrationStatus(`❌ Error: ${err.message}`);
        }
    };

    const checkFirestoreCount = async () => {
        if (!db) return;
        const snapshot = await getDocs(collection(db, 'events'));
        alert(`Found ${snapshot.size} documents in 'events' collection.`);
    };

    if (user) {
        return (
            <div className="min-h-screen bg-void text-off-white p-8 font-mono">
                <div className="max-w-4xl mx-auto">
                    <div className="flex justify-between items-center mb-12">
                        <h1 className="text-3xl font-serif text-blood">ADMIN DASHBOARD</h1>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-400">{user.email}</span>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 border border-gray-700 hover:bg-gray-800 rounded"
                            >
                                Logout
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Migration Tool */}
                        <div className="p-6 border border-gray-800 bg-black/50 rounded-lg">
                            <h2 className="text-xl mb-4 font-bold">Data Migration</h2>
                            <p className="text-gray-400 text-sm mb-6">
                                Upload current <code>events.json</code> to Firestore.
                                <br />
                                <span className="text-yellow-500">Warning: Overwrites existing IDs.</span>
                            </p>

                            <div className="flex gap-4">
                                <button
                                    onClick={runMigration}
                                    className="px-4 py-2 bg-blue-900/50 border border-blue-800 text-blue-100 rounded hover:bg-blue-900 transition-colors"
                                >
                                    Import from JSON
                                </button>
                                <button
                                    onClick={checkFirestoreCount}
                                    className="px-4 py-2 border border-gray-700 hover:bg-gray-800 rounded"
                                >
                                    Check Count
                                </button>
                            </div>

                            {migrationStatus && (
                                <div className="mt-4 p-3 bg-gray-900 rounded border border-gray-700 text-sm">
                                    {migrationStatus}
                                </div>
                            )}
                        </div>

                        {/* Event Management Preview */}
                        <div className="p-6 border border-gray-800 bg-black/50 rounded-lg opacity-50">
                            <h2 className="text-xl mb-4 font-bold">Event Management</h2>
                            <p className="text-gray-400 text-sm">
                                Feature coming soon. Will allow editing individual events.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#050505',
            color: '#e0e0e0',
            fontFamily: 'monospace',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
        }}>
            <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '2rem', marginBottom: '2rem' }}>
                MEMENTO ADMIN
            </h1>

            <form onSubmit={handleLogin} style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                width: '100%',
                maxWidth: '400px',
                padding: '32px',
                border: '1px solid #333',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.02)'
            }}>
                {error && (
                    <div style={{ color: '#ff4444', fontSize: '14px', marginBottom: '8px' }}>
                        {error}
                    </div>
                )}
                <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#888' }}>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '10px',
                            background: '#111',
                            border: '1px solid #333',
                            color: '#e0e0e0',
                            borderRadius: '4px'
                        }}
                    />
                </div>
                <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#888' }}>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '10px',
                            background: '#111',
                            border: '1px solid #333',
                            color: '#e0e0e0',
                            borderRadius: '4px'
                        }}
                    />
                </div>
                <button type="submit" disabled={loading} style={{
                    marginTop: '16px',
                    padding: '12px',
                    background: '#4a0404',
                    color: '#e0e0e0',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    opacity: loading ? 0.7 : 1
                }}>
                    {loading ? 'Loading...' : 'Login'}
                </button>
            </form>
        </div>
    );
}
