import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import { VitePWA } from "vite-plugin-pwa";
import fs from "fs";
import path from "path";
import { DEFAULT_META, ROUTE_META, formatTitle, type RouteMeta } from "./src/lib/routeMeta";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * After the build, write one HTML file per route with its own title, description and
 * canonical URL, plus sitemap.xml, robots.txt and 404.html. The web server serves these
 * directly, so crawlers see distinct pages and unknown paths can return a real 404.
 */
function seoPages(siteUrl: string): Plugin {
  const outDir = path.resolve(__dirname, "dist");
  const render = (template: string, meta: RouteMeta, route: string | null) => {
    const title = escapeHtml(formatTitle(meta, false));
    const description = escapeHtml(meta.description);
    let html = template
      .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, `$1${description}`)
      .replace(/(<meta property="og:title" content=")[^"]*/, `$1${title}`)
      .replace(/(<meta property="og:description" content=")[^"]*/, `$1${description}`)
      .replace(/(<meta property="og:image" content=")\//, `$1${siteUrl}/`);
    const extra =
      route === null
        ? `<meta name="robots" content="noindex" />`
        : `<link rel="canonical" href="${siteUrl}${route === "/" ? "/" : route}" />\n    <meta property="og:url" content="${siteUrl}${route}" />`;
    html = html.replace("</head>", `    ${extra}\n  </head>`);
    return html;
  };

  return {
    name: "sirat-seo-pages",
    apply: "build",
    writeBundle() {
      const indexPath = path.join(outDir, "index.html");
      if (!fs.existsSync(indexPath)) return;
      const template = fs.readFileSync(indexPath, "utf-8");
      const today = new Date().toISOString().slice(0, 10);
      const urls: string[] = [];

      for (const [route, meta] of Object.entries(ROUTE_META)) {
        const html = render(template, meta, route);
        if (route === "/") {
          fs.writeFileSync(indexPath, html);
        } else {
          const dir = path.join(outDir, route);
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, "index.html"), html);
        }
        if (!meta.noindex) {
          urls.push(`  <url><loc>${siteUrl}${route}</loc><lastmod>${today}</lastmod></url>`);
        }
      }

      // SPA shell for client-side routes that are not pre-rendered (/kids/:key, /quran/:surah, /admin).
      fs.writeFileSync(path.join(outDir, "app.html"), render(template, DEFAULT_META, null));
      // Unknown paths: same app (it renders its own not-found page), served with status 404.
      fs.writeFileSync(path.join(outDir, "404.html"), render(template, { ...DEFAULT_META, title: "Page not found — Sirat" }, null));

      fs.writeFileSync(
        path.join(outDir, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`
      );
      fs.writeFileSync(
        path.join(outDir, "robots.txt"),
        `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`
      );
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = (env.PUBLIC_URL || env.VITE_SITE_URL || "https://sirat.digitaura.net").replace(/\/$/, "");
  return {
  build: {
    rollupOptions: {
      output: {
        // Long-lived vendor chunks change less often than app code.
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          motion: ["framer-motion"],
          i18n: ["i18next", "react-i18next"],
          query: ["@tanstack/react-query"],
        },
      },
    },
  },
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
      "/uploads": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
      "/share": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
  plugins: [
    react(),
    seoPages(siteUrl),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.ico",
        "robots.txt",
        "icons/apple-touch-icon.png",
      ],
      manifest: {
        name: "Sirat — Islamic Education Platform",
        short_name: "Sirat",
        description:
          "Explore authentic Islamic knowledge — Quran, Hadith, Seerah, interactive quizzes, and animated stories for all ages.",
        theme_color: "#127A9C",
        background_color: "#FBF8F3",
        display: "standalone",
        orientation: "any",
        start_url: "/",
        scope: "/",
        lang: "en",
        categories: ["education", "books", "lifestyle"],
        icons: [
          {
            src: "icons/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "icons/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "icons/pwa-512x512-maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // App shell only. Photos and illustrations load on demand and are cached at runtime,
        // so installing the app doesn't download every image up front.
        globPatterns: ["**/*.{js,css,ico,woff2,woff}", "icons/*.png", "app.html"],
        navigateFallback: "app.html",
        navigateFallbackDenylist: [/^\/api/, /^\/uploads/, /^\/share/],
        runtimeCaching: [
          {
            urlPattern: ({ request, sameOrigin }) => sameOrigin && request.destination === "image",
            handler: "CacheFirst",
            options: {
              cacheName: "images",
              expiration: {
                maxEntries: 150,
                maxAgeSeconds: 60 * 60 * 24 * 60,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-stylesheets",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-webfonts",
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/api\.alquran\.cloud\/.*/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "quran-api",
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24 * 7,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/api\.quran\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "quran-com-api",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 7,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/api\.aladhan\.com\/.*/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "prayer-times-api",
              networkTimeoutSeconds: 5,
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 12,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith("/api/"),
            handler: "NetworkFirst",
            options: {
              cacheName: "sirat-api",
              networkTimeoutSeconds: 8,
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "react": path.resolve(__dirname, "./node_modules/react"),
      "react-dom": path.resolve(__dirname, "./node_modules/react-dom"),
    },
  },
};
});
