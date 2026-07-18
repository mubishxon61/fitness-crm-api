/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        body:    ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      colors: {
        // ── Ink (dark backgrounds) ──
        ink: {
          900: '#0E1013',
          800: '#14171C',
          700: '#1A1E26',
          600: '#222730',
          500: '#2A303A',
          400: '#8892A0',
        },
        // ── Bone (light text) ──
        bone: {
          100: '#F4F6F8',
          200: '#CDD5DF',
          300: '#9BAAB8',
        },
        // ── Volt (accent neon-green) ──
        volt:      '#C8FF3D',
        'volt-glow':'#D9FF6B',
        // ── Live status colors ──
        'live-green':   '#22C55E',
        'live-greenBg': '#052E16',
        'live-amber':   '#F59E0B',
        'live-amberBg': '#1C1400',
        'live-red':     '#EF4444',
        'live-redBg':   '#2A0808',
      },
      boxShadow: {
        card: '0 2px 12px rgba(0,0,0,0.45)',
        volt: '0 0 18px rgba(200,255,61,0.25)',
      },
      keyframes: {
        'pulse-ring': {
          '0%, 100%': { opacity: '0.5', transform: 'scale(1)' },
          '50%':       { opacity: '0.1', transform: 'scale(1.18)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 2s ease-in-out infinite',
        'fade-up':    'fade-up 0.22s ease-out both',
      },
    },
  },
  plugins: [],
};
