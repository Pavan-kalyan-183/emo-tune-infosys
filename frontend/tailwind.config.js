/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", "sans-serif"],
      },
      colors: {
        darkBg: "#0d001a",
        purpleGlow: "#7a00ff",
        pinkGlow: "#ff0080",
      },
    },
  },
  plugins: [],
}
