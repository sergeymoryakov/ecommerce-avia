// Vite build settings for Aviation Marketplace.
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
    // Relative links, so the site works under /ecommerce-avia/ on GitHub Pages
    base: "./",
    build: {
        // Stage 1-4: build to dist/ so the live site in /docs is untouched.
        // Stage 5: switch to "docs".
        outDir: "dist",
        emptyOutDir: true,
        rolldownOptions: {
            input: {
                main: resolve(import.meta.dirname, "index.html"),
                // admin: resolve(import.meta.dirname, "admin.html"), // stage 3
            },
        },
    },
});
