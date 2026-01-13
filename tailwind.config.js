/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'healing-green': '#F0F7F4', // 更浅、更有呼吸感的绿
        'healing-blue': '#EEF2FF',  // 极浅蓝
        'soft-text': '#374151',
        'accent-sage': '#6B9080',   // 更高级的莫兰迪绿
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', 'serif'],
        art: ['"Zhi Mang Xing"', 'cursive'], // 这里的艺术字体用于Logo或重要标题
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'gradient': 'gradient 15s ease infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        gradient: {
          '0%, 100%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' },
        }
      }
    },
  },
  plugins: [],
}