/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        arena: {
          black: "#070711",
          void: "#0b0818",
          panel: "#101020",
          panel2: "#171428",
          purple: "#A020F0",
          purple2: "#C86DFF",
          blue: "#087BFF",
          pink: "#FF28B8",
          gold: "#FFC247",
          gold2: "#E8A317",
          metal: "#E7ECFF",
          silver: "#c7cdd9",
          bronze: "#cd7f32",
          danger: "#FF2D4D",
        },
      },
      fontFamily: {
        display: ["'Orbitron'", "sans-serif"],
        body: ["'Rajdhani'", "sans-serif"],
      },
      boxShadow: {
        "neon-purple": "0 0 10px rgba(160,32,240,0.7), 0 0 32px rgba(160,32,240,0.4)",
        "neon-blue": "0 0 10px rgba(8,123,255,0.7), 0 0 32px rgba(8,123,255,0.35)",
        "neon-pink": "0 0 10px rgba(255,40,184,0.7), 0 0 32px rgba(255,40,184,0.4)",
        "neon-gold": "0 0 12px rgba(255,194,71,0.8), 0 0 36px rgba(232,163,23,0.45)",
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.6 },
        },
        "slide-in-left": {
          from: { transform: "translateX(-60px)", opacity: 0 },
          to: { transform: "translateX(0)", opacity: 1 },
        },
        "slide-in-right": {
          from: { transform: "translateX(60px)", opacity: 0 },
          to: { transform: "translateX(0)", opacity: 1 },
        },
        "pop-in": {
          "0%": { transform: "scale(0.6)", opacity: 0 },
          "70%": { transform: "scale(1.08)", opacity: 1 },
          "100%": { transform: "scale(1)", opacity: 1 },
        },
        "float-up": {
          "0%": { transform: "translateY(0)", opacity: 1 },
          "100%": { transform: "translateY(-80px)", opacity: 0 },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "drift-slow": {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "50%": { transform: "translate(2%, -2%) scale(1.04)" },
        },
        "rank-in": {
          "0%": { transform: "translateY(-14px)", opacity: 0 },
          "100%": { transform: "translateY(0)", opacity: 1 },
        },
      },
      animation: {
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "slide-in-left": "slide-in-left 0.5s ease-out",
        "slide-in-right": "slide-in-right 0.5s ease-out",
        "pop-in": "pop-in 0.5s ease-out",
        "float-up": "float-up 1.8s ease-out forwards",
        shimmer: "shimmer 3.5s linear infinite",
        "drift-slow": "drift-slow 10s ease-in-out infinite",
        "rank-in": "rank-in 0.4s ease-out",
      },
    },
  },
  plugins: [],
};
