import type { Config } from "tailwindcss";
import xadePreset from "@xade/ui/tailwind-preset";

const config: Config = {
  presets: [xadePreset as Config],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
  theme: {},
  plugins: [],
};

export default config;
