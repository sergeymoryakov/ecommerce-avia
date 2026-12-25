// Vite build settings for Aviation Marketplace.
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
    // Relative links, so the site works under /ecommerce-avia/ on GitHub Pages
    base: "./",
    build: {
        // GitHub Pages serves /docs of the main branch.
        // The folder is emptied on every build, so old files don't pile up.
        outDir: "docs",
        emptyOutDir: true,
        rolldownOptions: {
            input: {
                main: resolve(import.meta.dirname, "index.html"),
                admin: resolve(import.meta.dirname, "admin.html"),
            },
        },
    },
});
