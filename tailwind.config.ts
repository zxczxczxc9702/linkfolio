import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        mist: "#f8fafc",
        sand: "#f9f4ea",
        accent: "#0f766e",
        sunset: "#ea580c"
      },
      boxShadow: {
        soft: "0 20px 60px rgba(15, 23, 42, 0.12)"
      },
      backgroundImage: {
        "mesh-light":
          "radial-gradient(circle at top left, rgba(15,118,110,0.18), transparent 26%), radial-gradient(circle at top right, rgba(234,88,12,0.14), transparent 22%), linear-gradient(180deg, #fffdf7 0%, #f8fafc 100%)"
      }
    }
  },
  plugins: []
};

export default config;
