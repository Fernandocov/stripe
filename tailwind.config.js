/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        stripe: {
          purple: '#635bff',
          'purple-dark': '#4f46e5',
          'purple-light': '#8b85ff',
        },
      },
    },
  },
  plugins: [],
}
