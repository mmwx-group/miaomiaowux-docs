import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://miaomiaowux.com",
  base: "/docs",
  outDir: "./dist/docs",
  publicDir: "./public",
  trailingSlash: "never",
  // 「转发管理图文教程」已并进「转发管理」,旧链接跳过去
  redirects: {
    "/forward-tutorial": "/docs/forward",
    "/en/forward-tutorial": "/docs/en/forward",
  },
  integrations: [
    react(),
    starlight({
      title: {
        "zh-CN": "妙妙屋X 文档",
        en: "MiaoMiaoWu X Docs",
      },
      description: "妙妙屋X 安装、配置与使用文档",
      favicon: "/images/favicon.ico",
      logo: {
        src: "./public/images/logo.svg",
        alt: "妙妙屋X",
      },
      locales: {
        root: { label: "简体中文", lang: "zh-CN" },
        en: { label: "English", lang: "en" },
      },
      defaultLocale: "root",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/iluobei/miaomiaowuX",
        },
      ],
      pagefind: true,
      expressiveCode: {
        styleOverrides: {
          borderRadius: "0.75rem",
          borderWidth: "2px",
          codeFontFamily: "var(--sl-font-mono)",
        },
      },
      lastUpdated: true,
      pagination: true,
      customCss: [
        "./src/styles/starlight.css",
        "./src/styles/docs-components.css",
      ],
      sidebar: [
        {
          label: "返回产品首页",
          translations: { en: "Product home" },
          link: "/",
        },
        {
          label: "简介",
          translations: { en: "Introduction" },
          items: ["about", "comparison", "features", "quick-start"],
        },
        {
          label: "客户端",
          translations: { en: "Clients" },
          items: [
            "client-download",
            "client-android-tv",
            "client-nas-docker",
            "client-login",
            "client-settings",
            "client-api",
            "app-privacy",
          ],
        },
        {
          label: "安装部署",
          translations: { en: "Installation" },
          items: [
            "tutorial",
            "install-direct",
            "install-docker",
            "cloudflare-tunnel",
            "install-agent",
            "install-agent-blocked-ports",
            "install-external-probe",
            "upgrade-from-mmw",
            "system-requirements",
            "update",
          ],
        },
        {
          label: "域名配置",
          translations: { en: "Domains" },
          items: [
            "domains",
            "domain-master",
            "domain-subscription",
            "domain-user-portal",
            "domain-hide-master",
            "domain-agent",
          ],
        },
        {
          label: "服务管理",
          translations: { en: "Server management" },
          items: [
            "remote-servers",
            "website-management",
            "nginx-security",
            "xray-service",
            "xray-inbounds",
            "xray-outbounds",
            "xray-routing",
            "xray-system-config",
          ],
        },
        {
          label: "协议参考",
          translations: { en: "Protocol reference" },
          items: [
            "protocol-matrix",
            "protocol-vless",
            "protocol-vmess",
            "protocol-trojan",
            "protocol-shadowsocks",
            "protocol-hysteria2",
            "protocol-anytls",
            "protocol-snell",
            "protocol-mieru",
            "protocol-miu",
            "protocol-wireguard",
          ],
        },
        {
          label: "节点与订阅",
          translations: { en: "Nodes & subscriptions" },
          items: [
            "nodes",
            "wss-reverse-proxy",
            "xhttp",
            "generator",
            "subscribe-files",
            "templates",
          ],
        },
        {
          label: "功能说明",
          translations: { en: "Feature guides" },
          items: [
            "traffic-accounting",
            "routed-outbound",
            "related-nodes",
            "routing-scenarios",
            "forward",
            "reverse-tunnel",
            "lite-landing",
            "meownest",
            "meownest-servers",
            "system-settings",
          ],
        },
        {
          label: "PRO 功能",
          translations: { en: "PRO features" },
          items: [
            "node-speedtest",
            "node-ratelimit",
            "share-server",
            "embedded-xray",
            "custom-css",
          ],
        },
        {
          label: "证书管理",
          translations: { en: "Certificates" },
          items: ["certificates"],
        },
        {
          label: "用户与套餐",
          translations: { en: "Users & packages" },
          items: ["users", "packages", "user-exit", "carpool-multi-package"],
        },
        {
          label: "系统配置",
          translations: { en: "System configuration" },
          items: [
            "custom-rules",
            "backup-restore",
            "backup-auto-sync",
            "probe-api",
          ],
        },
        {
          label: "AI 与工具",
          translations: { en: "AI & tools" },
          items: ["mcp", "tool-mmwx-tgbot", "tool-cloudflare-turnstile"],
        },
        {
          label: "插件开发",
          translations: { en: "Plugin development" },
          items: ["plugin-dev", "plugin-reference", "plugin-guidelines"],
        },
        {
          label: "常见问题",
          translations: { en: "FAQ" },
          items: [
            "faq",
            "faq-carpool",
            "faq-node-management",
            "faq-install-deploy",
            "faq-common-ops",
            "faq-server-management",
            "faq-protocol-inbound",
            "faq-sub-client",
            "changelog",
          ],
        },
      ],
      head: [
        {
          tag: "meta",
          attrs: { name: "theme-color", content: "#d97757" },
        },
        {
          // 配图点击放大;放在 public/ 下随 base 一起提供
          tag: "script",
          attrs: { src: "/docs/scripts/docs-lightbox.js", defer: true },
        },
        {
          // 首页 hero 的移动方格网格背景(Canvas,移植自 ReactBits ShapeGrid)
          tag: "script",
          attrs: { src: "/docs/scripts/shape-grid.js", defer: true },
        },
      ],
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": new URL("./src", import.meta.url).pathname,
      },
    },
  },
});
