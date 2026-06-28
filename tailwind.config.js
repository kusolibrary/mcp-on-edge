/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        bg: "#0a0a0b",
        "bg-elev": "#111113",
        spacex: "#0066FF",
        openai: "#10A37F",
        ok: "#10b981",
        danger: "#f43f5e",
        ash: {
          50: "#fafafa",
          100: "#f4f4f5",
          200: "#e4e4e7",
          300: "#d4d4d8",
          400: "#a1a1aa",
          500: "#71717a",
          600: "#52525b",
          700: "#3f3f46",
          800: "#27272a",
          900: "#18181b",
        },
      },
      fontFamily: {
        display: ['"Instrument Serif"', "Times New Roman", "serif"],
        body: [
          "Geist",
          "-apple-system",
          "BlinkMacSystemFont",
          "PingFang SC",
          "sans-serif",
        ],
        mono: ['"Geist Mono"', "SF Mono", "Menlo", "monospace"],
      },
      borderRadius: {
        pill: "999px",
      },
      transitionTimingFunction: {
        ease: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
