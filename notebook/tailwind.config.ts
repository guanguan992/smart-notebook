import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // 背景色
        paper: '#f5f0e8',
        // 主色
        ink: '#1a1a2e',
        gold: '#c9a84c',
        // 标签色
        idea: '#b85a2c',
        note: '#2a7f7f',
        memo: '#c84b31',
        // 辅助色
        'paper-dark': '#e8e0d0',
        'ink-light': '#3a3a4e',
      },
      fontFamily: {
        serif: ['Noto Serif SC', 'serif'],
        sans: ['Noto Sans SC', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      maxWidth: {
        'mobile': '480px',
      },
      keyframes: {
        'slide-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'translateY(0)' } },
        'fade-in': { from: { opacity: '0', transform: 'translateX(-50%) translateY(10px)' }, to: { opacity: '1', transform: 'translateX(-50%) translateY(0)' } },
      },
      animation: {
        'slide-up': 'slide-up 0.3s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
      },
    },
  },
  plugins: [],
}

export default config
