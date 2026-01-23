import {
    Newspaper,
    Gavel,
    Crown,
    Flame,
    AlertTriangle,
    Landmark,
    Ghost,
    HelpCircle,
    type LucideIcon
} from 'lucide-react';
import type { EventCategory } from '../types';

export interface CategoryConfig {
    id: EventCategory;
    label: string;
    icon: LucideIcon;
    color: string;
    bgColor: string;
}

export const CATEGORIES: CategoryConfig[] = [
    {
        id: 'faits-divers',
        label: 'Faits Divers',
        icon: Newspaper,
        color: '#6B7280',
        bgColor: 'rgba(107, 114, 128, 0.2)'
    },
    {
        id: 'affaires-criminelles',
        label: 'Affaires Criminelles',
        icon: Gavel,
        color: '#DC2626',
        bgColor: 'rgba(220, 38, 38, 0.2)'
    },
    {
        id: 'morts-celebres',
        label: 'Morts Célèbres',
        icon: Crown,
        color: '#7C3AED',
        bgColor: 'rgba(124, 58, 237, 0.2)'
    },
    {
        id: 'catastrophes',
        label: 'Catastrophes',
        icon: Flame,
        color: '#EA580C',
        bgColor: 'rgba(234, 88, 12, 0.2)'
    },
    {
        id: 'terrorisme',
        label: 'Terrorisme',
        icon: AlertTriangle,
        color: '#B91C1C',
        bgColor: 'rgba(185, 28, 28, 0.2)'
    },
    {
        id: 'histoire',
        label: 'Histoire',
        icon: Landmark,
        color: '#0369A1',
        bgColor: 'rgba(3, 105, 161, 0.2)'
    },
    {
        id: 'lieux-hantes',
        label: 'Lieux Hantés',
        icon: Ghost,
        color: '#059669',
        bgColor: 'rgba(5, 150, 105, 0.2)'
    },
    {
        id: 'mysteres',
        label: 'Mystères',
        icon: HelpCircle,
        color: '#7C3AED',
        bgColor: 'rgba(124, 58, 237, 0.2)'
    }
];

export const getCategoryConfig = (id: EventCategory): CategoryConfig => {
    return CATEGORIES.find(c => c.id === id) || CATEGORIES[0];
};
