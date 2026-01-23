// Category IDs
export type EventCategory =
    | 'faits-divers'
    | 'affaires-criminelles'
    | 'morts-celebres'
    | 'catastrophes'
    | 'terrorisme'
    | 'histoire'
    | 'lieux-hantes'
    | 'mysteres';

// Geographic regions
export type Region = 'all' | 'europe' | 'americas' | 'asia' | 'africa' | 'oceania';

export const REGIONS: { id: Region; label: string; bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number } | null }[] = [
    { id: 'all', label: 'Monde entier', bounds: null },
    { id: 'europe', label: 'Europe', bounds: { minLat: 35, maxLat: 71, minLng: -25, maxLng: 40 } },
    { id: 'americas', label: 'Amériques', bounds: { minLat: -56, maxLat: 72, minLng: -170, maxLng: -30 } },
    { id: 'asia', label: 'Asie', bounds: { minLat: -10, maxLat: 77, minLng: 40, maxLng: 180 } },
    { id: 'africa', label: 'Afrique', bounds: { minLat: -35, maxLat: 37, minLng: -25, maxLng: 55 } },
    { id: 'oceania', label: 'Océanie', bounds: { minLat: -50, maxLat: 0, minLng: 110, maxLng: 180 } }
];

export interface DarkEvent {
    id: string;
    title: string;
    date: string;
    coordinates: {
        latitude: number;
        longitude: number;
    };
    locationName: string;
    category: EventCategory;
    summary: string;
    funFact?: string;
    sourceUrl?: string;
    imageUrl?: string;
}
