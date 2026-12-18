/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
  prefix: "",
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
        // Protein Shack Artisanal Tonal Palette
        "primary": "#6f4627",
        "primary-container": "#8b5e3c",
        "on-primary": "#ffffff",
        "on-primary-container": "#ffe3d1",
        "primary-fixed": "#ffdcc5",
        "primary-fixed-dim": "#f4bb92",
        "on-primary-fixed": "#301400",
        
        "surface": "#fff8f6",
        "background": "#fff8f6",
        "surface-container-low": "#fff1eb",
        "surface-container": "#ffeae0",
        "surface-container-high": "#ffe3d4",
        "surface-container-highest": "#ffdbc9",
        "surface-container-lowest": "#ffffff",
        
        "on-surface": "#2e1505",
        "on-background": "#2e1505",
        "on-surface-variant": "#51443c",
        
        "secondary": "#675d4e",
        "secondary-container": "#efe0cd",
        "on-secondary-container": "#6d6354",
        
        "tertiary": "#764137",
        "tertiary-container": "#93584d",
        "on-tertiary-container": "#ffe1db",
        
        "outline": "#83746b",
        "outline-variant": "#d5c3b8",
        
        "accent-gold": "#f59e0b",
        "protein-badge": "#efe0cd",
        "protein-pill": "#ffdf9b",
        
        "error": "#ba1a1a",
        "error-container": "#ffdad6",
      },
      borderRadius: {
        "DEFAULT": "1rem",
        "md": "1.25rem",
        "lg": "1.5rem",
        "xl": "2rem",
        "2xl": "2.5rem",
        "3xl": "3rem",
        "full": "9999px",
      },
      maxWidth: {
        '8xl': '90rem',
      },
      fontFamily: {
        headline: ["var(--font-headline)", "Plus Jakarta Sans", "sans-serif"],
        body: ["var(--font-body)", "Be Vietnam Pro", "sans-serif"],
      },
      boxShadow: {
        'soft-cocoa': '0 20px 40px -15px rgba(46, 21, 5, 0.07)',
        'floating': '0 30px 60px -12px rgba(46, 21, 5, 0.12)',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [],
};
