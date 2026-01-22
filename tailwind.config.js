/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'void': '#050505',
                'charcoal': '#0a0a0a',
                'obsidian': '#121212',
                'slate': '#1a1a1a',
                'graphite': '#252525',
                'ash': '#3a3a3a',
                'mist': '#888888',
                'bone': '#e0e0e0',
                'ivory': '#f5f5f5',
                'blood': '#4a0404',
                'crimson': '#8b0000',
                'ember': '#ff4444',
            },
            fontFamily: {
                serif: ['"Playfair Display"', 'Georgia', 'serif'],
                sans: ['"Inter"', 'system-ui', 'sans-serif'],
                mono: ['"JetBrains Mono"', '"Space Mono"', 'monospace'],
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
                'float': 'float 6s ease-in-out infinite',
                'glow': 'glow 2s ease-in-out infinite alternate',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                glow: {
                    '0%': { boxShadow: '0 0 5px #4a0404, 0 0 10px #4a0404' },
                    '100%': { boxShadow: '0 0 10px #8b0000, 0 0 20px #8b0000, 0 0 30px #4a0404' },
                },
            },
            backdropBlur: {
                xs: '2px',
            },
        },
    },
    plugins: [],
}
