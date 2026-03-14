/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        primary:    "#14b8a6", // Teal-500
        secondary:  "#1f2937", // Gray-800
        background: "#0f172a", // Slate-900
        surface:    "#1e293b", // Slate-800
        accent:     "#38bdf8", // Sky-400
      },
      boxShadow: {
        'glow-teal': '0 0 20px rgba(20,184,166,0.3)',
        'glow-blue': '0 0 20px rgba(56,189,248,0.3)',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      },
    },
  },
  plugins: [],
}
