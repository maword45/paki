import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefbf3',
          100: '#d6f5e3',
          200: '#b0eacb',
          300: '#7dd9ae',
          400: '#47c18c',
          500: '#22a571', // primary
          600: '#168558',
          700: '#126a47',
          800: '#11543a',
          900: '#0f4530',
          950: '#082a1d',
        },
        slate: {
          50: '#0f172a',
          100: '#0f172a', // Title text (very dark)
          200: '#1e293b', // Primary body text (dark slate)
          300: '#334155', // Secondary body text / icons
          400: '#64748b', // Muted text / labels
          500: '#94a3b8', // Slate-400 (lighter gray)
          600: '#cbd5e1', // Slate-300 (light gray border)
          700: '#e2e8f0', // Slate-200 (very light gray)
          800: '#f1f5f9', // Slate-100 (lightest gray)
          900: '#f8fafc', // Slate-50 (off-white)
          950: '#ffffff', // Pure white
        },
        surface: {
          900: '#f1f5f9', // Main Page Background
          800: '#ffffff', // Card / Sidebar / Header Background
          700: '#f8fafc', // Secondary elements (inputs, workspace switcher)
          600: '#e2e8f0', // Primary borders
          500: '#cbd5e1', // Secondary borders
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-brand': 'linear-gradient(135deg, #22a571 0%, #168558 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-8px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
