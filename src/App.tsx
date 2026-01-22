import { useEffect, useState, useCallback, useMemo } from 'react';
import { DeathMap } from './components/DeathMap';
import { Interface } from './components/Interface';
import { CategoryNav } from './components/CategoryNav';
import { SearchBar } from './components/SearchBar';
import { ControlButtons } from './components/ControlButtons';
import { useStore } from './store/useStore';
import gsap from 'gsap';

function App() {
  const isIntroComplete = useStore(state => state.isIntroComplete);
  const setIntroComplete = useStore(state => state.setIntroComplete);
  const events = useStore(state => state.events);
  const activeCategories = useStore(state => state.activeCategories);

  const filteredCount = useMemo(() => {
    return events.filter(e => activeCategories.has(e.category)).length;
  }, [events, activeCategories]);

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

          <div style={{ textAlign: 'center', maxWidth: '48rem', padding: '0 2rem', position: 'relative' }}>
            {introPhase === 'quote' && (
              <p style={{
                fontSize: 'clamp(1.25rem, 3vw, 1.875rem)',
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
                <p style={{ fontSize: '14px', color: '#888888', fontWeight: 300, letterSpacing: '0.2em' }}>{author}</p>
                <div style={{ width: '64px', height: '1px', background: '#4a0404', margin: '32px auto' }} />
              </div>
            )}

            {introPhase === 'loading' && (
              <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
                <h1 style={{
                  fontSize: 'clamp(3rem, 8vw, 4.5rem)',
                  fontFamily: '"Playfair Display", Georgia, serif',
                  letterSpacing: '-0.02em',
                  color: '#e0e0e0'
                }}>
                  MEMENTO
                </h1>
                <p style={{
                  fontSize: '12px',
                  color: 'rgba(136, 136, 136, 0.6)',
                  fontFamily: 'monospace',
                  letterSpacing: '0.3em',
                  textTransform: 'uppercase',
                  marginTop: '8px'
                }}>
                  Archives de l'Histoire Sombre
                </p>
                <div style={{
                  width: '192px',
                  height: '2px',
                  background: '#1a1a1a',
                  margin: '48px auto 0',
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

          {/* Corner Accents */}
          <div style={{ position: 'absolute', top: '32px', left: '32px', width: '48px', height: '48px', borderLeft: '1px solid rgba(74,4,4,0.3)', borderTop: '1px solid rgba(74,4,4,0.3)' }} />
          <div style={{ position: 'absolute', top: '32px', right: '32px', width: '48px', height: '48px', borderRight: '1px solid rgba(74,4,4,0.3)', borderTop: '1px solid rgba(74,4,4,0.3)' }} />
          <div style={{ position: 'absolute', bottom: '32px', left: '32px', width: '48px', height: '48px', borderLeft: '1px solid rgba(74,4,4,0.3)', borderBottom: '1px solid rgba(74,4,4,0.3)' }} />
          <div style={{ position: 'absolute', bottom: '32px', right: '32px', width: '48px', height: '48px', borderRight: '1px solid rgba(74,4,4,0.3)', borderBottom: '1px solid rgba(74,4,4,0.3)' }} />
        </div>
      )}

      {/* Main App */}
      <div className={`h-full transition-opacity duration-1000 ${isIntroComplete ? 'opacity-100' : 'opacity-0'}`}>
        <DeathMap />
        <Interface />
        <CategoryNav />
        <ControlButtons />

        {/* Header */}
        <header style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          pointerEvents: 'none',
          padding: '24px 32px'
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '24px' }}>
            {/* Logo */}
            <div style={{ pointerEvents: 'auto' }}>
              <h1 style={{
                fontSize: 'clamp(1.5rem, 3vw, 1.875rem)',
                fontFamily: '"Playfair Display", Georgia, serif',
                color: '#e0e0e0',
                letterSpacing: '-0.02em',
                margin: 0
              }}>
                MEMENTO
              </h1>
              <p style={{
                fontSize: '10px',
                color: 'rgba(136, 136, 136, 0.5)',
                fontFamily: 'monospace',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                marginTop: '4px'
              }}>
                Archives de l'Histoire Sombre
              </p>
            </div>

            {/* Search Bar */}
            <div style={{ pointerEvents: 'auto', flex: 1, maxWidth: '320px' }}>
              <SearchBar />
            </div>

            {/* Stats Badge */}
            <div style={{
              pointerEvents: 'auto',
              padding: '8px 16px',
              background: 'rgba(10, 10, 10, 0.8)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '20px'
            }}>
              <p style={{
                fontSize: '10px',
                color: '#888888',
                fontFamily: 'monospace',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                margin: 0
              }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4a0404', animation: 'pulse 2s infinite' }} />
                <span style={{ color: '#e0e0e0' }}>{filteredCount}</span> lieux sombres
              </p>
            </div>
          </div>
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

export default App;
