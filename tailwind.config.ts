import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        "2xl": "1360px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-be-vietnam-pro)", "Be Vietnam Pro", "system-ui", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        manabie: {
          blue: "#395AD2",
          "blue-dark": "#2644AF",
          "blue-light": "#9BAAE8",
          "blue-soft": "#EEF2FF",
          mint: "#3ACE85",
          "mint-dark": "#28A66A",
          "mint-soft": "#E8FBF1",
          orange: "#FF9B42",
          "orange-dark": "#D97724",
          "orange-soft": "#FFF3E8",
          ink: "#24304A",
          muted: "#6B7894",
          paper: "#F4F6FC",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
        "3xl": "1.5rem",
      },
      boxShadow: {
        card: "0 14px 40px -18px rgba(36, 48, 74, 0.14)",
        "card-hover": "0 22px 48px -18px rgba(57, 90, 210, 0.24)",
        "btn-blue": "0 5px 0 #2644AF, 0 10px 20px rgba(57, 90, 210, 0.25)",
        "btn-orange": "0 5px 0 #D97724, 0 10px 20px rgba(255, 155, 66, 0.28)",
        "btn-mint": "0 5px 0 #28A66A, 0 10px 20px rgba(58, 206, 133, 0.28)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        float: "float 3.6s ease-in-out infinite",
        shimmer: "shimmer 2s infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
