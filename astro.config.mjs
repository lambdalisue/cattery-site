// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { satteri } from "@astrojs/markdown-satteri";
import { source, sync } from "./scripts/source.mjs";

const site = "https://cattery.lambdalisue.com";
const repository = "https://github.com/lambdalisue/cattery";

export default defineConfig({
  site,
  // The default joins a word and a link that stand on two lines.
  compressHTML: true,
  markdown: { processor: satteri() },
  vite: {
    resolve: { alias: { "@cattery": source } },
    server: { fs: { allow: [".", source] } },
  },
  integrations: [
    {
      name: "cattery-source",
      hooks: {
        "astro:config:setup": ({ addWatchFile }) => sync().forEach((file) => addWatchFile(file)),
      },
    },
    starlight({
      title: "Cattery",
      description:
        "How to use Cattery, a terminal app for macOS, Linux and Windows whose sessions keep running when a window closes.",
      logo: {
        light: "@cattery/assets/logo/cattery-logo-horizontal-light.svg",
        dark: "@cattery/assets/logo/cattery-logo-horizontal-dark.svg",
        replacesTitle: true,
      },
      favicon: "/favicon.svg",
      head: [
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
        { tag: "meta", attrs: { property: "og:image", content: `${site}/social.png` } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
      ],
      social: [{ icon: "github", label: "GitHub", href: repository }],
      editLink: { baseUrl: `${repository}-site/edit/main/` },
      components: { Head: "./src/components/Head.astro" },
      customCss: ["./src/styles/base.css", "./src/styles/starlight.css"],
      sidebar: [
        {
          label: "Start here",
          items: [
            { label: "Introduction", slug: "docs" },
            { label: "Install", slug: "docs/install" },
            { label: "Getting started", slug: "docs/getting-started" },
          ],
        },
        {
          label: "Look up",
          items: [
            { label: "Keys", slug: "docs/keys" },
            { label: "Themes", slug: "docs/themes" },
            { label: "Window", slug: "docs/window" },
            { label: "Preferences", slug: "docs/preferences" },
            { label: "Settings", slug: "docs/settings" },
          ],
        },
        {
          label: "About",
          items: [
            { label: "Concept", slug: "docs/concept" },
            { label: "Privacy", slug: "docs/privacy" },
          ],
        },
      ],
    }),
  ],
});
