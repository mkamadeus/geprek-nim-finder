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
    <div
      flex="~"
      space-x-2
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
      <HomeSearchFilter />
    </div>
    <!-- CHIPS -->
    <TransitionGroup
      tag="div"
      flex="~ wrap"
      gap-2
      name="chip-list"
    >
      <UiBadge
        v-for="(chip, i) in search.chips"
        :key="chip"
        as="button"
        type="button"
        :aria-label="`Hapus filter ${chip}`"
        class="cursor-pointer rounded-lg py-1 font-semibold hover:bg-primary/90 lg:text-sm"
        @click="search.removeChip(i)"
      >
        {{ chip }}
        <span class="i-carbon-close size-3.5" />
      </UiBadge>
    </TransitionGroup>
  </form>
</template>

<style>
/* With `button`, so they outrank the badge's own transition */
button.chip-list-enter-active, button.chip-list-leave-active {
  transition: all 0.2s;
}
button.chip-list-enter-from, button.chip-list-leave-to {
  opacity: 0;
  transform: scale(0);
}
</style>
