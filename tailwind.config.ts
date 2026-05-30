import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          light: "#f5d27a",
          DEFAULT: "#d4af37",
          dark: "#b8860b",
        },
      },
      fontFamily: {
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      animation: {
        "gold-shimmer": "goldShimmer 4s ease-in-out infinite",
      },
      keyframes: {
        goldShimmer: {
          "0%, 100%": { filter: "drop-shadow(0 0 8px rgba(212, 175, 55, 0.4))" },
          "50%": { filter: "drop-shadow(0 0 14px rgba(212, 175, 55, 0.6))" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
