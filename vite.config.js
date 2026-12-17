// oxlint-disable no-console
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(() => {
    const buildTime = new Date().getTime();

    return {
        plugins: [
            react(),
            {
                name: "generate-version-json",
                writeBundle(options) {
                    const outDir = options.dir || "archived-transcript";
                    const versionFilePath = path.resolve(outDir, "version.json");
                    fs.writeFileSync(versionFilePath, JSON.stringify({ buildTime }));
                    console.log(`\nGenerated version.json with buildTime: ${buildTime}`);
                },
            },
            {
                name: "generate-cloudflare-headers",
                writeBundle(options) {
                    // The names in assets/ change with their content, so browsers can keep those files for good.
                    // Cloudflare only reads _headers from the root of dist/, one level above this build.
                    fs.writeFileSync(
                        path.resolve(options.dir, "../_headers"),
                        "/archived-transcript/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n",
                    );
                },
            },
        ],
        base: "/archived-transcript/",
        define: {
            __BUILD_TIME__: buildTime,
        },
        server: {
            port: 5173,
            open: false,
        },
        build: {
            emptyOutDir: true,
            manifest: false,
            target: "esnext",
            outDir: "dist/archived-transcript", // should be the same as base
            rollupOptions: {
                output: {
                    manualChunks: (id) => {
                        if (id.includes("node_modules")) {
                            return "vendor";
                        }
                    },
                },
            },
        },
    };
});
