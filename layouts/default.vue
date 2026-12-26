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

// randomize geprek once mounted, a pick made while prerendering would be the same for everyone
const geprekIndex = ref(0)
onMounted(() => {
  geprekIndex.value = Math.floor(Math.random() * geprek.length)
})

interface NavigationHeader {
  title: string
  subtitle: string
}

const home = computed<NavigationHeader>(() => ({
  title: 'Geprek ITB NIM Finder',
  subtitle: `Digeprek oleh ${geprek[geprekIndex.value]}.`,
}))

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

const colorMode = useColorMode()
const route = useRoute()
const navHeader = computed(() => navigations[String(route.name)] ?? home.value)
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
      <UiSonner
        :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
        position="bottom-center"
        :duration="3000"
        container-aria-label="Notifikasi"
      />
    </ClientOnly>
  </div>
</template>
