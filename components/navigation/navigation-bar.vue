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
  >
    <UiTooltipProvider :delay-duration="300">
      <!-- NAVIGATION -->
      <UiTooltip
        v-for="{ path, label, icon } in navigations"
        :key="path"
      >
        <UiTooltipTrigger as-child>
          <UiButton
            as-child
            variant="ghost"
            size="icon-lg"
            class="text-muted-foreground aria-[current=page]:text-primary"
          >
            <NuxtLink
              :to="path"
              :aria-label="label"
            >
              <span
                :class="icon"
                class="size-6 lg:size-7"
              />
            </NuxtLink>
          </UiButton>
        </UiTooltipTrigger>
        <UiTooltipContent>{{ label }}</UiTooltipContent>
      </UiTooltip>
      <!-- BARRIER -->
      <span class="i-carbon-barrier mx-2 size-6 text-muted-foreground" />
      <!-- MISC -->
      <UiTooltip>
        <UiTooltipTrigger as-child>
          <UiButton
            type="button"
            variant="ghost"
            size="icon-lg"
            class="text-primary"
            aria-label="Ganti tema terang/gelap"
            @click="toggleColorMode"
          >
            <!-- The theme is unknown on the server, so CSS picks the icon -->
            <span class="i-carbon-sun size-6 dark:hidden lg:size-7" />
            <span class="i-carbon-moon hidden size-6 dark:block lg:size-7" />
          </UiButton>
        </UiTooltipTrigger>
        <UiTooltipContent>Ganti tema terang/gelap</UiTooltipContent>
      </UiTooltip>
      <UiTooltip>
        <UiTooltipTrigger as-child>
          <UiButton
            as-child
            variant="ghost"
            size="icon-lg"
            class="text-primary"
          >
            <NuxtLink
              to="https://github.com/mkamadeus/geprek-nim-finder"
              target="_blank"
              aria-label="Kode sumber di GitHub"
            >
              <span class="i-carbon-logo-github size-6 lg:size-7" />
            </NuxtLink>
          </UiButton>
        </UiTooltipTrigger>
        <UiTooltipContent>Kode sumber di GitHub</UiTooltipContent>
      </UiTooltip>
    </UiTooltipProvider>
  </nav>
</template>
