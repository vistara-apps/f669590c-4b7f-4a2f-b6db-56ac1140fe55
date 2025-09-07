/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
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
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Game-specific colors from design system
        'game-primary': 'hsl(240 85% 50%)',
        'game-accent': 'hsl(165 70% 45%)',
        'game-bg': 'hsl(220 20% 10%)',
        'game-surface': 'hsl(220 20% 15%)',
        'game-text': 'hsl(220 10% 95%)',
        'game-text-subtle': 'hsl(220 10% 75%)',
        'game-border': 'hsl(220 20% 40%)',
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        // Game-specific radius
        'game-sm': '6px',
        'game-md': '10px',
        'game-lg': '16px',
        'game-pill': '9999px',
      },
      spacing: {
        // Game-specific spacing
        'game-sm': '8px',
        'game-md': '12px',
        'game-lg': '20px',
        'game-xl': '32px',
      },
      boxShadow: {
        // Game-specific shadows
        'game-card': '0 8px 24px hsla(0 0% 0% / 0.12)',
        'game-modal': '0 16px 48px hsla(0 0% 0% / 0.24)',
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "battle-pulse": "battle-pulse 2s ease-in-out infinite",
        "trait-glow": "trait-glow 1.5s ease-in-out infinite alternate",
        "victory-bounce": "victory-bounce 0.6s ease-out",
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
        "battle-pulse": {
          "0%, 100%": { transform: "scale(1)", opacity: "1" },
          "50%": { transform: "scale(1.05)", opacity: "0.8" },
        },
        "trait-glow": {
          "0%": { boxShadow: "0 0 5px hsl(165 70% 45%)" },
          "100%": { boxShadow: "0 0 20px hsl(165 70% 45%), 0 0 30px hsl(165 70% 45%)" },
        },
        "victory-bounce": {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.2) rotate(5deg)" },
          "100%": { transform: "scale(1)" },
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      fontSize: {
        // Game-specific typography
        'game-display': ['2.25rem', { lineHeight: '2.5rem', fontWeight: '700' }],
        'game-headline': ['1.5rem', { lineHeight: '2rem', fontWeight: '600' }],
        'game-body': ['1rem', { lineHeight: '1.75rem', fontWeight: '400' }],
        'game-caption': ['0.875rem', { lineHeight: '1.25rem', fontWeight: '400' }],
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
}
