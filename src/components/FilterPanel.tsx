import { useState, useEffect } from 'react';
import { Globe, ChevronDown, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { REGIONS } from '../types';

export function FilterPanel() {
    const { regionFilter, setRegionFilter, searchQuery, setSearchQuery } = useStore();
    const [isExpanded, setIsExpanded] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const activeRegion = REGIONS.find(r => r.id === regionFilter);
    const hasActiveFilters = regionFilter !== 'all' || searchQuery.trim() !== '';

    return (
        <div
            style={{
                position: 'fixed',
                top: isMobile ? '60px' : '80px',
                right: isMobile ? '8px' : '24px',
                zIndex: 45,
                pointerEvents: 'auto'
            }}
        >
            {/* Toggle Button */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 16px',
                    backgroundColor: hasActiveFilters ? 'rgba(139, 0, 0, 0.9)' : 'rgba(20, 20, 20, 0.95)',
                    border: hasActiveFilters ? '1px solid #8b0000' : '1px solid #333',
                    borderRadius: '8px',
                    color: '#e0e0e0',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.2s'
                }}
            >
                <Globe size={16} />
                <span>{activeRegion?.label || 'Région'}</span>
                <ChevronDown
                    size={14}
                    style={{
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s'
                    }}
                />
            </button>

            {/* Dropdown Panel */}
            {isExpanded && (
                <div
                    style={{
                        position: 'absolute',
                        top: '100%',
                        right: 0,
                        marginTop: '8px',
                        backgroundColor: 'rgba(20, 20, 20, 0.98)',
                        border: '1px solid #333',
                        borderRadius: '12px',
                        padding: '12px',
                        minWidth: '200px',
                        backdropFilter: 'blur(12px)'
                    }}
                >
                    {/* Region Filter */}
                    <div style={{ marginBottom: '12px' }}>
                        <label style={{
                            fontSize: '0.75rem',
                            color: '#888',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                        }}>
                            Région géographique
                        </label>
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px',
                            marginTop: '8px'
                        }}>
                            {REGIONS.map(region => (
                                <button
                                    key={region.id}
                                    onClick={() => setRegionFilter(region.id)}
                                    style={{
                                        padding: '8px 12px',
                                        backgroundColor: regionFilter === region.id
                                            ? 'rgba(139, 0, 0, 0.3)'
                                            : 'transparent',
                                        border: regionFilter === region.id
                                            ? '1px solid rgba(139, 0, 0, 0.5)'
                                            : '1px solid transparent',
                                        borderRadius: '6px',
                                        color: regionFilter === region.id ? '#fff' : '#aaa',
                                        fontSize: '0.85rem',
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        transition: 'all 0.15s'
                                    }}
                                    onMouseEnter={(e) => {
                                        if (regionFilter !== region.id) {
                                            e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (regionFilter !== region.id) {
                                            e.currentTarget.style.backgroundColor = 'transparent';
                                        }
                                    }}
                                >
                                    {region.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Clear Filters */}
                    {hasActiveFilters && (
                        <button
                            onClick={() => {
                                setRegionFilter('all');
                                setSearchQuery('');
                            }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px',
                                width: '100%',
                                padding: '8px',
                                backgroundColor: 'rgba(139, 0, 0, 0.2)',
                                border: '1px solid rgba(139, 0, 0, 0.4)',
                                borderRadius: '6px',
                                color: '#ff6666',
                                fontSize: '0.8rem',
                                cursor: 'pointer'
                            }}
                        >
                            <X size={14} />
                            Réinitialiser filtres
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
