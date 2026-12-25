<script setup lang="ts">
const search = useSearch()
const { result } = storeToRefs(search)

const SPECIALS = ['13518035', '13516030', '18217006', '18219075', '13519101', '13520029']
const PAGE_SIZE = 10

const { $gsap } = useNuxtApp()

function loadMore() {
  if (!search.isLoading) search.fetchNextPage()
}

function onBeforeEnter(el: Element) {
  $gsap.set(el, { opacity: 0, height: 0, overflow: 'hidden' })
}

function onEnter(el: Element, done: GSAPCallback) {
  const index = Number.parseInt((el as HTMLElement).dataset.index!, 10)
  $gsap.to(el, {
    opacity: 1,
    height: 'auto',
    // Stagger within a page, so later pages don't wait longer
    delay: (index % PAGE_SIZE) * 0.01,
    duration: 0.15,
    clearProps: 'opacity,height,overflow',
    onComplete: done,
  })
}

function onLeave(el: Element, done: GSAPCallback) {
  $gsap.set(el, { overflow: 'hidden' })
  $gsap.to(el, {
    opacity: 0,
    height: 0,
    duration: 0.15,
    // Stop an enter animation that is still running
    overwrite: true,
    onComplete: done,
  })
}
</script>

<template>
  <div
    v-if="result.length !== 0"
    flex="~ col"
    justify-center
    space-y-4
  >
    <TransitionGroup
      tag="ul"
      :css="false"
      @before-enter="onBeforeEnter"
      @enter="onEnter"
      @leave="onLeave"
    >
      <!-- majorID is not unique in the dataset, tpbID is -->
      <li
        v-for="(s, index) in result"
        :key="s.tpbID"
        :data-index="index"
        flow-root
      >
        <HomeStudentItem
          :student="s"
          :is-special="SPECIALS.includes(s.majorID!)"
        />
      </li>
    </TransitionGroup>
    <div
      v-if="search.pagination.showing < search.pagination.total"
      flex="~"
      w-full
      justify-center
    >
      <!-- aria-disabled, because disabled would drop keyboard focus on every load -->
      <button
        type="button"
        bg="teal-700 hover:teal-800 dark:gray-700/70 dark:hover:gray-700"
        p="x-4 y-2"
        min-w-28
        :class="{ 'cursor-wait opacity-60': search.isLoading }"
        select-none
        rounded
        text-center
        text-sm
        text-white
        :aria-disabled="search.isLoading"
        @click="loadMore"
      >
        {{ search.isLoading ? 'Memuat...' : 'Geprek lagi!' }}
      </button>
    </div>
  </div>
</template>
