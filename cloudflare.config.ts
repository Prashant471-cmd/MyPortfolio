import { bindings, defineConfig, defineWorker, triggers } from "cf/config";

export default defineConfig({
  accountId: "8abec05d16c7756c6eba7e693cc07e6e",
  worker: defineWorker({
    name: "prashant-portfolio",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-12-23",
    domains: ["prashantdeuja.com.np", "www.prashantdeuja.com.np"],
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    triggers: [
      triggers.scheduled({ schedule: "*/15 * * * *" }),
    ],
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({
        id: "4f8f4ddf-0e6e-431f-bba0-a0a1fd0b4b79",
        name: "portfolio-db",
      }),
      VINEXT_KV_CACHE: bindings.kv({
        id: "d5ff47e2a4af47dba12c50be4ee5aa12",
      }),
      MEDIA_KV: bindings.kv({
        id: "7b2905a562314c1dad9879cf5c3ed101",
      }),
      NEXT_PUBLIC_SITE_URL: bindings.text("https://prashantdeuja.com.np"),
      EMAIL_FROM: bindings.text("portfolio@prashantdeuja.com.np"),
      CONTACT_NOTIFY_TO: bindings.text("deujaprashant21@gmail.com"),
      BETTER_AUTH_SECRET: bindings.secret(),
      PREVIEW_SECRET: bindings.secret(),
      CRON_SECRET: bindings.secret(),
    },
  }),
});
