import type { Config } from "tailwindcss";

/**
 * THEME TOKENS
 * ---------------------------------------------------------------
 * The whole site is coloured through these tokens (bg-brand, text-accent ...).
 * To re-theme the site, change the hex values below (and the matching
 * --sf-* variables in src/app/globals.css). No other file needs editing.
 */
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary: Royal Blue
        brand: {
          DEFAULT: "#1E3A8A",
          dark: "#0B1B4D",
          deep: "#071236",
          light: "#2B4FB8",
          hover: "#3A63D6",
          tint: "#EEF2FF",
        },
        // Accent: Orange
        accent: {
          DEFAULT: "#F97316",
          light: "#FB923C",
          dark: "#C2410C",
          soft: "#FFF3E8",
        },
        whatsapp: {
          DEFAULT: "#25D366",
          dark: "#20BA5A",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(30, 58, 138, 0.25)",
        card: "0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -12px rgba(30, 58, 138, 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
