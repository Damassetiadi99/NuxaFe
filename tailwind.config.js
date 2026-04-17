/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}"
  ],
  theme: {
    extend: {
      animation: {
        "status-pulse": "status-pulse 1s infinite alternate"
      },
      keyframes: {
        "status-pulse": {
          from: { boxShadow: "0 0 0 0 rgba(255,112,112,0.25)" },
          to: { boxShadow: "0 0 0 8px rgba(255,112,112,0)" }
        }
      }
    },
  },
  plugins: [],
}

