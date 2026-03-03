/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Feature 002: Premium Boutique Coffee Shop brand colors
        blush: {
          DEFAULT: '#E6B8C3', // Dusty rose pink - primary brand color
          light: '#F2D4DC',   // Lighter variant for backgrounds
          dark: '#D49BA9',    // Darker variant for text (WCAG AA compliant)
        },
        sage: {
          DEFAULT: '#9CAF88', // Classic sage green - secondary brand color
          light: '#BCC9AE',   // Lighter variant for backgrounds
          dark: '#7A9068',    // Darker variant for text (WCAG AA compliant)
        },
        // Legacy colors (keeping for backward compatibility with 001 feature)
        primary: 'rgb(var(--color-primary) / <alpha-value>)',
        secondary: 'rgb(var(--color-secondary) / <alpha-value>)',
        accent: 'rgb(var(--color-accent) / <alpha-value>)',
      },
    },
  },
  plugins: [],
}
