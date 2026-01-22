import { useState, useEffect, useRef, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { getCategoryConfig } from '../config/categories';
import { Search, X } from 'lucide-react';

export const SearchBar = () => {
    const events = useStore(state => state.events);
    const selectEvent = useStore(state => state.selectEvent);
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Filter events based on query
    const results = useMemo(() => {
        if (!query.trim()) return [];
        const q = query.toLowerCase();
        return events.filter(e =>
            e.title.toLowerCase().includes(q) ||
            e.locationName.toLowerCase().includes(q) ||
            e.date.includes(q) ||
            e.category.toLowerCase().includes(q)
        ).slice(0, 8);
    }, [events, query]);

    // Reset selected index when results change
    useEffect(() => {
        setSelectedIndex(0);
    }, [results]);

    // Handle keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter' && results[selectedIndex]) {
            selectEvent(results[selectedIndex]);
            setQuery('');
            setIsOpen(false);
        } else if (e.key === 'Escape') {
            setIsOpen(false);
            inputRef.current?.blur();
        }
    };

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (event: typeof events[0]) => {
        selectEvent(event);
        setQuery('');
        setIsOpen(false);
    };

    return (
        <div ref={dropdownRef} style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
            {/* Input */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 16px',
                background: 'rgba(10, 10, 10, 0.8)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '10px',
                transition: 'all 0.2s'
            }}>
                <Search size={16} color="#666666" />
                <input
                    ref={inputRef}
                    type="text"
                    placeholder="Rechercher un lieu, date..."
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                    style={{
                        flex: 1,
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        color: '#e0e0e0',
                        fontSize: '13px',
                        fontFamily: 'inherit'
                    }}
                />
                {query && (
                    <button
                        onClick={() => { setQuery(''); setIsOpen(false); }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                    >
                        <X size={14} color="#666666" />
                    </button>
                )}
            </div>

            {/* Dropdown */}
            {isOpen && results.length > 0 && (
                <div style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: 0,
                    right: 0,
                    background: 'rgba(10, 10, 10, 0.95)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    zIndex: 100,
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)'
                }}>
                    {results.map((event, index) => {
                        const category = getCategoryConfig(event.category);
                        const Icon = category.icon;
                        const isSelected = index === selectedIndex;

                        return (
                            <div
                                key={event.id}
                                onClick={() => handleSelect(event)}
                                style={{
                                    padding: '12px 16px',
                                    cursor: 'pointer',
                                    background: isSelected ? 'rgba(74, 4, 4, 0.3)' : 'transparent',
                                    borderLeft: isSelected ? '3px solid #8b0000' : '3px solid transparent',
                                    transition: 'all 0.15s'
                                }}
                                onMouseEnter={() => setSelectedIndex(index)}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{
                                        width: '28px',
                                        height: '28px',
                                        borderRadius: '6px',
                                        background: category.bgColor,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <Icon size={14} color={category.color} />
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{
                                            color: '#e0e0e0',
                                            fontSize: '13px',
                                            fontFamily: '"Playfair Display", serif',
                                            margin: 0,
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}>
                                            {event.title}
                                        </p>
                                        <p style={{
                                            color: '#666666',
                                            fontSize: '10px',
                                            fontFamily: 'monospace',
                                            margin: '2px 0 0 0'
                                        }}>
                                            {event.locationName} • {event.date}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* No results */}
            {isOpen && query && results.length === 0 && (
                <div style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: 0,
                    right: 0,
                    padding: '16px',
                    background: 'rgba(10, 10, 10, 0.95)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '10px',
                    textAlign: 'center'
                }}>
                    <p style={{ color: '#666666', fontSize: '12px', margin: 0 }}>
                        Aucun résultat pour "{query}"
                    </p>
                </div>
            )}
        </div>
    );
};
