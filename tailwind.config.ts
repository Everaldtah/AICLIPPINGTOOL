import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'clip-bg': '#080812',
        'clip-surface': '#0f0f1e',
        'clip-card': '#13132a',
        'clip-border': '#1e1e40',
        'clip-purple': '#7c3aed',
        'clip-violet': '#8b5cf6',
        'clip-indigo': '#6366f1',
        'clip-pink': '#ec4899',
        'clip-cyan': '#06b6d4',
        'clip-green': '#10b981',
        'clip-yellow': '#f59e0b',
        'clip-red': '#ef4444',
        'clip-text': '#e2e8f0',
        'clip-muted': '#64748b',
        'clip-subtle': '#1e293b',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-hero': 'linear-gradient(135deg, #080812 0%, #130a2a 50%, #080812 100%)',
        'gradient-card': 'linear-gradient(135deg, rgba(124,58,237,0.1) 0%, rgba(99,102,241,0.05) 100%)',
        'gradient-purple': 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)',
        'gradient-glow': 'radial-gradient(ellipse at center, rgba(124,58,237,0.3) 0%, transparent 70%)',
      },
      boxShadow: {
        'glow-purple': '0 0 30px rgba(124,58,237,0.4)',
        'glow-sm': '0 0 15px rgba(124,58,237,0.2)',
        'card': '0 4px 24px rgba(0,0,0,0.4)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'shimmer': 'shimmer 2s linear infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(124,58,237,0.3)' },
          '100%': { boxShadow: '0 0 40px rgba(124,58,237,0.6)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}

export default config
