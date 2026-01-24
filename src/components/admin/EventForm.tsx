import { useState, useEffect } from 'react';
import type { DarkEvent, EventCategory } from '../../types';
import { CATEGORIES } from '../../config/categories';
import { Save, X, ExternalLink, Edit2, Plus } from 'lucide-react';

interface EventFormProps {
    initialData?: DarkEvent;
    onSave: (event: DarkEvent) => void;
    onCancel: () => void;
}

const EMPTY_EVENT: Omit<DarkEvent, 'id'> = {
    title: '',
    date: new Date().toISOString().split('T')[0],
    locationName: '',
    coordinates: { latitude: 48.8566, longitude: 2.3522 }, // Paris default
    category: 'faits-divers',
    summary: '',
    funFact: '',
    sourceUrl: '',
    imageUrl: ''
};

export function EventForm({ initialData, onSave, onCancel }: EventFormProps) {
    const [formData, setFormData] = useState<Partial<DarkEvent>>({});
    const [customId, setCustomId] = useState('');

    useEffect(() => {
        if (initialData) {
            setFormData({ ...initialData });
            setCustomId(initialData.id);
        } else {
            setFormData({ ...EMPTY_EVENT });
            // Generate a temporary ID or leave empty for auto-gen
            setCustomId(crypto.randomUUID().split('-')[0]);
        }
    }, [initialData]);

    const handleChange = (field: keyof DarkEvent, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleCoordChange = (type: 'latitude' | 'longitude', value: string) => {
        const num = parseFloat(value);
        setFormData(prev => ({
            ...prev,
            coordinates: {
                latitude: type === 'latitude' ? num : prev.coordinates?.latitude || 0,
                longitude: type === 'longitude' ? num : prev.coordinates?.longitude || 0
            }
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Basic validation
        if (!formData.title || !formData.date || !formData.locationName || !formData.summary) {
            alert('Please fill in all required fields');
            return;
        }

        const eventToSave = {
            ...formData,
            id: initialData ? initialData.id : customId,
        } as DarkEvent;

        onSave(eventToSave);
    };

    return (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-8 shadow-2xl backdrop-blur-sm max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-8 pb-6 border-b border-white/5">
                <div>
                    <h2 className="text-2xl font-serif text-white flex items-center gap-3">
                        {initialData ? <Edit2 size={24} className="text-blue-500" /> : <Plus size={24} className="text-blood" />}
                        {initialData ? 'Edit Event' : 'Create New Event'}
                    </h2>
                    <p className="text-gray-500 mt-1 text-sm">
                        {initialData ? `Updating ${initialData.title || 'event details'}` : 'Fill in the details below to add a new dark history event.'}
                    </p>
                </div>
                <button
                    onClick={onCancel}
                    className="p-2 hover:bg-white/10 rounded-full text-gray-400 transition-colors"
                >
                    <X size={24} />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* ID & Category Row */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    <div className="md:col-span-4">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">ID (Read-only)</label>
                        <input
                            type="text"
                            value={customId}
                            readOnly
                            className="w-full bg-white/5 border border-white/5 rounded-lg px-4 py-3 text-sm text-gray-400 font-mono focus:outline-none cursor-not-allowed"
                        />
                    </div>
                    <div className="md:col-span-8">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Category <span className="text-blood">*</span></label>
                        <div className="relative">
                            <select
                                value={formData.category}
                                onChange={e => handleChange('category', e.target.value)}
                                className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:border-blood focus:ring-1 focus:ring-blood outline-none appearance-none cursor-pointer"
                            >
                                {CATEGORIES.map(c => (
                                    <option key={c.id} value={c.id}>{c.label}</option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                <span className="w-2 h-2 border-r border-b border-gray-400 rotate-45 block mb-1"></span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Title & Date */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Title <span className="text-blood">*</span></label>
                        <input
                            type="text"
                            value={formData.title || ''}
                            onChange={e => handleChange('title', e.target.value)}
                            className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:border-blood focus:ring-1 focus:ring-blood outline-none transition-all placeholder-gray-700"
                            placeholder="e.g., La Bête du Gévaudan"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Date (YYYY-MM-DD) <span className="text-blood">*</span></label>
                        <input
                            type="text"
                            value={formData.date || ''}
                            onChange={e => handleChange('date', e.target.value)}
                            className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:border-blood focus:ring-1 focus:ring-blood outline-none font-mono placeholder-gray-700"
                            placeholder="1764-06-30"
                        />
                    </div>
                </div>

                {/* Location Section */}
                <div className="p-6 border border-white/5 rounded-xl bg-white/[0.02]">
                    <div className="flex items-center justify-between mb-4">
                        <label className="block text-sm font-bold text-white">Location Details</label>
                        <a
                            href={`https://www.google.com/maps/search/?api=1&query=${formData.coordinates?.latitude},${formData.coordinates?.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20 transition-colors"
                        >
                            Open Maps <ExternalLink size={10} />
                        </a>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                        <div className="md:col-span-2">
                            <label className="text-xs text-gray-500 mb-1.5 block">Location Name <span className="text-blood">*</span></label>
                            <input
                                type="text"
                                value={formData.locationName || ''}
                                onChange={e => handleChange('locationName', e.target.value)}
                                className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:border-blood outline-none"
                                placeholder="City, Country"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500 mb-1.5 block">Latitude</label>
                            <input
                                type="number"
                                step="any"
                                value={formData.coordinates?.latitude || 0}
                                onChange={e => handleCoordChange('latitude', e.target.value)}
                                className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-4 py-3 text-white font-mono text-sm focus:border-blood outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500 mb-1.5 block">Longitude</label>
                            <input
                                type="number"
                                step="any"
                                value={formData.coordinates?.longitude || 0}
                                onChange={e => handleCoordChange('longitude', e.target.value)}
                                className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-4 py-3 text-white font-mono text-sm focus:border-blood outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="space-y-6">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Summary <span className="text-blood">*</span></label>
                        <textarea
                            value={formData.summary || ''}
                            onChange={e => handleChange('summary', e.target.value)}
                            rows={4}
                            className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:border-blood focus:ring-1 focus:ring-blood outline-none resize-none leading-relaxed"
                            placeholder="Describe the event..."
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Fun Fact (Optional)</label>
                        <div className="relative">
                            <textarea
                                value={formData.funFact || ''}
                                onChange={e => handleChange('funFact', e.target.value)}
                                rows={2}
                                className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 pl-10 text-white text-sm focus:border-blood focus:ring-1 focus:ring-blood outline-none resize-none"
                                placeholder="Did you know?"
                            />
                            <div className="absolute left-3 top-3 text-yellow-500">
                                <span className="text-lg">💡</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* URLs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/[0.02] p-6 rounded-xl border border-white/5">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Source URL</label>
                        <input
                            type="url"
                            value={formData.sourceUrl || ''}
                            onChange={e => handleChange('sourceUrl', e.target.value)}
                            className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-4 py-3 text-blue-400 text-sm focus:border-blood outline-none"
                            placeholder="https://wikipedia.org/..."
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Image URL</label>
                        <input
                            type="url"
                            value={formData.imageUrl || ''}
                            onChange={e => handleChange('imageUrl', e.target.value)}
                            className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-4 py-3 text-blue-400 text-sm focus:border-blood outline-none"
                            placeholder="https://commons.wikimedia.org/..."
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-4 mt-8 pt-8 border-t border-white/10 sticky bottom-0 bg-[#0a0a0a] pb-4 z-10">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-6 py-3 border border-white/10 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="flex items-center gap-2 px-8 py-3 bg-blood text-white rounded-lg hover:bg-red-900 transition-all shadow-lg hover:shadow-blood/30 font-bold active:scale-95"
                    >
                        <Save size={18} /> Save Event
                    </button>
                </div>
            </form>
        </div>
    );
}
