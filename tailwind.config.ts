import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#12211F",
        teal: {
          DEFAULT: "#0F3D3E",
          dark: "#0A2B2C",
          light: "#175C5D",
        },
        gold: {
          DEFAULT: "#C6963F",
          light: "#E4C482",
          dark: "#9C7429",
        },
        sage: "#E7EFE9",
        cream: "#FBF9F5",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
      },
      borderRadius: {
        card: "1.25rem",
      },
      boxShadow: {
        soft: "0 20px 60px -20px rgba(15, 61, 62, 0.25)",
      },
    },
  },
  plugins: [],
};
export default config;
