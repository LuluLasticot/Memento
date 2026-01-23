import { useState, useEffect } from 'react';
import { Map, Compass, Filter, ChevronRight, X } from 'lucide-react';

const ONBOARDING_KEY = 'memento_onboarding_complete';

interface OnboardingStep {
    icon: React.ReactNode;
    title: string;
    description: string;
}

const steps: OnboardingStep[] = [
    {
        icon: <Map size={32} />,
        title: 'Explorez la carte',
        description: 'Cliquez sur les marqueurs pour découvrir les événements sombres de l\'histoire.'
    },
    {
        icon: <Filter size={32} />,
        title: 'Filtrez par catégorie',
        description: 'Utilisez les filtres en bas pour afficher uniquement certains types d\'événements.'
    },
    {
        icon: <Compass size={32} />,
        title: 'Raccourcis clavier',
        description: 'N = suivant, P = précédent, Échap = fermer. Flèches ← → aussi supportées.'
    }
];

export function Onboarding() {
    const [isVisible, setIsVisible] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        const completed = localStorage.getItem(ONBOARDING_KEY);
        if (!completed) {
            // Delay to show after intro
            const timer = setTimeout(() => setIsVisible(true), 3500);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            handleComplete();
        }
    };

    const handleComplete = () => {
        localStorage.setItem(ONBOARDING_KEY, 'true');
        setIsVisible(false);
    };

    if (!isVisible) return null;

    const step = steps[currentStep];

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(0, 0, 0, 0.85)',
                backdropFilter: 'blur(8px)'
            }}
        >
            <div
                style={{
                    backgroundColor: '#111',
                    border: '1px solid #333',
                    borderRadius: '16px',
                    padding: '32px',
                    maxWidth: '400px',
                    width: '90%',
                    textAlign: 'center',
                    position: 'relative'
                }}
            >
                {/* Close button */}
                <button
                    onClick={handleComplete}
                    style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        background: 'none',
                        border: 'none',
                        color: '#666',
                        cursor: 'pointer',
                        padding: '4px'
                    }}
                >
                    <X size={20} />
                </button>

                {/* Icon */}
                <div
                    style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(139, 0, 0, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 20px',
                        color: '#8b0000'
                    }}
                >
                    {step.icon}
                </div>

                {/* Title */}
                <h3 style={{
                    color: '#fff',
                    fontSize: '1.25rem',
                    fontWeight: 600,
                    marginBottom: '12px'
                }}>
                    {step.title}
                </h3>

                {/* Description */}
                <p style={{
                    color: '#999',
                    fontSize: '0.9rem',
                    lineHeight: 1.6,
                    marginBottom: '24px'
                }}>
                    {step.description}
                </p>

                {/* Progress dots */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '8px',
                    marginBottom: '24px'
                }}>
                    {steps.map((_, i) => (
                        <div
                            key={i}
                            style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                backgroundColor: i === currentStep ? '#8b0000' : '#333'
                            }}
                        />
                    ))}
                </div>

                {/* Button */}
                <button
                    onClick={handleNext}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        width: '100%',
                        padding: '12px 24px',
                        backgroundColor: '#8b0000',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '0.95rem',
                        fontWeight: 500,
                        cursor: 'pointer',
                        transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#a00'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#8b0000'}
                >
                    {currentStep < steps.length - 1 ? 'Suivant' : 'Commencer'}
                    <ChevronRight size={18} />
                </button>

                {/* Skip */}
                {currentStep < steps.length - 1 && (
                    <button
                        onClick={handleComplete}
                        style={{
                            marginTop: '12px',
                            background: 'none',
                            border: 'none',
                            color: '#666',
                            fontSize: '0.85rem',
                            cursor: 'pointer'
                        }}
                    >
                        Passer le tutoriel
                    </button>
                )}
            </div>
        </div>
    );
}
