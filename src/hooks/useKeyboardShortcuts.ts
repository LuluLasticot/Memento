import { useEffect, useCallback } from 'react';
import { useStore, selectFilteredEvents } from '../store/useStore';

export function useKeyboardShortcuts() {
    const { selectedEvent, selectEvent } = useStore();
    const filteredEvents = useStore(selectFilteredEvents);

    const navigateEvent = useCallback((direction: 'next' | 'prev') => {
        if (filteredEvents.length === 0) return;

        if (!selectedEvent) {
            // Select first event if none selected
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
    }, [selectedEvent, filteredEvents, selectEvent]);

    const closeEvent = useCallback(() => {
        selectEvent(null);
    }, [selectEvent]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ignore if user is typing in an input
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
