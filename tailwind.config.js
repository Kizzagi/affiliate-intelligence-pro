/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#050811',
        navy: {
          950: '#050811',
          900: '#0A101F',
          800: '#0F172A',
          700: '#1E293B',
        },
        gold: {
          400: '#E5BE5C',
          500: '#D4AF37',
          600: '#B5922B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
