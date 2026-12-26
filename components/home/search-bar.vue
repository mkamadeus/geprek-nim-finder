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
      <fieldset
        class="group"
        border="2 gray-200 dark:gray-800/70 focus-within:teal-200/70"
        bg="white dark:gray-700/70"
        p="x-4"
        text="dark:white"
        transition="~ duration-150"
        h-10
        min-w-0
        w-full
        flex
        items-center
        rounded-2
        shadow
        outline-none
        space-x-2
      >
        <div
          class="i-carbon-search"
          shrink-0
        />
        <input
          v-model="search.query"
          autofocus
          min-w-0
          w-full
          bg-transparent
          focus:outline-none
          text="sm md:base"
          placeholder="Ketik nama, NIM, atau kode jurusan..."
          aria-label="Cari mahasiswa"
          @input="search.isTyping = true; searchDebounced()"
        >
      </fieldset>
      <HomeSearchFilter />
    </div>
    <!-- CHIPS -->
    <TransitionGroup
      tag="div"
      flex="~ wrap"
      gap-2
      name="chip-list"
    >
      <button
        v-for="(chip, i) in search.chips"
        :key="chip"
        type="button"
        :aria-label="`Hapus filter ${chip}`"
        p="x-2 y-1"
        inline-flex
        cursor-pointer
        items-center
        justify-center
        rounded-2
        text-xs
        space-x-1
        lg:text-sm
        dark:text-teal-800
        bg="teal-400 hover:teal-300"
        outline="none focus-visible:2 focus-visible:offset-2 focus-visible:teal-500"
        @click="search.removeChip(i)"
      >
        <span font-semibold>{{ chip }}</span>
        <span class="i-carbon-close" />
      </button>
    </TransitionGroup>
  </form>
</template>

<style>
.chip-list-enter-active, .chip-list-leave-active {
  transition: all 0.2s;
}
.chip-list-enter-from, .chip-list-leave-to {
  opacity: 0;
  transform: scale(0);
}
</style>
