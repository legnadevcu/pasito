/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#FAF7F2',
        surface: '#FFFFFF',
        primary: {
          DEFAULT: '#4F9D8F',
          dark: '#2F7468',
          light: '#DCEFEA',
        },
        accent: '#F4A97F',
        ink: '#2B2D42',
        muted: '#6B7280',
        border: '#E8E2D9',
        success: '#6BBF8E',
        warning: '#F2C14E',
        error: '#E07A7A',
        relevance: {
          alta: '#E07A7A',
          media: '#F2C14E',
          baja: '#7FB2D9',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'Inter',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        soft: '0 2px 12px rgba(43, 45, 66, 0.06)',
      },
    },
  },
  plugins: [],
};
