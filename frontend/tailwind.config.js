/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F8F5F0',
        beige: '#D8C8BC',
        champagne: '#B89B72',
        charcoal: '#171514',
        espresso: '#2A2522',
        taupe: '#6E6259'
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        luxury: '0 24px 60px -15px rgba(23, 21, 20, 0.14)',
        gold: '0 18px 40px -12px rgba(184, 155, 114, 0.35)'
      }
    }
  },
  plugins: []
};
