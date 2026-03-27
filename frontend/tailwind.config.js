/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          950: '#09090b',
          900: '#111114',
          800: '#17171b',
          700: '#202027',
        },
        brand: {
          cyan: '#64d2ff',
          blue: '#0a84ff',
          gold: '#ff9f0a',
          coral: '#ff453a',
        },
      },
      fontFamily: {
        sans: ['SF Pro Text', 'SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['SF Pro Display', 'SF Pro Text', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['SF Mono', 'JetBrains Mono', 'Consolas', 'monospace'],
      },
      boxShadow: {
        glow: '0 24px 90px rgba(10, 132, 255, 0.12)',
        panel: '0 20px 60px rgba(0, 0, 0, 0.34)',
      },
      backgroundImage: {
        'hero-radial':
          'radial-gradient(circle at top left, rgba(255, 255, 255, 0.09), transparent 24%), radial-gradient(circle at top right, rgba(10, 132, 255, 0.09), transparent 24%), linear-gradient(180deg, rgba(14, 14, 17, 0.98), rgba(8, 8, 10, 1))',
      },
    },
  },
  plugins: [],
};
