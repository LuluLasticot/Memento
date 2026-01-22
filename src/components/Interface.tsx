import { useRef, useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { getCategoryConfig } from '../config/categories';
import { X, Calendar, MapPin, ExternalLink, Clock, ArrowLeft } from 'lucide-react';
import gsap from 'gsap';

export const Interface = () => {
    const selectedEvent = useStore(state => state.selectedEvent);
    const resetMapView = useStore(state => state.resetMapView);
    const cardRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const [imageLoaded, setImageLoaded] = useState(false);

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
            gsap.set(cardRef.current, { opacity: 0, x: 80 });
            gsap.to(overlayRef.current, { opacity: 1, duration: 0.3, ease: "power2.out" });
            gsap.to(cardRef.current, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out", delay: 0.1 });
        }
    }, [selectedEvent]);

    const handleClose = () => {
        if (cardRef.current && overlayRef.current) {
            gsap.to(cardRef.current, { opacity: 0, x: 40, duration: 0.3, ease: "power2.in" });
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
            alignItems: 'center',
            justifyContent: 'flex-end',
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
                    maxWidth: '480px',
                    maxHeight: '90vh',
                    margin: '16px',
                    pointerEvents: 'auto',
                    opacity: 0,
                    overflowY: 'auto'
                }}
            >
                <div style={{
                    background: 'linear-gradient(135deg, rgba(10, 10, 10, 0.95) 0%, rgba(5, 5, 5, 0.98) 100%)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.9)'
                }}>
                    {/* Image Header */}
                    {selectedEvent.imageUrl && (
                        <div style={{
                            position: 'relative',
                            width: '100%',
                            height: '200px',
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
                            {/* Gradient Overlay */}
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                background: 'linear-gradient(to top, rgba(5,5,5,1) 0%, rgba(5,5,5,0.5) 50%, transparent 100%)'
                            }} />
                            {/* Category Badge on Image */}
                            <div style={{
                                position: 'absolute',
                                top: '16px',
                                left: '16px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '6px 12px',
                                background: 'rgba(0,0,0,0.6)',
                                backdropFilter: 'blur(8px)',
                                borderRadius: '6px',
                                border: `1px solid ${category.color}40`
                            }}>
                                {CategoryIcon && <CategoryIcon size={12} color={category.color} />}
                                <span style={{
                                    fontSize: '10px',
                                    fontFamily: 'monospace',
                                    color: category.color,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.1em'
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

                    <div style={{ padding: '24px 28px 28px' }}>
                        {/* Top Bar */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '20px'
                        }}>
                            <button
                                onClick={handleClose}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '8px 14px',
                                    borderRadius: '8px',
                                    background: 'rgba(58, 58, 58, 0.3)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    cursor: 'pointer',
                                    color: '#888888',
                                    fontSize: '11px',
                                    fontFamily: 'monospace'
                                }}
                            >
                                <ArrowLeft size={14} />
                                <span style={{ textTransform: 'uppercase', letterSpacing: '0.1em' }}>Retour</span>
                            </button>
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

                        {/* Category (if no image) */}
                        {!selectedEvent.imageUrl && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                                <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '6px 12px',
                                    background: category.bgColor,
                                    border: `1px solid ${category.color}40`,
                                    borderRadius: '6px',
                                    fontSize: '10px',
                                    fontFamily: 'monospace',
                                    color: category.color,
                                    textTransform: 'uppercase'
                                }}>
                                    {CategoryIcon && <CategoryIcon size={12} />}
                                    {category.label}
                                </span>
                            </div>
                        )}

                        {/* Time Badge */}
                        <div style={{ marginBottom: '12px' }}>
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
                            fontSize: '24px',
                            fontFamily: '"Playfair Display", Georgia, serif',
                            color: '#e0e0e0',
                            marginBottom: '12px',
                            lineHeight: 1.2
                        }}>
                            {selectedEvent.title}
                        </h2>

                        {/* Location & Date */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            marginBottom: '20px',
                            fontSize: '13px',
                            color: 'rgba(136, 136, 136, 0.7)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <MapPin size={13} color={category.color} />
                                <span>{selectedEvent.locationName}</span>
                            </div>
                            <span style={{ color: '#3a3a3a' }}>•</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Calendar size={13} color={category.color} />
                                <span>{selectedEvent.date}</span>
                            </div>
                        </div>

                        {/* Divider */}
                        <div style={{
                            width: '100%',
                            height: '1px',
                            background: `linear-gradient(90deg, transparent, ${category.color}30, transparent)`,
                            marginBottom: '20px'
                        }} />

                        {/* Summary */}
                        <p style={{
                            color: 'rgba(224, 224, 224, 0.85)',
                            lineHeight: 1.7,
                            marginBottom: '20px',
                            fontWeight: 300,
                            fontSize: '14px'
                        }}>
                            {selectedEvent.summary}
                        </p>

                        {/* Fun Fact */}
                        {selectedEvent.funFact && (
                            <div style={{
                                background: 'rgba(10, 10, 10, 0.5)',
                                borderRadius: '8px',
                                padding: '16px 18px',
                                marginBottom: '20px',
                                borderLeft: `3px solid ${category.color}`
                            }}>
                                <p style={{
                                    fontSize: '9px',
                                    fontFamily: 'monospace',
                                    color: category.color,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.15em',
                                    marginBottom: '6px',
                                    opacity: 0.8
                                }}>
                                    Le saviez-vous ?
                                </p>
                                <p style={{
                                    fontSize: '13px',
                                    color: '#999999',
                                    fontStyle: 'italic',
                                    fontFamily: '"Playfair Display", Georgia, serif',
                                    lineHeight: 1.5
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
                                <span style={{ textTransform: 'uppercase', letterSpacing: '0.1em' }}>Lire l'article complet</span>
                                <ExternalLink size={11} />
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
