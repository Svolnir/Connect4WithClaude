/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'board-blue': '#2563eb',
        'piece-red': '#dc2626',
        'piece-yellow': '#facc15',
      },
    },
  },
  plugins: [],
}
