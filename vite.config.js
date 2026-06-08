import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/msba-practice-quiz/",
  plugins: [react()],
});
