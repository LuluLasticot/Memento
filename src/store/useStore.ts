import { create } from 'zustand';
import type { DarkEvent, EventCategory, Region } from '../types';
import { REGIONS } from '../types';
import { CATEGORIES } from '../config/categories';
import { db } from '../config/firebase';
import { collection, getDocs } from 'firebase/firestore';

// Initial constants
const DEFAULT_MIN_YEAR = 1000;
const DEFAULT_MAX_YEAR = 2024;

// Initial map view state for France
export const INITIAL_VIEW = {
    longitude: 2.2137,
    latitude: 46.2276,
    zoom: 5.5,
    pitch: 0,
    bearing: 0
};

interface AppState {
    events: DarkEvent[];
    loading: boolean;
    error: string | null;
    selectedEvent: DarkEvent | null;
    isIntroComplete: boolean;
    shouldResetView: boolean;
    activeCategories: Set<EventCategory>;
    timelineRange: [number, number];
    regionFilter: Region;
    searchQuery: string;

    fetchEvents: () => Promise<void>;
    selectEvent: (event: DarkEvent | null) => void;
    setIntroComplete: (completed: boolean) => void;
    resetMapView: () => void;
    clearResetFlag: () => void;
    toggleCategory: (categoryId: EventCategory) => void;
    setAllCategories: (active: boolean) => void;
    setTimelineRange: (range: [number, number]) => void;
    setRegionFilter: (region: Region) => void;
    setSearchQuery: (query: string) => void;
}

// Initialize with all categories active
const allCategoryIds = new Set(CATEGORIES.map(c => c.id)) as Set<EventCategory>;

export const useStore = create<AppState>((set, get) => ({
    events: [],
    loading: false,
    error: null,
    selectedEvent: null,
    isIntroComplete: false,
    shouldResetView: false,
    activeCategories: allCategoryIds,
    timelineRange: [DEFAULT_MIN_YEAR, DEFAULT_MAX_YEAR],
    regionFilter: 'all',
    searchQuery: '',

    fetchEvents: async () => {
        if (!db) {
            set({ error: 'Firebase not initialized', loading: false });
            return;
        }

        set({ loading: true, error: null });
        try {
            const querySnapshot = await getDocs(collection(db, 'events'));
            const events: DarkEvent[] = [];
            querySnapshot.forEach((doc) => {
                events.push(doc.data() as DarkEvent);
            });

            // Calculate min/max years dynamically
            const eventYears = events.map(e => new Date(e.date).getFullYear());
            const minYear = eventYears.length ? Math.min(...eventYears) : DEFAULT_MIN_YEAR;
            const maxYear = eventYears.length ? Math.max(...eventYears) : DEFAULT_MAX_YEAR;

            set({
                events,
                loading: false,
                timelineRange: [minYear, maxYear]
            });
        } catch (error: any) {
            console.error('Error fetching events:', error);
            set({ error: error.message, loading: false });
        }
    },

    selectEvent: (event) => set({ selectedEvent: event }),
    setIntroComplete: (completed) => set({ isIntroComplete: completed }),

    resetMapView: () => set({ shouldResetView: true, selectedEvent: null }),
    clearResetFlag: () => set({ shouldResetView: false }),

    toggleCategory: (categoryId) => set((state) => {
        const newCategories = new Set(state.activeCategories);
        if (newCategories.has(categoryId)) {
            newCategories.delete(categoryId);
        } else {
            newCategories.add(categoryId);
        }
        return { activeCategories: newCategories };
    }),

    setAllCategories: (active) => set({
        activeCategories: active
            ? new Set(CATEGORIES.map(c => c.id)) as Set<EventCategory>
            : new Set()
    }),

    setTimelineRange: (range) => set({ timelineRange: range }),
    setRegionFilter: (region) => set({ regionFilter: region }),
    setSearchQuery: (query) => set({ searchQuery: query })
}));

// Helper function to check if coordinates are within region bounds
const isInRegion = (lat: number, lng: number, region: Region): boolean => {
    if (region === 'all') return true;
    const regionData = REGIONS.find(r => r.id === region);
    if (!regionData?.bounds) return true;
    const { minLat, maxLat, minLng, maxLng } = regionData.bounds;
    return lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
};

// Selector for filtered events - includes all filters
export const selectFilteredEvents = (state: AppState): DarkEvent[] => {
    const query = state.searchQuery.toLowerCase().trim();

    return state.events.filter(e => {
        const year = new Date(e.date).getFullYear();
        const { latitude, longitude } = e.coordinates;

        // Category filter
        if (!state.activeCategories.has(e.category)) return false;

        // Timeline filter
        if (year < state.timelineRange[0] || year > state.timelineRange[1]) return false;

        // Region filter
        if (!isInRegion(latitude, longitude, state.regionFilter)) return false;

        // Search query filter
        if (query) {
            const searchText = `${e.title} ${e.locationName} ${e.summary}`.toLowerCase();
            if (!searchText.includes(query)) return false;
        }

        return true;
    });
};
