/* EQUILOCK — конфігурація Tailwind CSS v3.
   Збірка: npm run build:css (src/tailwind.input.css → css/tailwind.css, мініфікований).

   Кольори теми — CSS-змінні з css/style.css (:root і :root[data-theme="light"]),
   тож більшість елементів перемикає тему без жодного класу.
   dark: — варіант для того, що в темах відрізняється не кольором, а самим елементом
   (наприклад, два банери hero). Темна тема — за замовчуванням: усе, що не data-theme="light" */
const plugin = require("tailwindcss/plugin");
const themeColor = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

module.exports = {
  content: ["./*.html", "./en/*.html", "./js/*.js"],
  darkMode: ["variant", ':root:not([data-theme="light"]) &'],
  theme: {
    extend: {
      colors: {
        page: themeColor("page"),
        surface: themeColor("surface"),
        elevated: themeColor("elevated"),
        ink: themeColor("ink"),
        muted: themeColor("muted"),
        line: themeColor("line"),
        success: themeColor("success"),
        danger: themeColor("danger"),
        accent: themeColor("accent"),
        primary: {
          DEFAULT: "#6366F1",
          light: themeColor("primary-light"),
          dark: "#4F46E5",
          hover: "#4338CA",
          tint: "#E0E7FF",
        },
      },
      // Текст кольору бренду — окрема змінна: #6366F1 на темному тлі не проходить WCAG AA
      textColor: {
        primary: {
          DEFAULT: themeColor("primary-text"),
          light: themeColor("primary-light"),
          dark: "#4F46E5",
          hover: "#4338CA",
        },
      },
      fontFamily: {
        sans: ["Manrope", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SF Mono", "Menlo", "Consolas", "monospace"],
      },
      fontSize: {
        "2xs": "0.6875rem",
        "3xs": "0.625rem",
      },
      letterSpacing: {
        logo: "0.04em",
        badge: "0.12em",
        caps: "0.14em",
      },
      borderRadius: {
        ui: "8px",
        card: "12px",
        banner: "16px",
      },
      boxShadow: {
        glow: "0 6px 20px rgba(99, 102, 241, 0.35)",
        "card-hover": "0 12px 30px rgba(0, 0, 0, 0.35)",
        float: "0 20px 40px rgba(0, 0, 0, 0.5)",
        // Світла тема: м'яка фіолетова тінь замість майже чорної shadow-float
        soft: "0 14px 34px rgba(79, 70, 229, 0.14)",
        featured: "0 0 0 1px #6366F1, 0 10px 40px rgba(99, 102, 241, 0.15)",
      },
      // Тривалості — CSS-змінні з style.css: правило prefers-reduced-motion вимикає їх разом
      transitionDuration: {
        DEFAULT: "var(--duration-fast)",
        150: "var(--duration-fast)",
        200: "var(--duration-base)",
      },
    },
  },
  plugins: [
    // light: — пара до dark:, для правок лише у світлій темі (наприклад, логотипи партнерів)
    plugin(({ addVariant }) => addVariant("light", ':root[data-theme="light"] &')),
  ],
};
