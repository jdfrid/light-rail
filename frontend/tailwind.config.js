/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        rail: { red: "#E42313", ink: "#1a1a2e", muted: "#64748b" },
      },
      fontFamily: {
        sans: [
          "system-ui",
          "Segoe UI",
          "Rubik",
          "Heebo",
          "Arial",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
