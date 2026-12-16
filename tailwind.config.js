/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        background: 'var(--bg)',
        secondary: 'var(--secondary)',
        elevated: 'var(--elevated)',
        active: 'var(--active)',
        border: 'var(--border)',
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        'accent-text': 'var(--accent-text)',
        'accent-foreground': 'var(--accent-text)',
        success: 'var(--success)',
        primary: 'var(--primary)',
        'secondary-text': 'var(--secondary-text)',
        muted: 'var(--muted)',
        'focus-ring': 'var(--focus-ring)',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
      },
      borderRadius: {
        DEFAULT: '8px',
        sm: '6px',
        md: '12px',
        lg: '16px',
        xl: '24px',
      },
      width: {
        sidebar: '240px',
      },
    },
  },
  plugins: [],
}
