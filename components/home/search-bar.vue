<script setup lang="ts">
import { preloadSearch } from '~/search/client'

const search = useSearch()

// debounce query
const searchDebounced = useDebounceFn(() => search.search(), 500)

onMounted(() => {
  preloadSearch()
  // run the query restored from the previous visit
  search.restore()
})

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
      <HomeSearchSort />
    </div>
    <HomeSearchChips />
  </form>
</template>
