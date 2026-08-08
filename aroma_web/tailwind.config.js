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
        'burnt-orange': '#C4652A',
        'off-white': '#F5F1EA',
        muted: '#A0A0A0',
        'muted-dark': '#6B6B6B',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Inter', 'Manrope', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-gold': 'linear-gradient(135deg, #C9A24B 0%, #D4AF37 50%, #A07D2E 100%)',
        'gradient-dark': 'linear-gradient(180deg, #0E0E10 0%, #1A1A1E 100%)',
        'gradient-card': 'linear-gradient(145deg, rgba(34,34,40,0.8) 0%, rgba(26,26,30,0.6) 100%)',
      },
      boxShadow: {
        'glow-gold': '0 0 20px rgba(201, 162, 75, 0.15)',
        'glow-gold-lg': '0 0 40px rgba(201, 162, 75, 0.25)',
        'card': '0 8px 32px rgba(0, 0, 0, 0.4)',
        'card-hover': '0 16px 48px rgba(0, 0, 0, 0.6)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      animation: {
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(201, 162, 75, 0.4)' },
          '50%': { boxShadow: '0 0 0 12px rgba(201, 162, 75, 0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
}
