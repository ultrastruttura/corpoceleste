import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { discoverySitemapBlockFragments } from "./src/lib/discovery.ts";
import { locales, localePrefix } from "./src/i18n/locales.ts";

const blockedDiscovery = discoverySitemapBlockFragments();
// GitHub Pages serves static HTML. Astro emits immediate refreshes for these aliases.
const aliases = {
  "artisti/108": "artisti/108-guido-bisagni",
  consulenza: "bio",
  "prodotto/paradine-shield-t-shirt": "prodotto/paradin-parce-imperator-t-shirt",
  "prodotto/cynosura": "cynosura",
  "prodotto/cynosura-print": "cynosura",
  "prodotto/cynosura-longsleeve": "cynosura",
};
const redirects = Object.fromEntries(locales.flatMap((locale) => {
  const prefix = "/" + localePrefix(locale);
  return Object.entries(aliases).map(([from, to]) => [prefix + from + "/", prefix + to + "/"]);
}));

// Produzione: https://www.corpoceleste.eu/
// Locale: http://localhost:4321/
export default defineConfig({
  site: "https://www.corpoceleste.eu",
  base: "/",
  trailingSlash: "always",
  redirects,
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: "it",
        locales: {
          it: "it-IT",
          en: "en-GB",
          de: "de-DE",
        },
      },
      filter: (page) => {
        if (Object.hasOwn(redirects, new URL(page).pathname)) return false;
        if (
          page.includes("/404") ||
          page.includes("/grazie") ||
          page.includes("/carrello") ||
          page.includes("/checkout") ||
          page.includes("/admin") ||
          page.includes("/account")
        ) {
          return false;
        }
        // CMS placeholders (Maglia 1… / Artista 1…) stay out of the public sitemap until filled.
        return !blockedDiscovery.some((frag) => page.includes(frag));
      },
    }),
  ],
  i18n: {
    defaultLocale: "it",
    locales: ["it", "en", "de"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
