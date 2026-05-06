import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#141414",
        card: {
          DEFAULT: "#1C1C1C",
          light: "#222222",
        },
        secondary: "#222222",
        border: "#1E1E1E",
        purple: {
          DEFAULT: "#9B5DE5",
          glow: "rgba(155, 93, 229, 0.5)",
        },
        pink: {
          DEFAULT: "#F72585",
          glow: "rgba(247, 37, 133, 0.5)",
        },
        green: {
          DEFAULT: "#4CAF50",
        },
      },
      fontFamily: {
        bebas: ["var(--font-bebas)", "sans-serif"],
        inter: ["var(--font-inter)", "sans-serif"],
      },
      animation: {
        "glitch": "glitch 0.3s cubic-bezier(.25, .46, .45, .94) both infinite",
        "gradient-border": "gradient-border 3s linear infinite",
      },
      keyframes: {
        glitch: {
          "0%, 100%": {
            transform: "translate(0)",
          },
          "20%": {
            transform: "translate(-2px, 2px)",
          },
          "40%": {
            transform: "translate(-2px, -2px)",
          },
          "60%": {
            transform: "translate(2px, 2px)",
          },
          "80%": {
            transform: "translate(2px, -2px)",
          },
        },
        "gradient-border": {
          "0%, 100%": {
            background: "linear-gradient(45deg, #9B5DE5, #F72585, #9B5DE5)",
          },
          "50%": {
            background: "linear-gradient(45deg, #F72585, #9B5DE5, #F72585)",
          },
        },
      },
    },
  },
  plugins: [],
};

export default config;
