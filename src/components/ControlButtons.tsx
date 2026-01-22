import { useState, useMemo, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { MapPin, Shuffle, Loader2 } from 'lucide-react';

export const ControlButtons = () => {
    const events = useStore(state => state.events);
    const activeCategories = useStore(state => state.activeCategories);
    const selectEvent = useStore(state => state.selectEvent);
    const [isLocating, setIsLocating] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [isMobile, setIsMobile] = useState(false);

    const isNavExpanded = useStore(state => state.isNavExpanded);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 640);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const filteredEvents = useMemo(() => {
        return events.filter(e => activeCategories.has(e.category));
    }, [events, activeCategories]);

    const handleNearMe = () => {
        if (!navigator.geolocation) {
            setLocationError("Géoloc. non supportée");
            return;
        }

        setIsLocating(true);
        setLocationError(null);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                let nearest = filteredEvents[0];
                let minDistance = Infinity;

                filteredEvents.forEach(event => {
                    const R = 6371;
                    const dLat = (event.coordinates.latitude - latitude) * Math.PI / 180;
                    const dLon = (event.coordinates.longitude - longitude) * Math.PI / 180;
                    const a =
                        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                        Math.cos(latitude * Math.PI / 180) * Math.cos(event.coordinates.latitude * Math.PI / 180) *
                        Math.sin(dLon / 2) * Math.sin(dLon / 2);
                    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                    const distance = R * c;

                    if (distance < minDistance) {
                        minDistance = distance;
                        nearest = event;
                    }
                });

                selectEvent(nearest);
                setIsLocating(false);
            },
            (error) => {
                setIsLocating(false);
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        setLocationError("Permission refusée");
                        break;
                    case error.POSITION_UNAVAILABLE:
                        setLocationError("Position indisponible");
                        break;
                    default:
                        setLocationError("Erreur localisation");
                }
                setTimeout(() => setLocationError(null), 3000);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const handleRandom = () => {
        if (filteredEvents.length === 0) return;
        const randomIndex = Math.floor(Math.random() * filteredEvents.length);
        selectEvent(filteredEvents[randomIndex]);
    };

    const buttonSize = isMobile ? 38 : 44;

    const buttonStyle: React.CSSProperties = {
        width: `${buttonSize}px`,
        height: `${buttonSize}px`,
        borderRadius: isMobile ? '10px' : '12px',
        background: 'rgba(10, 10, 10, 0.85)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s',
        color: '#888888'
    };

    // Calculate dynamic bottom position for mobile
    const bottomPosition = isNavExpanded ? '180px' : '80px';

    return (
        <div style={{
            position: 'fixed',
            right: isMobile ? '12px' : '24px',
            bottom: isMobile ? bottomPosition : 'auto',
            top: isMobile ? 'auto' : '50%',
            transform: isMobile ? 'none' : 'translateY(-50%)',
            zIndex: 40,
            display: 'flex',
            flexDirection: 'column',
            gap: isMobile ? '8px' : '12px',
            transition: 'bottom 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}>
            <button
                onClick={handleNearMe}
                disabled={isLocating}
                style={{
                    ...buttonStyle,
                    opacity: isLocating ? 0.7 : 1
                }}
                title="Lieu le plus proche"
            >
                {isLocating ? (
                    <Loader2 size={isMobile ? 16 : 18} className="animate-spin" />
                ) : (
                    <MapPin size={isMobile ? 16 : 18} />
                )}
            </button>

            <button
                onClick={handleRandom}
                style={buttonStyle}
                title="Découvrir au hasard"
            >
                <Shuffle size={isMobile ? 16 : 18} />
            </button>

            {locationError && (
                <div style={{
                    position: 'absolute',
                    right: isMobile ? 0 : '56px',
                    bottom: isMobile ? '100%' : 'auto',
                    top: isMobile ? 'auto' : 0,
                    marginBottom: isMobile ? '8px' : 0,
                    padding: '6px 10px',
                    background: 'rgba(185, 28, 28, 0.9)',
                    borderRadius: '6px',
                    fontSize: '10px',
                    color: '#ffffff',
                    whiteSpace: 'nowrap'
                }}>
                    {locationError}
                </div>
            )}
        </div>
    );
};
