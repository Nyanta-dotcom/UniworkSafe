/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        page: '#f4f2ee',
        line: '#e0e0e0',
        muted: '#666666',
        field: '#edf3f8',
        banner: '#a0b4b7',
        brand: { DEFAULT: '#0a66c2', dark: '#004182', soft: '#eaf3fc' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
