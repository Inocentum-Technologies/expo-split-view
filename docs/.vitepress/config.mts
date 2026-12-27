import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "expo-split-view",
  description: "Adaptive master-detail split-view architecture for Expo Router",
  head: [['link', { rel: 'icon', href: '/expo-split-view/favicon.ico' }]],
  base: "/expo-split-view",
  themeConfig: {
    logo: 'logo.png',
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'API Reference', link: '/api/reference' },
      { text: 'Example App', link: '/guide/example' },
    ],

    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Getting Started', link: '/guide/getting-started' },
          { text: 'Quick Start', link: '/guide/quick-start' },
          { text: 'Customization', link: '/guide/customization' },
          { text: 'Example App', link: '/guide/example' },
          { text: 'Migrate to v0.1.0+', link: '/guide/migration' },
          { text: 'Migrate to v0.0.4+', link: '/guide/migration-0-0-4' },
          { text: 'Changelog', link: '/guide/changelog' },
        ]
      },
      {
        text: 'API Reference',
        items: [
          { text: 'Components & Hooks', link: '/api/reference' },
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/Inocentum-Technologies/expo-split-view' }
    ],

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © Inocentum Technologies'
    }
  },
  lastUpdated: true
})
