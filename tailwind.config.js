/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        green: {
          700: '#2d6a4f',
          800: '#1b4332',
          900: '#081c15',
        },
        golden: {
          300: '#ffd166',
          400: '#f4a93b',
          500: '#e9921d',
        },
        cream: '#fdf6e3',
        soil: '#8B5E3C',
        'soil-light': '#c49a6c',
      },
      fontFamily: {
        hindi: ['Noto Sans Devanagari', 'sans-serif'],
      },
      fontSize: {
        base: ['18px', '1.6'],
        lg: ['20px', '1.6'],
        xl: ['22px', '1.5'],
        '2xl': ['26px', '1.4'],
        '3xl': ['30px', '1.3'],
      },
      minHeight: {
        touch: '56px',
      },
    },
  },
  plugins: [],
};
