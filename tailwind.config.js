/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFDF7',
          100: '#FAF6EE',
          200: '#F3EBDD'
        },
        leaf: {
          50: '#EEF8F0',
          100: '#D6EFDA',
          200: '#AEDFB7',
          400: '#5BB96B',
          500: '#3E9D4F',
          600: '#2E7D32',
          700: '#236027'
        },
        tangerine: {
          50: '#FFF5EB',
          100: '#FFE4CA',
          300: '#FFB573',
          400: '#FF9847',
          500: '#F57C20',
          600: '#D6610E'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Fredoka"', '"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 8px 30px rgba(35, 96, 39, 0.07)',
        card: '0 4px 20px rgba(35, 48, 36, 0.06)',
        pop: '0 10px 25px rgba(245, 124, 32, 0.16)'
      }
    }
  },
  plugins: []
};
