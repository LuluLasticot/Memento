import { useMemo, useState, useCallback } from 'react';
import { Marker, useMap } from 'react-map-gl/maplibre';
import Supercluster from 'supercluster';
import { useStore } from '../store/useStore';
import { getCategoryConfig } from '../config/categories';

// Cluster component
const ClusterMarker = ({
    cluster,
    onClick
}: {
    cluster: {
        id: number;
        geometry: { coordinates: [number, number] };
        properties: { cluster: boolean; point_count: number; point_count_abbreviated: string }
    };
    onClick: () => void;
}) => {
    const [lng, lat] = cluster.geometry.coordinates;
    const count = cluster.properties.point_count;

    // Size based on count
    const size = Math.min(60, 30 + Math.sqrt(count) * 8);

    return (
        <Marker longitude={lng} latitude={lat} anchor="center">
            <div
                onClick={onClick}
                className="cluster-marker"
                style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(74, 4, 4, 0.9) 0%, rgba(139, 0, 0, 0.8) 100%)',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 4px 20px rgba(74, 4, 4, 0.5)',
                    transition: 'transform 0.2s, box-shadow 0.2s'
                }}
            >
                <span style={{
                    color: '#ffffff',
                    fontSize: size > 40 ? '14px' : '12px',
                    fontFamily: 'monospace',
                    fontWeight: 600
                }}>
                    {cluster.properties.point_count_abbreviated}
                </span>
            </div>
        </Marker>
    );
};

export const Markers = () => {
    const events = useStore(state => state.events);
    const activeCategories = useStore(state => state.activeCategories);
    const selectedEvent = useStore(state => state.selectedEvent);
    const selectEvent = useStore(state => state.selectEvent);
    const { current: map } = useMap();

    const [bounds, setBounds] = useState<[number, number, number, number] | null>(null);
    const [zoom, setZoom] = useState(5);

    // Update bounds on map move
    const onMapMove = useCallback(() => {
        if (map) {
            const b = map.getBounds();
            setBounds([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]);
            setZoom(Math.floor(map.getZoom()));
        }
    }, [map]);

    // Listen to map events
    useMemo(() => {
        if (map) {
            map.on('move', onMapMove);
            map.on('zoom', onMapMove);
            // Initial bounds
            onMapMove();
            return () => {
                map.off('move', onMapMove);
                map.off('zoom', onMapMove);
            };
        }
    }, [map, onMapMove]);

    const timelineRange = useStore(state => state.timelineRange);

    // Filter events
    const filteredEvents = useMemo(() => {
        return events.filter(e => {
            const year = new Date(e.date).getFullYear();
            return activeCategories.has(e.category) &&
                year >= timelineRange[0] &&
                year <= timelineRange[1];
        });
    }, [events, activeCategories, timelineRange]);

    // Create GeoJSON points
    const points = useMemo(() => {
        return filteredEvents.map(event => ({
            type: 'Feature' as const,
            properties: {
                cluster: false,
                eventId: event.id,
                category: event.category
            },
            geometry: {
                type: 'Point' as const,
                coordinates: [event.coordinates.longitude, event.coordinates.latitude] as [number, number]
            }
        }));
    }, [filteredEvents]);

    // Create supercluster index
    const supercluster = useMemo(() => {
        const index = new Supercluster({
            radius: 60,
            maxZoom: 16,
            minPoints: 2
        });
        index.load(points);
        return index;
    }, [points]);

    // Get clusters for current view
    const clusters = useMemo(() => {
        if (!bounds) return points;
        return supercluster.getClusters(bounds, zoom);
    }, [supercluster, bounds, zoom, points]);

    // Handle cluster click - zoom in
    const handleClusterClick = (clusterId: number, lng: number, lat: number) => {
        const expansionZoom = Math.min(supercluster.getClusterExpansionZoom(clusterId), 16);
        map?.flyTo({
            center: [lng, lat],
            zoom: expansionZoom,
            duration: 500
        });
    };

    return (
        <>
            {clusters.map((cluster) => {
                const [lng, lat] = cluster.geometry.coordinates;
                const properties = cluster.properties as any;

                // Cluster marker
                if (properties.cluster) {
                    return (
                        <ClusterMarker
                            key={`cluster-${properties.cluster_id}`}
                            cluster={cluster as any}
                            onClick={() => handleClusterClick(properties.cluster_id, lng, lat)}
                        />
                    );
                }

                // Single event marker
                const event = filteredEvents.find(e => e.id === properties.eventId);
                if (!event) return null;

                const isSelected = selectedEvent?.id === event.id;
                const category = getCategoryConfig(event.category);
                const Icon = category.icon;

                return (
                    <Marker
                        key={event.id}
                        longitude={lng}
                        latitude={lat}
                        anchor="center"
                        onClick={(e) => {
                            e.originalEvent.stopPropagation();
                            selectEvent(event);
                        }}
                    >
                        <div className="marker-container relative cursor-pointer">
                            {isSelected && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        inset: '-12px',
                                        borderRadius: '50%',
                                        background: `${category.color}30`,
                                        animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite'
                                    }}
                                />
                            )}

                            <div
                                className="marker-icon"
                                style={{
                                    '--marker-color': category.color,
                                    position: 'relative',
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: isSelected ? category.color : 'rgba(10, 10, 10, 0.9)',
                                    border: isSelected ? `2px solid ${category.color}` : `2px solid ${category.color}40`,
                                    boxShadow: isSelected
                                        ? `0 0 30px ${category.color}80`
                                        : `0 4px 12px rgba(0, 0, 0, 0.5)`,
                                    transform: isSelected ? 'scale(1.1)' : 'scale(1)'
                                } as React.CSSProperties}
                            >
                                <Icon
                                    size={18}
                                    color={isSelected ? '#ffffff' : category.color}
                                />
                            </div>

                            {!isSelected && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        bottom: '100%',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        marginBottom: '16px',
                                        opacity: 0,
                                        pointerEvents: 'none',
                                        transition: 'all 0.3s'
                                    }}
                                    className="marker-tooltip"
                                >
                                    <div
                                        style={{
                                            background: 'rgba(10, 10, 10, 0.95)',
                                            backdropFilter: 'blur(12px)',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            borderRadius: '8px',
                                            padding: '12px 16px',
                                            minWidth: '160px',
                                            maxWidth: '220px'
                                        }}
                                    >
                                        <div style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            padding: '2px 8px',
                                            borderRadius: '4px',
                                            background: category.bgColor,
                                            marginBottom: '8px'
                                        }}>
                                            <Icon size={10} color={category.color} />
                                            <span style={{
                                                fontSize: '9px',
                                                fontFamily: 'monospace',
                                                color: category.color,
                                                textTransform: 'uppercase'
                                            }}>
                                                {category.label}
                                            </span>
                                        </div>

                                        <p style={{
                                            color: '#e0e0e0',
                                            fontSize: '12px',
                                            fontFamily: '"Playfair Display", serif',
                                            marginBottom: '4px'
                                        }}>
                                            {event.title}
                                        </p>

                                        <p style={{
                                            fontSize: '10px',
                                            fontFamily: 'monospace',
                                            color: '#666666'
                                        }}>
                                            {event.locationName} • {event.date}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </Marker>
                );
            })}
        </>
    );
};
