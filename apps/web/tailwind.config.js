/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0d0d0d",
          surface: "#1a1a1a",
          elevated: "#2a2a2a",
        },
        accent: {
          DEFAULT: "#e8c547",
          hover: "#d4b03e",
          muted: "#e8c54720",
        },
        text: {
          primary: "#f0ece4",
          secondary: "#a09a92",
          muted: "#7a7570",
          disabled: "#555555",
        },
        status: {
          active: "#22c55e",
          idle: "#f59e0b",
          offline: "#6b7280",
          emergency: "#ef4444",
          info: "#3b82f6",
        },
        severity: {
          low: "#22c55e",
          medium: "#f59e0b",
          high: "#f97316",
          critical: "#ef4444",
        },
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        card: "14px",
        button: "12px",
        badge: "20px",
      },
      boxShadow: {
        glow: "0 0 20px rgba(232, 197, 71, 0.15)",
        card: "0 2px 12px rgba(0, 0, 0, 0.3)",
        elevated: "0 8px 32px rgba(0, 0, 0, 0.5)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease forwards",
        "slide-up": "slideUp 0.4s ease forwards",
        "pulse-dot": "pulseDot 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pulseDot: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.6", transform: "scale(1.3)" },
        },
      },
    },
  },
  plugins: [],
};
