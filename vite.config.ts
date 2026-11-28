import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    css: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: [
        "src/main.tsx",
        "src/components/App/App.tsx",
        "src/components/AddNumberForm/AddNumberForm.tsx",
        "src/lib/utils.ts",
        "src/components/ui/button/button.tsx",
        "src/components/ui/card/card.tsx",
        "src/components/ui/input/input.tsx",
        "src/components/ui/label/label.tsx",
        "src/components/ui/select/select.tsx",
        "public/sw.js",
      ],
      thresholds: {
        lines: 100,
        statements: 100,
        functions: 100,
        branches: 100,
      },
    },
  },
});
