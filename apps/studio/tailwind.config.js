/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'monospace'],
      },
      colors: {
        studio: {
          bg: '#09090d',
          panel: '#111218',
          card: '#171923',
          border: '#252836',
          accent: '#6366f1',
          glow: '#818cf8',
        },
      },
    },
  },
  plugins: [],
};
