/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0f172a', // slate-900
        card: 'rgba(30, 41, 59, 0.7)', // slate-800 with opacity
        primary: '#3b82f6', // blue-500
        accent: '#8b5cf6', // violet-500
      }
    },
  },
  plugins: [],
}
