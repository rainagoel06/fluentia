import type { Config } from 'tailwindcss'
const v = (n: string) => `rgb(var(--${n}) / <alpha-value>)`
export default {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { 
      fog: v('fog'), paper: v('paper'), ink: v('ink'), moss: v('moss'), line: v('line'),
      deep: v('deep'), pine: v('pine'), violet: v('violet'), butter: v('butter'),
      'butter-hover': v('butter-hover'), cream: v('cream'), lavender: v('lavender'), terra: v('terra'),
      'deep-purple': v('deep'), 'rich-purple': v('pine'), 'soft-purple': v('violet'),
      'pale-lavender': v('lavender'), 'warm-ivory': v('fog'), 'pure-white': v('paper'),
      'pastel-yellow': v('butter'), 'soft-butter': v('cream'), 'dark-ink': v('ink'),
      'muted-purple': v('moss'), 'soft-border': v('line'),
      jade: v('butter'), tan: v('cream')
    },
    fontFamily: { serif: ['"Source Serif 4"', 'Georgia', 'serif'], sans: ['Inter', 'system-ui', 'sans-serif'] },
  } },
} satisfies Config
