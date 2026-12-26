export default defineNuxtConfig({
  modules: [
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
    '@vueuse/nuxt',
    '@unocss/nuxt',
    '@nuxtjs/color-mode',
  ],
  // Only .vue files: the index.ts barrels in components/ui would register duplicate names
  components: [{ path: '~/components', extensions: ['vue'] }],
  app: {
    head: {
      title: 'Geprek ITB NIM Finder',
      link: [{ rel: 'canonical', href: 'https://geprek.mkamadeus.dev/' }],
      meta: [
        { name: 'description', content: 'Geprek ITB NIM Finder untuk mahasiswa-mahasiswa ITB disertai dengan beberapa kemampuan lainnya.' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Geprek ITB NIM Finder' },
        { property: 'og:description', content: 'Geprek ITB NIM Finder untuk mahasiswa-mahasiswa ITB disertai dengan beberapa kemampuan lainnya.' },
        { property: 'og:url', content: 'https://geprek.mkamadeus.dev' },
        { property: 'og:image', content: 'https://geprek.mkamadeus.dev/chicken.jpg' },
        { property: 'og:locale', content: 'id_ID' },
        { name: 'twitter:card', content: 'summary' },
      ],
    },
  },
  css: ['vue-sonner/style.css'],
  nitro: {
    prerender: {
      // Write help.html instead of help/index.html, which Pages would redirect to /help/
      autoSubfolderIndex: false,
    },
  },
})
