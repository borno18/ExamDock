/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        midnight: {
          950: '#07090e',
          900: '#0b101b',
          850: '#0f172a',
          800: '#162036',
          700: '#1e2d4d',
        }
      },
      fontFamily: {
        sans: [
          '"Segoe UI Variable Display"',
          '"Segoe UI"',
          '-apple-system',
          'BlinkMacSystemFont',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif'
        ],
        mono: ['"Cascadia Code"', 'Consolas', 'Menlo', 'monospace']
      },
      boxShadow: {
        'glow-rose': '0 0 24px -4px rgba(244, 63, 94, 0.35)',
        'glow-blue': '0 0 24px -4px rgba(59, 130, 246, 0.35)',
        'glow-green': '0 0 24px -4px rgba(16, 185, 129, 0.35)',
        'glow-amber': '0 0 24px -4px rgba(245, 158, 11, 0.35)',
        'glow-purple': '0 0 24px -4px rgba(168, 85, 247, 0.35)',
        'glow-teal': '0 0 24px -4px rgba(20, 184, 166, 0.35)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'widget': '0 12px 40px -10px rgba(0, 0, 0, 0.45)'
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
