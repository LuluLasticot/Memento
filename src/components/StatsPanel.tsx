import { useState, useEffect, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { CATEGORIES, getCategoryConfig } from '../config/categories';
import { BarChart3, X, ChevronRight } from 'lucide-react';

export const StatsPanel = () => {
    const events = useStore(state => state.events);
    const activeCategories = useStore(state => state.activeCategories);
    const timelineRange = useStore(state => state.timelineRange);
    const [isOpen, setIsOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Filtered events
    const filteredEvents = useMemo(() => {
        return events.filter(e => {
            const year = new Date(e.date).getFullYear();
            return activeCategories.has(e.category) &&
                year >= timelineRange[0] &&
                year <= timelineRange[1];
        });
    }, [events, activeCategories, timelineRange]);

    // Stats by category
    const categoryStats = useMemo(() => {
        return CATEGORIES.map(cat => ({
            ...cat,
            count: filteredEvents.filter(e => e.category === cat.id).length,
            percentage: filteredEvents.length > 0
                ? (filteredEvents.filter(e => e.category === cat.id).length / filteredEvents.length * 100)
                : 0
        })).sort((a, b) => b.count - a.count);
    }, [filteredEvents]);

    // Stats by country prefix
    const countryStats = useMemo(() => {
        const countries: Record<string, { label: string; count: number }> = {
            'fr': { label: '🇫🇷 France', count: 0 },
            'be': { label: '🇧🇪 Belgique', count: 0 },
            'ch': { label: '🇨🇭 Suisse', count: 0 },
            'int': { label: '🌍 International', count: 0 },
            'cel': { label: '⭐ Célébrités', count: 0 }
        };
        filteredEvents.forEach(e => {
            const prefix = e.id.split('-')[0];
            if (countries[prefix]) countries[prefix].count++;
        });
        return Object.values(countries).filter(c => c.count > 0).sort((a, b) => b.count - a.count);
    }, [filteredEvents]);

    // Stats by century
    const centuryStats = useMemo(() => {
        const centuries: Record<string, number> = {};
        filteredEvents.forEach(e => {
            const year = new Date(e.date).getFullYear();
            const century = Math.ceil(year / 100);
            const label = century < 21 ? `${century}e` : 'XXIe';
            centuries[label] = (centuries[label] || 0) + 1;
        });
        return Object.entries(centuries)
            .map(([label, count]) => ({ label, count }))
            .sort((a, b) => a.label.localeCompare(b.label));
    }, [filteredEvents]);

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                style={{
                    position: 'fixed',
                    top: isMobile ? '60px' : '100px',
                    left: isMobile ? '12px' : '24px',
                    zIndex: 40,
                    width: isMobile ? '38px' : '44px',
                    height: isMobile ? '38px' : '44px',
                    borderRadius: isMobile ? '10px' : '12px',
                    background: 'rgba(10, 10, 10, 0.85)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#888888',
                    transition: 'all 0.2s'
                }}
            >
                <BarChart3 size={isMobile ? 16 : 18} />
            </button>
        );
    }

    return (
        <div style={{
            position: 'fixed',
            top: isMobile ? '60px' : '100px',
            left: isMobile ? '12px' : '24px',
            zIndex: 40,
            width: isMobile ? 'calc(100% - 24px)' : '280px',
            maxHeight: isMobile ? '60vh' : '70vh',
            overflowY: 'auto'
        }}>
            <div style={{
                background: 'rgba(10, 10, 10, 0.95)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '16px',
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)'
            }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <BarChart3 size={16} color="#4a0404" />
                        <span style={{
                            fontSize: '11px',
                            fontFamily: 'monospace',
                            color: '#e0e0e0',
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em'
                        }}>
                            Statistiques
                        </span>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#666',
                            cursor: 'pointer',
                            padding: '4px'
                        }}
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Total */}
                <div style={{
                    textAlign: 'center',
                    padding: '16px',
                    background: 'rgba(74, 4, 4, 0.2)',
                    borderRadius: '8px',
                    marginBottom: '16px'
                }}>
                    <div style={{
                        fontSize: '32px',
                        fontFamily: '"Playfair Display", serif',
                        color: '#e0e0e0'
                    }}>
                        {filteredEvents.length}
                    </div>
                    <div style={{
                        fontSize: '10px',
                        fontFamily: 'monospace',
                        color: '#888',
                        textTransform: 'uppercase'
                    }}>
                        Événements affichés
                    </div>
                </div>

                {/* Categories */}
                <div style={{ marginBottom: '16px' }}>
                    <div style={{
                        fontSize: '9px',
                        fontFamily: 'monospace',
                        color: '#666',
                        textTransform: 'uppercase',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                    }}>
                        <ChevronRight size={10} />
                        Par catégorie
                    </div>
                    {categoryStats.slice(0, 5).map(cat => {
                        const config = getCategoryConfig(cat.id);
                        const Icon = config.icon;
                        return (
                            <div key={cat.id} style={{ marginBottom: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Icon size={12} color={config.color} />
                                        <span style={{ fontSize: '10px', color: '#aaa' }}>{cat.label}</span>
                                    </div>
                                    <span style={{ fontSize: '10px', fontFamily: 'monospace', color: '#e0e0e0' }}>{cat.count}</span>
                                </div>
                                <div style={{
                                    height: '3px',
                                    background: 'rgba(255,255,255,0.05)',
                                    borderRadius: '2px',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{
                                        height: '100%',
                                        width: `${cat.percentage}%`,
                                        background: config.color,
                                        transition: 'width 0.3s'
                                    }} />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Countries */}
                <div style={{ marginBottom: '16px' }}>
                    <div style={{
                        fontSize: '9px',
                        fontFamily: 'monospace',
                        color: '#666',
                        textTransform: 'uppercase',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                    }}>
                        <ChevronRight size={10} />
                        Par région
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {countryStats.map(country => (
                            <div
                                key={country.label}
                                style={{
                                    padding: '4px 8px',
                                    background: 'rgba(255,255,255,0.05)',
                                    borderRadius: '4px',
                                    fontSize: '10px',
                                    color: '#aaa'
                                }}
                            >
                                {country.label} <span style={{ color: '#e0e0e0', fontFamily: 'monospace' }}>{country.count}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Centuries */}
                <div>
                    <div style={{
                        fontSize: '9px',
                        fontFamily: 'monospace',
                        color: '#666',
                        textTransform: 'uppercase',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                    }}>
                        <ChevronRight size={10} />
                        Par siècle
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {centuryStats.map(century => (
                            <div
                                key={century.label}
                                style={{
                                    padding: '4px 8px',
                                    background: 'rgba(74, 4, 4, 0.2)',
                                    border: '1px solid rgba(74, 4, 4, 0.3)',
                                    borderRadius: '4px',
                                    fontSize: '10px',
                                    fontFamily: 'monospace',
                                    color: '#e0e0e0'
                                }}
                            >
                                {century.label} <span style={{ color: '#888' }}>({century.count})</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
