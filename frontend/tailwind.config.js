/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      colors: {
        void: {
          950: '#04040b',
          900: '#07070f',
          800: '#0c0c1a',
          700: '#111124',
          600: '#17172e',
          500: '#1e1e38',
        },
        neon: {
          cyan:   '#00d9ff',
          purple: '#8b5cf6',
          green:  '#00ff9f',
          red:    '#ff4757',
          yellow: '#ffd32a',
        },
      },
      backgroundImage: {
        'grid-dark': "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M0 40L40 0H20L0 20M40 40V20L20 40'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        'gradient-auth': 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(139,92,246,0.15) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(0,217,255,0.08) 0%, transparent 50%)',
        'gradient-card': 'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
        'gradient-btn':  'linear-gradient(135deg, #00d9ff 0%, #8b5cf6 100%)',
        'gradient-btn-hover': 'linear-gradient(135deg, #22e5ff 0%, #a070ff 100%)',
      },
      boxShadow: {
        'neon-cyan':   '0 0 24px rgba(0,217,255,0.25), 0 0 8px rgba(0,217,255,0.1)',
        'neon-purple': '0 0 24px rgba(139,92,246,0.25), 0 0 8px rgba(139,92,246,0.1)',
        'neon-green':  '0 0 24px rgba(0,255,159,0.25)',
        'card':        '0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.04)',
        'card-hover':  '0 16px 48px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)',
        'modal':       '0 24px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.06)',
        'input-focus': '0 0 0 3px rgba(0,217,255,0.15)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'slide-up': { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'pulse-neon': { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.6' } },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        'fade-in':    'fade-in 0.3s ease-out',
        'slide-up':   'slide-up 0.4s ease-out',
        'pulse-neon': 'pulse-neon 2s ease-in-out infinite',
        'spin-slow':  'spin-slow 2s linear infinite',
      },
    },
  },
  plugins: [],
};
