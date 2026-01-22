import { useRef, useEffect } from 'react';
import Map, { type MapRef } from 'react-map-gl/maplibre';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useStore, INITIAL_VIEW } from '../store/useStore';
import { Markers } from './Markers';

const MAP_STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

export const DeathMap = () => {
    const mapRef = useRef<MapRef>(null);
    const selectedEvent = useStore(state => state.selectedEvent);
    const shouldResetView = useStore(state => state.shouldResetView);
    const clearResetFlag = useStore(state => state.clearResetFlag);

    // Fly to selected event
    useEffect(() => {
        if (selectedEvent && mapRef.current) {
            const { latitude, longitude } = selectedEvent.coordinates;
            mapRef.current.flyTo({
                center: [longitude, latitude],
                zoom: 15,
                pitch: 60,
                bearing: 20,
                duration: 2000,
                essential: true,
            });
        }
    }, [selectedEvent]);

    // Reset to initial view
    useEffect(() => {
        if (shouldResetView && mapRef.current) {
            mapRef.current.flyTo({
                center: [INITIAL_VIEW.longitude, INITIAL_VIEW.latitude],
                zoom: INITIAL_VIEW.zoom,
                pitch: INITIAL_VIEW.pitch,
                bearing: INITIAL_VIEW.bearing,
                duration: 2000,
                essential: true,
            });
            clearResetFlag();
        }
    }, [shouldResetView, clearResetFlag]);

    return (
        <div className="w-full h-screen bg-void relative">
            <Map
                ref={mapRef}
                initialViewState={{
                    longitude: INITIAL_VIEW.longitude,
                    latitude: INITIAL_VIEW.latitude,
                    zoom: INITIAL_VIEW.zoom,
                    pitch: INITIAL_VIEW.pitch
                }}
                style={{ width: '100%', height: '100%' }}
                mapStyle={MAP_STYLE}
                mapLib={maplibregl}
                attributionControl={false}
            >
                <Markers />
            </Map>

            {/* Vignette & Fog Overlay */}
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,#050505_90%)] z-10" />
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-void/50 via-transparent to-void z-10" />
        </div>
    );
};
