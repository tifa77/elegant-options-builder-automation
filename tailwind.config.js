/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0A0A0A',
        surface: '#111111',
        elevated: 'rgba(255, 255, 255, 0.04)',
        border: 'rgba(0, 170, 255, 0.15)',
        accent: {
          DEFAULT: '#00AAFF',
          glow: 'rgba(0, 170, 255, 0.5)',
        },
        primary: '#FFFFFF',
        secondary: '#A1A1AA',
      },
      fontFamily: {
        arabic: ['Cairo', 'sans-serif'],
        english: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 4px 30px rgba(0, 0, 0, 0.1)',
        'glow': '0 0 15px rgba(0, 170, 255, 0.3)',
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}
