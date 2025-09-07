/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(240 85% 50%)',
        accent: 'hsl(165 70% 45%)',
        bg: 'hsl(220 20% 10%)',
        surface: 'hsl(220 20% 15%)',
        text: 'hsl(220 10% 95%)',
        textSubtle: 'hsl(220 10% 75%)',
        border: 'hsl(220 20% 40%)',
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '16px',
        pill: '9999px',
      },
      spacing: {
        sm: '8px',
        md: '12px',
        lg: '20px',
        xl: '32px',
      },
      boxShadow: {
        card: '0 8px 24px hsla(0 0% 0% / 0.12)',
        modal: '0 16px 48px hsla(0 0% 0% / 0.24)',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s cubic-bezier(0.22,1,0.36,1)',
        'slide-up': 'slideUp 0.25s cubic-bezier(0.22,1,0.36,1)',
        'scale-in': 'scaleIn 0.15s cubic-bezier(0.22,1,0.36,1)',
        'battle-pulse': 'battlePulse 2s ease-in-out infinite',
        'trait-glow': 'traitGlow 1.5s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        battlePulse: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.05)', opacity: '0.8' },
        },
        traitGlow: {
          '0%': { boxShadow: '0 0 5px hsl(165 70% 45% / 0.3)' },
          '100%': { boxShadow: '0 0 20px hsl(165 70% 45% / 0.6)' },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': ['2.25rem', { lineHeight: '2.5rem', fontWeight: '700' }],
        'headline': ['1.5rem', { lineHeight: '2rem', fontWeight: '600' }],
        'body': ['1rem', { lineHeight: '1.75rem', fontWeight: '400' }],
        'caption': ['0.875rem', { lineHeight: '1.25rem', fontWeight: '400' }],
      },
      maxWidth: {
        container: '64rem',
      },
      gridTemplateColumns: {
        'fluid': 'repeat(auto-fit, minmax(280px, 1fr))',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
};
