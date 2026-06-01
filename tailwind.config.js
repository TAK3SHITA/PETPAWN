/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './pages/**/*.html',
    './js/**/*.js',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body:    ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        paw: {
          50:  '#fef9f0',
          100: '#fdf0d5',
          200: '#f9d89a',
          300: '#f4bc5e',
          400: '#eea030',
          500: '#d97b18',
          600: '#b85f10',
          700: '#94470d',
          800: '#723510',
          900: '#5a2b10',
        },
        bark: {
          50:  '#fdf6ee',
          100: '#f5e8d0',
          200: '#e9cfa0',
          300: '#d9af6d',
          400: '#c99044',
          500: '#b87a2a',
          600: '#8f6020',
          700: '#6b481a',
          800: '#4d3214',
          900: '#3d2d23',
        },
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
