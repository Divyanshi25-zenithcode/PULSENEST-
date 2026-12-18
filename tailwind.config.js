/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Orbitron"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        nest: {
          mint: '#A7F3D0',
          mintDark: '#10B981',
          lavender: '#DDD6FE',
          lavenderDark: '#8B5CF6',
          sky: '#BAE6FD',
          skyDark: '#0EA5E9',
          peach: '#FED7AA',
          peachDark: '#F97316',
          ivory: '#FAF9F5',
          navy: '#0B1120',
          navyCard: '#111A2E',
          plum: '#140919',
          gold: '#E9B464',
        },
      },
      animation: {
        'pulse-slow': 'pulse 5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
