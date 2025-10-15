const { heroui } = require("@heroui/theme");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/layout/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/modules/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    // Gradientes
    "bg-gradient-to-b",
    "from-primary-400", "to-primary-600",
    "from-success-400", "to-success-600",
    "from-purple-400", "to-purple-600",
    "from-warning-400", "to-warning-600",
    "from-cyan-400", "to-cyan-800",
    "from-teal-400", "to-teal-600",
    "from-emerald-400", "to-emerald-600",
    "from-pink-400", "to-pink-600",
    "from-indigo-400", "to-indigo-600",
    "from-secondary-400", "to-secondary-600",

    // Badge backgrounds
    "bg-primary-100", "dark:bg-primary-100/20",
    "bg-success-100", "dark:bg-success-100/20",
    "bg-purple-100", "dark:bg-purple-700/20",
    "bg-warning-100", "dark:bg-warning-100/20",
    "bg-cyan-100", "dark:bg-cyan-800/20",
    "bg-teal-100", "dark:bg-teal-600/20",
    "bg-emerald-100", "dark:bg-emerald-100/20",
    "bg-pink-100", "dark:bg-pink-600/20",
    "bg-indigo-100", "dark:bg-indigo-100/20",
    "bg-secondary-100", "dark:bg-secondary-100/20",

    // Badge texts
    "text-primary-700", "dark:text-primary-300",
    "text-success-700", "dark:text-success-300",
    "text-purple-700", "dark:text-purple-500",
    "text-warning-700", "dark:text-warning-300",
    "text-cyan-700", "dark:text-cyan-400",
    "text-teal-700", "dark:text-teal-300",
    "text-emerald-700", "dark:text-emerald-300",
    "text-pink-700", "dark:text-pink-300",
    "text-indigo-700", "dark:text-indigo-300",
    "text-secondary-700", "dark:text-secondary-300",
  ],
  theme: {
    extend: {},
  },
  darkMode: "class",
  plugins: [heroui()],
};
