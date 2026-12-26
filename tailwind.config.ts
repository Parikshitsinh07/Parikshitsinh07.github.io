import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0B0B0F',
          secondary: '#101014',
          surface: '#16161D',
        },
        accent: {
          lime: '#C6FF00',
          purple: '#8B5CF6',
          purpleSoft: '#A78BFA',
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#CBD5E1',
          muted: '#94A3B8',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        lime: '0 0 24px rgba(198, 255, 0, 0.28)',
        'lime-sm': '0 0 16px rgba(198, 255, 0, 0.20)',
        purple: '0 0 36px rgba(139, 92, 246, 0.22)',
      },
    },
  },
  plugins: [],
};

export default config;
