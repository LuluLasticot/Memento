import { useState, useMemo } from 'react';
import type { DarkEvent } from '../../types';
import { CATEGORIES } from '../../config/categories';
import { Edit2, Trash2, Search, Plus } from 'lucide-react';

interface EventListProps {
    events: DarkEvent[];
    onEdit: (event: DarkEvent) => void;
    onDelete: (eventId: string) => void;
    onCreate: () => void;
}

export function EventList({ events, onEdit, onDelete, onCreate }: EventListProps) {
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');

    const filteredEvents = useMemo(() => {
        return events.filter(e => {
            const matchesSearch =
                e.title.toLowerCase().includes(search.toLowerCase()) ||
                e.locationName.toLowerCase().includes(search.toLowerCase());
            const matchesCategory = categoryFilter === 'all' || e.category === categoryFilter;
            return matchesSearch && matchesCategory;
        });
    }, [events, search, categoryFilter]);

    // Group by category for coloring
    const getCategoryColor = (id: string) => CATEGORIES.find(c => c.id === id)?.color || '#888';

    return (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-8 shadow-2xl overflow-hidden backdrop-blur-sm">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <h2 className="text-2xl font-serif text-white flex items-center gap-3">
                    <span className="w-2 h-8 bg-blood rounded-full shadow-[0_0_10px_var(--color-blood)]"></span>
                    Events Database
                    <span className="text-sm font-mono text-gray-500 bg-white/5 px-2 py-1 rounded ml-2 border border-white/5">
                        {filteredEvents.length} items
                    </span>
                </h2>
                <button
                    onClick={onCreate}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blood hover:bg-red-900 text-white font-medium rounded-lg transition-all shadow-lg hover:shadow-blood/20 active:scale-95"
                >
                    <Plus size={18} /> New Event
                </button>
            </div>

            <div className="flex flex-col md:flex-row gap-4 mb-8 p-1 bg-white/5 rounded-xl border border-white/5">
                <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-blood transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search by title, city..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full bg-transparent border-none text-white pl-12 pr-4 py-3 placeholder-gray-600 focus:outline-none focus:ring-0 rounded-lg text-sm font-medium"
                    />
                </div>
                <div className="w-px bg-white/10 hidden md:block"></div>
                <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="bg-transparent border-none text-gray-300 px-4 py-3 focus:outline-none focus:ring-0 cursor-pointer hover:text-white transition-colors text-sm font-medium min-w-[200px]"
                >
                    <option value="all" className="bg-void text-gray-300">All Categories</option>
                    {CATEGORIES.map(c => (
                        <option key={c.id} value={c.id} className="bg-void text-gray-300">{c.label}</option>
                    ))}
                </select>
            </div>

            <div className="overflow-x-auto rounded-lg border border-white/5">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white/5 text-gray-400 text-xs uppercase tracking-wider font-semibold border-b border-white/5">
                            <th className="py-4 pl-6">Title</th>
                            <th className="py-4 px-4 w-32">Date</th>
                            <th className="py-4 px-4">Location</th>
                            <th className="py-4 px-4">Category</th>
                            <th className="py-4 pr-6 text-right w-24">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm">
                        {filteredEvents.map(event => (
                            <tr key={event.id} className="group hover:bg-white/[0.02] transition-colors">
                                <td className="py-4 pl-6 font-medium text-white group-hover:text-blood transition-colors">
                                    {event.title}
                                </td>
                                <td className="py-4 px-4 text-gray-500 font-mono text-xs">
                                    {event.date}
                                </td>
                                <td className="py-4 px-4 text-gray-400">
                                    <span className="truncate block max-w-[180px]" title={event.locationName}>
                                        {event.locationName}
                                    </span>
                                </td>
                                <td className="py-4 px-4">
                                    <span
                                        className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border shadow-sm"
                                        style={{
                                            borderColor: `${getCategoryColor(event.category)}30`,
                                            backgroundColor: `${getCategoryColor(event.category)}15`,
                                            color: getCategoryColor(event.category)
                                        }}
                                    >
                                        <span className="w-1.5 h-1.5 rounded-full mr-2" style={{ backgroundColor: getCategoryColor(event.category) }}></span>
                                        {CATEGORIES.find(c => c.id === event.category)?.label}
                                    </span>
                                </td>
                                <td className="py-4 pr-6 text-right">
                                    <div className="flex justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => onEdit(event)}
                                            className="p-2 hover:bg-blue-500/20 rounded-md text-gray-400 hover:text-blue-400 transition-colors"
                                            title="Edit"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            onClick={() => onDelete(event.id)}
                                            className="p-2 hover:bg-red-500/20 rounded-md text-gray-400 hover:text-red-500 transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredEvents.length === 0 && (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-600">
                            <Search size={32} />
                        </div>
                        <h3 className="text-lg font-medium text-gray-300">No events found</h3>
                        <p className="text-gray-500 mt-1">Try adjusting your search or filters.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
