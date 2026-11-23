/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Archivo Black"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        serif: ['Newsreader', 'serif'],
      },
      colors: {
        ink: '#181818',
        carmim: '#C81E1E',
        pine: '#166534',
      },
    },
  },
  plugins: [],
}
