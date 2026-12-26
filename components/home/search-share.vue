<script setup lang="ts">
import { encodeSearchLink } from '~/search/link'

const search = useSearch()
const { copyWithNotification } = useCopyNotification()

async function share() {
  const { query, filters, sort, searchSettings: settings } = search
  const url = `${window.location.origin}/${encodeSearchLink({ query, filters, sort, settings })}`

  // On desktops the share dialog is more work than pasting a link
  if ('share' in navigator && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title: 'Geprek ITB NIM Finder', url })
      return
    } catch (error) {
      // closed without sharing
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
  }
  await copyWithNotification(url, 'Tautan')
}
</script>

<template>
  <UiButton
    type="button"
    variant="outline"
    class="px-3 font-normal"
    :disabled="!search.isSearchable"
    @click="share"
  >
    <span class="i-carbon-share size-4" />
    <span class="sr-only sm:not-sr-only">Bagikan</span>
  </UiButton>
</template>
