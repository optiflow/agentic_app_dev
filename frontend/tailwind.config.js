/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'hdb-blue': '#003366',
        'hdb-red': '#CC0000',
        'hdb-gray': '#F5F5F5',
      }
    },
  },
  plugins: [],
}
