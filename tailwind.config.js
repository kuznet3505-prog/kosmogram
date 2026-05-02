/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'space-base': '#0a0a1a',
        'space-deep': '#0d0d2b',
        'cyan': '#00d4ff',
        'cyan-bright': '#00e5ff',
        'nebula-purple': '#2d1b69',
        'nebula-violet': '#1a0a3d',
        'nebula-bright': '#4a1a8a',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  safelist: [
    'glass',
    'glow-cyan',
    'glow-cyan-box',
    'bubble-animate',
    'space-root',
    'nebula',
    'nebula-1',
    'nebula-2',
    'nebula-3',
  ],
  plugins: [],
}
