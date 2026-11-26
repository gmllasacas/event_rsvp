/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#AE3738',
          'red-dark': '#8E2829',
          'red-light': '#C94243',
          cream: '#FEF8ED',
          'cream-dark': '#F5EBD7',
          'cream-light': '#FFFDF9',
          black: '#18181B',
        },
      },
      fontFamily: {
        brand: ['"Montserrat"', '"Inter"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', '"Montserrat"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'levitate': 'levitate 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
