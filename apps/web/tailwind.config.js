/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#eef4ff', 100: '#dce8ff', 500: '#3867e8', 600: '#2852d7', 700: '#2144b7', 900: '#16264c' },
        ink: '#172033',
        muted: '#697386',
        canvas: '#f5f7fb'
      },
      boxShadow: {
        card: '0 8px 30px rgba(22, 38, 76, 0.055)',
        soft: '0 2px 12px rgba(22, 38, 76, 0.05)'
      },
      borderRadius: { '2xl': '1.1rem' }
    }
  },
  plugins: []
};
