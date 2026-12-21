/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        cute: ['Quicksand', 'sans-serif'],
      },
      colors: {
        love: {
          bg: '#FFF5F7',
          primary: '#FF6B8B',
          secondary: '#FFB3C6',
          dark: '#4A2C35',
        }
      }
    },
  },
  plugins: [],
}