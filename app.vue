<script setup lang="ts">
useHead({ htmlAttrs: { lang: 'id' } })

// Search and its filters look these up by key, so load them once for the whole app
try {
  await Promise.all([
    useFaculties(),
    useMajors(),
  ])
} catch (error) {
  // fail the build instead of publishing a site with an empty filter
  if (import.meta.prerender) throw error
  console.error('Failed to load initial data:', error)
}
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<style>
html {
  --at-apply: antialiased;
}
html.dark {
  color-scheme: dark;
  --at-apply: bg-gray-900 text-gray-300;
}

/* On body, not the layout, so dialogs and menus rendered in portals get it too */
body {
  --at-apply: font-body;
}

h1, h2, h3, h4, h5, h6 {
  --at-apply: font-header;
}
</style>
