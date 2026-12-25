<script setup lang="ts">
// refs
const colorMode = useColorMode()

const navigations = [
  {
    path: '/',
    label: 'Beranda',
    icon: 'i-carbon-home',
  },
  {
    path: '/help',
    label: 'Bantuan',
    icon: 'i-carbon-information',
  },
  {
    path: '/settings',
    label: 'Pengaturan',
    icon: 'i-carbon-settings',
  },
]

const toggleColorMode = () => {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}
</script>

<template>
  <nav
    aria-label="Navigasi utama"
    flex
    items-center
    space-x-1
    text="gray-300 dark:gray-500"
  >
    <!-- NAVIGATION -->
    <NuxtLink
      v-for="{ path, label, icon } in navigations"
      :key="`navigation-${path}`"
      :to="path"
      :aria-label="label"
      :title="label"
      class="nav-button"
      exact-active-class="nav-button-active"
    >
      <div
        :class="icon"
        w="6 lg:7"
        h="6 lg:7"
      />
    </NuxtLink>
    <!-- BARRIER -->
    <div
      class="i-carbon-barrier"
      w="6 lg:7"
      h="6 lg:7"
      mx-2
    />
    <!-- MISC -->
    <button
      type="button"
      aria-label="Ganti tema terang/gelap"
      title="Ganti tema terang/gelap"
      class="text-teal-500 dark:text-teal-300 nav-button"
      @click="toggleColorMode"
    >
      <!-- The theme is unknown on the server, so CSS picks the icon -->
      <div
        class="i-carbon-sun dark:hidden"
        w="6 lg:7"
        h="6 lg:7"
      />
      <div
        class="i-carbon-moon hidden dark:block"
        w="6 lg:7"
        h="6 lg:7"
      />
    </button>
    <NuxtLink
      to="https://github.com/mkamadeus/geprek-nim-finder"
      target="_blank"
      aria-label="Kode sumber di GitHub"
      title="Kode sumber di GitHub"
      class="text-teal-500 dark:text-teal-300 nav-button"
    >
      <div
        class="i-carbon-logo-github"
        w="6 lg:7"
        h="6 lg:7"
      />
    </NuxtLink>
  </nav>
</template>
