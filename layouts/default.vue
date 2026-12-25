<script setup lang="ts">
const geprek = [
  'Ayam Geprek Freedom',
  'Krisbar Gemesya',
  'Krisbar Disitu',
  'Ayam Geprek Senbu',
  'I Am Geprek Senbu',
  'Ayam Geprek Kepribon',
  'Ayam Geprek Koplak',
]

// randomize geprek; useState keeps the server's pick during hydration
const geprekIndex = useState('layout.geprekIndex', () => Math.floor(Math.random() * geprek.length))

interface NavigationHeader {
  title: string
  subtitle: string
}

const home: NavigationHeader = {
  title: 'Geprek ITB NIM Finder',
  subtitle: `Digeprek oleh ${geprek[geprekIndex.value]}.`,
}

const navigations: Record<string, NavigationHeader> = {
  help: {
    title: 'Bantuan',
    subtitle: 'Bagi kalian yang suka ayam geprek.',
  },
  settings: {
    title: 'Pengaturan',
    subtitle: 'Gepreknya level berapa?',
  },
}

const route = useRoute()
const navHeader = computed(() => navigations[String(route.name)] ?? home)
</script>

<template>
  <div
    p="6 lg:x-64"
    mx-auto
    min-h-screen
    container
  >
    <!-- HEADER -->
    <NavigationHeader
      :title="navHeader.title"
      :subtitle="navHeader.subtitle"
    />

    <main
      flex="~ col"
      justify-center
    >
      <slot />
    </main>

    <!-- Copy Notifications -->
    <ClientOnly>
      <CopyNotifications />
    </ClientOnly>
  </div>
</template>
