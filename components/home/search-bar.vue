<script setup lang="ts">
import { preloadSearch } from '~/search/client'
import { decodeSearchLink } from '~/search/link'

const search = useSearch()

// Enter and filters search at once and end the typing, so there is nothing left to do then
const searchDebounced = useDebounceFn(() => {
  if (search.isTyping) search.search()
}, 200)

const router = useRouter()

function openLink(): boolean {
  const link = decodeSearchLink(router.currentRoute.value.hash)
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
// a link opened while already on the page doesn't mount it again
watch(() => router.currentRoute.value.hash, openLink)

const searchInput = useTemplateRef<ComponentPublicInstance>('searchInput')

function focusInput() {
  searchInput.value?.$el.focus()
}

function clearQuery() {
  search.query = ''
  search.search()
  focusInput()
}

function onEscape(event: KeyboardEvent) {
  if (!search.query) return
  event.preventDefault()
  clearQuery()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return
  const target = event.target as HTMLElement
  if (target.closest('input, textarea, select, [contenteditable], [role=dialog], [role=listbox]')) return
  event.preventDefault()
  focusInput()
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
        @keydown.esc="onEscape"
      />
      <UiInputGroupAddon
        v-if="search.query"
        align="inline-end"
      >
        <UiInputGroupButton
          type="button"
          size="icon-xs"
          aria-label="Hapus teks pencarian"
          @click="clearQuery"
        >
          <span class="i-carbon-close size-4" />
        </UiInputGroupButton>
      </UiInputGroupAddon>
      <UiInputGroupAddon
        v-else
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
