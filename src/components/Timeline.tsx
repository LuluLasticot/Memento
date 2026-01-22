import { useState, useEffect, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { Calendar } from 'lucide-react';

export const Timeline = () => {
    const events = useStore(state => state.events);
    const activeCategories = useStore(state => state.activeCategories);
    const timelineRange = useStore(state => state.timelineRange);
    const setTimelineRange = useStore(state => state.setTimelineRange);
    const [isMobile, setIsMobile] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);

    const isNavExpanded = useStore(state => state.isNavExpanded);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Get min/max years from events
    const { minYear, maxYear } = useMemo(() => {
        const years = events.map(e => new Date(e.date).getFullYear());
        return {
            minYear: Math.min(...years),
            maxYear: Math.max(...years)
        };
    }, [events]);

    // Count events in current range
    const eventsInRange = useMemo(() => {
        return events.filter(e => {
            const year = new Date(e.date).getFullYear();
            return activeCategories.has(e.category) &&
                year >= timelineRange[0] &&
                year <= timelineRange[1];
        }).length;
    }, [events, activeCategories, timelineRange]);

    // Handle range change
    const handleMinChange = (value: number) => {
        setTimelineRange([Math.min(value, timelineRange[1]), timelineRange[1]]);
    };

    const handleMaxChange = (value: number) => {
        setTimelineRange([timelineRange[0], Math.max(value, timelineRange[0])]);
    };

    // Notable periods for quick selection
    const periods = [
        { label: 'Tout', range: [minYear, maxYear] as [number, number] },
        { label: 'Moyen Âge', range: [1000, 1500] as [number, number] },
        { label: 'Renaissance', range: [1500, 1700] as [number, number] },
        { label: 'XVIIIe', range: [1700, 1800] as [number, number] },
        { label: 'XIXe', range: [1800, 1900] as [number, number] },
        { label: 'XXe', range: [1900, 2000] as [number, number] },
        { label: 'Récent', range: [2000, maxYear] as [number, number] }
    ];

    // Calculate dynamic bottom position
    const bottomPosition = isNavExpanded ? '180px' : '80px';

    if (isMobile && !isExpanded) {
        return (
            <div style={{
                position: 'fixed',
                left: '12px',
                bottom: bottomPosition,
                zIndex: 40,
                transition: 'bottom 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }}>
                <button
                    onClick={() => setIsExpanded(true)}
                    style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: 'rgba(10, 10, 10, 0.85)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#888888'
                    }}
                >
                    <Calendar size={16} />
                </button>
            </div>
        );
    }

    // Expanded view on mobile also needs to move up or stay put?
    // The expanded view is "fixed" but usually covers more space.
    // If it's expanded, it takes its own space.
    // But wait, the user said "remonter" (move up) the icons.
    // The expanded timeline panel itself might need adjustment if overlapping.
    // But currently on mobile, the expanded timeline is positioned at bottom: 80px.
    // If Nav is expanded, this should also move up.

    return (
        <div style={{
            position: 'fixed',
            left: isMobile ? '12px' : '24px',
            bottom: isMobile ? bottomPosition : 'auto',
            top: isMobile ? 'auto' : '50%',
            transform: isMobile ? 'none' : 'translateY(-50%)',
            zIndex: 40,
            width: isMobile ? 'calc(100% - 70px)' : '220px',
            transition: 'bottom 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}>
            <div style={{
                background: 'rgba(10, 10, 10, 0.9)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: isMobile ? '12px' : '16px',
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)'
            }}>
                {/* Header */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '12px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Calendar size={14} color="#888888" />
                        <span style={{
                            fontSize: '10px',
                            fontFamily: 'monospace',
                            color: '#888888',
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em'
                        }}>
                            Période
                        </span>
                    </div>
                    {isMobile && (
                        <button
                            onClick={() => setIsExpanded(false)}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: '#666',
                                fontSize: '18px',
                                cursor: 'pointer',
                                padding: '0 4px'
                            }}
                        >
                            ×
                        </button>
                    )}
                </div>

                {/* Year Display */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    marginBottom: '12px'
                }}>
                    <span style={{
                        fontSize: '18px',
                        fontFamily: '"Playfair Display", serif',
                        color: '#e0e0e0'
                    }}>
                        {timelineRange[0]}
                    </span>
                    <span style={{ color: '#4a0404' }}>—</span>
                    <span style={{
                        fontSize: '18px',
                        fontFamily: '"Playfair Display", serif',
                        color: '#e0e0e0'
                    }}>
                        {timelineRange[1]}
                    </span>
                </div>

                {/* Event Count */}
                <div style={{
                    textAlign: 'center',
                    marginBottom: '12px',
                    fontSize: '10px',
                    fontFamily: 'monospace',
                    color: '#666'
                }}>
                    <span style={{ color: '#e0e0e0' }}>{eventsInRange}</span> événements
                </div>

                {/* Range Sliders */}
                <div style={{ marginBottom: '12px' }}>
                    <input
                        type="range"
                        min={minYear}
                        max={maxYear}
                        value={timelineRange[0]}
                        onChange={(e) => handleMinChange(parseInt(e.target.value))}
                        style={{
                            width: '100%',
                            accentColor: '#4a0404',
                            background: 'transparent',
                            cursor: 'pointer'
                        }}
                    />
                    <input
                        type="range"
                        min={minYear}
                        max={maxYear}
                        value={timelineRange[1]}
                        onChange={(e) => handleMaxChange(parseInt(e.target.value))}
                        style={{
                            width: '100%',
                            accentColor: '#8b0000',
                            background: 'transparent',
                            cursor: 'pointer',
                            marginTop: '-8px'
                        }}
                    />
                </div>

                {/* Quick Period Buttons */}
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '4px'
                }}>
                    {periods.map((period) => {
                        const isActive = timelineRange[0] === period.range[0] &&
                            timelineRange[1] === period.range[1];
                        return (
                            <button
                                key={period.label}
                                onClick={() => setTimelineRange(period.range)}
                                style={{
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                    fontSize: '9px',
                                    fontFamily: 'monospace',
                                    border: isActive ? '1px solid #4a0404' : '1px solid rgba(255,255,255,0.1)',
                                    background: isActive ? 'rgba(74, 4, 4, 0.3)' : 'transparent',
                                    color: isActive ? '#e0e0e0' : '#666',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {period.label}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
