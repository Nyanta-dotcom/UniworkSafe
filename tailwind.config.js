const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // Màu giao diện lấy từ biến CSS trong src/index.css để đổi sáng/tối.
      colors: {
        surface: v('surface'),
        page: v('page'),
        line: v('line'),
        muted: v('muted'),
        field: v('field'),
        link: v('link'),
        banner: '#a0b4b7',
        ink: { DEFAULT: '#475569', dark: '#334155' },
        brand: { DEFAULT: '#0a66c2', dark: '#004182', soft: v('brand-soft') },
        slate: { 50: v('slate-50'), 100: v('slate-100'), 200: v('slate-200'), 300: v('slate-300'), 400: v('slate-400'), 500: v('slate-500'), 600: v('slate-600'), 700: v('slate-700'), 800: v('slate-800'), 900: v('slate-900') },
        emerald: { 50: v('emerald-50'), 200: v('emerald-200'), 600: v('emerald-600'), 700: v('emerald-700'), 800: v('emerald-800') },
        amber: { 50: v('amber-50'), 200: v('amber-200'), 500: v('amber-500'), 700: v('amber-700'), 800: v('amber-800'), 900: v('amber-900') },
        red: { 50: v('red-50'), 100: v('red-100'), 200: v('red-200'), 300: v('red-300'), 600: v('red-600'), 700: v('red-700'), 800: v('red-800') },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
