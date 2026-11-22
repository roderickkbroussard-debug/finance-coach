import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        canvas: "var(--canvas)",
        surface: "var(--surface)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        line: "var(--line)",
        moss: {
          50: "var(--moss-50)",
          100: "var(--moss-100)",
          200: "var(--moss-200)",
          300: "var(--moss-300)",
          500: "var(--moss-500)",
          600: "var(--moss-600)",
          700: "var(--moss-700)",
          800: "var(--moss-800)",
          950: "var(--moss-950)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 10px 30px rgba(39, 75, 54, 0.12)",
      },
    },
  },
  plugins: [],
} satisfies Config;
