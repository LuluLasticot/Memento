// Category IDs
export type EventCategory =
    | 'affaires-criminelles'
    | 'morts-celebres'
    | 'catastrophes'
    | 'terrorisme'
    | 'histoire'
    | 'lieux-hantes'
    | 'mysteres';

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
