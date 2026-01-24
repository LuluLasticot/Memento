import { useState, useEffect } from 'react';
import { auth, db } from '../config/firebase';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { collection, setDoc, doc, getDocs, deleteDoc } from 'firebase/firestore';
import eventsData from '../data/events.json';
import { useStore } from '../store/useStore';
import { EventList } from '../components/admin/EventList';
import { EventForm } from '../components/admin/EventForm';
import type { DarkEvent } from '../types';

export function AdminPage() {
    const [user, setUser] = useState<User | null>(null);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Admin Views
    const [view, setView] = useState<'list' | 'create' | 'edit'>('list');
    const [editingEvent, setEditingEvent] = useState<DarkEvent | undefined>(undefined);

    // Store Access
    const events = useStore(state => state.events);
    const fetchEvents = useStore(state => state.fetchEvents);

    // Migration State
    const [migrationStatus, setMigrationStatus] = useState('');
    const [showMigration, setShowMigration] = useState(false);

    useEffect(() => {
        if (!auth) return;
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (user && events.length === 0) {
            fetchEvents();
        }
    }, [user, events.length]);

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

    // CRUD Handlers
    const handleCreate = () => {
        setEditingEvent(undefined);
        setView('create');
    };

    const handleEdit = (event: DarkEvent) => {
        setEditingEvent(event);
        setView('edit');
    };

    const handleDelete = async (eventId: string) => {
        if (!db) return;
        if (!confirm('Are you sure you want to delete this event? This cannot be undone.')) return;

        try {
            await deleteDoc(doc(db, 'events', eventId));
            fetchEvents(); // Refresh data
        } catch (err: any) {
            console.error(err);
            alert('Error deleting event: ' + err.message);
        }
    };

    const handleSave = async (event: DarkEvent) => {
        if (!db) return;
        try {
            await setDoc(doc(db, 'events', event.id), event);
            await fetchEvents(); // Refresh data
            setView('list');
            setEditingEvent(undefined);
        } catch (err: any) {
            console.error(err);
            alert('Error saving event: ' + err.message);
        }
    };

    // Migration Utilities
    const runMigration = async () => {
        if (!db) return;
        if (!confirm('Are you sure you want to overwrite all Firestore data with events.json?')) return;

        setMigrationStatus('Starting migration...');
        try {
            let count = 0;
            for (const event of eventsData) {
                await setDoc(doc(db, 'events', event.id), event);
                count++;
                setMigrationStatus(`Migrated ${count} / ${eventsData.length} events...`);
            }
            setMigrationStatus(`✅ Migration Complete! ${count} events uploaded.`);
            fetchEvents();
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
            <div className="min-h-screen bg-void text-off-white font-sans flex flex-col relative">
                <div className="fixed inset-0 pointer-events-none mix-blend-overlay opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }}></div>

                {/* Header */}
                <div className="border-b border-white/5 bg-black/80 backdrop-blur-md sticky top-0 z-30">
                    <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <h1 className="text-xl font-serif tracking-tight text-white">
                                MEMENTO <span className="text-blood font-medium">ADMIN</span>
                            </h1>
                            <div className="h-4 w-px bg-white/10 mx-2 hidden sm:block"></div>
                            <span className="text-xs font-mono text-gray-500 uppercase tracking-widest hidden sm:inline-block">Secure Dashboard</span>
                        </div>

                        <div className="flex items-center gap-6">
                            <span className="text-xs font-medium text-gray-400 font-mono hidden sm:inline">{user.email}</span>
                            <button
                                onClick={handleLogout}
                                className="text-xs font-medium px-4 py-2 border border-white/10 hover:bg-white/5 rounded-full transition-colors text-gray-300"
                            >
                                LOGOUT
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 z-10">
                    {view === 'list' && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <EventList
                                events={events}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                onCreate={handleCreate}
                            />
                        </div>
                    )}

                    {(view === 'create' || view === 'edit') && (
                        <div className="animate-in fade-in zoom-in-95 duration-300">
                            <EventForm
                                initialData={editingEvent}
                                onSave={handleSave}
                                onCancel={() => setView('list')}
                            />
                        </div>
                    )}

                    {/* Advanced / Migration Tool */}
                    <div className="mt-16 pt-8 border-t border-white/5 mb-8">
                        <div className="flex justify-center">
                            <button
                                onClick={() => setShowMigration(!showMigration)}
                                className="text-xs font-mono text-gray-600 hover:text-gray-400 transition-colors flex items-center gap-2 uppercase tracking-widest"
                            >
                                {showMigration ? '[-]' : '[+]'} Advanced Tools
                            </button>
                        </div>

                        {showMigration && (
                            <div className="mt-6 p-6 border border-white/5 bg-white/[0.02] rounded-xl max-w-2xl mx-auto backdrop-blur-sm animate-in fade-in slide-in-from-top-2">
                                <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Data Migration Utility</h2>
                                <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                                    Upload events.json to Firestore. This will overwrite existing IDs.
                                    Recommended only for initial setup or full resets.
                                </p>

                                <div className="flex gap-4">
                                    <button
                                        onClick={runMigration}
                                        className="px-4 py-2 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-lg hover:bg-blue-500/20 transition-colors text-xs font-bold uppercase tracking-wide"
                                    >
                                        Import JSON
                                    </button>
                                    <button
                                        onClick={checkFirestoreCount}
                                        className="px-4 py-2 border border-white/10 text-gray-400 hover:bg-white/5 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors"
                                    >
                                        Check Count
                                    </button>
                                </div>

                                {migrationStatus && (
                                    <div className="mt-4 p-3 bg-black/50 rounded border border-white/5 text-xs text-gray-400 font-mono">
                                        {migrationStatus}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-void flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blood/20 via-void to-void opacity-50"></div>

            <div className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-2xl p-8 md:p-12 shadow-2xl backdrop-blur-xl relative z-10 transition-all duration-500 animate-in fade-in zoom-in-95">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-serif text-white mb-2 tracking-tight">MEMENTO</h1>
                    <p className="text-blood text-xs font-mono uppercase tracking-[0.3em]">Authorized Personnel Only</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    {error && (
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-red-500 text-xs text-center font-medium">
                            {error}
                        </div>
                    )}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Email Access</label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:border-blood focus:ring-1 focus:ring-blood outline-none transition-all placeholder-gray-700"
                            placeholder="admin@memento.com"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Passkey</label>
                        <input
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:border-blood focus:ring-1 focus:ring-blood outline-none transition-all placeholder-gray-700"
                            placeholder="••••••••••••"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-2 py-3.5 bg-blood text-white rounded-lg hover:bg-red-900 transition-all shadow-lg hover:shadow-blood/30 font-bold uppercase tracking-wide text-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Authenticating...' : 'Enter Console'}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-[10px] text-gray-700 font-mono">
                        SECURE CONNECTION // ENCRYPTED
                    </p>
                </div>
            </div>
        </div>
    );
}
