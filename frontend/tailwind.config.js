/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        void: "#09090F",
        abyss: "#11111B",
        card: "#171725",
        purple: {
          DEFAULT: "#8B5CF6",
          glow: "#A78BFA",
        },
        cyan: {
          DEFAULT: "#22D3EE",
          glow: "#67E8F9",
        },
        pink: {
          DEFAULT: "#EC4899",
          glow: "#F472B6",
        },
        ink: {
          primary: "#F8FAFC",
          secondary: "#A1A1AA",
        },
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "'Inter'", "system-ui", "sans-serif"],
        display: ["'Space Grotesk'", "'Plus Jakarta Sans'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        neon: "0 0 24px rgba(139, 92, 246, 0.32), 0 0 48px rgba(34, 211, 238, 0.14)",
        "neon-cyan": "0 0 24px rgba(34, 211, 238, 0.28)",
        "neon-pink": "0 0 24px rgba(236, 72, 153, 0.28)",
        glass: "0 16px 48px rgba(0, 0, 0, 0.45)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #8B5CF6 0%, #22D3EE 52%, #EC4899 100%)",
        "brand-subtle": "linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(34,211,238,0.12) 50%, rgba(236,72,153,0.16) 100%)",
      },
      animation: {
        "float-slow": "floatSlow 7s ease-in-out infinite",
        "pulse-glow": "pulseGlow 5s ease-in-out infinite",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "0.95" },
        },
      },
    },
  },
  plugins: [],
};
