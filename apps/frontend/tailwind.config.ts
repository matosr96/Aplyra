import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'Montserrat', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Montserrat', 'system-ui', 'sans-serif'],
      },
      colors: {
        surface: {
          DEFAULT: '#E8EDF2',
          subtle: '#F2F5F8',
          strong: '#D7DFE8',
        },
        ink: {
          DEFAULT: '#2C3947',
          soft: '#445566',
          muted: '#6F7F90',
        },
        brand: {
          DEFAULT: '#547A95',
          soft: '#7A99B0',
          deep: '#3F5E76',
          ink: '#1B2A37',
        },
        gold: {
          DEFAULT: '#C2A56D',
          soft: '#D4BB89',
          deep: '#A88A53',
        },
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(44 57 71 / 0.04), 0 8px 24px -8px rgb(44 57 71 / 0.08)',
        'card-hover': '0 1px 2px 0 rgb(44 57 71 / 0.05), 0 12px 32px -8px rgb(44 57 71 / 0.12)',
        'inner-soft': 'inset 0 1px 2px 0 rgb(44 57 71 / 0.04)',
      },
      borderRadius: {
        xl: '14px',
        '2xl': '20px',
      },
      backgroundImage: {
        'hero-glow':
          'radial-gradient(circle at 20% 0%, rgba(84,122,149,0.12), transparent 50%), radial-gradient(circle at 90% 30%, rgba(194,165,109,0.10), transparent 45%)',
        'glass-gradient':
          'linear-gradient(135deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.1) 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        blob: {
          '0%': {
            transform: 'translate(0px, 0px) scale(1)',
          },
          '33%': {
            transform: 'translate(30px, -50px) scale(1.1)',
          },
          '66%': {
            transform: 'translate(-20px, 20px) scale(0.9)',
          },
          '100%': {
            transform: 'translate(0px, 0px) scale(1)',
          },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'fade-in': 'fade-in 0.8s ease-out both',
        blob: 'blob 7s infinite alternate',
        'blob-slow': 'blob 10s infinite alternate-reverse',
      },
    },
  },
  plugins: [],
};

export default config;
