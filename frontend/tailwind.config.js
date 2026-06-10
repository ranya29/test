/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#F4F8FB',
          100: '#E8F0F7',
          200: '#D6E6F2',
          300: '#BFD8EA',
          400: '#5FA8D3', // Accent Action
          500: '#3E6F97', // Mid Blue
          600: '#1F3A5F', // Deep Blue (Brand)
          700: '#162C4A',
          800: '#0E1D31',
          900: '#070F1A',
          950: '#04070D',
        },
        space: {
          900: '#0F172A', // Main background
          800: '#1E293B', // Card background
          700: '#334155',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
