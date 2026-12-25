import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://dv521.github.io",
  base: "/bi-guide",
  trailingSlash: "always",
  output: "static",
  vite: {
    build: {
      rollupOptions: {
        output: {
          // 固定文件名（不带 hash）：避免旧缓存 HTML 指向已删的 CSS 导致整页无样式
          assetFileNames: "_astro/[name][extname]",
          entryFileNames: "_astro/[name].js",
          chunkFileNames: "_astro/[name].js",
        },
      },
    },
  },
});
