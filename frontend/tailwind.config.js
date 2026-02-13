/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'light-blue': '#2F80ED',
        'dark-blue': '#1E5FD2',
        'primary-white': '#FFFFFF',
        'black-900': '#111827',
        'gray-750': '#6B7280',
        'gray-450': '#9CA3AF',
        'inactive-border': '#D1D5DB',
        'light-gray': '#F3F4F6',
      },
    },
  },
  plugins: [],
}
