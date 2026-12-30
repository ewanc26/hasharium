import adapter from "@sveltejs/adapter-cloudflare";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ command }) => ({
  // Vitest also runs with command "build" in this setup, so gate on VITEST too.
  plugins: [
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: adapter(),
    }),
  ],
  // @vercel/og must resolve its edge (wasm) entry for the Worker build,
  // not the Node entry. Build only, SSR environment only: applying these
  // conditions globally breaks the client build, and in tests it makes
  // @vercel/og load its edge entry in Node, where its wasm fetch fails.
  ...(command === "build" && !process.env.VITEST
    ? {
        environments: {
          ssr: { resolve: { conditions: ["workerd", "worker", "edge"] } },
        },
      }
    : {}),
  test: {
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    // The Cloudflare adapter resolves @vercel/og's edge entry, whose
    // wasm fetch cannot run in Node. Tests use the Node entry instead;
    // the deployed Worker still gets the edge entry at build time.
    alias: [
      {
        find: /^@vercel\/og$/,
        replacement: new URL(
          "./node_modules/@vercel/og/dist/index.node.js",
          import.meta.url,
        ).pathname,
      },
    ],
  },
}));
