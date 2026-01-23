import { useState } from 'react';
import { X, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { submitSuggestion } from '../config/firebase';
import { CATEGORIES } from '../config/categories';

interface SuggestionFormProps {
    isOpen: boolean;
    onClose: () => void;
}

export function SuggestionForm({ isOpen, onClose }: SuggestionFormProps) {
    const [formData, setFormData] = useState({
        title: '',
        date: '',
        location: '',
        category: 'faits-divers',
        summary: '',
        funFact: '',
        sourceUrl: '',
        submitterEmail: ''
    });
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('submitting');

        const success = await submitSuggestion(formData);

        if (success) {
            setStatus('success');
            setTimeout(() => {
                onClose();
                setStatus('idle');
                setFormData({
                    title: '',
                    date: '',
                    location: '',
                    category: 'faits-divers',
                    summary: '',
                    funFact: '',
                    sourceUrl: '',
                    submitterEmail: ''
                });
            }, 2000);
        } else {
            setStatus('error');
        }
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(8px)'
        }}>
            <div style={{
                backgroundColor: '#111',
                border: '1px solid #333',
                borderRadius: '16px',
                padding: '24px',
                maxWidth: '500px',
                width: '90%',
                maxHeight: '85vh',
                overflowY: 'auto',
                position: 'relative'
            }}>
                {/* Close button */}
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '16px',
                        right: '16px',
                        background: 'none',
                        border: 'none',
                        color: '#666',
                        cursor: 'pointer'
                    }}
                >
                    <X size={20} />
                </button>

                {/* Success state */}
                {status === 'success' && (
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                        <CheckCircle size={48} color="#4ade80" style={{ marginBottom: '16px' }} />
                        <h3 style={{ color: '#fff', marginBottom: '8px' }}>Suggestion envoyée !</h3>
                        <p style={{ color: '#888' }}>Merci pour votre contribution.</p>
                    </div>
                )}

                {/* Error state */}
                {status === 'error' && (
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                        <AlertCircle size={48} color="#ef4444" style={{ marginBottom: '16px' }} />
                        <h3 style={{ color: '#fff', marginBottom: '8px' }}>Erreur</h3>
                        <p style={{ color: '#888', marginBottom: '16px' }}>Une erreur est survenue.</p>
                        <button
                            onClick={() => setStatus('idle')}
                            style={{
                                padding: '8px 16px',
                                backgroundColor: 'rgba(139, 0, 0, 0.3)',
                                border: '1px solid #8b0000',
                                borderRadius: '8px',
                                color: '#fff',
                                cursor: 'pointer'
                            }}
                        >
                            Réessayer
                        </button>
                    </div>
                )}

                {/* Form */}
                {(status === 'idle' || status === 'submitting') && (
                    <>
                        <h2 style={{ color: '#fff', fontSize: '1.25rem', marginBottom: '20px' }}>
                            Suggérer un événement
                        </h2>

                        <form onSubmit={handleSubmit}>
                            {/* Title */}
                            <div style={{ marginBottom: '16px' }}>
                                <label style={labelStyle}>Titre *</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                    style={inputStyle}
                                    placeholder="Ex: L'affaire du..."
                                />
                            </div>

                            {/* Date */}
                            <div style={{ marginBottom: '16px' }}>
                                <label style={labelStyle}>Date *</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.date}
                                    onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                                    style={inputStyle}
                                />
                            </div>

                            {/* Location */}
                            <div style={{ marginBottom: '16px' }}>
                                <label style={labelStyle}>Lieu *</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.location}
                                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                                    style={inputStyle}
                                    placeholder="Ex: Paris, France"
                                />
                            </div>

                            {/* Category */}
                            <div style={{ marginBottom: '16px' }}>
                                <label style={labelStyle}>Catégorie *</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                                    style={inputStyle}
                                >
                                    {CATEGORIES.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.label}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Summary */}
                            <div style={{ marginBottom: '16px' }}>
                                <label style={labelStyle}>Description *</label>
                                <textarea
                                    required
                                    value={formData.summary}
                                    onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
                                    style={{ ...inputStyle, minHeight: '100px', resize: 'vertical' }}
                                    placeholder="Décrivez brièvement l'événement..."
                                />
                            </div>

                            {/* Fun Fact */}
                            <div style={{ marginBottom: '16px' }}>
                                <label style={labelStyle}>Le saviez-vous ? (optionnel)</label>
                                <input
                                    type="text"
                                    value={formData.funFact}
                                    onChange={(e) => setFormData(prev => ({ ...prev, funFact: e.target.value }))}
                                    style={inputStyle}
                                    placeholder="Un fait intéressant..."
                                />
                            </div>

                            {/* Source URL */}
                            <div style={{ marginBottom: '16px' }}>
                                <label style={labelStyle}>Source (optionnel)</label>
                                <input
                                    type="url"
                                    value={formData.sourceUrl}
                                    onChange={(e) => setFormData(prev => ({ ...prev, sourceUrl: e.target.value }))}
                                    style={inputStyle}
                                    placeholder="https://..."
                                />
                            </div>

                            {/* Email */}
                            <div style={{ marginBottom: '24px' }}>
                                <label style={labelStyle}>Votre email (optionnel)</label>
                                <input
                                    type="email"
                                    value={formData.submitterEmail}
                                    onChange={(e) => setFormData(prev => ({ ...prev, submitterEmail: e.target.value }))}
                                    style={inputStyle}
                                    placeholder="Pour être notifié de l'approbation"
                                />
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={status === 'submitting'}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px',
                                    width: '100%',
                                    padding: '12px',
                                    backgroundColor: '#8b0000',
                                    border: 'none',
                                    borderRadius: '8px',
                                    color: '#fff',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    cursor: status === 'submitting' ? 'wait' : 'pointer',
                                    opacity: status === 'submitting' ? 0.7 : 1
                                }}
                            >
                                <Send size={16} />
                                {status === 'submitting' ? 'Envoi...' : 'Envoyer la suggestion'}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}

const labelStyle: React.CSSProperties = {
    display: 'block',
    color: '#888',
    fontSize: '12px',
    marginBottom: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
};

const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    backgroundColor: '#1a1a1a',
    border: '1px solid #333',
    borderRadius: '8px',
    color: '#fff',
    fontSize: '14px'
};
