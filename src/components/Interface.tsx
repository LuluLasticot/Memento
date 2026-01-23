import { useRef, useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { getCategoryConfig } from '../config/categories';
import { X, Calendar, MapPin, ExternalLink, Clock, Share2 } from 'lucide-react';
import gsap from 'gsap';

export const Interface = () => {
    const selectedEvent = useStore(state => state.selectedEvent);
    const resetMapView = useStore(state => state.resetMapView);
    const cardRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 640);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const category = selectedEvent ? getCategoryConfig(selectedEvent.category) : null;
    const CategoryIcon = category?.icon;

    const getTimeSince = (dateStr: string) => {
        const eventDate = new Date(dateStr);
        const now = new Date();
        const years = Math.floor((now.getTime() - eventDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
        return years;
    };

    useEffect(() => {
        setImageLoaded(false);
    }, [selectedEvent?.id]);

    useEffect(() => {
        if (selectedEvent && cardRef.current && overlayRef.current) {
            gsap.set(overlayRef.current, { opacity: 0 });
            gsap.set(cardRef.current, { opacity: 0, y: isMobile ? 50 : 0, x: isMobile ? 0 : 80 });
            gsap.to(overlayRef.current, { opacity: 1, duration: 0.3, ease: "power2.out" });
            gsap.to(cardRef.current, { opacity: 1, x: 0, y: 0, duration: 0.5, ease: "power3.out", delay: 0.1 });
        }
    }, [selectedEvent, isMobile]);

    const handleClose = () => {
        if (cardRef.current && overlayRef.current) {
            gsap.to(cardRef.current, {
                opacity: 0,
                y: isMobile ? 50 : 0,
                x: isMobile ? 0 : 40,
                duration: 0.3,
                ease: "power2.in"
            });
            gsap.to(overlayRef.current, { opacity: 0, duration: 0.3, delay: 0.1, onComplete: () => resetMapView() });
        } else {
            resetMapView();
        }
    };

    if (!selectedEvent || !category) return null;

    const yearsSince = getTimeSince(selectedEvent.date);

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: isMobile ? 'flex-end' : 'center',
            justifyContent: isMobile ? 'center' : 'flex-end',
            pointerEvents: 'none'
        }}>
            <div
                ref={overlayRef}
                onClick={handleClose}
                style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(5, 5, 5, 0.6)',
                    backdropFilter: 'blur(4px)',
                    pointerEvents: 'auto',
                    opacity: 0
                }}
            />

            <div
                ref={cardRef}
                style={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: isMobile ? '100%' : '480px',
                    maxHeight: isMobile ? '85vh' : '90vh',
                    margin: isMobile ? 0 : '16px',
                    pointerEvents: 'auto',
                    opacity: 0,
                    overflowY: 'auto',
                    borderRadius: isMobile ? '16px 16px 0 0' : '12px'
                }}
            >
                <div style={{
                    background: 'linear-gradient(135deg, rgba(10, 10, 10, 0.98) 0%, rgba(5, 5, 5, 0.99) 100%)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: isMobile ? '16px 16px 0 0' : '12px',
                    overflow: 'hidden',
                    boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.5)'
                }}>
                    {/* Close Button - Mobile floating */}
                    {isMobile && (
                        <button
                            onClick={handleClose}
                            style={{
                                position: 'absolute',
                                top: '12px',
                                right: '12px',
                                zIndex: 10,
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                background: 'rgba(0, 0, 0, 0.6)',
                                backdropFilter: 'blur(8px)',
                                border: '1px solid rgba(255, 255, 255, 0.2)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            <X size={18} color="#ffffff" />
                        </button>
                    )}

                    {/* Image Header */}
                    {selectedEvent.imageUrl && (
                        <div style={{
                            position: 'relative',
                            width: '100%',
                            height: isMobile ? '160px' : '200px',
                            overflow: 'hidden'
                        }}>
                            <img
                                src={selectedEvent.imageUrl}
                                alt={selectedEvent.title}
                                onLoad={() => setImageLoaded(true)}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    opacity: imageLoaded ? 1 : 0,
                                    transition: 'opacity 0.3s'
                                }}
                            />
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                background: 'linear-gradient(to top, rgba(5,5,5,1) 0%, rgba(5,5,5,0.5) 50%, transparent 100%)'
                            }} />
                            <div style={{
                                position: 'absolute',
                                top: '12px',
                                left: '12px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '5px 10px',
                                background: 'rgba(0,0,0,0.6)',
                                backdropFilter: 'blur(8px)',
                                borderRadius: '6px',
                                border: `1px solid ${category.color}40`
                            }}>
                                {CategoryIcon && <CategoryIcon size={11} color={category.color} />}
                                <span style={{
                                    fontSize: '9px',
                                    fontFamily: 'monospace',
                                    color: category.color,
                                    textTransform: 'uppercase'
                                }}>
                                    {category.label}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Header Accent (no image) */}
                    {!selectedEvent.imageUrl && (
                        <div style={{
                            height: '4px',
                            background: `linear-gradient(90deg, transparent, ${category.color}, transparent)`
                        }} />
                    )}

                    <div style={{ padding: isMobile ? '16px' : '24px 28px 28px' }}>
                        {/* Top Bar - Desktop only */}
                        {!isMobile && (
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'flex-end',
                                marginBottom: '16px'
                            }}>
                                <button
                                    onClick={handleClose}
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        background: 'rgba(58, 58, 58, 0.3)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <X size={14} color="#888888" />
                                </button>
                            </div>
                        )}

                        {/* Category (if no image) */}
                        {!selectedEvent.imageUrl && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '5px 10px',
                                    background: category.bgColor,
                                    border: `1px solid ${category.color}40`,
                                    borderRadius: '6px',
                                    fontSize: '9px',
                                    fontFamily: 'monospace',
                                    color: category.color,
                                    textTransform: 'uppercase'
                                }}>
                                    {CategoryIcon && <CategoryIcon size={11} />}
                                    {category.label}
                                </span>
                            </div>
                        )}

                        {/* Time Badge */}
                        <div style={{ marginBottom: '8px' }}>
                            <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '10px',
                                fontFamily: 'monospace',
                                color: 'rgba(136, 136, 136, 0.6)'
                            }}>
                                <Clock size={10} />
                                Il y a {yearsSince} ans
                            </span>
                        </div>

                        {/* Title */}
                        <h2 style={{
                            fontSize: isMobile ? '20px' : '24px',
                            fontFamily: '"Playfair Display", Georgia, serif',
                            color: '#e0e0e0',
                            marginBottom: '10px',
                            lineHeight: 1.2
                        }}>
                            {selectedEvent.title}
                        </h2>

                        {/* Location & Date */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: isMobile ? '10px' : '16px',
                            marginBottom: '16px',
                            fontSize: isMobile ? '11px' : '13px',
                            color: 'rgba(136, 136, 136, 0.7)',
                            flexWrap: 'wrap'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <MapPin size={12} color={category.color} />
                                <span>{selectedEvent.locationName}</span>
                            </div>
                            <span style={{ color: '#3a3a3a' }}>•</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Calendar size={12} color={category.color} />
                                <span>{selectedEvent.date}</span>
                            </div>
                        </div>

                        {/* Divider */}
                        <div style={{
                            width: '100%',
                            height: '1px',
                            background: `linear-gradient(90deg, transparent, ${category.color}30, transparent)`,
                            marginBottom: '16px'
                        }} />

                        {/* Summary */}
                        <p style={{
                            color: 'rgba(224, 224, 224, 0.85)',
                            lineHeight: 1.6,
                            marginBottom: '16px',
                            fontWeight: 300,
                            fontSize: isMobile ? '13px' : '14px'
                        }}>
                            {selectedEvent.summary}
                        </p>

                        {/* Fun Fact */}
                        {selectedEvent.funFact && (
                            <div style={{
                                background: 'rgba(10, 10, 10, 0.5)',
                                borderRadius: '8px',
                                padding: isMobile ? '12px 14px' : '16px 18px',
                                marginBottom: '16px',
                                borderLeft: `3px solid ${category.color}`
                            }}>
                                <p style={{
                                    fontSize: '9px',
                                    fontFamily: 'monospace',
                                    color: category.color,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.1em',
                                    marginBottom: '6px'
                                }}>
                                    Le saviez-vous ?
                                </p>
                                <p style={{
                                    fontSize: isMobile ? '12px' : '13px',
                                    color: '#999999',
                                    fontStyle: 'italic',
                                    fontFamily: '"Playfair Display", Georgia, serif',
                                    lineHeight: 1.4
                                }}>
                                    "{selectedEvent.funFact}"
                                </p>
                            </div>
                        )}

                        {/* Source Link */}
                        {selectedEvent.sourceUrl && (
                            <a
                                href={selectedEvent.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    fontSize: '11px',
                                    color: 'rgba(136, 136, 136, 0.5)',
                                    fontFamily: 'monospace',
                                    textDecoration: 'none'
                                }}
                            >
                                <span style={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}>Lire l'article</span>
                                <ExternalLink size={11} />
                            </a>
                        )}

                        {/* Share Button */}
                        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                            <button
                                onClick={() => {
                                    const shareUrl = `${window.location.origin}${window.location.pathname}?event=${selectedEvent.id}`;

                                    // Update URL without reload
                                    window.history.replaceState({}, '', shareUrl);

                                    // Use Web Share API if available
                                    if (navigator.share) {
                                        navigator.share({
                                            title: `MEMENTO - ${selectedEvent.title}`,
                                            text: selectedEvent.summary,
                                            url: shareUrl
                                        }).catch(() => { });
                                    } else {
                                        // Fallback: copy to clipboard
                                        navigator.clipboard.writeText(shareUrl).then(() => {
                                            alert('Lien copié !');
                                        });
                                    }
                                }}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '10px 16px',
                                    backgroundColor: 'rgba(139, 0, 0, 0.2)',
                                    border: '1px solid rgba(139, 0, 0, 0.4)',
                                    borderRadius: '8px',
                                    color: '#cc6666',
                                    fontSize: '12px',
                                    fontFamily: 'monospace',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(139, 0, 0, 0.3)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(139, 0, 0, 0.2)';
                                }}
                            >
                                <Share2 size={14} />
                                Partager cet événement
                            </button>
                        </div>

                        {/* Bottom padding for mobile */}
                        {isMobile && <div style={{ height: '20px' }} />}
                    </div>
                </div>
            </div>
        </div>
    );
};
