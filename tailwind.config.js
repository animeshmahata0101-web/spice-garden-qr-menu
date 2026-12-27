/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: '#FAF7F2',
        ink: '#1C1917',
        terracotta: '#C84B31',
        saffron: '#D97706',
        herb: '#15803D',
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(28, 25, 23, 0.08)',
        card: '0 4px 18px -4px rgba(28, 25, 23, 0.06)',
      },
    },
  },
  plugins: [],
}
