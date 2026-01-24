import { useEffect, useState, useCallback, useMemo } from 'react';
import { DeathMap } from '../components/DeathMap';
import { Interface } from '../components/Interface';
import { CategoryNav } from '../components/CategoryNav';
import { SearchBar } from '../components/SearchBar';
import { ControlButtons } from '../components/ControlButtons';
import { Timeline } from '../components/Timeline';
import { StatsPanel } from '../components/StatsPanel';
import { Onboarding } from '../components/Onboarding';
import { FilterPanel } from '../components/FilterPanel';
import { SuggestionForm } from '../components/SuggestionForm';
import { useStore } from '../store/useStore';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { Search, Plus } from 'lucide-react';
import gsap from 'gsap';

export function MapPage() {
    const isIntroComplete = useStore(state => state.isIntroComplete);
    const setIntroComplete = useStore(state => state.setIntroComplete);
    const events = useStore(state => state.events);
    const activeCategories = useStore(state => state.activeCategories);
    const [isMobile, setIsMobile] = useState(false);
    const [showMobileSearch, setShowMobileSearch] = useState(false);
    const [showSuggestionForm, setShowSuggestionForm] = useState(false);

    // Keyboard shortcuts
    useKeyboardShortcuts();

    const fetchEvents = useStore(state => state.fetchEvents);
    const loading = useStore(state => state.loading);

    // Fetch events on mount
    useEffect(() => {
        fetchEvents();
    }, []);

    // Parse URL for event ID on load
    useEffect(() => {
        if (loading || events.length === 0) return;

        const params = new URLSearchParams(window.location.search);
        const eventId = params.get('event');
        if (eventId) {
            const event = events.find(e => e.id === eventId);
            if (event) {
                useStore.getState().selectEvent(event);
                useStore.getState().setIntroComplete(true);
            }
        }
    }, [events, loading]);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const timelineRange = useStore(state => state.timelineRange);

    const filteredCount = useMemo(() => {
        return events.filter(e => {
            const year = new Date(e.date).getFullYear();
            return activeCategories.has(e.category) &&
                year >= timelineRange[0] &&
                year <= timelineRange[1];
        }).length;
    }, [events, activeCategories, timelineRange]);

    const [introPhase, setIntroPhase] = useState<'quote' | 'title' | 'loading' | 'complete'>('quote');
    const [displayText, setDisplayText] = useState("");
    const [showCursor, setShowCursor] = useState(true);

    const quote = "Ceux qui ne peuvent se souvenir du passé sont condamnés à le répéter.";
    const author = "— George Santayana";

    const typeText = useCallback((text: string, onComplete: () => void) => {
        let i = 0;
        const interval = setInterval(() => {
            setDisplayText(text.slice(0, i + 1));
            i++;
            if (i >= text.length) {
                clearInterval(interval);
                setTimeout(onComplete, 800);
            }
        }, 35);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const cursorInterval = setInterval(() => {
            setShowCursor(prev => !prev);
        }, 530);
        return () => clearInterval(cursorInterval);
    }, []);

    useEffect(() => {
        if (introPhase === 'quote') {
            const cleanup = typeText(quote, () => {
                setIntroPhase('title');
                setDisplayText("");
            });
            return cleanup;
        } else if (introPhase === 'title') {
            setTimeout(() => setIntroPhase('loading'), 1500);
        } else if (introPhase === 'loading') {
            setTimeout(() => {
                gsap.to(".intro-overlay", {
                    opacity: 0,
                    duration: 1.5,
                    ease: "power3.inOut",
                    onComplete: () => {
                        setIntroPhase('complete');
                        setIntroComplete(true);
                    }
                });
            }, 1200);
        }
    }, [introPhase, typeText, setIntroComplete]);

    return (
        <div className="relative w-full h-screen overflow-hidden bg-void">
            {/* Intro Overlay */}
            {!isIntroComplete && (
                <div
                    className="intro-overlay"
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 50,
                        backgroundColor: '#050505',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100vw',
                        height: '100vh'
                    }}
                >
                    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                        <div style={{ position: 'absolute', top: '25%', left: 0, width: '100%', height: '1px', background: 'linear-gradient(to right, transparent, rgba(74,4,4,0.2), transparent)' }} />
                        <div style={{ position: 'absolute', bottom: '25%', left: 0, width: '100%', height: '1px', background: 'linear-gradient(to right, transparent, rgba(74,4,4,0.2), transparent)' }} />
                    </div>

                    <div style={{ textAlign: 'center', maxWidth: '48rem', padding: '0 1.5rem', position: 'relative' }}>
                        {introPhase === 'quote' && (
                            <p style={{
                                fontSize: isMobile ? '1rem' : 'clamp(1.25rem, 3vw, 1.875rem)',
                                fontFamily: '"Playfair Display", Georgia, serif',
                                color: 'rgba(224, 224, 224, 0.9)',
                                lineHeight: 1.6,
                                letterSpacing: '0.025em',
                                fontStyle: 'italic'
                            }}>
                                "{displayText}
                                <span style={{ marginLeft: '4px', color: '#4a0404', opacity: showCursor ? 1 : 0 }}>|</span>"
                            </p>
                        )}

                        {introPhase === 'title' && (
                            <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
                                <p style={{ fontSize: '12px', color: '#888888', fontWeight: 300, letterSpacing: '0.2em' }}>{author}</p>
                                <div style={{ width: '64px', height: '1px', background: '#4a0404', margin: '24px auto' }} />
                            </div>
                        )}

                        {introPhase === 'loading' && (
                            <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
                                <h1 style={{
                                    fontSize: isMobile ? '2.5rem' : 'clamp(3rem, 8vw, 4.5rem)',
                                    fontFamily: '"Playfair Display", Georgia, serif',
                                    letterSpacing: '-0.02em',
                                    color: '#e0e0e0'
                                }}>
                                    MEMENTO
                                </h1>
                                <p style={{
                                    fontSize: isMobile ? '10px' : '12px',
                                    color: 'rgba(136, 136, 136, 0.6)',
                                    fontFamily: 'monospace',
                                    letterSpacing: '0.2em',
                                    textTransform: 'uppercase',
                                    marginTop: '8px'
                                }}>
                                    Archives de l'Histoire Sombre
                                </p>
                                <div style={{
                                    width: isMobile ? '140px' : '192px',
                                    height: '2px',
                                    background: '#1a1a1a',
                                    margin: '32px auto 0',
                                    borderRadius: '2px',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{
                                        height: '100%',
                                        width: '100%',
                                        background: 'linear-gradient(90deg, #4a0404, #8b0000)',
                                        animation: 'pulse 1s infinite'
                                    }} />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Corner Accents - Hidden on mobile */}
                    {!isMobile && (
                        <>
                            <div style={{ position: 'absolute', top: '32px', left: '32px', width: '48px', height: '48px', borderLeft: '1px solid rgba(74,4,4,0.3)', borderTop: '1px solid rgba(74,4,4,0.3)' }} />
                            <div style={{ position: 'absolute', top: '32px', right: '32px', width: '48px', height: '48px', borderRight: '1px solid rgba(74,4,4,0.3)', borderTop: '1px solid rgba(74,4,4,0.3)' }} />
                            <div style={{ position: 'absolute', bottom: '32px', left: '32px', width: '48px', height: '48px', borderLeft: '1px solid rgba(74,4,4,0.3)', borderBottom: '1px solid rgba(74,4,4,0.3)' }} />
                            <div style={{ position: 'absolute', bottom: '32px', right: '32px', width: '48px', height: '48px', borderRight: '1px solid rgba(74,4,4,0.3)', borderBottom: '1px solid rgba(74,4,4,0.3)' }} />
                        </>
                    )}
                </div>
            )}

            {/* Main App */}
            <div className={`h-full transition-opacity duration-1000 ${isIntroComplete ? 'opacity-100' : 'opacity-0'}`}>
                <DeathMap />
                <Interface />
                <CategoryNav />
                <ControlButtons />
                <Timeline />
                <StatsPanel />
                <Onboarding />
                <FilterPanel />
                <SuggestionForm isOpen={showSuggestionForm} onClose={() => setShowSuggestionForm(false)} />

                {/* Suggest Button */}
                <button
                    onClick={() => setShowSuggestionForm(true)}
                    style={{
                        position: 'fixed',
                        bottom: isMobile ? '140px' : '100px',
                        left: isMobile ? '16px' : '24px',
                        zIndex: 45,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 16px',
                        backgroundColor: 'rgba(139, 0, 0, 0.9)',
                        border: '1px solid rgba(139, 0, 0, 0.5)',
                        borderRadius: '8px',
                        color: '#e0e0e0',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        backdropFilter: 'blur(8px)'
                    }}
                >
                    <Plus size={16} />
                    {!isMobile && 'Suggérer'}
                </button>

                {/* Header */}
                <header style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    zIndex: 40,
                    pointerEvents: 'none',
                    padding: isMobile ? '12px 16px' : '24px 32px'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: isMobile ? '12px' : '24px'
                    }}>
                        {/* Logo */}
                        <div style={{ pointerEvents: 'auto' }}>
                            <h1 style={{
                                fontSize: isMobile ? '1.25rem' : 'clamp(1.5rem, 3vw, 1.875rem)',
                                fontFamily: '"Playfair Display", Georgia, serif',
                                color: '#e0e0e0',
                                letterSpacing: '-0.02em',
                                margin: 0
                            }}>
                                MEMENTO
                            </h1>
                            {!isMobile && (
                                <p style={{
                                    fontSize: '10px',
                                    color: 'rgba(136, 136, 136, 0.5)',
                                    fontFamily: 'monospace',
                                    letterSpacing: '0.15em',
                                    textTransform: 'uppercase',
                                    marginTop: '4px'
                                }}>
                                    Archives de l'Histoire Sombre
                                </p>
                            )}
                        </div>

                        {/* Search Bar - Desktop */}
                        {!isMobile && (
                            <div style={{ pointerEvents: 'auto', flex: 1, maxWidth: '320px' }}>
                                <SearchBar />
                            </div>
                        )}

                        {/* Mobile Search Button & Stats */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {isMobile && (
                                <button
                                    onClick={() => setShowMobileSearch(!showMobileSearch)}
                                    style={{
                                        pointerEvents: 'auto',
                                        width: '36px',
                                        height: '36px',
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
                                    <Search size={16} />
                                </button>
                            )}

                            {/* Stats Badge */}
                            <div style={{
                                pointerEvents: 'auto',
                                padding: isMobile ? '6px 12px' : '8px 16px',
                                background: 'rgba(10, 10, 10, 0.85)',
                                backdropFilter: 'blur(12px)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '20px'
                            }}>
                                <p style={{
                                    fontSize: isMobile ? '9px' : '10px',
                                    color: '#888888',
                                    fontFamily: 'monospace',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    margin: 0
                                }}>
                                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#4a0404' }} />
                                    <span style={{ color: '#e0e0e0' }}>{filteredCount}</span>
                                    {!isMobile && ' lieux'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Search Dropdown */}
                    {isMobile && showMobileSearch && (
                        <div style={{
                            marginTop: '12px',
                            pointerEvents: 'auto',
                            animation: 'fadeIn 0.2s ease-out'
                        }}>
                            <SearchBar />
                        </div>
                    )}
                </header>

                {/* Vignette */}
                <div className="vignette" style={{
                    position: 'fixed',
                    inset: 0,
                    pointerEvents: 'none',
                    zIndex: 20,
                    background: 'radial-gradient(ellipse at center, transparent 0%, transparent 40%, rgba(5,5,5,0.4) 70%, rgba(5,5,5,0.95) 100%)'
                }} />

                {/* Film Grain */}
                <div className="film-grain" />
            </div>

            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
}
