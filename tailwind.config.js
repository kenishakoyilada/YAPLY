/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        yaply: {
          bg: '#0B0B12',
          surface: '#12121D',
          card: '#161624',
          purple: '#A855F7',
          violet: '#7C3AED',
          cyan: '#22D3EE',
          muted: '#A1A1AA',
          border: 'rgba(255,255,255,0.10)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 36px -10px rgba(168, 85, 247, 0.45)',
        'glow-cyan': '0 0 32px -10px rgba(34, 211, 238, 0.40)',
        card: '0 10px 30px -15px rgba(0, 0, 0, 0.55)',
      },
      backgroundImage: {
        'yaply-gradient': 'linear-gradient(135deg, #A855F7 0%, #7C3AED 55%, #22D3EE 100%)',
        'yaply-subtle': 'radial-gradient(circle at top, rgba(168,85,247,0.14), transparent 55%)',
      },
    },
  },
  plugins: [],
};
