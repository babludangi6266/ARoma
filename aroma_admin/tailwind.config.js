/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        charcoal: '#0E0E10',
        surface: '#1A1A1E',
        card: '#222228',
        gold: '#C9A24B',
        'gold-light': '#D4AF37',
        'gold-dim': '#A07D2E',
        maroon: '#8B2E2E',
        'off-white': '#F5F1EA',
        muted: '#A0A0A0',
        'muted-dark': '#6B6B6B',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
