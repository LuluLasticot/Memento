import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { MapPin, Shuffle, Loader2 } from 'lucide-react';

export const ControlButtons = () => {
    const events = useStore(state => state.events);
    const activeCategories = useStore(state => state.activeCategories);
    const selectEvent = useStore(state => state.selectEvent);
    const [isLocating, setIsLocating] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);

    const filteredEvents = useMemo(() => {
        return events.filter(e => activeCategories.has(e.category));
    }, [events, activeCategories]);

    // Handle geolocation
    const handleNearMe = () => {
        if (!navigator.geolocation) {
            setLocationError("Géolocalisation non supportée");
            return;
        }

        setIsLocating(true);
        setLocationError(null);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;

                // Find nearest event using Haversine formula
                let nearest = filteredEvents[0];
                let minDistance = Infinity;

                filteredEvents.forEach(event => {
                    const R = 6371; // Earth radius in km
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
                        setLocationError("Erreur de localisation");
                }
                setTimeout(() => setLocationError(null), 3000);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    // Handle random selection
    const handleRandom = () => {
        if (filteredEvents.length === 0) return;
        const randomIndex = Math.floor(Math.random() * filteredEvents.length);
        selectEvent(filteredEvents[randomIndex]);
    };

    const buttonStyle = {
        width: '44px',
        height: '44px',
        borderRadius: '12px',
        background: 'rgba(10, 10, 10, 0.8)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s',
        color: '#888888'
    };

    return (
        <div style={{
            position: 'fixed',
            right: '24px',
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 40,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
        }}>
            {/* Near Me Button */}
            <button
                onClick={handleNearMe}
                disabled={isLocating}
                style={{
                    ...buttonStyle,
                    opacity: isLocating ? 0.7 : 1
                }}
                title="Lieu le plus proche"
                onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(74, 4, 4, 0.5)';
                    e.currentTarget.style.borderColor = 'rgba(74, 4, 4, 0.5)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(10, 10, 10, 0.8)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                }}
            >
                {isLocating ? (
                    <Loader2 size={18} className="animate-spin" />
                ) : (
                    <MapPin size={18} />
                )}
            </button>

            {/* Random Button */}
            <button
                onClick={handleRandom}
                style={buttonStyle}
                title="Découvrir au hasard"
                onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(74, 4, 4, 0.5)';
                    e.currentTarget.style.borderColor = 'rgba(74, 4, 4, 0.5)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(10, 10, 10, 0.8)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                }}
            >
                <Shuffle size={18} />
            </button>

            {/* Error Toast */}
            {locationError && (
                <div style={{
                    position: 'absolute',
                    right: '56px',
                    top: 0,
                    padding: '8px 12px',
                    background: 'rgba(185, 28, 28, 0.9)',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#ffffff',
                    whiteSpace: 'nowrap'
                }}>
                    {locationError}
                </div>
            )}
        </div>
    );
};
