/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          50: '#FDFCFA',
          100: '#F5F0E8',
          200: '#E8E0D5',
          300: '#D4C9B8',
        },
        note: {
          coral: '#FF8A80',
          cream: '#FFE082',
          pink: '#F8BBD9',
          mint: '#A5D6A7',
          lavender: '#CE93D8',
        },
      },
      fontFamily: {
        hand: ['Caveat', 'cursive'],
        serif: ['Noto Serif SC', 'serif'],
      },
      boxShadow: {
        'note': '0 2px 8px rgba(0,0,0,0.08), 0 8px 24px rgba(0,0,0,0.06)',
        'note-hover': '0 4px 12px rgba(0,0,0,0.12), 0 12px 32px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
}
