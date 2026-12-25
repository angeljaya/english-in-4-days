/** @type {import('tailwindcss').Config} */
export default {
  // las clases dark: siguen el tema elegido en la app, no el del teléfono
  darkMode: ['class', '.theme-dark'],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0b1220',
        panel: '#111a2e',
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        danger: '#f43f5e',
        info: '#38bdf8',
        warn: '#f59e0b',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};