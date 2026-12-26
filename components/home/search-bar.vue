<script setup lang="ts">
import { preloadSearch } from '~/search/client'
import { decodeSearchLink } from '~/search/link'

const search = useSearch()

// debounce query
const searchDebounced = useDebounceFn(() => search.search(), 500)

const router = useRouter()

function openLink(): boolean {
  // not route.hash, which is already decoded and breaks queries containing "&"
  const link = decodeSearchLink(window.location.hash)
  if (!link) return false
  search.openLink(link)
  // take the searched name out of the address bar
  router.replace({ hash: '' })
  return true
}

onMounted(() => {
  preloadSearch()
  // otherwise run the search restored from the previous visit
  if (!openLink()) search.restore()
})
// A link opened while already on the page doesn't mount it again. On the hashchange event
// the router is still busy with the new hash, and would ignore the request to remove it
watch(() => router.currentRoute.value.hash, openLink)

const searchInput = useTemplateRef<ComponentPublicInstance>('searchInput')

function onKeydown(event: KeyboardEvent) {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return
  const target = event.target as HTMLElement
  if (target.closest('input, textarea, select, [contenteditable], [role=dialog], [role=listbox]')) return
  event.preventDefault()
  searchInput.value?.$el.focus()
}
useEventListener('keydown', onKeydown)

// const { t } = useI18n();
</script>

<template>
  <form
    flex="~ col"
    mb-2
    w-full
    space-y-2
    @submit.prevent="search.search()"
  >
    <UiInputGroup class="h-10 rounded-lg">
      <UiInputGroupAddon>
        <span class="i-carbon-search size-4" />
      </UiInputGroupAddon>
      <UiInputGroupInput
        ref="searchInput"
        v-model="search.query"
        autofocus
        placeholder="Ketik nama, NIM, atau kode jurusan..."
        aria-label="Cari mahasiswa"
        @input="search.isTyping = true; searchDebounced()"
      />
      <UiInputGroupAddon
        align="inline-end"
        class="hidden md:flex md:group-focus-within/input-group:hidden"
      >
        <UiKbd>/</UiKbd>
      </UiInputGroupAddon>
    </UiInputGroup>
    <!-- TOOLBAR -->
    <div
      flex="~ wrap"
      items-center
      gap-2
    >
      <HomeSearchFilter />
      <div
        flex="~"
        items-center
        gap-2
        ml-auto
      >
        <HomeSearchSort />
        <HomeSearchShare />
      </div>
    </div>
    <HomeSearchChips />
  </form>
</template>
