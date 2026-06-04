/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        msOrange: "#FF823C",
        msOrangeLight: "#FFF0E6",
        msBlue: "#007AFF", 
        msRed: "#EF4444",
        msGray: "#F3F4F6",
        msDarkGray: "#4B5563",
        msText: "#374151"
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
