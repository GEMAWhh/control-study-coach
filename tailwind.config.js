/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        control: {
          50: '#eef7ff',
          100: '#d9edff',
          200: '#b9ddff',
          300: '#88c7ff',
          400: '#51a7ff',
          500: '#2d85f0',
          600: '#1f67cc',
          700: '#1f55a5',
          800: '#214984',
          900: '#1c345a',
        },
        signal: '#18b6a8',
        warning: '#f59e0b',
        danger: '#ef4444',
        ink: '#14213d',
      },
      boxShadow: {
        panel: '0 18px 45px rgba(25, 58, 103, 0.10)',
      },
    },
  },
  plugins: [],
};
