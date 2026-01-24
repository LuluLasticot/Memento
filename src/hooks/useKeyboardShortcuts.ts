import { useEffect, useCallback, useMemo } from 'react';
import { useStore } from '../store/useStore';

export function useKeyboardShortcuts() {
    const selectedEvent = useStore(state => state.selectedEvent);
    const events = useStore(state => state.events);
    const activeCategories = useStore(state => state.activeCategories);
    const timelineRange = useStore(state => state.timelineRange);
    const regionFilter = useStore(state => state.regionFilter);
    const searchQuery = useStore(state => state.searchQuery);

    // Memoize filtered events to prevent infinite loops
    const filteredEvents = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();
        return events.filter(e => {
            const year = new Date(e.date).getFullYear();
            if (!activeCategories.has(e.category)) return false;
            if (year < timelineRange[0] || year > timelineRange[1]) return false;
            if (query) {
                const searchText = `${e.title} ${e.locationName} ${e.summary}`.toLowerCase();
                if (!searchText.includes(query)) return false;
            }
            return true;
        });
    }, [events, activeCategories, timelineRange, searchQuery]);

    const navigateEvent = useCallback((direction: 'next' | 'prev') => {
        if (filteredEvents.length === 0) return;

        const selectEvent = useStore.getState().selectEvent;

        if (!selectedEvent) {
            selectEvent(filteredEvents[0]);
            return;
        }

        const currentIndex = filteredEvents.findIndex(e => e.id === selectedEvent.id);
        if (currentIndex === -1) {
            selectEvent(filteredEvents[0]);
            return;
        }

        let newIndex: number;
        if (direction === 'next') {
            newIndex = (currentIndex + 1) % filteredEvents.length;
        } else {
            newIndex = (currentIndex - 1 + filteredEvents.length) % filteredEvents.length;
        }

        selectEvent(filteredEvents[newIndex]);
    }, [selectedEvent, filteredEvents]);

    const closeEvent = useCallback(() => {
        useStore.getState().selectEvent(null);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
                return;
            }

            switch (e.key.toLowerCase()) {
                case 'n':
                case 'arrowright':
                    e.preventDefault();
                    navigateEvent('next');
                    break;
                case 'p':
                case 'arrowleft':
                    e.preventDefault();
                    navigateEvent('prev');
                    break;
                case 'escape':
                    e.preventDefault();
                    closeEvent();
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [navigateEvent, closeEvent]);

    return { navigateEvent, closeEvent };
}
