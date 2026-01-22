import { create } from 'zustand';
import type { DarkEvent, EventCategory } from '../types';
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

interface AppState {
    events: DarkEvent[];
    selectedEvent: DarkEvent | null;
    isIntroComplete: boolean;
    shouldResetView: boolean;
    activeCategories: Set<EventCategory>;

    selectEvent: (event: DarkEvent | null) => void;
    setIntroComplete: (completed: boolean) => void;
    resetMapView: () => void;
    clearResetFlag: () => void;
    toggleCategory: (categoryId: EventCategory) => void;
    setAllCategories: (active: boolean) => void;
}

// Initialize with all categories active
const allCategoryIds = new Set(CATEGORIES.map(c => c.id)) as Set<EventCategory>;

export const useStore = create<AppState>((set) => ({
    events: eventsData as unknown as DarkEvent[],
    selectedEvent: null,
    isIntroComplete: false,
    shouldResetView: false,
    activeCategories: allCategoryIds,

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
    })
}));

// Selector for filtered events - use this outside of render
export const selectFilteredEvents = (state: AppState): DarkEvent[] => {
    return state.events.filter(e => state.activeCategories.has(e.category));
};
