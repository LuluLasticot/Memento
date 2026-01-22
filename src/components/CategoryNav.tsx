import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { CATEGORIES } from '../config/categories';
import { Filter } from 'lucide-react';

export const CategoryNav = () => {
    const events = useStore(state => state.events);
    const activeCategories = useStore(state => state.activeCategories);
    const toggleCategory = useStore(state => state.toggleCategory);
    const setAllCategories = useStore(state => state.setAllCategories);

    // Memoize filtered count
    const filteredCount = useMemo(() => {
        return events.filter(e => activeCategories.has(e.category)).length;
    }, [events, activeCategories]);

    const allActive = activeCategories.size === CATEGORIES.length;
    const noneActive = activeCategories.size === 0;

    return (
        <div
            style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 40,
                padding: '16px',
                pointerEvents: 'none'
            }}
        >
            <div
                style={{
                    maxWidth: '1200px',
                    margin: '0 auto',
                    background: 'linear-gradient(135deg, rgba(10, 10, 10, 0.9) 0%, rgba(5, 5, 5, 0.95) 100%)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '16px',
                    padding: '12px 16px',
                    pointerEvents: 'auto',
                    boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.5)'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    {/* Filter Icon & Count */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        paddingRight: '12px',
                        borderRight: '1px solid rgba(255, 255, 255, 0.1)'
                    }}>
                        <Filter size={16} color="#888888" />
                        <span style={{
                            fontSize: '12px',
                            fontFamily: 'monospace',
                            color: '#888888'
                        }}>
                            <span style={{ color: '#e0e0e0' }}>{filteredCount}</span>/{events.length}
                        </span>
                    </div>

                    {/* All Button */}
                    <button
                        onClick={() => setAllCategories(!allActive)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '8px 14px',
                            borderRadius: '8px',
                            border: allActive ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid rgba(255, 255, 255, 0.1)',
                            background: allActive ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            fontSize: '11px',
                            fontFamily: 'monospace',
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em',
                            color: allActive ? '#e0e0e0' : '#666666'
                        }}
                    >
                        ALL
                    </button>

                    {/* Category Buttons */}
                    {CATEGORIES.map((category) => {
                        const isActive = activeCategories.has(category.id);
                        const Icon = category.icon;

                        return (
                            <button
                                key={category.id}
                                onClick={() => toggleCategory(category.id)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '8px 12px',
                                    borderRadius: '8px',
                                    border: isActive ? `1px solid ${category.color}40` : '1px solid rgba(255, 255, 255, 0.05)',
                                    background: isActive ? category.bgColor : 'transparent',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    fontSize: '11px',
                                    fontFamily: 'monospace',
                                    color: isActive ? category.color : '#555555',
                                    opacity: noneActive ? 0.5 : 1
                                }}
                            >
                                <Icon size={14} />
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
