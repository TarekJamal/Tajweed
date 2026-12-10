import type { Config } from 'tailwindcss';

/**
 * إعداد Tailwind
 * الألوان مبنية على متغيرات CSS حتى يعمل الوضع الليلي تلقائيًا.
 */
const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        emerald: {
          DEFAULT: '#0B6E4F',
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#0B6E4F',
          700: '#0A5C42',
          800: '#084A36',
          900: '#063A2A',
          950: '#03261B',
        },
        gold: {
          DEFAULT: '#C9A227',
          50: '#FDF9EC',
          100: '#FAF0CE',
          200: '#F3DF9C',
          300: '#E9C967',
          400: '#DDB43F',
          500: '#C9A227',
          600: '#A8841F',
          700: '#85671B',
          800: '#5F4A15',
          900: '#3D2F0E',
        },
        ivory: {
          DEFAULT: '#FAF7F0',
          50: '#FFFEFB',
          100: '#FAF7F0',
          200: '#F3EDE0',
          300: '#E8DFCC',
          400: '#D8CBB0',
        },
        night: {
          DEFAULT: '#1A1A2E',
          50: '#EEEEF5',
          100: '#D6D6E4',
          200: '#B0B0C8',
          300: '#8585A3',
          400: '#5E5E7E',
          500: '#41415C',
          600: '#2E2E46',
          700: '#232338',
          800: '#1A1A2E',
          900: '#12121F',
          950: '#0A0A13',
        },
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        content: 'var(--content)',
        'content-muted': 'var(--content-muted)',
        line: 'var(--line)',
      },
      fontFamily: {
        sans: ['var(--font-ui)', 'Cairo', 'system-ui', 'sans-serif'],
        quran: ['var(--font-quran)', 'Amiri', 'serif'],
        display: ['var(--font-display)', 'Cairo', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -15px rgba(11, 110, 79, 0.25)',
        gold: '0 8px 30px -10px rgba(201, 162, 39, 0.45)',
        float: '0 20px 50px -20px rgba(26, 26, 46, 0.35)',
      },
      backgroundImage: {
        'emerald-gold': 'linear-gradient(135deg, #0B6E4F 0%, #0A5C42 45%, #C9A227 130%)',
        'gold-shine': 'linear-gradient(120deg, #C9A227 0%, #F3DF9C 45%, #C9A227 100%)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.35', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.12)' },
        },
        draw: {
          from: { strokeDashoffset: '1000' },
          to: { strokeDashoffset: '0' },
        },
        aurora: {
          '0%, 100%': { transform: 'translate3d(-5%, -5%, 0) scale(1)' },
          '50%': { transform: 'translate3d(5%, 5%, 0) scale(1.15)' },
        },
      },
      animation: {
        shimmer: 'shimmer 2.5s linear infinite',
        float: 'float 5s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2.8s ease-in-out infinite',
        aurora: 'aurora 18s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
