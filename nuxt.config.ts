// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },

  nitro: {
    preset: "cloudflare_module",
    prerender: {
      crawlLinks: false,
    },
    cloudflare: { deployConfig: true, nodeCompat: true },
  },

  modules: ["nitro-cloudflare-dev"],
  css: ["~/assets/global.css"],

  app: {
    head: {
      htmlAttrs: { lang: "zh-CN" },
      meta: [
        { property: "og:type", content: "website" },
        { property: "og:image", content: "https://study.ikber.cc/og-image.png" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: "iKber — 数学练习" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: "https://study.ikber.cc/og-image.png" },
      ],
    },
  },
});
