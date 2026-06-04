import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0e1116",
        panel: "#151922",
        line: "#273142",
        mint: "#72f6b4",
        sky: "#7dc8ff",
        gold: "#f5cf6b"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(114,246,180,0.18), 0 18px 60px rgba(0,0,0,0.35)"
      }
    }
  },
  plugins: []
};

export default config;
