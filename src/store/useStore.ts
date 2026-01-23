import { create } from 'zustand';
import type { DarkEvent, EventCategory, Region } from '../types';
import { REGIONS } from '../types';
import eventsData from '../data/events.json';
import { CATEGORIES } from '../config/categories';

// Initial map view state for France
export const INITIAL_VIEW = {
    longitude: 2.2137,
    latitude: 46.2276,
    zoom: 5.5,
    pitch: 0,
    bearing: 0
};

// Get min/max years from events
const allEvents = eventsData as unknown as DarkEvent[];
const eventYears = allEvents.map(e => new Date(e.date).getFullYear());
const MIN_YEAR = Math.min(...eventYears);
const MAX_YEAR = Math.max(...eventYears);

interface AppState {
    events: DarkEvent[];
    selectedEvent: DarkEvent | null;
    isIntroComplete: boolean;
    shouldResetView: boolean;
    activeCategories: Set<EventCategory>;
    timelineRange: [number, number];
    regionFilter: Region;
    searchQuery: string;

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

export const useStore = create<AppState>((set) => ({
    events: allEvents,
    selectedEvent: null,
    isIntroComplete: false,
    shouldResetView: false,
    activeCategories: allCategoryIds,
    timelineRange: [MIN_YEAR, MAX_YEAR],
    regionFilter: 'all',
    searchQuery: '',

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

