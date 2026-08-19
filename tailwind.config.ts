import type { Config } from 'tailwindcss'
const config: Config = {
  content: ['./app/**/*.{ts,tsx}','./components/**/*.{ts,tsx}','./lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        verde: { DEFAULT:'#1a4a2e',medio:'#2d6e47',claro:'#3d8f5f',brilho:'#4abe7a',suave:'#e8f5ee' },
        ouro: '#c8a96e',
      },
      fontFamily: {
        serif: ['DM Serif Display','serif'],
        sans: ['DM Sans','sans-serif'],
        mono: ['JetBrains Mono','monospace'],
      },
    },
  },
  plugins: [],
}
export default config
