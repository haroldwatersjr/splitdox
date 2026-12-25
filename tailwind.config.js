/** @type {import('tailwindcss').Config} */
const c = (name) => `rgb(var(--${name}) / <alpha-value>)`;
export default {
  content: ['./index.html', './landing.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: c('ink'), 2: c('ink-2') },
        paper: { DEFAULT: c('paper'), 2: c('paper-2') },
        line: c('line'),
        muted: c('muted'),
        accent: { DEFAULT: c('accent'), hover: c('accent-hover'), fg: c('accent-fg'), strong: c('accent-strong') },
        ok: c('ok'),
      },
      fontFamily: {
        display: 'var(--font-display)',
        body: 'var(--font-body)',
        mono: 'var(--font-mono)',
      },
    },
  },
  plugins: [],
};
