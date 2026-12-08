/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#060607',
        ink: '#0d0d10',
        ivory: '#F4EFE6',
        mist: '#A39D90',
        smoke: '#6E695F',
        gold: {
          50: '#FBF6EA',
          100: '#F3E7C6',
          200: '#E9D3A0',
          300: '#DCBF85',
          400: '#C9A35E',
          500: '#B08A47',
          600: '#8C6B33',
          700: '#5E4622',
        },
        line: 'rgba(233, 211, 160, 0.13)',
      },
      fontFamily: {
        display: ['"El Messiri"', '"Cormorant Garamond"', 'serif'],
        serif: ['"Cormorant Garamond"', '"El Messiri"', 'serif'],
        sans: ['"IBM Plex Sans Arabic"', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        luxe: '0.32em',
      },
      boxShadow: {
        gold: '0 0 0 1px rgba(233,211,160,.35), 0 18px 60px -18px rgba(201,163,94,.45)',
        deep: '0 40px 120px -40px rgba(0,0,0,.9)',
      },
      keyframes: {
        shimmer: { '0%': { backgroundPosition: '200% 50%' }, '100%': { backgroundPosition: '-200% 50%' } },
        drift: {
          '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '50%': { transform: 'translate3d(4%,-6%,0) scale(1.08)' },
        },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        spinSlow: { to: { transform: 'rotate(360deg)' } },
        rise: { '0%': { transform: 'translateY(0)', opacity: 0 }, '15%': { opacity: 1 }, '100%': { transform: 'translateY(-110vh)', opacity: 0 } },
      },
      animation: {
        shimmer: 'shimmer 6s linear infinite',
        drift: 'drift 18s ease-in-out infinite',
        floaty: 'floaty 7s ease-in-out infinite',
        'spin-slow': 'spinSlow 24s linear infinite',
        'spin-slower': 'spinSlow 48s linear infinite',
        rise: 'rise linear infinite',
      },
    },
  },
  plugins: [],
}
