import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";
import { kvDataAdapter } from "@vinext/cloudflare/cache/kv-data-adapter";

// Builds the site as a Cloudflare Worker with vinext, which runs the Next.js
// app router code on Vite. `npm run deploy` builds and ships it.
export default defineConfig({
  plugins: [
    vinext({
      images: { optimizer: imagesOptimizer() },
      // Pages (revalidate = 300) and unstable_cache data live in the
      // VINEXT_KV_CACHE namespace from wrangler.jsonc.
      cache: { data: kvDataAdapter() },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
